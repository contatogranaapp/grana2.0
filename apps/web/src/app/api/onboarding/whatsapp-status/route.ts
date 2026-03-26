import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ verified: false, phone: null }, { status: 401 });
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = supabase as any;

  const { data: profile } = await sb
    .from('profiles')
    .select('whatsapp_verified, phone')
    .eq('id', user.id)
    .single();

  return NextResponse.json({
    verified: profile?.whatsapp_verified ?? false,
    phone: profile?.phone ?? null,
  });
}
