import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => router.push('/auth/login'), 1200);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-soft">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-2xl text-brand-700">🔐</div>
          <h1 className="text-3xl font-bold text-slate-900">Reset password</h1>
          <p className="mt-3 text-sm text-slate-500">Enter your email to receive a secure reset link.</p>
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">Email address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-100"
                placeholder="name@credi.ai"
              />
            </div>

            <button type="submit" className="w-full rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white">
              Send reset link
            </button>
          </form>
        ) : (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
            Password reset instructions sent successfully. Redirecting to login...
          </div>
        )}

        <p className="mt-6 text-center text-sm text-slate-600">
          Back to <Link href="/auth/login" className="font-semibold text-brand-600">Login</Link>
        </p>
      </div>
    </div>
  );
}
