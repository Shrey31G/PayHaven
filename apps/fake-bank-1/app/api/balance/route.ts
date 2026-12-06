import { NextResponse } from 'next/server';
import { bank } from '../../lib/bankStore';

export async function GET() {
  return NextResponse.json({
    balance: bank.balance
  });
}

export async function POST(request: Request) {
  const { operation, amount } = await request.json();

  if (operation === 'reset') {
    bank.reset();
    return NextResponse.json({ balance: bank.balance, message: 'Balance reset' });
  }

  if (operation === 'set' && amount) {
    bank.balance = Number(amount);
    return NextResponse.json({ balance: bank.balance, message: `Balance set to ${amount}` });
  }

  return NextResponse.json({ error: 'Invalid operation' }, { status: 400 });
}
