'use client';

import { Clock, Plus, X } from 'lucide-react';
import { useId, useState } from 'react';
import { CopyButton } from '@/components/copy-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorBanner } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { listTimeZones } from '../functions/timezone';
import { useTimezone } from '../hooks/use-timezone';
import styles from './timezone-workspace.module.css';

const zoneListId = 'timezone-options';

const ShiftBadge = ({ shift }: { shift: number }) => {
  const t = useTranslate();
  if (!shift) return null;
  const sign = shift > 0 ? '+' : '−';
  return (
    <Badge variant="secondary" className={styles.badge1}>
      {t(`${sign}${Math.abs(shift)}日`, `${sign}${Math.abs(shift)} day`)}
    </Badge>
  );
};

export const TimezoneWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const timezone = useTimezone();
  const [draft, setDraft] = useState('');

  const zones = listTimeZones();

  const submitDraft = () => {
    if (timezone.addTarget(draft.trim())) setDraft('');
  };

  return (
    <WorkspaceShell tool={tool} onClear={timezone.clear}>
      <datalist id={zoneListId}>
        {zones.map((zone) => (
          <option key={zone} value={zone} />
        ))}
      </datalist>

      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardHeader className={styles.cardHeader1}>
            <CardTitle className={styles.cardTitle1}>
              {t('基準となる日時', 'Reference date and time')}
            </CardTitle>
          </CardHeader>
          {timezone.error && <ErrorBanner message={timezone.error} />}
          <CardContent className={styles.cardContent1}>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-timezone-source`}>{t('タイムゾーン', 'Time zone')}</Label>
              <Input
                id={`${fieldId}-timezone-source`}
                list={zoneListId}
                value={timezone.sourceZone}
                spellCheck={false}
                onChange={(event) => timezone.setSourceZone(event.target.value)}
                className={styles.input1}
              />
            </div>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-timezone-value`}>{t('日時', 'Date and time')}</Label>
              <Input
                id={`${fieldId}-timezone-value`}
                type="datetime-local"
                step={1}
                value={timezone.wallText}
                onChange={(event) => timezone.setWallText(event.target.value)}
              />
            </div>
            <Button variant="outline" onClick={timezone.setNow}>
              <Clock className={styles.clock1} />
              {t('現在時刻', 'Now')}
            </Button>
          </CardContent>
        </Card>

        <Card className={styles.card1}>
          <CardHeader className={styles.cardHeader2}>
            <CardTitle className={styles.cardTitle2}>
              {t('各地の時刻', 'Around the world')}
            </CardTitle>
            <div className={styles.div3}>
              <Input
                list={zoneListId}
                value={draft}
                placeholder={t('タイムゾーンを追加', 'Add a time zone')}
                spellCheck={false}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key !== 'Enter') return;
                  event.preventDefault();
                  submitDraft();
                }}
                className={styles.input2}
              />
              <Button
                variant="outline"
                size="icon-sm"
                onClick={submitDraft}
                disabled={!draft.trim()}
              >
                <Plus className={styles.clock1} />
                <span className={styles.span1}>{t('追加', 'Add')}</span>
              </Button>
            </div>
          </CardHeader>
          <CardContent className={styles.cardContent2}>
            {timezone.rows.length ? (
              <ul className={styles.ul1}>
                {timezone.rows.map((row) => (
                  <li key={row.zone} className={styles.li1}>
                    <div className={styles.div4}>
                      <div className={styles.div5}>
                        <span className={styles.span2}>{row.zone}</span>
                        <Badge variant="outline" className={styles.badge1}>
                          {row.offset}
                        </Badge>
                        {row.abbreviation && (
                          <span className={styles.span3}>{row.abbreviation}</span>
                        )}
                      </div>
                      <p className={styles.p1}>{row.date}</p>
                    </div>
                    <div className={styles.div6}>
                      <ShiftBadge shift={row.shift} />
                      <span className={styles.span4}>{row.time}</span>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => timezone.removeTarget(row.zone)}
                      >
                        <X className={styles.clock1} />
                        <span className={styles.span1}>{t('削除', 'Remove')}</span>
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.p2}>
                {t('日時を入力してください', 'Enter a date and time to compare zones')}
              </p>
            )}
          </CardContent>
        </Card>

        <Card className={styles.card2}>
          <CardContent className={styles.cardContent3}>
            <div className={styles.div7}>
              <div className={styles.div8}>
                <Label>ISO 8601 (UTC)</Label>
                <CopyButton value={timezone.isoString} />
              </div>
              <p className={styles.p3}>{timezone.isoString || '—'}</p>
            </div>
            <div className={styles.div7}>
              <div className={styles.div8}>
                <Label>Unix time</Label>
                <CopyButton
                  value={timezone.unixSeconds === null ? '' : String(timezone.unixSeconds)}
                />
              </div>
              <p className={styles.p4}>{timezone.unixSeconds ?? '—'}</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </WorkspaceShell>
  );
};
