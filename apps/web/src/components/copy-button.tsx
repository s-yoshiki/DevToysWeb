'use client';

import { Check, Clipboard } from 'lucide-react';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { useCopy } from '@/hooks/use-copy';
import styles from './copy-button.module.css';

export const CopyButton = ({ value }: { value: string }) => {
  const { dictionary } = useLocale();
  const { copied, copy } = useCopy();
  return (
    <Button variant="ghost" size="sm" disabled={!value} onClick={() => void copy(value)}>
      {copied ? <Check className={styles.check1} /> : <Clipboard className={styles.clipboard1} />}
      {copied ? dictionary.copied : dictionary.copy}
    </Button>
  );
};
