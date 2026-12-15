'use client';

import { Switch as SwitchPrimitive } from '@base-ui/react/switch';

import { cn } from '@/libs/utils';
import styles from './switch.module.css';

const Switch = ({
  className,
  size = 'default',
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: 'sm' | 'default';
}) => {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(`${styles.switchPrimitiveRoot1} peer group/switch`, className)}
      {...props}
    >
      <SwitchPrimitive.Thumb data-slot="switch-thumb" className={styles.switchPrimitiveThumb1} />
    </SwitchPrimitive.Root>
  );
};

export { Switch };
