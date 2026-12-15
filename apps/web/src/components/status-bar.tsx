import { cn } from '@/libs/utils';

/**
 * Editor-style status strip shown along the bottom of a workspace frame:
 * format and direction on the left, document metrics and state on the right.
 * `tone="error"` tints the strip so a failure is visible without opening a pane.
 */
export const StatusBar = ({
  left,
  right,
  tone = 'default',
  className,
}: {
  left?: React.ReactNode;
  right?: React.ReactNode;
  tone?: 'default' | 'error';
  className?: string;
}) => (
  <div
    role="status"
    className={cn(
      'flex min-h-7 flex-wrap items-center justify-between gap-x-4 gap-y-0.5 border-t border-border px-3 py-1 font-mono text-[11px] leading-5',
      tone === 'error'
        ? 'bg-destructive/10 text-destructive'
        : 'bg-editor-status text-muted-foreground',
      className,
    )}
  >
    <div className="flex flex-wrap items-center gap-x-4">{left}</div>
    <div className="flex flex-wrap items-center gap-x-4">{right}</div>
  </div>
);

export const StatusItem = ({
  className,
  ...props
}: React.ComponentProps<'span'> & { className?: string }) => (
  <span className={cn('whitespace-nowrap', className)} {...props} />
);
