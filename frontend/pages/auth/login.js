import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { useAppContext } from '@/context/AppContext';

export default function LoginPage() {
  const router = useRouter();
  const { login, user, authReady, authError } = useAppContext();
  const [form, setForm] = useState({ email: '', password: '' });
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (authReady && user) {
      const requestedPath = typeof router.query.next === 'string' ? router.query.next : '';
      const nextPath = requestedPath.startsWith('/') && !requestedPath.startsWith('//')
        ? requestedPath
        : '/dashboard';
      router.replace(nextPath);
    }
  }, [authReady, user, router]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ ...form, rememberMe });
      const requestedPath = typeof router.query.next === 'string' ? router.query.next : '';
      const nextPath = requestedPath.startsWith('/') && !requestedPath.startsWith('//')
        ? requestedPath
        : '/dashboard';
      router.replace(nextPath);
    } catch (loginError) {
      setError(loginError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-soft lg:grid-cols-2">
        <div className="bg-gradient-to-br from-brand-700 to-brand-500 p-8 text-white md:p-12">
          <div className="mb-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-xl font-bold">C</div>
            <div>
              <div className="text-2xl font-bold">CrediAI</div>
              <div className="text-sm text-blue-100">Secure banking intelligence</div>
            </div>
          </div>

          <h1 className="text-3xl font-bold leading-tight">Welcome back.</h1>
          <p className="mt-4 max-w-sm text-blue-100">
            Sign in to review your credits, track transactions, and get AI-powered financial guidance.
          </p>

          <div className="mt-10 space-y-4 text-sm text-blue-100">
            <div className="flex items-center gap-3"><span>✓</span> Smart fraud monitoring</div>
            <div className="flex items-center gap-3"><span>✓</span> Real-time portfolio insights</div>
            <div className="flex items-center gap-3"><span>✓</span> Secure JWT authentication</div>
          </div>
        </div>

        <div className="p-8 md:p-12">
          <div className="mb-8">
            <p className="text-sm font-medium uppercase tracking-[0.2em] text-slate-400">Sign in</p>
            <h2 className="mt-2 text-3xl font-bold text-slate-900">Access your account</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">Email</label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={form.email}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                placeholder="name@credi.ai"
              />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                value={form.password}
                onChange={handleChange}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                placeholder="••••••••"
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(event) => setRememberMe(event.target.checked)}
                /> Remember me
              </label>
              <Link href="/auth/forgot-password" className="font-medium text-brand-600">Forgot password?</Link>
            </div>

            {(error || authError) && (
              <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error || authError}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white shadow-soft transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>

            <p className="text-center text-sm text-slate-600">
              Don’t have an account? <Link href="/auth/signup" className="font-semibold text-brand-600">Create one</Link>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
