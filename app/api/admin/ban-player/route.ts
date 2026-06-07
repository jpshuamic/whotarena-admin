import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase';

export async function POST(request: Request) {
  const adminSecret = process.env.ADMIN_SECRET;
  const authHeader = request.headers.get('x-admin-secret');

  if (!adminSecret || authHeader !== adminSecret) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { playerId } = await request.json();
  const supabase = createAdminClient();

  await supabase
    .from('profiles')
    .update({ is_banned: true })
    .eq('id', playerId);

  return NextResponse.json({ success: true });
}
