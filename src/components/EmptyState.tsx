import type { ReactNode } from 'react';

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  hint?: string;
  action?: { label: string; onClick: () => void };
}

export function EmptyState({ icon, title, hint, action }: EmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center px-8 pb-16 text-center">
      <div className="grid size-12 place-items-center rounded-xl bg-accent-tint text-accent-strong" aria-hidden="true">
        {icon}
      </div>
      <p className="mt-4 text-[15px] font-semibold text-ink">{title}</p>
      {hint && <p className="mt-1 text-[13px] text-muted">{hint}</p>}
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className="nexo-transition mt-5 h-9 rounded-lg border border-line px-4 text-[13px] font-semibold text-ink hover:border-accent-soft hover:bg-hover"
        >
          {action.label}
        </button>
      )}
    </div>
  );
}
