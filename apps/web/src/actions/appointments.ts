'use server';

import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
import {
  syncToGoogle,
  updateGoogleEvent,
  deleteGoogleEvent,
} from '@/lib/google-calendar';

// ── Types ────────────────────────────────────────────────────

export interface AppointmentRow {
  id: string;
  title: string;
  description: string | null;
  start_at: string;
  end_at: string | null;
  all_day: boolean;
  google_event_id: string | null;
  reminder_minutes: number;
  source: string;
  created_at: string;
  updated_at: string;
}

export interface CreateAppointmentInput {
  title: string;
  description?: string;
  start_at: string;
  end_at?: string;
  all_day?: boolean;
  reminder_minutes?: number;
  sync_google?: boolean;
}

// ── Helpers ──────────────────────────────────────────────────

function revalidate() {
  revalidatePath('/dashboard');
  revalidatePath('/dashboard/appointments');
}

async function getGoogleToken(): Promise<string | null> {
  const supabase = await createClient();
  const { data } = await supabase.auth.getSession();
  return data.session?.provider_token ?? null;
}

// ── Actions ──────────────────────────────────────────────────

export async function getAppointments(
  from?: string,
  to?: string,
): Promise<AppointmentRow[]> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = (await createClient()) as any;

  let query = supabase
    .from('appointments')
    .select('*')
    .order('start_at', { ascending: true });

  if (from) query = query.gte('start_at', from);
  if (to) query = query.lte('start_at', to);

  const { data } = await query;
  return (data ?? []) as AppointmentRow[];
}

export async function getTodayAppointments(): Promise<AppointmentRow[]> {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
  const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).toISOString();
  return getAppointments(startOfDay, endOfDay);
}

export async function createAppointment(input: CreateAppointmentInput) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'Não autenticado' };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sb = supabase as any;

  let googleEventId: string | null = null;

  if (input.sync_google) {
    const token = await getGoogleToken();
    if (token) {
      googleEventId = await syncToGoogle(
        {
          title: input.title,
          description: input.description,
          start_at: input.start_at,
          end_at: input.end_at,
          all_day: input.all_day,
          reminder_minutes: input.reminder_minutes,
        },
        token,
      );
    }
  }

  const { data, error } = await sb
    .from('appointments')
    .insert({
      user_id: user.id,
      title: input.title,
      description: input.description || null,
      start_at: input.start_at,
      end_at: input.end_at || null,
      all_day: input.all_day ?? false,
      google_event_id: googleEventId,
      reminder_minutes: input.reminder_minutes ?? 30,
      source: 'WEB',
    })
    .select('*')
    .single();

  if (error) return { error: error.message };

  revalidate();
  return { data };
}

export async function updateAppointment(
  id: string,
  input: Partial<CreateAppointmentInput>,
) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = (await createClient()) as any;

  // Get existing to check google_event_id
  const { data: existing } = await supabase
    .from('appointments')
    .select('google_event_id, title, description, start_at, end_at, all_day, reminder_minutes')
    .eq('id', id)
    .single();

  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };
  if (input.title !== undefined) payload.title = input.title;
  if (input.description !== undefined) payload.description = input.description || null;
  if (input.start_at !== undefined) payload.start_at = input.start_at;
  if (input.end_at !== undefined) payload.end_at = input.end_at || null;
  if (input.all_day !== undefined) payload.all_day = input.all_day;
  if (input.reminder_minutes !== undefined) payload.reminder_minutes = input.reminder_minutes;

  const { data, error } = await supabase
    .from('appointments')
    .update(payload)
    .eq('id', id)
    .select('*')
    .single();

  if (error) return { error: error.message };

  // Sync Google Calendar
  if (existing?.google_event_id) {
    const token = await getGoogleToken();
    if (token) {
      const merged = { ...existing, ...payload };
      await updateGoogleEvent(existing.google_event_id, {
        title: merged.title as string,
        description: merged.description as string | undefined,
        start_at: merged.start_at as string,
        end_at: merged.end_at as string | undefined,
        all_day: merged.all_day as boolean,
        reminder_minutes: merged.reminder_minutes as number,
      }, token);
    }
  }

  revalidate();
  return { data };
}

export async function deleteAppointment(id: string) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const supabase = (await createClient()) as any;

  // Get google_event_id before deleting
  const { data: existing } = await supabase
    .from('appointments')
    .select('google_event_id')
    .eq('id', id)
    .single();

  const { error } = await supabase.from('appointments').delete().eq('id', id);

  if (error) return { error: error.message };

  // Delete from Google Calendar
  if (existing?.google_event_id) {
    const token = await getGoogleToken();
    if (token) {
      await deleteGoogleEvent(existing.google_event_id, token);
    }
  }

  revalidate();
  return { success: true };
}

export async function signInWithGoogle() {
  const supabase = await createClient();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      scopes: 'https://www.googleapis.com/auth/calendar',
      redirectTo: `${appUrl}/auth/callback?next=/dashboard/appointments`,
    },
  });

  if (error) return { error: error.message };
  return { url: data.url };
}
