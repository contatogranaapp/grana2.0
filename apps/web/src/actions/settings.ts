'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export async function updateProfile(formData: FormData) {
  const supabase = await createClient();
  const name = formData.get('name') as string;

  await supabase.auth.updateUser({ data: { name } });

  const { data: { user } } = await supabase.auth.getUser();
  if (user) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (supabase as any).from('profiles').update({ name, updated_at: new Date().toISOString() }).eq('id', user.id);
  }

  revalidatePath('/dashboard/settings');
  return { success: true };
}

export async function updatePassword(password: string) {
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: error.message };
  return { success: true };
}

export async function disconnectWhatsApp() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Não autenticado' };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = supabase as any;
  await sb.from('profiles').update({ phone: null, whatsapp_verified: false, updated_at: new Date().toISOString() }).eq('id', user.id);
  await sb.from('whatsapp_sessions').delete().eq('user_id', user.id);

  revalidatePath('/dashboard/settings');
  return { success: true };
}

export async function updateNotificationPreferences(prefs: Record<string, boolean>) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Não autenticado' };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  await (supabase as any).from('profiles').update({ notification_preferences: prefs, updated_at: new Date().toISOString() }).eq('id', user.id);

  revalidatePath('/dashboard/settings');
  return { success: true };
}

export async function deleteAccount() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: 'Não autenticado' };

  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return { error: error.message };

  redirect('/login');
}

export async function getProfile() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const { data } = await (supabase as any).from('profiles').select('name, phone, whatsapp_verified, plan, plan_expires_at, notification_preferences').eq('id', user.id).single();
  return data as {
    name: string;
    phone: string | null;
    whatsapp_verified: boolean;
    plan: string;
    plan_expires_at: string | null;
    notification_preferences: Record<string, boolean>;
  } | null;
}
