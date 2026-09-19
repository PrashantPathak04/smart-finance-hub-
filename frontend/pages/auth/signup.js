import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: '', email: '', password: '', company: '' });

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    router.push('/dashboard');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-4xl overflow-hidden rounded-3xl bg-white shadow-soft">
        <div className="grid gap-0 md:grid-cols-2">
          <div className="bg-gradient-to-br from-mint-600 to-brand-600 p-8 text-white md:p-12">
            <div className="mb-10 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-xl font-bold">C</div>
              <div>
                <div className="text-2xl font-bold">CrediAI</div>
                <div className="text-sm text-emerald-100">New account setup</div>
              </div>
            </div>
            <h1 className="text-3xl font-bold">Build your financial edge.</h1>
            <p className="mt-4 max-w-sm text-emerald-50">
              Open your secure account to access AI-powered credit insights, smarter borrowing, and proactive fraud protection.
            </p>
          </div>

          <div className="p-8 md:p-12">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400">Register</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">Create an account</h2>

            <form onSubmit={handleSubmit} className="mt-8 space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Full name</label>
                <input name="name" value={form.name} onChange={handleChange} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="Aisha Khan" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Email</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="name@credi.ai" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Company</label>
                <input name="company" value={form.company} onChange={handleChange} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="BluePeak Capital" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Password</label>
                <input name="password" type="password" value={form.password} onChange={handleChange} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="••••••••" />
              </div>

              <button type="submit" className="w-full rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white">
                Create account
              </button>

              <button type="button" className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold text-slate-700">
                Continue with Google
              </button>

              <p className="text-center text-sm text-slate-600">
                Already registered? <Link href="/auth/login" className="font-semibold text-brand-600">Sign in</Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
