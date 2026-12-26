import { useEffect, useState } from 'react';
import { AppLayout } from '@/components/Layout';
import { SectionHeader } from '@/components/SectionHeader';
import { useAppContext } from '@/context/AppContext';
import { api } from '@/services/api';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const numberFields = ['quantity', 'unit_price', 'line_total'];

function dateInputValue(value) {
  if (!value) return '';
  return String(value).slice(0, 10);
}

function formatAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount) ? amount.toFixed(2) : '—';
}

export default function ExpensesPage() {
  const { token } = useAppContext();
  const [savedExpenses, setSavedExpenses] = useState([]);
  const [drafts, setDrafts] = useState([]);
  const [file, setFile] = useState(null);
  const [loadingExpenses, setLoadingExpenses] = useState(true);
  const [extracting, setExtracting] = useState(false);
  const [savingDraft, setSavingDraft] = useState(null);
  const [listError, setListError] = useState('');
  const [actionError, setActionError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    if (!token) return undefined;

    setLoadingExpenses(true);
    api.expenses.list(token)
      .then((expenses) => {
        if (active) setSavedExpenses(expenses);
      })
      .catch((error) => {
        if (active) setListError(error.message);
      })
      .finally(() => {
        if (active) setLoadingExpenses(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  const handleExtract = async (event) => {
    event.preventDefault();
    if (!file) {
      setActionError('Choose a PDF, JPG, JPEG, or PNG file first.');
      return;
    }
    if (file.size > MAX_FILE_SIZE) {
      setActionError('The selected file is larger than 10 MB.');
      return;
    }

    setActionError('');
    setNotice('');
    setDrafts([]);
    setExtracting(true);
    try {
      const result = await api.expenses.extract(file, token);
      setDrafts(result.expenses || []);
      if (!result.expenses?.length) {
        setNotice('No expense drafts were found. Try a clearer image or another document.');
      }
    } catch (error) {
      setActionError(error.message);
    } finally {
      setExtracting(false);
    }
  };

  const updateDraft = (draftIndex, field, value) => {
    setDrafts((previous) =>
      previous.map((draft, index) =>
        index === draftIndex ? { ...draft, [field]: value } : draft
      )
    );
  };

  const updateItem = (draftIndex, itemIndex, field, value) => {
    setDrafts((previous) =>
      previous.map((draft, index) =>
        index === draftIndex
          ? {
              ...draft,
              items: draft.items.map((item, currentItemIndex) =>
                currentItemIndex === itemIndex ? { ...item, [field]: value } : item
              ),
            }
          : draft
      )
    );
  };

  const confirmDraft = async (draftIndex) => {
    const draft = drafts[draftIndex];
    const expenseDateValue = dateInputValue(draft.expense_date);
    const parsedExpenseDate = new Date(`${expenseDateValue}T00:00:00Z`);
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(expenseDateValue) ||
      Number.isNaN(parsedExpenseDate.valueOf()) ||
      parsedExpenseDate.toISOString().slice(0, 10) !== expenseDateValue
    ) {
      setActionError('Enter the bill date before saving.');
      return;
    }
    if (draft.amount === null || draft.amount === undefined || draft.amount === '' || !Number.isFinite(Number(draft.amount))) {
      setActionError('Enter a valid total amount before saving.');
      return;
    }

    const items = draft.items.map((item) => {
      const missingField = numberFields.find(
        (field) => item[field] === null || item[field] === undefined || item[field] === ''
      );
      if (missingField || !item.name?.trim()) return null;

      const values = Object.fromEntries(
        numberFields.map((field) => [field, Number(item[field])])
      );
      if (Object.values(values).some((value) => !Number.isFinite(value))) return null;
      return { ...item, ...values };
    });

    if (items.some((item) => item === null)) {
      setActionError('Complete each item name, quantity, unit price, and line total before saving.');
      return;
    }

    const confirmedExpense = {
      amount: Number(draft.amount),
      expense_date: `${expenseDateValue}T00:00:00`,
      merchant: draft.merchant || null,
      category: draft.category || null,
      description: draft.description || null,
      items,
    };

    setActionError('');
    setNotice('');
    setSavingDraft(draftIndex);
    try {
      const saved = await api.expenses.confirm(confirmedExpense, token);
      setSavedExpenses((previous) => [saved, ...previous]);
      setDrafts((previous) => previous.filter((_, index) => index !== draftIndex));
      setNotice('Expense confirmed and saved.');
    } catch (error) {
      setActionError(error.message);
    } finally {
      setSavingDraft(null);
    }
  };

  return (
    <AppLayout title="Expense tracker">
      <div className="space-y-6">
        <section className="card p-5 md:p-6">
          <SectionHeader title="Upload a bill or statement" />
          <p className="mb-5 text-sm text-slate-500">
            The vision model reads the PDF or image and creates a draft. Review and edit every value,
            then confirm to save it. Files are processed for extraction and are not saved.
          </p>
          <form onSubmit={handleExtract} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label htmlFor="expense-file" className="mb-2 block text-sm font-medium text-slate-700">
                Document (up to 10 MB)
              </label>
              <input
                id="expense-file"
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                onChange={(event) => setFile(event.target.files?.[0] || null)}
                className="block w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={extracting}
              className="rounded-xl bg-brand-600 px-5 py-3 font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {extracting ? 'Extracting…' : 'Extract draft'}
            </button>
          </form>
          {actionError && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{actionError}</p>}
          {notice && <p role="status" className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">{notice}</p>}
        </section>

        {drafts.map((draft, draftIndex) => (
          <section key={`${draftIndex}-${draft.merchant || 'draft'}`} className="card p-5 md:p-6">
            <SectionHeader title={`Review draft ${draftIndex + 1}`} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-sm font-medium text-slate-700">
                Total amount
                <input
                  type="number"
                  step="0.01"
                  value={draft.amount ?? ''}
                  onChange={(event) => updateDraft(draftIndex, 'amount', event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Date
                <input
                  type="date"
                  value={dateInputValue(draft.expense_date)}
                  onChange={(event) => updateDraft(draftIndex, 'expense_date', event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Merchant
                <input
                  value={draft.merchant || ''}
                  onChange={(event) => updateDraft(draftIndex, 'merchant', event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Category
                <input
                  value={draft.category || ''}
                  onChange={(event) => updateDraft(draftIndex, 'category', event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                />
              </label>
              <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                Description
                <input
                  value={draft.description || ''}
                  onChange={(event) => updateDraft(draftIndex, 'description', event.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5"
                />
              </label>
            </div>

            <div className="mt-6">
              <h3 className="mb-3 font-semibold text-slate-800">Items</h3>
              {draft.items.length === 0 ? (
                <p className="text-sm text-slate-500">No item rows were extracted for this expense.</p>
              ) : (
                <div className="space-y-4">
                  {draft.items.map((item, itemIndex) => (
                    <div key={itemIndex} className="grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-2 lg:grid-cols-5">
                      <label className="text-xs font-medium text-slate-600">
                        Item name
                        <input value={item.name || ''} onChange={(event) => updateItem(draftIndex, itemIndex, 'name', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                      </label>
                      <label className="text-xs font-medium text-slate-600">
                        Quantity
                        <input type="number" step="any" value={item.quantity ?? ''} onChange={(event) => updateItem(draftIndex, itemIndex, 'quantity', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                      </label>
                      <label className="text-xs font-medium text-slate-600">
                        Unit price
                        <input type="number" step="0.01" value={item.unit_price ?? ''} onChange={(event) => updateItem(draftIndex, itemIndex, 'unit_price', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                      </label>
                      <label className="text-xs font-medium text-slate-600">
                        Line total
                        <input type="number" step="0.01" value={item.line_total ?? ''} onChange={(event) => updateItem(draftIndex, itemIndex, 'line_total', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                      </label>
                      <label className="text-xs font-medium text-slate-600">
                        Category
                        <input value={item.category || ''} onChange={(event) => updateItem(draftIndex, itemIndex, 'category', event.target.value)} className="mt-1.5 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm" />
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => confirmDraft(draftIndex)}
                disabled={savingDraft !== null}
                className="rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {savingDraft === draftIndex ? 'Saving…' : 'Confirm and save'}
              </button>
            </div>
          </section>
        ))}

        <section className="card p-5 md:p-6">
          <SectionHeader title="Saved expenses" />
          {listError && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">{listError}</p>}
          {loadingExpenses ? (
            <p className="text-sm text-slate-500">Loading expenses…</p>
          ) : savedExpenses.length === 0 ? (
            <p className="text-sm text-slate-500">No expenses saved yet.</p>
          ) : (
            <div className="space-y-3">
              {savedExpenses.map((expense) => (
                <article key={expense.id} className="rounded-xl border border-slate-200 p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold text-slate-800">{expense.merchant || 'Expense'}</h3>
                      <p className="text-sm text-slate-500">
                        {dateInputValue(expense.expense_date)}{expense.category ? ` · ${expense.category}` : ''}
                      </p>
                    </div>
                    <span className="font-semibold text-slate-900">{formatAmount(expense.amount)}</span>
                  </div>
                  {expense.items?.length > 0 && (
                    <ul className="mt-3 divide-y divide-slate-100 text-sm text-slate-600">
                      {expense.items.map((item) => (
                        <li key={item.id} className="flex justify-between gap-4 py-2">
                          <span>{item.name} × {item.quantity}</span>
                          <span>{formatAmount(item.line_total)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </AppLayout>
  );
}
