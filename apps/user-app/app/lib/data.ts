import prisma from "@repo/db/client";
import { getServerSession } from "next-auth";
import { authOptions } from "./auth";

export type ActivityKind = "added" | "sent" | "received";
export type ActivityStatus = "success" | "processing" | "failed";

export type Activity = {
    id: string;
    kind: ActivityKind;
    status: ActivityStatus;
    amount: number; // paise
    time: string; // ISO
    title: string;
    detail: string;
};

// A top-up the bank never confirmed is treated as failed after this long.
export const ONRAMP_TIMEOUT_MS = 15 * 60 * 1000;

export async function getUserId(): Promise<number | null> {
    const session = await getServerSession(authOptions);
    const id = Number((session?.user as { id?: string } | undefined)?.id);
    return Number.isInteger(id) && id > 0 ? id : null;
}

export async function getUser(userId: number) {
    return prisma.user.findUnique({
        where: { id: userId },
        select: { id: true, name: true, number: true },
    });
}

export async function getBalance(userId: number) {
    const balance = await prisma.balance.findUnique({ where: { userId } });
    return { amount: balance?.amount ?? 0, locked: balance?.locked ?? 0 };
}

/** Marks this user's top-ups that have waited too long as failed, so none stay "processing" for ever. */
export async function expireStaleOnramps(userId: number) {
    await prisma.onRampTransaction.updateMany({
        where: {
            userId,
            status: "Processing",
            startTime: { lt: new Date(Date.now() - ONRAMP_TIMEOUT_MS) },
        },
        data: { status: "Failure" },
    });
}

const statusOf = (s: string): ActivityStatus =>
    s === "Success" ? "success" : s === "Processing" ? "processing" : "failed";

/** The signed-in user's own top-ups and transfers, newest first. */
export async function getActivity(userId: number, opts: { kind?: ActivityKind; limit?: number } = {}) {
    const { kind, limit } = opts;
    await expireStaleOnramps(userId);

    const [onramps, sent, received] = await Promise.all([
        !kind || kind === "added"
            ? prisma.onRampTransaction.findMany({ where: { userId }, orderBy: { startTime: "desc" }, take: limit })
            : [],
        !kind || kind === "sent"
            ? prisma.p2pTransfer.findMany({
                where: { fromUserId: userId },
                orderBy: { timestamp: "desc" },
                take: limit,
                include: { toUser: { select: { name: true, number: true } } },
            })
            : [],
        !kind || kind === "received"
            ? prisma.p2pTransfer.findMany({
                where: { toUserId: userId },
                orderBy: { timestamp: "desc" },
                take: limit,
                include: { fromUser: { select: { name: true, number: true } } },
            })
            : [],
    ]);

    const items: Activity[] = [
        ...onramps.map((t) => ({
            id: `add-${t.id}`,
            kind: "added" as const,
            status: statusOf(t.status),
            amount: t.amount,
            time: t.startTime.toISOString(),
            title: "Added money",
            detail: `From ${t.provider === "FakeBank" ? "Sandbox Bank" : t.provider}`,
        })),
        ...sent.map((t) => ({
            id: `p2p-${t.id}-out`,
            kind: "sent" as const,
            status: "success" as const,
            amount: t.amount,
            time: t.timestamp.toISOString(),
            title: t.toUser.name || t.toUser.number,
            detail: "Sent",
        })),
        ...received.map((t) => ({
            id: `p2p-${t.id}-in`,
            kind: "received" as const,
            status: "success" as const,
            amount: t.amount,
            time: t.timestamp.toISOString(),
            title: t.fromUser.name || t.fromUser.number,
            detail: "Received",
        })),
    ].sort((a, b) => b.time.localeCompare(a.time));

    return limit ? items.slice(0, limit) : items;
}

/** People this user has sent money to or received money from, most recent first. */
export async function getContacts(userId: number, limit = 6) {
    const transfers = await prisma.p2pTransfer.findMany({
        where: { OR: [{ fromUserId: userId }, { toUserId: userId }] },
        orderBy: { timestamp: "desc" },
        take: 100,
        include: {
            fromUser: { select: { id: true, name: true, number: true } },
            toUser: { select: { id: true, name: true, number: true } },
        },
    });
    const seen = new Map<number, { name: string; number: string }>();
    for (const t of transfers) {
        const other = t.fromUserId === userId ? t.toUser : t.fromUser;
        if (other.id !== userId && !seen.has(other.id)) {
            seen.set(other.id, { name: other.name || other.number, number: other.number });
        }
        if (seen.size >= limit) break;
    }
    return [...seen.values()];
}

export async function getOnramp(userId: number, token: string) {
    await expireStaleOnramps(userId);
    const t = await prisma.onRampTransaction.findUnique({ where: { token } });
    if (!t || t.userId !== userId) return null;
    return {
        token: t.token,
        status: statusOf(t.status),
        amount: t.amount,
        provider: t.provider === "FakeBank" ? "Sandbox Bank" : t.provider,
        time: t.startTime.toISOString(),
    };
}
