'use client';

import { useLocale } from '@/components/locale-provider';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useDeviceInfo } from '../hooks/use-device-info';
import styles from './device-info-workspace.module.css';

export const DeviceInfoWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const { locale } = useLocale();
  const groups = useDeviceInfo();

  return (
    <WorkspaceShell tool={tool} onClear={() => {}}>
      {groups.length === 0 ? (
        <Card>
          <CardContent className={styles.cardContent1}>{t('読み込み中…', 'Loading…')}</CardContent>
        </Card>
      ) : (
        <div className={styles.div1}>
          {groups.map((group) => (
            <Card key={group.title.en}>
              <CardHeader className={styles.cardHeader1}>
                <CardTitle className={styles.cardTitle1}>{group.title[locale]}</CardTitle>
              </CardHeader>
              <CardContent className={styles.cardContent2}>
                <dl>
                  {group.rows.map((row) => (
                    <div key={row.label.en} className={styles.div2}>
                      <dt className={styles.dt1}>{row.label[locale]}</dt>
                      <dd className={styles.dd1}>{row.value}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </WorkspaceShell>
  );
};
