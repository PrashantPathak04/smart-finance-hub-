import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { useAppContext } from '@/context/AppContext';

const navItems = [
  { label: 'Dashboard', href: '/dashboard', icon: '▣' },
  { label: 'Loans', href: '/loans', icon: '◫' },
  { label: 'Transactions', href: '/transactions', icon: '⇄' },
  { label: 'Expenses', href: '/expenses', icon: '↥' },
  { label: 'AI Advisor', href: '/ai-advisor', icon: '✦' },
  { label: 'Settings', href: '/settings', icon: '⚙' },
];

export function AppLayout({ children, title = 'CrediAI' }) {
  const router = useRouter();
  const { user, theme, setTheme, authReady, logout } = useAppContext();

  useEffect(() => {
    if (authReady && !user) {
      router.replace({ pathname: '/auth/login', query: { next: router.asPath } });
    }
  }, [authReady, user, router]);

  if (!authReady || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600">
        Checking your session…
      </div>
    );
  }

  const displayName = user.full_name || user.email;
  const avatar = displayName
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-900 text-slate-100' : 'bg-slate-50 text-slate-900'}`}>
      <div className="flex min-h-screen">
        <aside className={`${theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-800'} hidden w-72 border-r border-slate-200 p-6 md:flex md:flex-col`}>
          <div className="mb-8 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-600 to-mint-500 font-bold text-white shadow-soft">
              C
            </div>
            <div>
              <div className="text-xl font-bold">CrediAI</div>
              <div className="text-xs text-slate-400">Smart Finance</div>
            </div>
          </div>

          <nav className="space-y-2">
            {navItems.map((item) => {
              const active = router.pathname === item.href;
              return (
                <Link key={item.label} href={item.href}>
                  <div
                    className={`flex cursor-pointer items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                      active
                        ? 'bg-brand-600 text-white shadow-soft'
                        : theme === 'dark'
                          ? 'text-slate-300 hover:bg-slate-800'
                          : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <span>{item.icon}</span>
                    {item.label}
                  </div>
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto rounded-2xl bg-gradient-to-br from-brand-600 to-mint-500 p-4 text-white shadow-soft">
            <div className="text-xs uppercase tracking-[0.2em] text-blue-100">AI Score</div>
            <div className="mt-3 text-3xl font-bold">742</div>
            <div className="mt-2 text-sm text-blue-100">Strong profile and low default probability.</div>
          </div>
        </aside>

        <main className="flex-1">
          <header className={`${theme === 'dark' ? 'border-slate-800 bg-slate-900/80' : 'border-slate-200 bg-white/80'} sticky top-0 z-30 border-b backdrop-blur`}>
            <div className="flex items-center justify-between gap-4 px-4 py-4 md:px-6">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Overview</p>
                <h1 className="text-xl font-bold md:text-2xl">{title}</h1>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
                  className={`rounded-full px-3 py-2 text-sm font-medium ${
                    theme === 'dark' ? 'bg-slate-800 text-slate-100' : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {theme === 'dark' ? 'Light' : 'Dark'} mode
                </button>
                <button className="relative rounded-full bg-slate-100 p-2 text-slate-600">🔔 <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-red-500"></span></button>
                <div className="flex items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-2 py-1.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-xs font-semibold text-white">{avatar}</div>
                  <div className="hidden sm:block">
                      <div className="text-sm font-semibold">{displayName}</div>
                      <div className="text-[11px] text-slate-400">{user.is_admin ? 'Administrator' : user.email}</div>
                  </div>
                </div>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      router.replace('/auth/login');
                    }}
                    className="rounded-full border border-slate-200 px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100"
                  >
                    Sign out
                  </button>
              </div>
            </div>
          </header>

          <div className="p-4 md:p-6">{children}</div>
        </main>
      </div>
    </div>
  );
}
