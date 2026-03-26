import { redirect } from 'next/navigation';
import { getProfile } from '@/actions/settings';
import { SettingsView } from '@/components/dashboard/settings/settings-view';

export const metadata = { title: 'Configurações | Grana.AI' };

export default async function SettingsPage() {
  const profile = await getProfile();
  if (!profile) redirect('/login');

  return (
    <>
      <div className="mb-6">
        <h1 className="font-syne text-2xl font-bold text-white">Configurações</h1>
        <p className="mt-1 font-dm text-sm text-gray-400">Gerencie sua conta e preferências</p>
      </div>
      <div className="max-w-2xl">
        <SettingsView profile={profile} />
      </div>
    </>
  );
}
