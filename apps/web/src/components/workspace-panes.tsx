'use client';

import { CircleAlert } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/libs/utils';
import styles from './workspace-panes.module.css';

/** Two-up editor layout: source on the left, result on the right. */
export const PaneGrid = ({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) => <div className={cn(styles.div1, className)}>{children}</div>;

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
