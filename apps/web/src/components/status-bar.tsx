import { cn } from '@/libs/utils';
import styles from './status-bar.module.css';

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
    data-slot="status-bar"
    className={cn(styles.div1, tone === 'error' ? styles.div2 : styles.div3, className)}
  >
    <div className={styles.div4}>{left}</div>
    <div className={styles.div4}>{right}</div>
  </div>
);

export const StatusItem = ({
  className,
  ...props
}: React.ComponentProps<'span'> & { className?: string }) => (
  <span className={cn(styles.span1, className)} {...props} />
);
