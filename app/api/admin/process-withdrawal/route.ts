import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';
import { initiateTransfer, InitiateTransferParams } from '@/lib/paystack';

interface WithdrawalRequest extends InitiateTransferParams {
  playerId: string;
}

export async function POST(request: Request) {
  const adminSecret = process.env.ADMIN_SECRET;
  const authHeader = request.headers.get('x-admin-secret');

  if (!adminSecret || authHeader !== adminSecret) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = (await request.json()) as WithdrawalRequest;
  const { playerId, amountKobo, reference, accountNumber, bankCode, recipientName, metadata, reason } = body;

  if (!playerId || !amountKobo || !reference) {
    return NextResponse.json({ error: 'playerId, amountKobo, and reference are required' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data: existingTransaction, error: existingError } = await supabase
    .from('transactions')
    .select('id')
    .eq('reference', reference)
    .maybeSingle();

  if (existingError) {
    return NextResponse.json({ error: existingError.message }, { status: 500 });
  }

  if (existingTransaction) {
    return NextResponse.json({ error: 'Withdrawal reference already exists' }, { status: 409 });
  }

  const transaction = {
    player_id: playerId,
    type: 'withdrawal',
    amount: amountKobo,
    status: 'pending',
    reference,
    created_at: new Date().toISOString(),
  };

  const { error: insertError } = await supabase.from('transactions').insert(transaction);
  if (insertError) {
    return NextResponse.json({ error: insertError.message }, { status: 500 });
  }

  try {
    const result = await initiateTransfer({
      amountKobo,
      reference,
      accountNumber,
      bankCode,
      recipientName,
      currency: 'NGN',
      reason,
      metadata,
    });

    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    await supabase.from('transactions').update({ status: 'failed' }).eq('reference', reference);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
