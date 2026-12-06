import { NextResponse } from "next/server";
import { getBalance, getOnramp, getUserId } from "../../../lib/data";

// Polled by the "processing" screen until the webhook marks the top-up as done.
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    const { token } = await params;
    const onramp = await getOnramp(userId, token);
    if (!onramp) {
      return NextResponse.json({ message: "Not found" }, { status: 404 });
    }
    const balance = await getBalance(userId);
    return NextResponse.json({ ...onramp, balance: balance.amount }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Error fetching top-up:", error);
    return NextResponse.json({ message: "Error fetching top-up" }, { status: 500 });
  }
}
