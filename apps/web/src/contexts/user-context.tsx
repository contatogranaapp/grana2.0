'use client';

import { createContext, useContext } from 'react';
import type { User } from '@supabase/supabase-js';

interface Profile {
  id: string;
  name: string;
  phone: string | null;
  whatsapp_verified: boolean;
  plan: string;
  plan_expires_at: string | null;
  notification_preferences: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

interface UserContextValue {
  user: User;
  profile: Profile;
}

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({
  user,
  profile,
  children,
}: UserContextValue & { children: React.ReactNode }) {
  return (
    <UserContext.Provider value={{ user, profile }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUserContext() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUserContext must be used within UserProvider');
  return ctx;
}
