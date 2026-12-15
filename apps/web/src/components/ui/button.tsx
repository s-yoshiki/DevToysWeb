import { Button as ButtonPrimitive } from '@base-ui/react/button';

import styles from './button.module.css';

type ButtonVariant = 'default' | 'outline' | 'secondary' | 'ghost' | 'destructive' | 'link';
type ButtonSize = 'default' | 'xs' | 'sm' | 'lg' | 'icon' | 'icon-xs' | 'icon-sm' | 'icon-lg';

type ButtonStyleProps = {
  variant?: ButtonVariant | null | undefined;
  size?: ButtonSize | null | undefined;
  className?: string | undefined;
};

/** Class names for anything that should look like a button, such as a link. */
const buttonClassName = ({
  variant = 'default',
  size = 'default',
  className,
}: ButtonStyleProps = {}) =>
  [styles.button, styles[variant ?? 'default'], styles[`size-${size ?? 'default'}`], className]
    .filter(Boolean)
    .join(' ');

const Button = ({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: Omit<ButtonPrimitive.Props, 'className'> & ButtonStyleProps) => {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={buttonClassName({ variant, size, className })}
      {...props}
    />
  );
};

export { Button, buttonClassName };
export type { ButtonSize, ButtonVariant };
