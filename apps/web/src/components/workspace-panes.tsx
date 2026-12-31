import { CircleAlert } from 'lucide-react';
import { useState } from 'react';
import { useLocale } from '@/components/locale-provider';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/libs/utils';
import styles from './workspace-panes.module.css';

/**
 * Two-up editor layout: source on the left, result on the right. With `tabs`,
 * narrow screens show one pane at a time behind a switcher instead of stacking.
 */
export const PaneGrid = ({
  className,
  tabs,
  children,
}: {
  className?: string;
  tabs?: readonly [string, string];
  children: React.ReactNode;
}) => {
  const [active, setActive] = useState(0);
  const { dictionary } = useLocale();
  if (!tabs) return <div className={cn(styles.div1, className)}>{children}</div>;
  return (
    <>
      <fieldset className={styles.paneTabs} aria-label={dictionary.switchPane}>
        {tabs.map((label, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={active === index}
            onClick={() => setActive(index)}
            className={styles.paneTab}
          >
            {label}
          </button>
        ))}
      </fieldset>
      <div data-active-pane={active} className={cn(styles.div1, styles.switched, className)}>
        {children}
      </div>
    </>
  );
};

export const Pane = ({
  variant = 'source',
  className,
  children,
}: {
  variant?: 'source' | 'result';
  className?: string;
  children: React.ReactNode;
}) => (
  <div className={cn(styles.div2, variant === 'source' ? styles.div3 : styles.div4, className)}>
    {children}
  </div>
);

export const PaneHeader = ({
  title,
  actions,
}: {
  title: React.ReactNode;
  actions?: React.ReactNode;
}) => (
  <div className={styles.div5}>
    <span className={styles.span1}>{title}</span>
    {actions}
  </div>
);

/** Groups several controls on the right of a pane header. */
export const PaneActions = ({ children }: { children: React.ReactNode }) => (
  <div className={styles.paneActions}>{children}</div>
);

/** Borderless monospace editor that fills the remaining height of a pane. */
export const CodeArea = ({
  className,
  ...props
}: React.ComponentProps<typeof Textarea> & { className?: string }) => (
  <Textarea {...props} className={cn(styles.textarea1, className)} />
);

/** Inline failure notice used above or between panes. */
export const ErrorBanner = ({ title, message }: { title?: string; message: string }) => (
  <div className={styles.div6} role="alert">
    <CircleAlert className={styles.circleAlert1} />
    <div>
      {title && <span className={styles.span2}>{title}</span>}
      <p className={cn(styles.p1, title && styles.p2)}>{message}</p>
    </div>
  </div>
);
