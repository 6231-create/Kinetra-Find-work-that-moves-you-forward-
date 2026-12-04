const STYLES = {
  applied: { pill: 'bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]', dot: 'bg-[#0284C7]' },
  shortlisted: { pill: 'bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE]', dot: 'bg-[#7C3AED]' },
  interview: { pill: 'bg-[#FCE7F3] text-[#BE185D] border-[#FBCFE8]', dot: 'bg-[#DB2777]' },
  offered: { pill: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]', dot: 'bg-[#16A34A]' },
  rejected: { pill: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  withdrawn: { pill: 'bg-stone-100 text-[#645A72] border-stone-200', dot: 'bg-[#645A72]' },
  published: { pill: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]', dot: 'bg-[#16A34A]' },
  draft: { pill: 'bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE]', dot: 'bg-[#7C3AED]' },
  closed: { pill: 'bg-[#E0F2FE] text-[#0369A1] border-[#BAE6FD]', dot: 'bg-[#0284C7]' },
  removed: { pill: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  verified: { pill: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]', dot: 'bg-[#16A34A]' },
  pending: { pill: 'bg-[#FCE7F3] text-[#BE185D] border-[#FBCFE8]', dot: 'bg-[#DB2777]' },
  open: { pill: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' },
  resolved: { pill: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]', dot: 'bg-[#16A34A]' },
  dismissed: { pill: 'bg-stone-100 text-[#645A72] border-stone-200', dot: 'bg-[#645A72]' },
};

export default function StatusBadge({ status }) {
  const key = String(status || '').toLowerCase();
  const style = STYLES[key] || {
    pill: 'bg-[#FAF9FC] text-[#645A72] border-[#EAE4F2]',
    dot: 'bg-[#1B1524]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold capitalize ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
      {status}
    </span>
  );
}
