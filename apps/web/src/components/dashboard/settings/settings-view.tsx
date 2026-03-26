'use client';

import { useState, useTransition } from 'react';
import { User, Lock, Smartphone, Bell, CreditCard, AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  updateProfile,
  updatePassword,
  disconnectWhatsApp,
  updateNotificationPreferences,
  deleteAccount,
} from '@/actions/settings';

interface Profile {
  name: string;
  phone: string | null;
  whatsapp_verified: boolean;
  plan: string;
  plan_expires_at: string | null;
  notification_preferences: Record<string, boolean>;
}

function Section({ icon: Icon, title, children }: { icon: typeof User; title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-[rgba(0,232,122,0.12)] bg-[#111810] p-5">
      <div className="flex items-center gap-2 mb-4">
        <Icon size={18} className="text-emerald-400" />
        <h3 className="font-syne text-base font-bold text-white">{title}</h3>
      </div>
      {children}
    </div>
  );
}

export function SettingsView({ profile }: { profile: Profile }) {
  const [name, setName] = useState(profile.name);
  const [newPassword, setNewPassword] = useState('');
  const [notifs, setNotifs] = useState(profile.notification_preferences);
  const [msg, setMsg] = useState<{ text: string; type: 'ok' | 'err' } | null>(null);
  const [isPending, start] = useTransition();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  function flash(text: string, type: 'ok' | 'err' = 'ok') {
    setMsg({ text, type });
    setTimeout(() => setMsg(null), 3000);
  }

  return (
    <div className="space-y-6">
      {msg && (
        <div className={cn('rounded-lg px-4 py-2 text-sm', msg.type === 'ok' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20')}>
          {msg.text}
        </div>
      )}

      {/* Profile */}
      <Section icon={User} title="Perfil">
        <form
          action={async (fd) => {
            start(async () => {
              const res = await updateProfile(fd);
              flash(res.success ? 'Nome atualizado!' : 'Erro');
            });
          }}
          className="flex items-end gap-3"
        >
          <div className="flex-1">
            <label className="block text-sm text-gray-400 mb-1">Nome</label>
            <input name="name" value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#0a0f0d] px-4 py-2.5 text-sm text-white outline-none focus:border-emerald-500" />
          </div>
          <button type="submit" disabled={isPending} className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50 flex items-center gap-1.5">
            {isPending && <Loader2 size={14} className="animate-spin" />} Salvar
          </button>
        </form>
      </Section>

      {/* Password */}
      <Section icon={Lock} title="Senha">
        <div className="flex items-end gap-3">
          <div className="flex-1">
            <label className="block text-sm text-gray-400 mb-1">Nova senha</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="••••••••" className="w-full rounded-lg border border-[rgba(0,232,122,0.12)] bg-[#0a0f0d] px-4 py-2.5 text-sm text-white placeholder-gray-600 outline-none focus:border-emerald-500" />
          </div>
          <button
            onClick={() => start(async () => {
              if (newPassword.length < 6) { flash('Mínimo 6 caracteres', 'err'); return; }
              const res = await updatePassword(newPassword);
              if (res.error) flash(res.error, 'err');
              else { flash('Senha atualizada!'); setNewPassword(''); }
            })}
            disabled={isPending}
            className="rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-500 disabled:opacity-50"
          >
            Alterar
          </button>
        </div>
      </Section>

      {/* WhatsApp */}
      <Section icon={Smartphone} title="WhatsApp">
        {profile.whatsapp_verified && profile.phone ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-white">{profile.phone}</p>
              <p className="text-xs text-emerald-400">Conectado</p>
            </div>
            <button
              onClick={() => start(async () => {
                await disconnectWhatsApp();
                flash('WhatsApp desconectado');
              })}
              disabled={isPending}
              className="rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-400 hover:bg-red-500/10 transition"
            >
              Desconectar
            </button>
          </div>
        ) : (
          <p className="text-sm text-gray-500">Nenhum WhatsApp conectado. <a href="/onboarding" className="text-emerald-400 hover:underline">Conectar</a></p>
        )}
      </Section>

      {/* Notifications */}
      <Section icon={Bell} title="Notificações">
        <div className="space-y-3">
          {[
            { key: 'daily_summary', label: 'Resumo diário (7h)' },
            { key: 'spending_alerts', label: 'Alertas de gasto' },
            { key: 'goal_updates', label: 'Atualizações de metas' },
            { key: 'appointment_reminders', label: 'Lembretes de compromissos' },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center justify-between cursor-pointer">
              <span className="text-sm text-gray-300">{label}</span>
              <button
                type="button"
                onClick={() => {
                  const next = { ...notifs, [key]: !notifs[key] };
                  setNotifs(next);
                  start(async () => { await updateNotificationPreferences(next); });
                }}
                className={cn('relative h-6 w-11 rounded-full transition-colors', notifs[key] ? 'bg-emerald-600' : 'bg-gray-700')}
              >
                <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform', notifs[key] ? 'translate-x-[22px]' : 'translate-x-0.5')} />
              </button>
            </label>
          ))}
        </div>
      </Section>

      {/* Subscription */}
      <Section icon={CreditCard} title="Assinatura">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-white">Plano <span className="font-bold text-emerald-400">{profile.plan}</span></p>
            {profile.plan_expires_at && (
              <p className="text-xs text-gray-500">Expira em {new Date(profile.plan_expires_at).toLocaleDateString('pt-BR')}</p>
            )}
          </div>
          {profile.plan === 'FREE' && (
            <a href="/pricing" className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-500 transition">Fazer upgrade</a>
          )}
        </div>
      </Section>

      {/* Danger Zone */}
      <Section icon={AlertTriangle} title="Zona de perigo">
        {!showDeleteConfirm ? (
          <button onClick={() => setShowDeleteConfirm(true)} className="rounded-lg border border-red-500/30 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition">
            Excluir minha conta
          </button>
        ) : (
          <div className="rounded-lg border border-red-500/30 bg-red-500/5 p-4">
            <p className="text-sm text-red-300 mb-3">Tem certeza? Esta ação é irreversível. Todos os seus dados serão apagados.</p>
            <div className="flex gap-2">
              <button
                onClick={() => start(async () => { await deleteAccount(); })}
                disabled={isPending}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-500 disabled:opacity-50 flex items-center gap-1.5"
              >
                {isPending && <Loader2 size={14} className="animate-spin" />} Confirmar exclusão
              </button>
              <button onClick={() => setShowDeleteConfirm(false)} className="rounded-lg border border-gray-700 px-4 py-2 text-sm text-gray-400 hover:bg-white/5">
                Cancelar
              </button>
            </div>
          </div>
        )}
      </Section>
    </div>
  );
}
