import { Check, CircleAlert, LoaderCircle, Play, X } from 'lucide-react';
import { useId } from 'react';
import { useLocale } from '@/components/locale-provider';
import { Badge } from '@/components/ui/badge';
import { HandoffMenu } from '@/components/handoff-menu';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorBanner } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { usePageReport } from '@/hooks/use-page-report';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import { auditSeo, type CheckLevel, countByLevel, scoreOf } from '../functions/seo-audit';
import styles from './seo-check-workspace.module.css';

const levelIcon: Record<CheckLevel, React.ReactNode> = {
  pass: <Check className={styles.check1} />,
  warn: <CircleAlert className={styles.circleAlert1} />,
  fail: <X className={styles.x1} />,
};

const groupOrder = ['basics', 'content', 'social', 'technical'] as const;

export const SeoCheckWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const { locale } = useLocale();
  const page = usePageReport(tool.slug, 'SEO check failed');

  const checks = page.report ? auditSeo(page.report) : [];
  const totals = countByLevel(checks);
  const score = scoreOf(checks);

  const groupLabels = {
    basics: t('基本', 'Basics'),
    content: t('コンテンツ', 'Content'),
    social: t('シェア', 'Social'),
    technical: t('技術', 'Technical'),
  };

  return (
    <WorkspaceShell tool={tool} onClear={page.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardContent className={styles.cardContent1}>
            <Label htmlFor={`${fieldId}-seo-check-url`}>URL</Label>
            <div className={styles.div2}>
              <Input
                id={`${fieldId}-seo-check-url`}
                value={page.url}
                spellCheck={false}
                onChange={(event) => page.setUrl(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') page.run();
                }}
              />
              <Button onClick={page.run} disabled={page.loading || !page.url.trim()}>
                {page.loading ? (
                  <LoaderCircle className={styles.loaderCircle1} />
                ) : (
                  <Play className={styles.play1} />
                )}
                {t('診断', 'Audit')}
              </Button>
              <HandoffMenu from={tool.slug} kind="url" value={page.url.trim()} />
            </div>
            <p className={styles.p1}>
              {t(
                '1回のリクエストで取得できる範囲の基本的なオンページSEOを点検します。',
                'Checks the on-page SEO signals available from a single request.',
              )}
            </p>
          </CardContent>
        </Card>

        {page.error && (
          <Card className={styles.card2}>
            <ErrorBanner message={page.error} />
          </Card>
        )}

        {page.report && (
          <>
            <Card className={styles.card1}>
              <CardContent className={styles.cardContent2}>
                <div className={styles.div3}>
                  <span
                    className={cn(
                      styles.span1,
                      score >= 80 ? styles.span2 : score >= 60 ? styles.span3 : styles.span4,
                    )}
                  >
                    {score}
                  </span>
                  <span className={styles.span5}>/ 100</span>
                </div>
                <div className={styles.div4}>
                  <Badge variant="secondary">
                    {t(`合格 ${totals.pass}`, `${totals.pass} passed`)}
                  </Badge>
                  <Badge variant="outline">
                    {t(`要確認 ${totals.warn}`, `${totals.warn} warnings`)}
                  </Badge>
                  <Badge variant="destructive">
                    {t(`要修正 ${totals.fail}`, `${totals.fail} failed`)}
                  </Badge>
                </div>
                <p className={styles.p2}>{page.report.http.finalUrl}</p>
              </CardContent>
            </Card>

            <div className={styles.div5}>
              {groupOrder.map((group) => {
                const entries = checks.filter((item) => item.group === group);
                return (
                  <Card key={group} className={styles.card2}>
                    <CardHeader className={styles.cardHeader1}>
                      <CardTitle className={styles.cardTitle1}>{groupLabels[group]}</CardTitle>
                    </CardHeader>
                    <CardContent className={styles.cardContent3}>
                      <ul className={styles.ul1}>
                        {entries.map((item) => (
                          <li key={item.id} className={styles.li1}>
                            <span className={styles.span6}>{levelIcon[item.level]}</span>
                            <div className={styles.div6}>
                              <p className={styles.p3}>{item.label[locale]}</p>
                              <p className={styles.p4}>{item.detail}</p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </div>
    </WorkspaceShell>
  );
};
