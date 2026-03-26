import { supabase } from '../lib/supabase';
import { setSession, createDefaultSession } from '../services/session';
import { sendText } from '../services/whatsapp';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const sb = supabase as any;

/**
 * Resolves a phone number to a userId.
 * Returns userId if found, null otherwise.
 */
export async function resolveUser(phone: string): Promise<string | null> {
  // Check if phone is linked to a profile
  const { data } = await sb
    .from('profiles')
    .select('id')
    .eq('phone', phone)
    .single();

  if (!data) return null;

  // Ensure session exists
  await setSession(phone, createDefaultSession(data.id));

  // Update whatsapp_sessions table
  await sb
    .from('whatsapp_sessions')
    .upsert(
      {
        phone,
        user_id: data.id,
        state: 'ACTIVE',
        last_message_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'phone' },
    );

  return data.id;
}

/**
 * Tries to verify a WhatsApp number using a 6-char code.
 * Returns true if verification succeeded, false otherwise.
 */
export async function tryVerifyCode(phone: string, code: string): Promise<boolean> {
  // Normalize code
  const normalizedCode = code.trim().toUpperCase();

  // Find a pending session with this code
  const { data: session } = await sb
    .from('whatsapp_sessions')
    .select('phone, user_id, verification_code, code_expires_at')
    .eq('verification_code', normalizedCode)
    .eq('state', 'AWAITING_CODE')
    .single();

  if (!session) return false;

  // Check expiry
  if (session.code_expires_at && new Date(session.code_expires_at) < new Date()) {
    await sendText(phone, '❌ Código expirado. Gere um novo código no app.');
    return false;
  }

  const userId = session.user_id;
  if (!userId) return false;

  // 1. Update profile: link phone and verify
  await sb
    .from('profiles')
    .update({
      phone,
      whatsapp_verified: true,
      updated_at: new Date().toISOString(),
    })
    .eq('id', userId);

  // 2. Delete the pending session placeholder
  await sb
    .from('whatsapp_sessions')
    .delete()
    .eq('phone', session.phone);

  // 3. Create real session with the actual phone number
  await sb
    .from('whatsapp_sessions')
    .upsert(
      {
        phone,
        user_id: userId,
        state: 'ACTIVE',
        verification_code: null,
        code_expires_at: null,
        last_message_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'phone' },
    );

  // 4. Create default categories via RPC
  await sb.rpc('create_default_categories', { p_user_id: userId }).catch(() => {
    // Categories may already exist from the trigger — safe to ignore
  });

  // 5. Setup Redis session
  await setSession(phone, createDefaultSession(userId));

  // 6. Send confirmation
  await sendText(
    phone,
    `✅ *WhatsApp vinculado com sucesso!*\n\n` +
      `Agora você pode controlar suas finanças por aqui.\n\n` +
      `Experimente:\n` +
      `💸 "gastei 50 no mercado"\n` +
      `💰 "recebi 5000 salário"\n` +
      `📊 "meu saldo"\n` +
      `🎯 "minhas metas"\n\n` +
      `Digite *ajuda* para ver todos os comandos.`,
  );

  return true;
}

/**
 * Sends instructions for unregistered numbers.
 */
export function notRegisteredMessage(): string {
  return (
    '👋 *Bem-vindo ao Grana.AI!*\n\n' +
    'Para vincular seu WhatsApp:\n\n' +
    '1️⃣ Crie sua conta em *app.grana.ai*\n' +
    '2️⃣ Vá em *Configurações → WhatsApp*\n' +
    '3️⃣ Gere um código de verificação\n' +
    '4️⃣ Envie o código de 6 letras aqui\n\n' +
    'Se já tem o código, envie agora! 👆'
  );
}
