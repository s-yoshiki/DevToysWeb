'use client';

import type * as React from 'react';

import { cn } from '@/libs/utils';
import styles from './label.module.css';

const Label = ({ className, ...props }: React.ComponentProps<'label'>) => {
  return <label data-slot="label" className={cn(styles.label1, className)} {...props} />;
};

export { Label };
