'use client';

import { CircleAlert } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { useTranslate } from '@/hooks/use-translate';
import { CopyButton } from './copy-button';
import styles from './api-result.module.css';

/** Response body plus failure notice for the workspaces backed by the API. */
export const ApiResult = ({ value, error }: { value: string; error: string }) => {
  const t = useTranslate();
  return (
    <>
      {error && (
        <div className={styles.div1} role="alert">
          <CircleAlert className={styles.circleAlert1} />
          <span>{error}</span>
        </div>
      )}
      <div className={styles.div2}>
        <CopyButton value={value} />
      </div>
      <Textarea
        readOnly
        value={value}
        aria-label={t('レスポンス', 'Response')}
        className={styles.textarea1}
      />
    </>
  );
};
