import { Input as InputPrimitive } from '@base-ui/react/input';
import type * as React from 'react';

import { cn } from '@/libs/utils';
import styles from './input.module.css';

const Input = ({ className, type, ...props }: React.ComponentProps<'input'>) => {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(styles.inputPrimitive1, className)}
      {...props}
    />
  );
};

export { Input };
