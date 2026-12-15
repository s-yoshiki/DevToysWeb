'use client';

import { Search } from 'lucide-react';
import { useId } from 'react';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { SegmentedControl } from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import type { HttpStatusClass } from '../functions/http-status';
import { httpStatusClasses } from '../functions/http-status';
import { useHttpStatus } from '../hooks/use-http-status';
import styles from './http-status-workspace.module.css';

const classLabel = (
  statusClass: HttpStatusClass | 'all',
  t: (ja: string, en: string) => string,
) => {
  const labels: Record<HttpStatusClass | 'all', string> = {
    all: t('すべて', 'All'),
    '1xx': t('1xx 情報', '1xx Informational'),
    '2xx': t('2xx 成功', '2xx Success'),
    '3xx': t('3xx リダイレクト', '3xx Redirection'),
    '4xx': t('4xx クライアントエラー', '4xx Client error'),
    '5xx': t('5xx サーバーエラー', '5xx Server error'),
  };
  return labels[statusClass];
};

/** Colour carries the class at a glance; the badge text still names it. */
const classTone: Record<HttpStatusClass, string> = {
  '1xx': styles.classTone1,
  '2xx': styles.classTone2,
  '3xx': styles.classTone3,
  '4xx': styles.classTone4,
  '5xx': styles.classTone5,
};

export const HttpStatusWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const { locale } = useLocale();
  const t = useTranslate();
  const httpStatus = useHttpStatus();

  return (
    <WorkspaceShell tool={tool} onClear={httpStatus.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <div className={styles.div1}>
            <CardTitle className={styles.cardTitle1}>
              {t('ステータスコード', 'Status codes')}
            </CardTitle>
            <SegmentedControl
              value={httpStatus.statusClass}
              onChange={httpStatus.setStatusClass}
              label={t('クラスで絞り込み', 'Filter by class')}
              options={httpStatusClasses.map((value) => ({
                value,
                label: value === 'all' ? t('すべて', 'All') : value,
              }))}
            />
          </div>
        </CardHeader>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div2}>
            <Label htmlFor={`${fieldId}-http-status-search`}>
              {t('コード・名称・説明で検索', 'Search by code, phrase, or description')}
            </Label>
            <div className={styles.div3}>
              <Search className={styles.search1} />
              <Input
                id={`${fieldId}-http-status-search`}
                value={httpStatus.query}
                onChange={(event) => httpStatus.setQuery(event.target.value)}
                placeholder={t('例：404、rate limit、RFC 9110', 'e.g. 404, rate limit, RFC 9110')}
                className={styles.input1}
              />
            </div>
          </div>

          <div className={styles.div4}>
            <p className={styles.p1}>
              {httpStatus.results.length} / {httpStatus.total} {t('件', 'matches')}
            </p>
            <Badge variant="secondary">{classLabel(httpStatus.statusClass, t)}</Badge>
          </div>

          {httpStatus.groups.map(([statusClass, statuses]) => (
            <section key={statusClass} className={styles.div2}>
              <h2 className={styles.h21}>{classLabel(statusClass, t)}</h2>
              <ul className={styles.ul1}>
                {statuses.map((status) => (
                  <li key={status.code} className={styles.li1}>
                    <div className={styles.div5}>
                      <span className={`${styles.span1} ${classTone[statusClass]}`}>
                        {status.code}
                      </span>
                      <div className={styles.div6}>
                        <p className={styles.p2}>
                          {status.phrase}
                          {status.bodyless && (
                            <Badge variant="outline" className={styles.badge1}>
                              {t('ボディなし', 'No body')}
                            </Badge>
                          )}
                          {status.deprecated && (
                            <Badge variant="outline" className={styles.badge1}>
                              {t('非推奨', 'Deprecated')}
                            </Badge>
                          )}
                        </p>
                        <p className={styles.p3}>{status.summary[locale]}</p>
                        <p className={styles.p4}>{status.reference}</p>
                      </div>
                    </div>
                    <CopyButton value={`${status.code} ${status.phrase}`} />
                  </li>
                ))}
              </ul>
            </section>
          ))}

          {httpStatus.results.length === 0 && (
            <p className={styles.p5}>
              {t(
                '一致するステータスコードがありません。検索語やクラスを変えてください。',
                'No matching status code. Try another query or class.',
              )}
            </p>
          )}
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
