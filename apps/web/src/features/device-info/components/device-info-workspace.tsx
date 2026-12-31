import { Check, Clipboard } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useCopy } from '@/hooks/use-copy';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import { toJson } from '../functions/device-info';
import { useDeviceInfo } from '../hooks/use-device-info';
import styles from './device-info-workspace.module.css';

export const DeviceInfoWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const { locale } = useLocale();
  const { copied, copy } = useCopy();
  const groups = useDeviceInfo();

  return (
    <WorkspaceShell tool={tool}>
      {groups.length === 0 ? (
        <Card>
          <CardContent className={styles.loading}>{t('読み込み中…', 'Loading…')}</CardContent>
        </Card>
      ) : (
        <>
          <div className={styles.toolbar}>
            <Button variant="outline" size="sm" onClick={() => void copy(toJson(groups))}>
              {copied ? <Check aria-hidden="true" /> : <Clipboard aria-hidden="true" />}
              {copied ? t('コピーしました', 'Copied') : t('すべてJSONでコピー', 'Copy all as JSON')}
            </Button>
          </div>
          <div className={styles.groups}>
            {groups.map((group) => (
              <Card key={group.title.en}>
                <CardHeader className={styles.header}>
                  <CardTitle className={styles.title}>{group.title[locale]}</CardTitle>
                </CardHeader>
                <CardContent className={styles.content}>
                  <dl>
                    {group.rows.map((row) => {
                      const value = typeof row.value === 'string' ? row.value : row.value[locale];
                      return (
                        <div
                          key={row.label.en}
                          className={cn(styles.row, row.copyable && styles.rowStacked)}
                        >
                          <dt className={styles.label}>{row.label[locale]}</dt>
                          <dd className={styles.value}>{value}</dd>
                          {row.copyable && (
                            <dd className={styles.copy}>
                              <CopyButton value={value} iconOnly />
                            </dd>
                          )}
                        </div>
                      );
                    })}
                  </dl>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </WorkspaceShell>
  );
};
