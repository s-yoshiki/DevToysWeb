'use client';

import { Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { useId } from 'react';
import { ToggleRow } from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { formatClock } from '@/libs/domain/duration';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import { useTimer } from '../hooks/use-timer';
import styles from './timer-workspace.module.css';

const presets = [60, 180, 300, 600, 900, 1800];

const radius = 132;
const circumference = 2 * Math.PI * radius;

const ProgressRing = ({ progress, active }: { progress: number; active: boolean }) => (
  <svg viewBox="0 0 300 300" className={styles.svg1} aria-hidden="true">
    <circle cx="150" cy="150" r={radius} fill="none" strokeWidth="10" className={styles.circle1} />
    <circle
      cx="150"
      cy="150"
      r={radius}
      fill="none"
      strokeWidth="10"
      strokeLinecap="round"
      strokeDasharray={circumference}
      strokeDashoffset={circumference * (1 - progress)}
      className={cn(styles.circle2, active ? styles.circle3 : styles.circle4)}
    />
  </svg>
);

const DurationField = ({
  id,
  label,
  value,
  max,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  value: number;
  max: number;
  disabled: boolean;
  onChange: (value: number) => void;
}) => (
  <div className={styles.div1}>
    <Label htmlFor={id}>{label}</Label>
    <Input
      id={id}
      type="number"
      min={0}
      max={max}
      value={value}
      disabled={disabled}
      onChange={(event) =>
        onChange(Math.min(max, Math.max(0, Math.floor(Number(event.target.value) || 0))))
      }
      className={styles.input1}
    />
  </div>
);

export const TimerWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const timer = useTimer();
  const editing = timer.status === 'idle';
  const finished = timer.status === 'finished';

  return (
    <WorkspaceShell tool={tool} onClear={timer.clear}>
      <div className={styles.div2}>
        <Card className={styles.card1}>
          <CardContent className={styles.cardContent1}>
            <div className={styles.div3}>
              <ProgressRing progress={timer.progress} active={timer.status === 'running'} />
              <div className={styles.div4}>
                <span className={cn(styles.span1, finished && styles.span2)} aria-live="polite">
                  {formatClock(timer.remaining)}
                </span>
                {finished && (
                  <Badge className={styles.badge1}>{t('時間になりました', "Time's up")}</Badge>
                )}
                {timer.status === 'paused' && (
                  <Badge variant="secondary">{t('一時停止中', 'Paused')}</Badge>
                )}
              </div>
            </div>

            <div className={styles.div5}>
              {timer.status === 'running' ? (
                <Button size="lg" onClick={timer.pause}>
                  <Pause className={styles.pause1} />
                  {t('一時停止', 'Pause')}
                </Button>
              ) : (
                <Button size="lg" onClick={timer.start} disabled={timer.duration <= 0}>
                  <Play className={styles.pause1} />
                  {timer.status === 'paused' ? t('再開', 'Resume') : t('スタート', 'Start')}
                </Button>
              )}
              <Button size="lg" variant="outline" onClick={timer.reset}>
                <RotateCcw className={styles.pause1} />
                {t('リセット', 'Reset')}
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className={styles.div6}>
          <Card className={styles.card1}>
            <CardContent className={styles.cardContent2}>
              <div className={styles.div7}>
                <DurationField
                  id={`${fieldId}-timer-hours`}
                  label={t('時', 'Hours')}
                  value={timer.hours}
                  max={99}
                  disabled={!editing}
                  onChange={timer.setHours}
                />
                <DurationField
                  id={`${fieldId}-timer-minutes`}
                  label={t('分', 'Minutes')}
                  value={timer.minutes}
                  max={59}
                  disabled={!editing}
                  onChange={timer.setMinutes}
                />
                <DurationField
                  id={`${fieldId}-timer-seconds`}
                  label={t('秒', 'Seconds')}
                  value={timer.seconds}
                  max={59}
                  disabled={!editing}
                  onChange={timer.setSeconds}
                />
              </div>
              {!editing && (
                <p className={styles.p1}>
                  {t(
                    'リセットすると時間を編集できます。',
                    'Reset the timer to edit the duration again.',
                  )}
                </p>
              )}
              <ToggleRow
                id={`${fieldId}-timer-sound`}
                label={t('終了時に音を鳴らす', 'Chime when finished')}
                checked={timer.soundEnabled}
                onChange={timer.setSoundEnabled}
              />
              <p className={styles.p2}>
                {timer.soundEnabled ? (
                  <Volume2 className={styles.volume21} />
                ) : (
                  <VolumeX className={styles.volume21} />
                )}
                {t(
                  'ブラウザの仕様上、最初の操作のあとに音が有効になります。',
                  'Browsers only allow sound after your first interaction with the page.',
                )}
              </p>
            </CardContent>
          </Card>

          <Card className={styles.card1}>
            <CardContent className={styles.cardContent3}>
              <Label>{t('プリセット', 'Presets')}</Label>
              <div className={styles.div8}>
                {presets.map((value) => (
                  <Button
                    key={value}
                    size="sm"
                    variant="outline"
                    onClick={() => timer.applyPreset(value)}
                  >
                    {value < 60
                      ? t(`${value}秒`, `${value}s`)
                      : t(`${value / 60}分`, `${value / 60} min`)}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </WorkspaceShell>
  );
};
