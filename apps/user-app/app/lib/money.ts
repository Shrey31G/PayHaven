// All amounts in the database are integers in paise.

const inr = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

/** 1250000 paise -> "₹12,500.00" (Indian digit grouping). */
export function formatINR(paise: number) {
    return inr.format(paise / 100);
}

/** Parses a rupee amount typed by the user into paise. Returns null when it is not a valid amount. */
export function parseRupeesToPaise(input: string | number): number | null {
    const text = String(input).trim().replace(/,/g, "");
    if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
    const value = Math.round(Number(text) * 100);
    return Number.isSafeInteger(value) && value > 0 ? value : null;
}

export const MAX_ADD_PAISE = 1_00_000_00; // ₹1,00,000 per top-up
export const MAX_SEND_PAISE = 1_00_000_00; // ₹1,00,000 per transfer

export function formatDateTime(date: Date | string) {
    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "short",
        hour: "numeric",
        minute: "2-digit",
        timeZone: "Asia/Kolkata",
    }).format(new Date(date));
}

export function formatTime(date: Date | string) {
    return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(new Date(date));
}

export function formatDay(date: Date | string) {
    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Kolkata",
    }).format(new Date(date));
}

export function formatPhone(number: string) {
    return /^\d{10}$/.test(number) ? `${number.slice(0, 5)} ${number.slice(5)}` : number;
}
