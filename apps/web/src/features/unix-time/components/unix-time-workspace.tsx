'use client';

import { Clock } from 'lucide-react';
import { useId } from 'react';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import {
  dayOfYear,
  isoWeek,
  localOffsetLabel,
  relativeTime,
  toLocalIso,
  weekday,
} from '../functions/unix-time';
import { useUnixTime } from '../hooks/use-unix-time';
import styles from './unix-time-workspace.module.css';

export const UnixTimeWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const { locale } = useLocale();
  const t = useTranslate();
  const unix = useUnixTime();
  const { date } = unix;

  const ms = date.getTime();
  const rows: { label: string; value: string; mono?: boolean }[] = [
    { label: t('Unix秒', 'Unix seconds'), value: String(Math.floor(ms / 1000)) },
    { label: t('Unixミリ秒', 'Unix milliseconds'), value: String(ms) },
    { label: 'ISO 8601 (UTC)', value: date.toISOString() },
    { label: t('ISO 8601 (ローカル)', 'ISO 8601 (local)'), value: toLocalIso(date) },
    { label: t('UTC 表記', 'UTC string'), value: date.toUTCString() },
    {
      label: t('ローカル日時', 'Local time'),
      value: date.toLocaleString(locale === 'ja' ? 'ja-JP' : 'en-US'),
    },
    { label: t('曜日', 'Weekday'), value: weekday(date, locale), mono: false },
    { label: t('通算日', 'Day of year'), value: String(dayOfYear(date)) },
    { label: t('ISO週番号', 'ISO week'), value: String(isoWeek(date)) },
  ];

  return (
    <WorkspaceShell tool={tool} onClear={unix.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardHeader className={styles.cardHeader1}>
            <div className={styles.div2}>
              <CardTitle className={styles.cardTitle1}>
                {t('タイムスタンプ / 日時', 'Timestamp / date')}
              </CardTitle>
              <Button variant="outline" size="sm" onClick={unix.setNow}>
                <Clock className={styles.clock1} />
                {t('現在時刻', 'Now')}
              </Button>
            </div>
          </CardHeader>
          <CardContent className={styles.cardContent1}>
            <Label htmlFor={`${fieldId}-unix-input`}>
              {t('Unix time または日時文字列', 'Unix time or a date string')}
            </Label>
            <Input
              id={`${fieldId}-unix-input`}
              value={unix.input}
              onChange={(event) => unix.setInput(event.target.value)}
              className={styles.input1}
              placeholder={t(
                '1784170800 / 2026-07-16T12:00:00+09:00',
                '1784170800 / 2026-07-16T12:00:00Z',
              )}
            />
            <p className={styles.p1}>
              {unix.invalid ? (
                <span className={styles.span1}>
                  {t('日時として解釈できません', 'Could not parse this as a date')}
                </span>
              ) : unix.showingNow ? (
                t(
                  '入力が空のため現在時刻を表示中（毎秒更新）',
                  'Showing the current time (updates every second)',
                )
              ) : (
                interpretationLabel(unix.parsed?.interpretation, t)
              )}
            </p>
          </CardContent>
        </Card>

        <Card className={styles.card2}>
          <CardContent className={styles.cardContent2}>
            <p className={styles.p2}>{date.toLocaleString(locale === 'ja' ? 'ja-JP' : 'en-US')}</p>
            <p className={styles.p3}>
              {localOffsetLabel(date)} · {relativeTime(date, locale === 'ja' ? 'ja-JP' : 'en-US')}
            </p>
          </CardContent>
        </Card>

        <Card className={styles.card1}>
          <CardContent className={styles.cardContent3}>
            {rows.map((row) => (
              <div key={row.label} className={styles.div3}>
                <span className={styles.span2}>{row.label}</span>
                <div className={styles.div4}>
                  <span className={row.mono === false ? styles.span3 : styles.span4}>
                    {row.value}
                  </span>
                  <CopyButton value={row.value} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </WorkspaceShell>
  );
};

const interpretationLabel = (
  interpretation: 'seconds' | 'milliseconds' | 'date-string' | undefined,
  t: (ja: string, en: string) => string,
) => {
  switch (interpretation) {
    case 'seconds':
      return t('Unix秒として解釈', 'Interpreted as Unix seconds');
    case 'milliseconds':
      return t('Unixミリ秒として解釈', 'Interpreted as Unix milliseconds');
    case 'date-string':
      return t('日時文字列として解釈', 'Interpreted as a date string');
    default:
      return '';
  }
};
