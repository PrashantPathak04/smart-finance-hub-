import { AppLayout } from '@/components/Layout';
import { StatCard } from '@/components/StatCard';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

const spendingData = [
  { month: 'Jan', spend: 2400, savings: 2000 },
  { month: 'Feb', spend: 2800, savings: 2200 },
  { month: 'Mar', spend: 2600, savings: 2800 },
  { month: 'Apr', spend: 3300, savings: 3000 },
  { month: 'May', spend: 3100, savings: 3500 },
  { month: 'Jun', spend: 4200, savings: 3900 },
];

const goals = [
  { name: 'Emergency Fund', progress: 72, amount: '₹7.2L', target: '₹10L' },
  { name: 'Home Downpayment', progress: 45, amount: '₹4.5L', target: '₹10L' },
  { name: 'Travel', progress: 60, amount: '₹1.8L', target: '₹3L' },
];

const scoreData = [
  { name: 'Healthy', value: 70 },
  { name: 'Moderate', value: 20 },
  { name: 'Watchlist', value: 10 },
];

const pieColors = ['#2563eb', '#10b981', '#e2e8f0'];

const fraudAlerts = [
  { merchant: 'Skyline Hotel', amount: '₹12,460', risk: 'High', time: '2 minutes ago' },
  { merchant: 'Corner Mart', amount: '₹2,300', risk: 'Medium', time: '18 minutes ago' },
  { merchant: 'QuickBuy', amount: '₹8,750', risk: 'Low', time: '52 minutes ago' },
];

export default function DashboardPage() {
  return (
    <AppLayout title="Dashboard">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Income" value="₹1.28L" change="+8.2%" tone="blue" />
        <StatCard label="Monthly Spend" value="₹48.2K" change="-3.1%" tone="green" />
        <StatCard label="Savings" value="₹31.5K" change="+14.7%" tone="amber" />
        <StatCard label="Credit Score" value="742" change="+18" tone="green" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_0.9fr]">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Spending trends</h2>
            <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">This quarter</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={spendingData}>
                <defs>
                  <linearGradient id="spendFill" x1="0" x2="0" y1="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#e2e8f0" strokeDasharray="5 5" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="spend" stroke="#2563eb" fill="url(#spendFill)" strokeWidth={3} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Credit score</h2>
            <span className="text-sm font-medium text-emerald-600">Healthy</span>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={scoreData} dataKey="value" innerRadius={55} outerRadius={90} paddingAngle={4}>
                  {scoreData.map((entry, index) => (
                    <Cell key={entry.name} fill={pieColors[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 text-center text-3xl font-bold text-slate-900">742</div>
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Savings goals</h2>
            <button className="rounded-lg bg-slate-100 px-3 py-1.5 text-sm font-medium text-slate-700">Add goal</button>
          </div>
          <div className="space-y-5">
            {goals.map((goal) => (
              <div key={goal.name}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700">{goal.name}</span>
                  <span className="text-slate-500">{goal.amount} / {goal.target}</span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-mint-500" style={{ width: `${goal.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Fraud alerts</h2>
            <span className="text-sm font-medium text-red-500">3 active</span>
          </div>
          <div className="space-y-3">
            {fraudAlerts.map((alert) => (
              <div key={alert.merchant} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-slate-800">{alert.merchant}</div>
                    <div className="text-xs text-slate-500">{alert.time}</div>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-[11px] font-semibold ${alert.risk === 'High' ? 'bg-red-100 text-red-700' : alert.risk === 'Medium' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {alert.risk}
                  </span>
                </div>
                <div className="mt-2 text-sm text-slate-600">Amount: <span className="font-semibold">{alert.amount}</span></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
