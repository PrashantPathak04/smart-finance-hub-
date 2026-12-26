import Link from 'next/link';

export default function ForgotPasswordPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-soft">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-100 text-2xl text-brand-700">🔐</div>
          <h1 className="text-3xl font-bold text-slate-900">Password reset unavailable</h1>
          <p className="mt-3 text-sm text-slate-500">
            Password reset is not configured for this application yet. Contact the administrator if you need help.
          </p>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Back to <Link href="/auth/login" className="font-semibold text-brand-600">Login</Link>
        </p>
      </div>
    </div>
  );
}
