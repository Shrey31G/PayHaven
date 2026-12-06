import { Prisma, type PrismaClient } from "@prisma/client";
import bcrypt from "bcrypt";
import { randomBytes, randomUUID } from "crypto";

/**
 * Demo account used by the "Try the demo" button.
 * It has no usable password: the only way in is the demo sign-in,
 * which calls resetDemoData() first so every visitor starts from the same state.
 */
export const DEMO_PHONE = "9000000001";
export const DEMO_NAME = "Aarav Sharma";

export const DEMO_CONTACTS = [
    { phone: "9000000002", name: "Ananya Rao", balance: 18_450_00 },
    { phone: "9000000003", name: "Kabir Mehta", balance: 7_320_00 },
    { phone: "9000000004", name: "Meera Iyer", balance: 12_905_50 },
    { phone: "9000000005", name: "Rohan Das", balance: 4_210_00 },
] as const;

export const DEMO_BANK = "Sandbox Bank";

const DAY = 24 * 60 * 60 * 1000;
const HOUR = 60 * 60 * 1000;

type Added = { kind: "added"; rupees: number; status: "Success" | "Failure"; ago: number };
type Transfer = { kind: "sent" | "received"; contact: number; rupees: number; ago: number };

// 13 past transactions over the last month. Amounts are in rupees here and stored in paise.
// The demo balance is derived from this list, so the history and the balance always agree.
const HISTORY: (Added | Transfer)[] = [
    { kind: "added", rupees: 75_000, status: "Success", ago: 29 * DAY + 3 * HOUR },
    { kind: "sent", contact: 3, rupees: 12_000, ago: 27 * DAY + 5 * HOUR },
    { kind: "received", contact: 0, rupees: 1_250, ago: 24 * DAY + 2 * HOUR },
    { kind: "sent", contact: 1, rupees: 4_500, ago: 21 * DAY + 7 * HOUR },
    { kind: "added", rupees: 2_000, status: "Failure", ago: 18 * DAY + 4 * HOUR },
    { kind: "added", rupees: 25_000, status: "Success", ago: 18 * DAY + 3 * HOUR },
    { kind: "received", contact: 3, rupees: 15_000, ago: 14 * DAY + 9 * HOUR },
    { kind: "sent", contact: 2, rupees: 649, ago: 11 * DAY + 6 * HOUR },
    { kind: "received", contact: 1, rupees: 3_400, ago: 8 * DAY + 1 * HOUR },
    { kind: "sent", contact: 0, rupees: 1_200, ago: 5 * DAY + 8 * HOUR },
    { kind: "added", rupees: 10_000, status: "Success", ago: 3 * DAY + 2 * HOUR },
    { kind: "received", contact: 2, rupees: 800, ago: 1 * DAY + 5 * HOUR },
    { kind: "sent", contact: 3, rupees: 2_350.5, ago: 6 * HOUR },
];

const paise = (rupees: number) => Math.round(rupees * 100);

function demoBalancePaise() {
    return HISTORY.reduce((sum, t) => {
        if (t.kind === "added") return t.status === "Success" ? sum + paise(t.rupees) : sum;
        if (t.kind === "received") return sum + paise(t.rupees);
        return sum - paise(t.rupees);
    }, 0);
}

/**
 * Creates the demo user and contacts if needed, then wipes and rebuilds the demo
 * user's balance and history. Runs in one transaction behind an advisory lock so
 * two visitors pressing "Try the demo" at the same moment cannot interleave.
 *
 * Written as a handful of batched statements (about 8 round trips), because on a
 * hosted database every round trip costs real time: the first version made about
 * 25 and timed out on Vercel. Returns the demo user.
 */
export async function resetDemoData(prisma: PrismaClient) {
    const phones = [DEMO_PHONE, ...DEMO_CONTACTS.map((c) => c.phone)];
    const nameOf = (phone: string) =>
        phone === DEMO_PHONE ? DEMO_NAME : DEMO_CONTACTS.find((c) => c.phone === phone)!.name;

    return prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(7042001)`;

        const select = { id: true, number: true, name: true, email: true } as const;
        let users = await tx.user.findMany({ where: { number: { in: phones } }, select });

        const missing = phones.filter((p) => !users.some((u) => u.number === p));
        if (missing.length) {
            // Nobody knows this random secret, so these accounts can't be signed into with a password.
            const password = await bcrypt.hash(randomBytes(32).toString("hex"), 10);
            await tx.user.createMany({
                data: missing.map((number) => ({ number, name: nameOf(number), password })),
                skipDuplicates: true,
            });
            users = await tx.user.findMany({ where: { number: { in: phones } }, select });
        }

        const byPhone = new Map(users.map((u) => [u.number, u]));
        const demo = byPhone.get(DEMO_PHONE)!;
        const contacts = DEMO_CONTACTS.map((c) => byPhone.get(c.phone)!);

        await tx.p2pTransfer.deleteMany({
            where: { OR: [{ fromUserId: demo.id }, { toUserId: demo.id }] },
        });
        await tx.onRampTransaction.deleteMany({ where: { userId: demo.id } });

        const now = Date.now();
        const added = HISTORY.filter((t): t is Added => t.kind === "added");
        const transfers = HISTORY.filter((t): t is Transfer => t.kind !== "added");

        await tx.onRampTransaction.createMany({
            data: added.map((t) => ({
                userId: demo.id,
                provider: DEMO_BANK,
                amount: paise(t.rupees),
                status: t.status,
                startTime: new Date(now - t.ago),
                token: `demo-${randomUUID()}`,
            })),
        });
        await tx.p2pTransfer.createMany({
            data: transfers.map((t) => {
                const other = contacts[t.contact]!;
                return {
                    amount: paise(t.rupees),
                    timestamp: new Date(now - t.ago),
                    fromUserId: t.kind === "sent" ? demo.id : other.id,
                    toUserId: t.kind === "sent" ? other.id : demo.id,
                };
            }),
        });

        // All five balances in one statement.
        const balances = [
            { userId: demo.id, amount: demoBalancePaise() },
            ...DEMO_CONTACTS.map((c, i) => ({ userId: contacts[i]!.id, amount: c.balance })),
        ];
        await tx.$executeRaw`
            INSERT INTO "Balance" ("userId", "amount", "locked")
            VALUES ${Prisma.join(balances.map((b) => Prisma.sql`(${b.userId}, ${b.amount}, 0)`))}
            ON CONFLICT ("userId") DO UPDATE SET "amount" = EXCLUDED."amount", "locked" = 0`;

        return demo;
    }, { timeout: 20_000, maxWait: 10_000 });
}
