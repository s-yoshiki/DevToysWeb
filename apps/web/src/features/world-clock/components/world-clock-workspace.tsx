'use client';

import { Moon, Plus, Sun, X } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { WorkspaceShell } from '@/components/workspace-shell';
import { listTimeZones } from '@/features/timezone/functions/timezone';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import { useWorldClock } from '../hooks/use-world-clock';
import styles from './world-clock-workspace.module.css';

const zoneListId = 'world-clock-options';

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

export const WorldClockWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const clock = useWorldClock();
  const [draft, setDraft] = useState('');

  const zones = listTimeZones();

  const submitDraft = () => {
    if (clock.addZone(draft)) setDraft('');
  };

  return (
    <WorkspaceShell tool={tool} onClear={clock.clear}>
      <datalist id={zoneListId}>
        {zones.map((zone) => (
          <option key={zone} value={zone} />
        ))}
      </datalist>

      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <CardTitle className={styles.cardTitle1}>
            {t('各地の時計', 'Clocks around the world')}
          </CardTitle>
          <div className={styles.div1}>
            <Button
              variant="outline"
              size="sm"
              className={styles.button1}
              onClick={clock.toggleHour12}
            >
              {clock.hour12 ? t('12時間', '12-hour') : t('24時間', '24-hour')}
            </Button>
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
              className={styles.input1}
            />
            <Button variant="outline" size="icon-sm" onClick={submitDraft} disabled={!draft.trim()}>
              <Plus className={styles.plus1} />
              <span className={styles.span1}>{t('追加', 'Add')}</span>
            </Button>
          </div>
        </CardHeader>
        <CardContent className={styles.cardContent1}>
          {clock.rows.length ? (
            <ul className={styles.ul1}>
              {clock.rows.map((row) => (
                <li key={row.zone} className={cn(`${styles.li1} group`, row.isLocal && styles.li2)}>
                  <div className={styles.div2}>
                    <div className={styles.div3}>
                      {row.isDay ? (
                        <Sun className={styles.sun1} aria-hidden />
                      ) : (
                        <Moon className={styles.moon1} aria-hidden />
                      )}
                      <span className={styles.span2}>{row.city}</span>
                      {row.isLocal && (
                        <Badge variant="outline" className={styles.badge2}>
                          {t('現在地', 'Local')}
                        </Badge>
                      )}
                    </div>
                    <div className={styles.div4}>
                      <span>{row.date}</span>
                      <Badge variant="outline" className={styles.badge3}>
                        {row.offset}
                      </Badge>
                      {row.abbreviation && <span>{row.abbreviation}</span>}
                      <ShiftBadge shift={row.shift} />
                    </div>
                  </div>
                  <div className={styles.div5}>
                    <span className={styles.span3}>{row.time}</span>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      className={styles.button2}
                      onClick={() => clock.removeZone(row.zone)}
                    >
                      <X className={styles.plus1} />
                      <span className={styles.span1}>{t('削除', 'Remove')}</span>
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.p1}>
              {clock.ready
                ? t('タイムゾーンを追加してください', 'Add a time zone to start')
                : t('読み込み中…', 'Loading…')}
            </p>
          )}
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
