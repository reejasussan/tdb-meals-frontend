interface ErrorBannerProps {
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
}

export function ErrorBanner({
  message,
  onRetry,
  retryLabel = 'Retry',
}: ErrorBannerProps) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-xl border border-status-cancelled-border bg-status-cancelled-bg p-4 text-status-cancelled-text sm:flex-row sm:items-center sm:justify-between"
    >
      <p className="text-sm font-medium break-words">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-lg bg-status-cancelled-text px-4 py-2 text-sm font-semibold text-white transition-colors hover:opacity-90"
        >
          {retryLabel}
        </button>
      )}
    </div>
  );
}
