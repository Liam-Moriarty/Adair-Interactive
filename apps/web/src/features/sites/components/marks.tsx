import { cn } from '@/lib/utils';
import type { CheckKey, CheckStatus } from '@/lib/data/types';
import type { SiteState } from '../logic';

export const CHECK_LABELS: Record<CheckKey, string> = {
  diagram: 'Evacuation diagram',
  manual: 'Emergency manual',
  training: 'Training',
};

export const STATE_LABELS: Record<SiteState, string> = {
  complete: 'Complete',
  incomplete: 'Incomplete',
  'no-data': 'No data',
};

type StatusMarkProps = {
  status: CheckStatus | null;
  /** What the mark means, for screen readers. Empty when a visible word
   * beside the mark already says it. */
  label: string;
  size?: 16 | 20;
  className?: string;
};

/** One check's mark: a ticked ring (met), a filled orange disc (missing) or a
 * dashed ring (no data). Three shapes, so colour is never the only signal. */
export function StatusMark({
  status,
  label,
  size = 20,
  className,
}: StatusMarkProps) {
  const a11y = label
    ? { role: 'img' as const, 'aria-label': label }
    : { 'aria-hidden': true as const };
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 20 20',
    className: cn('shrink-0', className),
    ...a11y,
  };

  if (status === 'met') {
    return (
      <svg {...common} data-status="met">
        <circle
          cx="10"
          cy="10"
          r="9"
          fill="none"
          className="stroke-positive"
          strokeWidth="1.75"
        />
        <path
          d="M6 10.4l2.7 2.7 5.4-5.8"
          fill="none"
          className="stroke-positive"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (status === 'missing') {
    return (
      <svg {...common} data-status="missing">
        <circle cx="10" cy="10" r="10" className="fill-attention" />
        <path
          d="M10 5.2v5.8"
          className="stroke-foreground"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <circle cx="10" cy="14.4" r="1.25" className="fill-foreground" />
      </svg>
    );
  }
  return (
    <svg {...common} data-status="no-data">
      <circle
        cx="10"
        cy="10"
        r="9"
        fill="none"
        className="stroke-ink-subtle"
        strokeWidth="1.75"
        strokeDasharray="3.2 3.2"
      />
    </svg>
  );
}

const BADGE_STYLES: Record<SiteState, string> = {
  complete: 'bg-positive-soft text-positive',
  incomplete: 'bg-attention-soft text-attention-ink',
  'no-data': 'bg-muted text-muted-foreground',
};

/** A whole site's state in a word, with a line icon in the text colour. */
export function StateBadge({ state }: { state: SiteState }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-sm px-2 py-0.5 text-sm font-medium whitespace-nowrap',
        BADGE_STYLES[state]
      )}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 20 20"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle
          cx="10"
          cy="10"
          r="8"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeDasharray={state === 'no-data' ? '3 3' : undefined}
        />
        {state === 'complete' && (
          <path
            d="M6.4 10.3l2.5 2.5 4.8-5.2"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {state === 'incomplete' && (
          <>
            <path
              d="M10 6v4.6"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
            <circle cx="10" cy="13.6" r="1" fill="currentColor" />
          </>
        )}
      </svg>
      {STATE_LABELS[state]}
    </span>
  );
}
