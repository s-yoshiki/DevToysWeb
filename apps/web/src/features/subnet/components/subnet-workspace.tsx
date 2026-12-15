'use client';

import { useId } from 'react';

import { CopyButton } from '@/components/copy-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import { useSubnet } from '../hooks/use-subnet';
import styles from './subnet-workspace.module.css';

export const SubnetWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const subnet = useSubnet();
  const { summary } = subnet;

  return (
    <WorkspaceShell tool={tool} onClear={subnet.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardContent className={styles.cardContent1}>
            <Label htmlFor={`${fieldId}-subnet-cidr`}>IPv4 / CIDR</Label>
            <Input
              id={`${fieldId}-subnet-cidr`}
              value={subnet.input}
              onChange={(event) => subnet.setInput(event.target.value)}
              className={styles.input1}
              placeholder="192.168.10.42/24"
            />
            {subnet.error && <p className={styles.p1}>{subnet.error}</p>}
          </CardContent>
        </Card>

        {summary && (
          <Card className={styles.card1}>
            <CardHeader className={styles.cardHeader1}>
              <CardTitle className={styles.cardTitle1}>
                {t('ネットワーク情報', 'Network information')}
                <span className={styles.span1}>
                  {t('クラス', 'Class')} {summary.addressClass}
                </span>
              </CardTitle>
              <CopyButton value={`${summary.network}/${summary.prefix}`} />
            </CardHeader>
            <CardContent className={styles.cardContent2}>
              <Row
                label={t('ネットワーク', 'Network')}
                value={`${summary.network}/${summary.prefix}`}
              />
              <Row label={t('サブネットマスク', 'Subnet mask')} value={summary.subnetMask} />
              <Row label={t('ワイルドカード', 'Wildcard')} value={summary.wildcardMask} />
              <Row label={t('ブロードキャスト', 'Broadcast')} value={summary.broadcast} />
              <Row label={t('先頭ホスト', 'First host')} value={summary.firstHost} />
              <Row label={t('末尾ホスト', 'Last host')} value={summary.lastHost} />
              <Row
                label={t('総アドレス数', 'Total addresses')}
                value={summary.totalAddresses.toLocaleString()}
              />
              <Row
                label={t('利用可能ホスト', 'Usable hosts')}
                value={summary.usableHosts.toLocaleString()}
              />
              <div className={styles.div2}>
                <span className={styles.span2}>{t('マスク (2進数)', 'Mask (binary)')}</span>
                <p className={styles.p2}>{summary.maskBinary}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </WorkspaceShell>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className={cn(styles.div3)}>
    <span className={styles.span3}>{label}</span>
    <div className={styles.div4}>
      <span className={styles.span4}>{value}</span>
      <CopyButton value={value} />
    </div>
  </div>
);
