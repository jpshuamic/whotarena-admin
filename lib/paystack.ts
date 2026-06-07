/** Paystack Transfer API for withdrawals (Section 12) — server only */

export type InitiateTransferParams = {
  amountKobo: number;
  reference: string;
  recipientCode?: string;
  accountNumber?: string;
  bankCode?: string;
  recipientName?: string;
  currency?: string;
  reason?: string;
  metadata?: Record<string, unknown>;
};

interface PaystackResponse<T = unknown> {
  status: boolean;
  message: string;
  data: T;
}

async function paystackRequest<T>(endpoint: string, body: unknown) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey) throw new Error('PAYSTACK_SECRET_KEY not configured');

  const response = await fetch(`https://api.paystack.co/${endpoint}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Paystack request failed: ${response.status} ${errorText}`);
  }

  const payload = (await response.json()) as PaystackResponse<T>;
  if (!payload.status) {
    throw new Error(`Paystack error: ${payload.message}`);
  }

  return payload.data;
}

export async function initiateTransfer(params: InitiateTransferParams): Promise<{ success: boolean; transferReference?: string; message?: string }> {
  const currency = params.currency ?? 'NGN';
  let recipientCode = params.recipientCode;

  if (!recipientCode) {
    if (!params.accountNumber || !params.bankCode || !params.recipientName) {
      throw new Error('Missing Paystack transfer recipient details');
    }

    const recipient = await paystackRequest<{ recipient_code: string }>('transferrecipient', {
      type: 'nuban',
      name: params.recipientName,
      account_number: params.accountNumber,
      bank_code: params.bankCode,
      currency,
      metadata: params.metadata ?? {},
    });

    recipientCode = recipient.recipient_code;
  }

  const transfer = await paystackRequest<{ reference: string }>('transfer', {
    source: 'balance',
    amount: params.amountKobo,
    recipient: recipientCode,
    reason: params.reason ?? 'WhotArena withdrawal',
    reference: params.reference,
    metadata: params.metadata ?? {},
  });

  return {
    success: true,
    transferReference: transfer.reference,
    message: 'Paystack transfer initiated',
  };
}
