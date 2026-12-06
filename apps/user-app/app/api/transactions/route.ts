import { NextResponse } from 'next/server';
import { getActivity, getUserId, type ActivityKind } from '../../lib/data';

const KINDS = ["added", "sent", "received"];

// Returns only the signed-in user's own activity (it used to return every user's transfers).
export async function GET(request: Request) {
  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    const type = new URL(request.url).searchParams.get('type') ?? '';
    const kind = KINDS.includes(type) ? (type as ActivityKind) : undefined;
    const transactions = await getActivity(userId, { kind, limit: 100 });
    return NextResponse.json({ transactions });
  } catch (error) {
    console.error('Error fetching transactions:', error);
    return NextResponse.json({ message: 'Error fetching transactions' }, { status: 500 });
  }
}
