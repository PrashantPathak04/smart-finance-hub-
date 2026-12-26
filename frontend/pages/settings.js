import { AppLayout } from '@/components/Layout';
import { SectionHeader } from '@/components/SectionHeader';
import { useAppContext } from '@/context/AppContext';

export default function SettingsPage() {
  const { user, theme, setTheme } = useAppContext();
  const fullName = user?.full_name || '';
  const avatar = fullName
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <AppLayout title="Settings">
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="card p-5">
          <SectionHeader title="Profile management" />
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-600 text-xl font-bold text-white">{avatar}</div>
              <div>
                <div className="text-lg font-bold">{fullName || user?.email}</div>
                <div className="text-sm text-slate-500">{user?.email}</div>
              </div>
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Full name</label>
              <input value={fullName} readOnly className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" />
            </div>
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
              <input value={user?.email || ''} readOnly className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" />
            </div>
            <p className="text-sm text-slate-500">Profile updates are not available yet.</p>
          </div>
        </div>

        <div className="card p-5">
          <SectionHeader title="Preferences" />
          <div className="space-y-5">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <div className="font-medium text-slate-800">Email alerts</div>
                <div className="text-sm text-slate-500">Loan, spending, and fraud notifications</div>
              </div>
              <input type="checkbox" defaultChecked className="h-5 w-5" />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <div className="font-medium text-slate-800">SMS updates</div>
                <div className="text-sm text-slate-500">Critical account activity</div>
              </div>
              <input type="checkbox" defaultChecked className="h-5 w-5" />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-4">
              <div>
                <div className="font-medium text-slate-800">Dark mode</div>
                <div className="text-sm text-slate-500">Toggle the visual theme</div>
              </div>
              <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')} className="rounded-full bg-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700">
                {theme === 'light' ? 'Enable' : 'Disable'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
