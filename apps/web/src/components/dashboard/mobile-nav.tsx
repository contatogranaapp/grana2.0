'use client';

import { useState } from 'react';
import { Menu } from 'lucide-react';
import { Sheet, SheetTrigger, SheetContent } from '@/components/ui/sheet';
import { SidebarContent } from './sidebar';
import { ThemeToggle } from '@/components/theme-toggle';

export function MobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center gap-3 border-b border-[rgba(0,232,122,0.12)] bg-[#111810] px-4 py-3 lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button className="rounded-md p-2 text-gray-400 transition hover:bg-white/5 hover:text-white">
            <Menu size={22} />
          </button>
        </SheetTrigger>
        <SheetContent>
          <SidebarContent onNavigate={() => setOpen(false)} />
        </SheetContent>
      </Sheet>
      <span className="flex-1 font-syne text-lg font-bold text-white">
        Grana<span className="text-emerald-400">.AI</span>
      </span>
      <ThemeToggle />
    </div>
  );
}
