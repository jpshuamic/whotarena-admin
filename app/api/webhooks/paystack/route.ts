import { createHmac } from 'crypto';
import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';

interface PaystackWebhookBody {
  event: string;
  data: {
    amount: number;
    currency: string;
    status: string;
    reference: string;
    metadata?: Record<string, unknown>;
  };
}

function verifyPaystackSignature(secretKey: string, payload: string, signature: string) {
  const expected = createHmac('sha512', secretKey).update(payload).digest('hex');
  return expected === signature;
}

export async function POST(request: Request) {
  const signature = request.headers.get('x-paystack-signature');
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!signature || !secretKey || !supabaseUrl || !supabaseKey) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const bodyText = await request.text();
  if (!verifyPaystackSignature(secretKey, bodyText, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  let payload: PaystackWebhookBody;
  try {
    payload = JSON.parse(bodyText) as PaystackWebhookBody;
  } catch (_error) {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const { event, data } = payload;
  if (!event || !data?.reference) {
    return NextResponse.json({ error: 'Malformed webhook payload' }, { status: 400 });
  }

  const supabase = createAdminClient();

  if (event === 'charge.success' && data.status === 'success') {
    const playerId = String(data.metadata?.player_id ?? data.metadata?.playerId ?? '');
    if (!playerId) {
      return NextResponse.json({ error: 'Missing player_id in metadata' }, { status: 400 });
    }

    const { data: existingTransaction, error: selectError } = await supabase
      .from('transactions')
      .select('*')
      .eq('reference', data.reference)
      .maybeSingle();

    if (selectError) {
      return NextResponse.json({ error: selectError.message }, { status: 500 });
    }

    if (existingTransaction && existingTransaction.status === 'completed') {
      return NextResponse.json({ ok: true, message: 'Already processed' });
    }

    const transactionPayload = {
      player_id: playerId,
      type: 'deposit',
      amount: data.amount,
      status: 'completed',
      reference: data.reference,
    };

    if (!existingTransaction) {
      const { error: insertError } = await supabase
        .from('transactions')
        .insert(transactionPayload);

      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
    } else {
      const { error: updateError } = await supabase
        .from('transactions')
        .update({ status: 'completed', amount: data.amount })
        .eq('reference', data.reference);

      if (updateError) {
        return NextResponse.json({ error: updateError.message }, { status: 500 });
      }
    }

    const { error: balanceError } = await supabase.rpc('increment_profile_balance', {
      profile_uuid: playerId,
      delta: data.amount,
    });

    if (balanceError) {
      return NextResponse.json({ error: balanceError.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, event });
  }

  if (event === 'transfer.success' && data.status === 'success') {
    const { error: updateError } = await supabase
      .from('transactions')
      .update({ status: 'completed' })
      .eq('reference', data.reference);

    if (updateError) {
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ ok: true, event });
  }

  return NextResponse.json({ ok: true, event, handled: false });
}
