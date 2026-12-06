"use server";

import prisma from "@repo/db/client";
import { randomUUID } from "crypto";
import { getUserId } from "../data";
import { MAX_ADD_PAISE, parseRupeesToPaise } from "../money";

const BANK_PROVIDER = "Sandbox Bank";

type Result =
  | { success: true; token: string; bankUrl: string }
  | { success: false; message: string };

/**
 * Creates a "Processing" top-up and returns the simulated bank URL to send the user to.
 * The webhook marks it "Success" once the bank confirms the payment.
 */
export async function createOnrampTransaciton(amountInput: string, returnOrigin: string): Promise<Result> {
  const userId = await getUserId();
  if (!userId) {
    return { success: false, message: "Your session has ended. Sign in again to add money." };
  }

  // Rounded to whole paise, so ₹10.10 is stored as 1010 and not 1009.99…
  const amountInPaise = parseRupeesToPaise(amountInput);
  if (!amountInPaise) {
    return { success: false, message: "Enter an amount in rupees, like 500 or 499.50." };
  }
  if (amountInPaise > MAX_ADD_PAISE) {
    return { success: false, message: "You can add up to ₹1,00,000.00 at a time." };
  }

  const bankBase = process.env.NEXT_PUBLIC_FAKE_BANK_URL;
  if (!bankBase) {
    return { success: false, message: "The simulated bank is not configured on this server." };
  }

  try {
    const token = randomUUID();
    await prisma.onRampTransaction.create({
      data: {
        token,
        provider: BANK_PROVIDER,
        status: "Processing",
        amount: amountInPaise,
        startTime: new Date(),
        userId,
      },
    });

    const url = new URL(bankBase);
    url.searchParams.set("token", token);
    url.searchParams.set("userId", String(userId));
    url.searchParams.set("amount", (amountInPaise / 100).toFixed(2));
    url.searchParams.set("return", `${returnOrigin}/add-money/status/${token}`);

    return { success: true, token, bankUrl: url.toString() };
  } catch (error) {
    console.error("Error creating transaction:", error);
    return { success: false, message: "We couldn't start the top-up. Try again in a moment." };
  }
}

/**
 * Called when the bank page reports that the payment was declined or failed,
 * so the top-up shows as failed instead of processing for ever.
 */
export async function markOnrampFailed(token: string) {
  const userId = await getUserId();
  if (!userId) return { success: false };
  const result = await prisma.onRampTransaction.updateMany({
    where: { token, userId, status: "Processing" },
    data: { status: "Failure" },
  });
  return { success: result.count > 0 };
}
