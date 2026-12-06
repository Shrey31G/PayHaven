import type { PrismaClient } from "@prisma/client";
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

async function unusablePasswordHash() {
    return bcrypt.hash(randomBytes(32).toString("hex"), 10);
}

/**
 * Creates the demo user and contacts if needed, then wipes and rebuilds the demo
 * user's balance and history. Runs in one transaction behind an advisory lock so
 * two visitors pressing "Try the demo" at the same moment cannot interleave.
 * Returns the demo user.
 */
export async function resetDemoData(prisma: PrismaClient) {
    // Hash outside the transaction: bcrypt is slow and would hold the lock.
    const hashes = await Promise.all([DEMO_PHONE, ...DEMO_CONTACTS.map(c => c.phone)].map(() => unusablePasswordHash()));

    return prisma.$transaction(async (tx) => {
        await tx.$executeRaw`SELECT pg_advisory_xact_lock(7042001)`;

        const demo = await tx.user.upsert({
            where: { number: DEMO_PHONE },
            update: { name: DEMO_NAME },
            create: { number: DEMO_PHONE, name: DEMO_NAME, password: hashes[0]! },
        });

        const contacts = [];
        for (const [i, c] of DEMO_CONTACTS.entries()) {
            const user = await tx.user.upsert({
                where: { number: c.phone },
                update: { name: c.name },
                create: { number: c.phone, name: c.name, password: hashes[i + 1]! },
            });
            await tx.balance.upsert({
                where: { userId: user.id },
                update: { amount: c.balance, locked: 0 },
                create: { userId: user.id, amount: c.balance, locked: 0 },
            });
            contacts.push(user);
        }

        await tx.p2pTransfer.deleteMany({
            where: { OR: [{ fromUserId: demo.id }, { toUserId: demo.id }] },
        });
        await tx.onRampTransaction.deleteMany({ where: { userId: demo.id } });

        const now = Date.now();
        for (const t of HISTORY) {
            const time = new Date(now - t.ago);
            if (t.kind === "added") {
                await tx.onRampTransaction.create({
                    data: {
                        userId: demo.id,
                        provider: DEMO_BANK,
                        amount: paise(t.rupees),
                        status: t.status,
                        startTime: time,
                        token: `demo-${randomUUID()}`,
                    },
                });
            } else {
                const other = contacts[t.contact]!;
                await tx.p2pTransfer.create({
                    data: {
                        amount: paise(t.rupees),
                        timestamp: time,
                        fromUserId: t.kind === "sent" ? demo.id : other.id,
                        toUserId: t.kind === "sent" ? other.id : demo.id,
                    },
                });
            }
        }

        await tx.balance.upsert({
            where: { userId: demo.id },
            update: { amount: demoBalancePaise(), locked: 0 },
            create: { userId: demo.id, amount: demoBalancePaise(), locked: 0 },
        });

        return demo;
    }, { timeout: 20_000 });
}
