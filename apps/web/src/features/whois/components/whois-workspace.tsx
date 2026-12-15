'use client';

import { LoaderCircle, Search } from 'lucide-react';
import { useId } from 'react';
import { CopyButton } from '@/components/copy-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ErrorBanner } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useWhois } from '../hooks/use-whois';
import styles from './whois-workspace.module.css';

const summaryOrder = ['registrar', 'createdAt', 'updatedAt', 'expiresAt', 'status'] as const;

export const WhoisWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const whois = useWhois();

  const summaryLabels: Record<(typeof summaryOrder)[number], string> = {
    registrar: t('レジストラ', 'Registrar'),
    createdAt: t('登録日', 'Created'),
    updatedAt: t('更新日', 'Updated'),
    expiresAt: t('有効期限', 'Expires'),
    status: t('ステータス', 'Status'),
  };

  return (
    <WorkspaceShell tool={tool} onClear={whois.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardContent className={styles.cardContent1}>
            <Label htmlFor={`${fieldId}-whois-domain`}>{t('ドメイン名', 'Domain name')}</Label>
            <div className={styles.div2}>
              <Input
                id={`${fieldId}-whois-domain`}
                value={whois.domain}
                spellCheck={false}
                placeholder="example.com"
                onChange={(event) => whois.setDomain(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') whois.run();
                }}
                className={styles.input1}
              />
              <Button onClick={whois.run} disabled={whois.loading || !whois.domain.trim()}>
                {whois.loading ? (
                  <LoaderCircle className={styles.loaderCircle1} />
                ) : (
                  <Search className={styles.search1} />
                )}
                {t('照会', 'Look up')}
              </Button>
            </div>
            <p className={styles.p1}>
              {t(
                'IANAから各レジストリ・レジストラへ順に照会します。TLDによっては取得できる項目が異なります。',
                'The lookup follows referrals from IANA to the registry and registrar. Available fields vary by TLD.',
              )}
            </p>
          </CardContent>
        </Card>

        {whois.error && (
          <Card className={styles.card2}>
            <ErrorBanner message={whois.error} />
          </Card>
        )}

        {whois.report && (
          <>
            <Card className={styles.card2}>
              <CardHeader className={styles.cardHeader1}>
                <CardTitle className={styles.cardTitle1}>{whois.report.domain}</CardTitle>
                <div className={styles.div3}>
                  {whois.report.servers.map((server) => (
                    <Badge key={server} variant="outline" className={styles.badge1}>
                      {server}
                    </Badge>
                  ))}
                </div>
              </CardHeader>
              <CardContent className={styles.cardContent2}>
                <dl className={styles.dl1}>
                  {summaryOrder.map((key) => (
                    <div key={key} className={styles.div4}>
                      <dt className={styles.dt1}>{summaryLabels[key]}</dt>
                      <dd className={styles.dd1}>{whois.report?.summary[key] ?? '—'}</dd>
                    </div>
                  ))}
                </dl>
              </CardContent>
            </Card>

            <Card className={styles.card2}>
              <CardHeader className={styles.cardHeader2}>
                <CardTitle className={styles.cardTitle2}>
                  {t('生レスポンス', 'Raw response')}
                </CardTitle>
                <CopyButton value={whois.report.raw} />
              </CardHeader>
              <CardContent className={styles.cardContent2}>
                <Textarea
                  readOnly
                  value={whois.report.raw}
                  aria-label={t('生レスポンス', 'Raw response')}
                  className={styles.textarea1}
                />
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </WorkspaceShell>
  );
};
