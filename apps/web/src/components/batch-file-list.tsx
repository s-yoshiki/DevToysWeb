'use client';

import { CircleAlert, Download, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { BatchItem } from '@/hooks/use-image-batch';
import { useTranslate } from '@/hooks/use-translate';
import { formatBytes } from '@/libs/domain/bytes';
import styles from './batch-file-list.module.css';

/** Per-file outcome list shared by the batch image tools. */
export const BatchFileList = ({
  items,
  rejected,
  emptyMessage,
}: {
  items: BatchItem[];
  rejected: { name: string; reason: string }[];
  emptyMessage: string;
}) => {
  const t = useTranslate();

  if (!items.length && !rejected.length) return <p className={styles.p1}>{emptyMessage}</p>;

  return (
    <ul className={styles.ul1}>
      {items.map((item) => {
        const saved = item.result ? item.file.size - item.result.size : 0;
        return (
          <li key={item.id} className={styles.li1}>
            <div className={styles.div1}>
              <p className={styles.p2}>{item.file.name}</p>
              <p className={styles.p3}>
                {formatBytes(item.file.size)}
                {item.result && ` → ${formatBytes(item.result.size)}`}
                {item.result && saved > 0 && ` (−${Math.round((saved / item.file.size) * 100)}%)`}
              </p>
              {item.error && <p className={styles.p4}>{item.error}</p>}
            </div>
            <div className={styles.div2}>
              {item.status === 'working' && <Loader2 className={styles.loader21} />}
              {item.status === 'pending' && (
                <Badge variant="outline" className={styles.badge1}>
                  {t('待機中', 'Queued')}
                </Badge>
              )}
              {item.status === 'error' && <CircleAlert className={styles.circleAlert1} />}
              {item.result && (
                <Button
                  variant="ghost"
                  size="sm"
                  nativeButton={false}
                  render={<a href={item.result.url} download={item.result.name} />}
                >
                  <Download className={styles.download1} />
                  {t('保存', 'Save')}
                </Button>
              )}
            </div>
          </li>
        );
      })}
      {rejected.map((entry) => (
        <li key={entry.name} className={styles.li2}>
          <CircleAlert className={styles.circleAlert2} />
          <div className={styles.div1}>
            <p className={styles.p2}>{entry.name}</p>
            <p className={styles.p5}>{entry.reason}</p>
          </div>
        </li>
      ))}
    </ul>
  );
};
