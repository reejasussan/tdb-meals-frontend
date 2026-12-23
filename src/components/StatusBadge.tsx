export type StatusTone = 'success' | 'pending' | 'cancelled' | 'neutral';

interface StatusBadgeProps {
  tone: StatusTone;
  children: string;
}

const TONE_CLASSES: Record<StatusTone, string> = {
  success: 'border-status-success-border bg-status-success-bg text-status-success-text',
  pending: 'border-status-pending-border bg-status-pending-bg text-status-pending-text',
  cancelled: 'border-status-cancelled-border bg-status-cancelled-bg text-status-cancelled-text',
  neutral: 'border-border-subtle bg-input-bg text-text-muted',
};

export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TONE_CLASSES[tone]}`}
    >
      {children}
    </span>
  );
}
