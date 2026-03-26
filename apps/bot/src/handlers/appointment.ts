import { supabase } from '../lib/supabase';
import * as response from '../services/response-builder';
import type { ParsedMessage } from '../services/message-parser';

export async function handleAppointment(userId: string, parsed: ParsedMessage): Promise<string> {
  const title = parsed.data.title;
  if (!title) {
    return '❌ Não consegui identificar o compromisso. Tente: "dentista sexta 14h"';
  }

  const date = parsed.data.date ?? new Date().toISOString().split('T')[0];
  const time = parsed.data.time ?? null;

  // Build start_at timestamp
  let startAt: string;
  if (time) {
    // Parse "14h", "14:30", etc.
    const timeMatch = time.match(/(\d{1,2})[h:]?(\d{2})?/);
    const hours = timeMatch ? timeMatch[1].padStart(2, '0') : '09';
    const minutes = timeMatch?.[2] ?? '00';
    startAt = `${date}T${hours}:${minutes}:00`;
  } else {
    startAt = `${date}T09:00:00`;
  }

  const { error } = await (supabase as any)
    .from('appointments')
    .insert({
      user_id: userId,
      title,
      start_at: startAt,
      source: 'WHATSAPP',
      reminder_minutes: 30,
    });

  if (error) {
    console.error('Insert appointment error:', error);
    return '❌ Erro ao agendar. Tente novamente.';
  }

  const dateFormatted = new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
  });

  return response.appointmentCreated(title, dateFormatted, time);
}
