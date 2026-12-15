'use client';

import { CalendarClock, Info } from 'lucide-react';
import { useId } from 'react';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { ToggleRow } from '@/components/segmented-control';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorBanner } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { cronFieldValues } from '../functions/cron';
import { listTimeZones, useCron } from '../hooks/use-cron';
import { CronFieldBuilder } from './cron-field-builder';
import styles from './cron-workspace.module.css';

const presets = [
  { expression: '* * * * *', ja: '毎分', en: 'Every minute' },
  { expression: '*/5 * * * *', ja: '5分ごと', en: 'Every 5 minutes' },
  { expression: '0 * * * *', ja: '毎時0分', en: 'Hourly' },
  { expression: '0 9 * * 1-5', ja: '平日9時', en: 'Weekdays at 9' },
  { expression: '30 8 * * 1', ja: '毎週月曜 8:30', en: 'Mondays at 8:30' },
  { expression: '0 0 1 * *', ja: '毎月1日', en: 'Monthly' },
  { expression: '0 0 L * *', ja: '月末', en: 'Last day of month' },
  { expression: '@daily', ja: '@daily', en: '@daily' },
];

export const CronWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const { locale } = useLocale();
  const cron = useCron();
  const { analysis } = cron;
  const zoneListId = `${fieldId}-timezone-options`;

  return (
    <WorkspaceShell tool={tool} onClear={cron.clear}>
      <datalist id={zoneListId}>
        {listTimeZones().map((zone) => (
          <option key={zone} value={zone} />
        ))}
      </datalist>

      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardContent className={styles.cardContent1}>
            <div className={styles.div2}>
              <div className={styles.div3}>
                <Label htmlFor={`${fieldId}-cron-expression`}>
                  {t('Cron式', 'Cron expression')}
                </Label>
                <CopyButton value={cron.expression} />
              </div>
              <Input
                id={`${fieldId}-cron-expression`}
                value={cron.expression}
                spellCheck={false}
                autoComplete="off"
                onChange={(event) => cron.setExpression(event.target.value)}
                className={styles.input1}
              />
            </div>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-cron-timezone`}>{t('タイムゾーン', 'Time zone')}</Label>
              <Input
                id={`${fieldId}-cron-timezone`}
                list={zoneListId}
                value={cron.timezone}
                spellCheck={false}
                onChange={(event) => cron.setTimezone(event.target.value)}
                className={styles.input2}
              />
            </div>
          </CardContent>
          <div className={styles.div4}>
            {presets.map((preset) => (
              <Button
                key={preset.expression}
                size="sm"
                variant={cron.expression === preset.expression ? 'secondary' : 'ghost'}
                className={styles.button1}
                onClick={() => cron.setExpression(preset.expression)}
              >
                {t(preset.ja, preset.en)}
                <code className={styles.code1}>{preset.expression}</code>
              </Button>
            ))}
          </div>
        </Card>

        <Card className={styles.card1}>
          {cron.error && <ErrorBanner message={cron.error} />}
          <CardContent className={styles.cardContent2}>
            {analysis ? (
              <>
                <p className={styles.p1}>{analysis.description[locale]}</p>
                {analysis.normalized !== cron.expression.trim() && (
                  <p className={styles.p2}>
                    {t('展開後', 'Expands to')}: {analysis.normalized}
                  </p>
                )}
                {analysis.note && (
                  <p className={styles.p3}>
                    <Info className={styles.info1} />
                    {analysis.note[locale]}
                  </p>
                )}
              </>
            ) : (
              <p className={styles.p4}>
                {t(
                  'Cron式を入力すると、その意味を文章で表示します。',
                  'Enter a cron expression to see what it means.',
                )}
              </p>
            )}
          </CardContent>
        </Card>

        <div className={styles.div5}>
          <Card className={styles.card1}>
            <CardHeader className={styles.cardHeader1}>
              <CardTitle className={styles.cardTitle1}>{t('フィールド', 'Fields')}</CardTitle>
            </CardHeader>
            <CardContent className={styles.cardContent3}>
              {analysis ? (
                <ul className={styles.ul1}>
                  {analysis.fields.map((field) => (
                    <li key={field.name} className={styles.li1}>
                      <div className={styles.div6}>
                        <span className={styles.span1}>{field.label[locale]}</span>
                        <code className={styles.code2}>{field.token}</code>
                        <span className={styles.span2}>{field.description[locale]}</span>
                      </div>
                      <p className={styles.p5}>{cronFieldValues(field, locale)}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.p6}>—</p>
              )}
            </CardContent>
          </Card>

          <Card className={styles.card1}>
            <CardHeader className={styles.cardHeader2}>
              <CardTitle className={styles.cardTitle2}>
                <CalendarClock className={styles.calendarClock1} />
                {t('次回の実行日時', 'Next runs')}
              </CardTitle>
              <CopyButton value={cron.runs.map((run) => run.iso).join('\n')} />
            </CardHeader>
            {cron.scheduleError && (
              <ErrorBanner
                title={t(
                  'この記法の実行予定は計算できません',
                  'Upcoming runs are not available for this syntax',
                )}
                message={cron.scheduleError}
              />
            )}
            <CardContent className={styles.cardContent3}>
              {cron.runs.length ? (
                <ol className={styles.ul1}>
                  {cron.runs.map((run) => (
                    <li key={run.iso} className={styles.li2}>
                      <div className={styles.div7}>
                        <span className={styles.span3}>{run.time}</span>
                        <span className={styles.span4}>{run.date}</span>
                      </div>
                      <span className={styles.span5}>{run.relative}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className={styles.p6}>
                  {cron.ready
                    ? t('実行予定はありません', 'No upcoming runs')
                    : t('計算中…', 'Calculating…')}
                </p>
              )}
            </CardContent>
          </Card>
        </div>

        <Card className={styles.card1}>
          <CardHeader className={styles.cardHeader3}>
            <CardTitle className={styles.cardTitle1}>{t('ビルダー', 'Builder')}</CardTitle>
            <div className={styles.div8}>
              <ToggleRow
                id={`${fieldId}-cron-seconds`}
                label={t('秒フィールド', 'Seconds field')}
                checked={cron.hasSeconds}
                onChange={cron.toggleSeconds}
              />
            </div>
          </CardHeader>
          <CardContent className={styles.cardContent4}>
            {cron.builder.map((field) => (
              <CronFieldBuilder key={field.name} field={field} onChange={cron.setField} />
            ))}
          </CardContent>
        </Card>
      </div>
    </WorkspaceShell>
  );
};
