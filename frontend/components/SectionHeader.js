export function SectionHeader({ title, action }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="text-lg font-bold text-slate-800">{title}</h2>
      {action && <div>{action}</div>}
    </div>
  );
}
