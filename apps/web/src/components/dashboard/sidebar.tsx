'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Target,
  Bot,
  Lightbulb,
  CalendarDays,
  Settings,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useUserContext } from '@/contexts/user-context';
import { signOut } from '@/actions/auth';

const navItems = [
  { href: '/dashboard', label: 'Visão Geral', icon: LayoutDashboard },
  { href: '/dashboard/transactions', label: 'Transações', icon: ArrowLeftRight },
  { href: '/dashboard/goals', label: 'Metas', icon: Target },
  { href: '/dashboard/assistant', label: 'Assistente IA', icon: Bot },
  { href: '/dashboard/insights', label: 'Insights', icon: Lightbulb },
  { href: '/dashboard/appointments', label: 'Compromissos', icon: CalendarDays },
  { href: '/dashboard/settings', label: 'Configurações', icon: Settings },
];

export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {navItems.map((item) => {
        const isActive =
          item.href === '/dashboard'
            ? pathname === '/dashboard'
            : pathname.startsWith(item.href);

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
              isActive
                ? 'bg-[rgba(0,232,122,0.12)] text-emerald-400'
                : 'text-gray-400 hover:bg-white/5 hover:text-white',
            )}
          >
            <item.icon size={20} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { profile } = useUserContext();

  return (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <Link href="/dashboard" className="mb-8 flex items-center gap-2 px-3">
        <span className="font-syne text-2xl font-bold text-white">
          Grana<span className="text-emerald-400">.AI</span>
        </span>
      </Link>

      {/* Nav */}
      <SidebarNav onNavigate={onNavigate} />

      {/* Spacer */}
      <div className="flex-1" />

      {/* User chip */}
      <div className="border-t border-[rgba(0,232,122,0.12)] pt-4">
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-500/20 text-sm font-bold text-emerald-400">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="truncate text-sm font-medium text-white">{profile.name}</p>
            <p className="text-xs text-gray-500">Plano {profile.plan}</p>
          </div>
          <form action={signOut}>
            <button
              type="submit"
              className="rounded-md p-1.5 text-gray-500 transition hover:bg-white/5 hover:text-white"
              title="Sair"
            >
              <LogOut size={16} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
