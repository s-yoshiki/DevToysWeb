import { mergeProps } from '@base-ui/react/merge-props';
import { useRender } from '@base-ui/react/use-render';

import styles from './badge.module.css';

type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline' | 'ghost' | 'link';

const badgeClassName = (variant: BadgeVariant = 'default', className?: string) =>
  [styles.badge, styles[variant], className].filter(Boolean).join(' ');

const Badge = ({
  className,
  variant = 'default',
  render,
  ...props
}: useRender.ComponentProps<'span'> & { variant?: BadgeVariant | null | undefined }) => {
  const resolved = variant ?? 'default';
  return useRender({
    defaultTagName: 'span',
    props: mergeProps<'span'>({ className: badgeClassName(resolved, className) }, props),
    render,
    state: {
      slot: 'badge',
      variant: resolved,
    },
  });
};

export { Badge, badgeClassName };
export type { BadgeVariant };
