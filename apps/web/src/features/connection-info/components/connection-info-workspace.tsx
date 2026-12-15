'use client';

import { RefreshCw, Wifi, WifiOff } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import { type ConnectionInfo, useConnectionInfo } from '../hooks/use-connection-info';
import styles from './connection-info-workspace.module.css';

export const ConnectionInfoWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const { info, refresh } = useConnectionInfo();

  return (
    <WorkspaceShell tool={tool} onClear={refresh}>
      {info ? (
        <div className={styles.div1}>
          <Card className={styles.card1}>
            <CardContent className={styles.cardContent1}>
              <div className={styles.div2}>
                <div className={cn(styles.div3, info.online ? styles.div4 : styles.div5)}>
                  {info.online ? (
                    <Wifi className={styles.wifi1} />
                  ) : (
                    <WifiOff className={styles.wifi1} />
                  )}
                </div>
                <div>
                  <p className={styles.p1}>
                    {info.online ? t('オンライン', 'Online') : t('オフライン', 'Offline')}
                  </p>
                  <p className={styles.p2}>
                    {info.connectionType
                      ? t(
                          `実効回線: ${info.connectionType}`,
                          `Effective type: ${info.connectionType}`,
                        )
                      : t('回線種別は取得できません', 'Connection type unavailable')}
                  </p>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={refresh}>
                <RefreshCw className={styles.refreshCw1} />
                {t('更新', 'Refresh')}
              </Button>
            </CardContent>
          </Card>

          <Section title={t('回線', 'Connection')}>
            <KV label={t('実効回線種別', 'Effective type')} value={info.connectionType ?? '—'} />
            <KV
              label={t('推定下り速度', 'Downlink')}
              value={info.downlink !== null ? `${info.downlink} Mbps` : '—'}
            />
            <KV
              label={t('推定RTT', 'Round-trip time')}
              value={info.rtt !== null ? `${info.rtt} ms` : '—'}
            />
            <KV
              label={t('データ節約', 'Save-Data')}
              value={info.saveData === null ? '—' : info.saveData ? 'on' : 'off'}
            />
          </Section>

          <Section title={t('環境', 'Environment')}>
            <KV label={t('言語', 'Language')} value={info.language} />
            <KV label={t('優先言語', 'Languages')} value={info.languages} />
            <KV
              label={t('タイムゾーン', 'Time zone')}
              value={`${info.timezone} (${info.timezoneOffset})`}
            />
            <KV label={t('プラットフォーム', 'Platform')} value={info.platform} />
            <KV label={t('ベンダー', 'Vendor')} value={info.vendor} />
            <KV
              label="Cookie"
              value={info.cookieEnabled ? t('有効', 'enabled') : t('無効', 'disabled')}
            />
            <KV label="Do Not Track" value={info.doNotTrack} />
            <KV
              label={t('論理CPU数', 'CPU threads')}
              value={info.hardwareConcurrency !== null ? String(info.hardwareConcurrency) : '—'}
            />
            <KV
              label={t('端末メモリ', 'Device memory')}
              value={info.deviceMemory !== null ? `${info.deviceMemory} GB` : '—'}
            />
          </Section>

          <Card className={styles.card1}>
            <CardHeader className={styles.cardHeader1}>
              <CardTitle className={styles.cardTitle1}>User Agent</CardTitle>
              <CopyButton value={info.userAgent} />
            </CardHeader>
            <CardContent className={styles.cardContent2}>
              <p className={styles.p3}>{info.userAgent}</p>
            </CardContent>
          </Card>

          <div className={styles.div6}>
            <CopyButton value={toJson(info)} />
          </div>
        </div>
      ) : (
        <Card className={styles.card2}>
          <CardContent className={styles.cardContent3}>
            {t('接続情報を取得中…', 'Reading connection info…')}
          </CardContent>
        </Card>
      )}
    </WorkspaceShell>
  );
};

const toJson = (info: ConnectionInfo) => JSON.stringify(info, null, 2);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Card className={styles.card1}>
    <CardHeader className={styles.cardHeader2}>
      <CardTitle className={styles.cardTitle1}>{title}</CardTitle>
    </CardHeader>
    <CardContent className={styles.cardContent4}>{children}</CardContent>
  </Card>
);

const KV = ({ label, value }: { label: string; value: string }) => (
  <div className={styles.div7}>
    <span className={styles.span1}>{label}</span>
    <span className={styles.span2}>{value}</span>
  </div>
);
