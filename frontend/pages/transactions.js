import { AppLayout } from '@/components/Layout';
import { SectionHeader } from '@/components/SectionHeader';
import { useState } from 'react';

const transactions = [
  { id: 'TXN-2048', date: '2026-09-16', category: 'Food', amount: -1240, merchant: 'Brew & Beans' },
  { id: 'TXN-2049', date: '2026-09-15', category: 'Salary', amount: 125000, merchant: 'NorthPeak Studio' },
  { id: 'TXN-2050', date: '2026-09-14', category: 'Travel', amount: -4800, merchant: 'Airline Booking' },
  { id: 'TXN-2051', date: '2026-09-12', category: 'Transfer', amount: -25000, merchant: 'Savings Transfer' },
  { id: 'TXN-2052', date: '2026-09-09', category: 'Shopping', amount: -9800, merchant: 'UrbanCart' },
  { id: 'TXN-2053', date: '2026-09-07', category: 'Dividend', amount: 5200, merchant: 'Portfolio Yield' },
];

export default function TransactionsPage() {
  const [category, setCategory] = useState('all');
  const [amountFilter, setAmountFilter] = useState('all');

  const filteredTransactions = transactions.filter((txn) => {
    const matchesCategory = category === 'all' || txn.category === category;
    const matchesAmount =
      amountFilter === 'all' ||
      (amountFilter === 'positive' && txn.amount > 0) ||
      (amountFilter === 'negative' && txn.amount < 0);
    return matchesCategory && matchesAmount;
  });

  const exportCSV = () => {
    const rows = [
      ['ID', 'Date', 'Category', 'Merchant', 'Amount'],
      ...transactions.map((txn) => [txn.id, txn.date, txn.category, txn.merchant, txn.amount]),
    ];
    const csv = rows.map((row) => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'transactions.csv');
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppLayout title="Transactions">
      <div className="card p-5">
        <SectionHeader
          title="Transaction history"
          action={
            <div className="flex gap-2">
              <button className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700">Export Excel</button>
              <button onClick={exportCSV} className="rounded-xl bg-brand-600 px-3 py-2 text-sm font-medium text-white">Export CSV</button>
            </div>
          }
        />

        <div className="mb-5 grid gap-3 md:grid-cols-3">
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <option value="all">All categories</option>
            <option value="Food">Food</option>
            <option value="Salary">Salary</option>
            <option value="Travel">Travel</option>
            <option value="Transfer">Transfer</option>
            <option value="Shopping">Shopping</option>
          </select>
          <select value={amountFilter} onChange={(e) => setAmountFilter(e.target.value)} className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
            <option value="all">All amounts</option>
            <option value="positive">Credits</option>
            <option value="negative">Debits</option>
          </select>
          <input type="date" className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3" />
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="pb-3">ID</th>
                <th className="pb-3">Date</th>
                <th className="pb-3">Category</th>
                <th className="pb-3">Merchant</th>
                <th className="pb-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransactions.map((txn) => (
                <tr key={txn.id} className="border-t border-slate-200">
                  <td className="py-3 font-medium text-slate-700">{txn.id}</td>
                  <td className="py-3">{txn.date}</td>
                  <td className="py-3"><span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{txn.category}</span></td>
                  <td className="py-3">{txn.merchant}</td>
                  <td className={`py-3 text-right font-semibold ${txn.amount > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                    {txn.amount > 0 ? '+' : '-'}₹{Math.abs(txn.amount).toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </AppLayout>
  );
}
