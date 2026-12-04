import { Check } from 'lucide-react';
import { formatDate } from '../utils/formatters';

const STAGES = [
  { key: 'applied', label: 'Applied' },
  { key: 'shortlisted', label: 'Shortlisted' },
  { key: 'interview', label: 'Interview' },
  { key: 'offered', label: 'Offer' },
];

export default function ApplicationPipeline({ status, appliedAt }) {
  const normalized = String(status || 'applied').toLowerCase();

  if (normalized === 'rejected' || normalized === 'withdrawn') {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#EAE4F2] bg-[#FAF9FC] px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 shrink-0 rounded-full ${
              normalized === 'rejected' ? 'bg-rose-500' : 'bg-[#645A72]'
            }`}
          />
          <span className="font-semibold capitalize text-[#1B1524]">
            Application {normalized}
          </span>
          <span className="text-[#645A72]">
            {normalized === 'rejected'
              ? '— Recruiter closed this candidacy.'
              : '— Withdrawn by candidate.'}
          </span>
        </div>
        {appliedAt && (
          <span className="text-[11px] font-medium text-[#645A72]">
            Applied {formatDate(appliedAt)}
          </span>
        )}
      </div>
    );
  }

  const activeIdx = Math.max(
    0,
    STAGES.findIndex((s) => s.key === normalized)
  );

  return (
    <div className="pt-1">
      <div className="flex items-center justify-between gap-1.5 sm:gap-2">
        {STAGES.map((stage, idx) => {
          const isCompleted = idx < activeIdx || (normalized === 'offered' && idx === 3);
          const isCurrent = idx === activeIdx && normalized !== 'offered';
          return (
            <div key={stage.key} className="flex flex-1 items-center">
              <div className="flex flex-col items-center gap-1.5">
                <span
                  className={`flex h-6 w-6 items-center justify-center rounded-full border text-[10px] font-bold transition ${
                    isCompleted
                      ? 'border-[#1B1524] bg-[#1B1524] text-white'
                      : isCurrent
                      ? 'border-[#1B1524] bg-[#EDE9FE] text-[#1B1524] ring-4 ring-[#EDE9FE]/70'
                      : 'border-[#EAE4F2] bg-white text-[#645A72]'
                  }`}
                >
                  {isCompleted ? <Check className="h-3 w-3" /> : idx + 1}
                </span>
                <span
                  className={`text-center text-[11px] font-semibold ${
                    isCompleted || isCurrent ? 'text-[#1B1524]' : 'text-[#645A72]/70'
                  }`}
                >
                  {stage.label}
                </span>
              </div>

              {idx < STAGES.length - 1 && (
                <div
                  className={`mx-1 mb-5 h-[2px] flex-1 rounded-full sm:mx-1.5 ${
                    idx < activeIdx ? 'bg-[#1B1524]' : 'bg-[#EAE4F2]'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
