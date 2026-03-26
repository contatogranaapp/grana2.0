'use client';

import { SidebarContent } from './sidebar';
import { MobileNav } from './mobile-nav';

export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen">
      {/* Sidebar — desktop */}
      <aside className="hidden lg:flex lg:w-60 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[rgba(0,232,122,0.12)] bg-[#111810] p-4">
        <SidebarContent />
      </aside>

      {/* Main */}
      <div className="flex flex-1 flex-col lg:pl-60">
        <MobileNav />
        <main className="flex-1 p-4 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
