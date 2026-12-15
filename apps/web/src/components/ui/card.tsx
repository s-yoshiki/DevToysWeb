import type * as React from 'react';

import { cn } from '@/libs/utils';
import styles from './card.module.css';

const Card = ({
  className,
  size = 'default',
  ...props
}: React.ComponentProps<'div'> & { size?: 'default' | 'sm' }) => {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={cn(`${styles.div1} group/card`, className)}
      {...props}
    />
  );
};

const CardHeader = ({ className, ...props }: React.ComponentProps<'div'>) => {
  return (
    <div
      data-slot="card-header"
      className={cn(`${styles.div2} group/card-header`, className)}
      {...props}
    />
  );
};

const CardTitle = ({ className, ...props }: React.ComponentProps<'div'>) => {
  return <div data-slot="card-title" className={cn(styles.div3, className)} {...props} />;
};

const CardDescription = ({ className, ...props }: React.ComponentProps<'div'>) => {
  return <div data-slot="card-description" className={cn(styles.div4, className)} {...props} />;
};

const CardAction = ({ className, ...props }: React.ComponentProps<'div'>) => {
  return <div data-slot="card-action" className={cn(styles.div5, className)} {...props} />;
};

const CardContent = ({ className, ...props }: React.ComponentProps<'div'>) => {
  return <div data-slot="card-content" className={cn(styles.div6, className)} {...props} />;
};

const CardFooter = ({ className, ...props }: React.ComponentProps<'div'>) => {
  return <div data-slot="card-footer" className={cn(styles.div7, className)} {...props} />;
};

export { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
