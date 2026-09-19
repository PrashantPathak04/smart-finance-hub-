export function StatCard({ label, value, change, tone = 'blue' }) {
  const colors = {
    blue: 'bg-blue-50 text-blue-700',
    green: 'bg-emerald-50 text-emerald-700',
    amber: 'bg-amber-50 text-amber-700',
    red: 'bg-rose-50 text-rose-700',
  };

  return (
    <div className="card p-4 sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm text-slate-500">{label}</p>
          <h3 className="mt-2 text-2xl font-bold">{value}</h3>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${colors[tone]}`}>
          {change}
        </span>
      </div>
    </div>
  );
}
