import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-brand-700 via-brand-600 to-mint-500 p-6">
      <div className="w-full max-w-5xl overflow-hidden rounded-3xl bg-white/10 shadow-2xl backdrop-blur-md">
        <div className="grid gap-0 md:grid-cols-2">
          <div className="p-8 text-white md:p-12">
            <div className="mb-8 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-2xl font-bold">C</div>
              <div>
                <div className="text-2xl font-bold">CrediAI</div>
                <div className="text-sm text-blue-100">AI-powered finance intelligence</div>
              </div>
            </div>

            <h1 className="text-4xl font-bold leading-tight md:text-5xl">Smarter lending. Safer spending. Better growth.</h1>
            <p className="mt-5 max-w-md text-base text-blue-100">
              Monitor cash flow, detect fraud early, optimize loan decisions, and generate personalized financial guidance with AI.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/auth/login" className="rounded-xl bg-white px-5 py-3 font-semibold text-brand-700 transition hover:bg-blue-50">
                Login
              </Link>
              <Link href="/dashboard" className="rounded-xl border border-white/40 bg-white/10 px-5 py-3 font-semibold text-white transition hover:bg-white/20">
                View Dashboard
              </Link>
            </div>
          </div>

          <div className="bg-white p-8 md:p-12">
            <div className="rounded-2xl bg-slate-50 p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Portfolio Health</p>
                  <h2 className="text-3xl font-bold text-slate-900">89%</h2>
                </div>
                <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700">+12.4%</span>
              </div>

              <div className="space-y-4">
                {[
                  { label: 'Savings rate', value: '24.8%' },
                  { label: 'Credit score', value: '742' },
                  { label: 'Fraud alerts', value: '03' },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-slate-200 bg-white p-3">
                    <div className="flex items-center justify-between text-sm text-slate-500">
                      <span>{item.label}</span>
                      <span className="font-semibold text-slate-800">{item.value}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
