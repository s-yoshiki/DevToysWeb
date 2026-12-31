import { Check, X } from 'lucide-react';
import { useId } from 'react';
import { CopyButton } from '@/components/copy-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import { useCidr } from '../hooks/use-cidr';
import styles from './cidr-workspace.module.css';

export const CidrWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const cidr = useCidr();
  const { result } = cidr;

  return (
    <WorkspaceShell tool={tool} onClear={cidr.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardHeader className={styles.cardHeader1}>
            <CardTitle className={styles.cardTitle1}>
              {t('CIDR / IPアドレス', 'CIDR / IP address')}
            </CardTitle>
          </CardHeader>
          <CardContent className={styles.cardContent1}>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-cidr-input`}>{t('CIDR表記', 'CIDR notation')}</Label>
              <Input
                id={`${fieldId}-cidr-input`}
                value={cidr.input}
                onChange={(event) => cidr.setInput(event.target.value)}
                className={styles.input1}
                placeholder="192.168.10.0/24  ·  2001:db8::/48"
              />
              {cidr.input.trim() && !cidr.parsed && (
                <p className={styles.p1}>
                  {t('CIDR表記を解釈できません', 'Could not parse this CIDR/IP')}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {result && (
          <>
            <Card className={styles.card1}>
              <CardHeader className={styles.cardHeader2}>
                <CardTitle className={styles.cardTitle1}>
                  {t('計算結果', 'Results')}
                  <span className={styles.span1}>IPv{result.version}</span>
                </CardTitle>
                <CopyButton value={result.networkCidr} />
              </CardHeader>
              <CardContent className={styles.cardContent2}>
                <Row label={t('ネットワーク', 'Network')} value={result.networkCidr} wide />
                <Row label={t('種別', 'Type')} value={result.addressType} mono={false} />
                <Row label={t('サブネットマスク', 'Netmask')} value={result.netmask} />
                <Row label={t('ワイルドカード', 'Wildcard')} value={result.wildcard} />
                {result.broadcast && (
                  <Row label={t('ブロードキャスト', 'Broadcast')} value={result.broadcast} />
                )}
                <Row label={t('プレフィックス', 'Prefix')} value={`/${result.prefix}`} />
                <Row label={t('先頭ホスト', 'First host')} value={result.firstHost} />
                <Row label={t('末尾ホスト', 'Last host')} value={result.lastHost} />
                <Row label={t('総アドレス数', 'Total addresses')} value={result.totalAddresses} />
                <Row label={t('利用可能ホスト', 'Usable hosts')} value={result.usableHosts} />
                {result.addressClass && (
                  <Row label={t('アドレスクラス', 'Address class')} value={result.addressClass} />
                )}
                {result.maskBinary && (
                  <Row
                    label={t('マスク (2進数)', 'Mask (binary)')}
                    value={result.maskBinary}
                    wide
                  />
                )}
              </CardContent>
            </Card>

            <Card className={styles.card1}>
              <CardHeader className={styles.cardHeader1}>
                <CardTitle className={styles.cardTitle1}>
                  {t('包含チェック', 'Contains check')}
                </CardTitle>
              </CardHeader>
              <CardContent className={styles.cardContent3}>
                <div className={styles.div2}>
                  <Label htmlFor={`${fieldId}-cidr-probe`}>{t('IP / CIDR', 'IP / CIDR')}</Label>
                  <Input
                    id={`${fieldId}-cidr-probe`}
                    value={cidr.probe}
                    onChange={(event) => cidr.setProbe(event.target.value)}
                    className={styles.input2}
                    placeholder="192.168.10.42"
                  />
                </div>
                {cidr.probe.trim() && (
                  <div
                    className={cn(
                      styles.div3,
                      cidr.contains === true && styles.div4,
                      cidr.contains === false && styles.div5,
                      cidr.contains === null && styles.div6,
                    )}
                  >
                    {cidr.contains === true && <Check className={styles.check1} />}
                    {cidr.contains === false && <X className={styles.check1} />}
                    {cidr.contains === true && t('範囲に含まれます', 'Inside the network range')}
                    {cidr.contains === false &&
                      t('範囲に含まれません', 'Outside the network range')}
                    {cidr.contains === null &&
                      t('IPバージョンが一致しません', 'IP version mismatch')}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className={styles.card1}>
              <CardHeader className={styles.cardHeader3}>
                <CardTitle className={styles.cardTitle1}>
                  {t('サブネット分割', 'Split into subnets')}
                </CardTitle>
                <div className={styles.div7}>
                  <Label htmlFor={`${fieldId}-cidr-split`} className={styles.label1}>
                    {t('新しいプレフィックス', 'New prefix')}
                  </Label>
                  <span className={styles.span2}>/</span>
                  <Input
                    id={`${fieldId}-cidr-split`}
                    type="number"
                    min={result.prefix}
                    max={cidr.parsed?.bits}
                    value={cidr.splitPrefix}
                    onChange={(event) => cidr.setSplitPrefix(Number(event.target.value))}
                    className={styles.input3}
                  />
                </div>
              </CardHeader>
              <CardContent className={styles.cardContent4}>
                {cidr.split && cidr.split.length > 0 ? (
                  <ul className={styles.ul1}>
                    {cidr.split.map((row) => (
                      <li key={row.cidr} className={styles.li1}>
                        <span className={styles.span3}>{row.cidr}</span>
                        <span className={styles.span4}>{row.range}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className={styles.p2}>
                    {t(
                      '新しいプレフィックスは元の値以上にしてください',
                      'New prefix must be larger than the current prefix',
                    )}
                  </p>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </WorkspaceShell>
  );
};

const Row = ({
  label,
  value,
  mono = true,
  wide = false,
}: {
  label: string;
  value: string;
  mono?: boolean;
  /** Spans both columns, keeping the half-width rows in pairs. */
  wide?: boolean;
}) => (
  <div className={cn(styles.resultRow, wide && styles.resultRowWide)}>
    <span className={styles.resultLabel}>{label}</span>
    <span className={cn(styles.resultValue, mono && styles.resultValueMono)}>{value}</span>
    <CopyButton value={value} iconOnly />
  </div>
);
