"use server"

import prisma from "@repo/db/client";
import { revalidatePath } from "next/cache";
import { getUserId } from "../data";
import { MAX_SEND_PAISE, parseRupeesToPaise } from "../money";

class TransferError extends Error {}

export async function lookupRecipient(number: string) {
  const userId = await getUserId();
  if (!userId) return { success: false as const, message: "Your session has ended. Sign in again." };

  const phone = number.replace(/\D/g, "");
  if (!phone) return { success: false as const, message: "Enter the phone number you want to pay." };

  const recipient = await prisma.user.findUnique({
    where: { number: phone },
    select: { id: true, name: true, number: true },
  });
  if (!recipient) return { success: false as const, message: "No PayHaven account uses this number." };
  if (recipient.id === userId) return { success: false as const, message: "That's your own number. Choose someone else." };

  return { success: true as const, name: recipient.name || recipient.number, number: recipient.number };
}

export async function p2pTransfer(formData: FormData) {
  try {
    const senderId = await getUserId();
    if (!senderId) {
      return { success: false, message: "You must be logged in to transfer money" };
    }

    const number = formData.get('number')?.toString().replace(/\D/g, "");
    if (!number) {
      return { success: false, message: "Phone number is required" };
    }

    const amountInPaise = parseRupeesToPaise(formData.get('amount')?.toString() ?? "");
    if (!amountInPaise) {
      return { success: false, message: "Please enter a valid amount" };
    }
    if (amountInPaise > MAX_SEND_PAISE) {
      return { success: false, message: "You can send up to ₹1,00,000.00 at a time." };
    }

    const recipient = await prisma.user.findUnique({
      where: { number },
    });

    if (!recipient) {
      return { success: false, message: "Recipient not found" };
    }

    if (recipient.id === senderId) {
      return { success: false, message: "You can't send money to yourself" };
    }

    await prisma.$transaction(async (tx) => {
      // Check and take the money in one statement, so two transfers sent at the
      // same moment can never both pass the check and leave the balance negative.
      const debited = await tx.balance.updateMany({
        where: { userId: senderId, amount: { gte: amountInPaise } },
        data: { amount: { decrement: amountInPaise } }
      });
      if (debited.count !== 1) {
        throw new TransferError("Insufficient funds");
      }

      await tx.balance.upsert({
        where: { userId: recipient.id },
        update: { amount: { increment: amountInPaise } },
        create: { userId: recipient.id, amount: amountInPaise, locked: 0 }
      });

      await tx.p2pTransfer.create({
        data: {
          fromUserId: senderId,
          toUserId: recipient.id,
          amount: amountInPaise,
          timestamp: new Date()
        }
      });
    });

    revalidatePath('/transactions');
    revalidatePath('/dashboard');

    return {
      success: true,
      message: `Sent to ${recipient.name || recipient.number}`,
      recipientName: recipient.name || recipient.number,
      amount: amountInPaise
    };
  } catch (error) {
    if (error instanceof TransferError) {
      return { success: false, message: error.message };
    }
    console.error("P2P transfer error:", error);
    return {
      success: false,
      message: "The transfer didn't go through. No money left your wallet. Try again."
    };
  }
}
