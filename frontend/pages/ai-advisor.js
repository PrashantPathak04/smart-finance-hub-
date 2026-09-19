import { AppLayout } from '@/components/Layout';
import { SectionHeader } from '@/components/SectionHeader';

const tips = [
  'Reduce discretionary spending by 12% to improve savings runway by 4 months.',
  'Your credit utilization is healthy. Consider consolidating a high-interest card balance.',
  'Auto-invest 10% of your salary into a diversified index fund to maximize long-term growth.',
];

const messages = [
  { from: 'ai', text: 'Based on your spending trend, you could save an extra ₹8,500 by reducing dining expenses.' },
  { from: 'user', text: 'What should I focus on this month?' },
  { from: 'ai', text: 'Prioritize emergency savings and accelerate your loan prepayment plan.' },
];

export default function AiAdvisorPage() {
  return (
    <AppLayout title="AI Advisor">
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <div className="card p-5">
          <SectionHeader title="AI assistant" />
          <div className="flex min-h-[420px] flex-col rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="space-y-3">
              {messages.map((message, index) => (
                <div key={index} className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm ${message.from === 'ai' ? 'bg-white text-slate-700' : 'ml-auto bg-brand-600 text-white'}`}>
                  {message.text}
                </div>
              ))}
            </div>

            <div className="mt-auto flex gap-3 pt-4">
              <input placeholder="Ask about spending, savings, or loan strategy..." className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3" />
              <button className="rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white">Send</button>
            </div>
          </div>
        </div>

        <div className="card p-5">
          <SectionHeader title="Personalized tips" />
          <div className="space-y-4">
            {tips.map((tip, index) => (
              <div key={index} className="rounded-xl border border-slate-200 bg-gradient-to-r from-brand-50 to-emerald-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-brand-700">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-xs text-white">{index + 1}</span>
                  Recommendation
                </div>
                <p className="text-sm text-slate-700">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
