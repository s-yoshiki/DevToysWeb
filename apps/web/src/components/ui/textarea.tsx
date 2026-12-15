import type * as React from 'react';

import { cn } from '@/libs/utils';
import styles from './textarea.module.css';

const Textarea = ({ className, ...props }: React.ComponentProps<'textarea'>) => {
  return <textarea data-slot="textarea" className={cn(styles.textarea1, className)} {...props} />;
};

export { Textarea };
