import { AppLayout } from '@/components/Layout';
import { SectionHeader } from '@/components/SectionHeader';
import { useMemo, useState } from 'react';

const loanStatus = ['Pending', 'Approved', 'Disbursed', 'Active', 'Closed'];

const repaymentSchedule = [
  { month: 'Mar 2026', principal: 16000, interest: 4200, balance: 184000 },
  { month: 'Apr 2026', principal: 16500, interest: 4100, balance: 167500 },
  { month: 'May 2026', principal: 17100, interest: 3980, balance: 150400 },
  { month: 'Jun 2026', principal: 17800, interest: 3810, balance: 132600 },
  { month: 'Jul 2026', principal: 18350, interest: 3650, balance: 114250 },
];

export default function LoansPage() {
  const [amount, setAmount] = useState(500000);
  const [tenure, setTenure] = useState(36);
  const [rate, setRate] = useState(9.5);

  const emi = useMemo(() => {
    const principal = amount;
    const monthlyRate = rate / (100 * 12);
    const months = tenure;
    const payment =
      (principal * monthlyRate * Math.pow(1 + monthlyRate, months)) /
      (Math.pow(1 + monthlyRate, months) - 1);
    return Math.round(payment);
  }, [amount, tenure, rate]);

  return (
    <AppLayout title="Loan Processing">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="space-y-6">
          <div className="card p-5">
            <SectionHeader title="Loan application" />
            <form className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Loan amount</label>
                <input type="number" defaultValue={500000} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Tenure</label>
                <input type="number" defaultValue={36} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Monthly income</label>
                <input type="number" defaultValue={120000} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">Collateral</label>
                <select defaultValue="property" className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <option value="property">Residential property</option>
                  <option value="vehicle">Vehicle</option>
                  <option value="invoice">Invoice receivables</option>
                </select>
              </div>
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-slate-700">Documents</label>
                <input type="file" multiple className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-6" />
              </div>
              <div className="md:col-span-2">
                <button type="button" className="w-full rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white">Submit application</button>
              </div>
            </form>
          </div>

          <div className="card p-5">
            <SectionHeader title="Loan status tracker" />
            <div className="grid gap-3 sm:grid-cols-5">
              {loanStatus.map((status, index) => (
                <div key={status} className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-center">
                  <div className={`mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full ${index <= 2 ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                    {index + 1}
                  </div>
                  <div className={`text-xs font-semibold ${index <= 2 ? 'text-brand-700' : 'text-slate-500'}`}>{status}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card p-5">
            <SectionHeader title="EMI calculator" />
            <div className="space-y-5">
              <div>
                <div className="mb-2 flex justify-between text-sm text-slate-600"><span>Loan amount</span><span>₹{amount.toLocaleString('en-IN')}</span></div>
                <input type="range" min="50000" max="2000000" step="5000" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <div className="mb-2 flex justify-between text-sm text-slate-600"><span>Tenure</span><span>{tenure} months</span></div>
                <input type="range" min="12" max="120" step="1" value={tenure} onChange={(e) => setTenure(Number(e.target.value))} className="w-full" />
              </div>
              <div>
                <div className="mb-2 flex justify-between text-sm text-slate-600"><span>Interest rate</span><span>{rate.toFixed(1)}%</span></div>
                <input type="range" min="4" max="18" step="0.5" value={rate} onChange={(e) => setRate(Number(e.target.value))} className="w-full" />
              </div>

              <div className="rounded-2xl bg-gradient-to-r from-brand-600 to-mint-500 p-4 text-white">
                <div className="text-sm text-blue-100">Estimated EMI</div>
                <div className="mt-2 text-3xl font-bold">₹{emi.toLocaleString('en-IN')}</div>
                <div className="mt-2 text-sm text-blue-100">For 36 months at 9.5% annual rate</div>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <SectionHeader title="Repayment schedule" />
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-slate-500">
                  <tr>
                    <th className="pb-3">Month</th>
                    <th className="pb-3">Principal</th>
                    <th className="pb-3">Interest</th>
                    <th className="pb-3">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {repaymentSchedule.map((row) => (
                    <tr key={row.month} className="border-t border-slate-200">
                      <td className="py-3 pr-4 font-medium text-slate-700">{row.month}</td>
                      <td className="py-3 pr-4">₹{row.principal.toLocaleString('en-IN')}</td>
                      <td className="py-3 pr-4">₹{row.interest.toLocaleString('en-IN')}</td>
                      <td className="py-3">₹{row.balance.toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
