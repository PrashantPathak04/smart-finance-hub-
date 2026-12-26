import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useAppContext } from '@/context/AppContext';

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAppContext();
  const [form, setForm] = useState({ full_name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await signup(form);
      router.replace('/dashboard');
    } catch (signupError) {
      setError(signupError.message);
    } finally {
      setSubmitting(false);
    }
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
                <label htmlFor="full_name" className="mb-2 block text-sm font-medium text-slate-700">Full name</label>
                <input id="full_name" name="full_name" autoComplete="name" required value={form.full_name} onChange={handleChange} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="Aisha Khan" />
              </div>
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">Email</label>
                <input id="email" name="email" type="email" autoComplete="email" required value={form.email} onChange={handleChange} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="name@credi.ai" />
              </div>
              <div>
                <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">Password</label>
                <input id="password" name="password" type="password" autoComplete="new-password" required value={form.password} onChange={handleChange} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" placeholder="••••••••" />
              </div>

              {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}

              <button type="submit" disabled={submitting} className="w-full rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60">
                {submitting ? 'Creating account…' : 'Create account'}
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
