'use client';

import { Flag, Pause, Play, RotateCcw } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { formatPrecise } from '@/libs/domain/duration';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import { useStopwatch } from '../hooks/use-stopwatch';
import styles from './stopwatch-workspace.module.css';

export const StopwatchWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const stopwatch = useStopwatch();

  const lapsAsText = stopwatch.laps
    .map((lap) => `${lap.index}\t${formatPrecise(lap.split)}\t${formatPrecise(lap.total)}`)
    .reverse()
    .join('\n');

  return (
    <WorkspaceShell tool={tool} onClear={stopwatch.reset}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardContent className={styles.cardContent1}>
            <span className={styles.span1} aria-live="off">
              {formatPrecise(stopwatch.elapsed)}
            </span>
            <div className={styles.div2}>
              <Button size="lg" onClick={stopwatch.toggle}>
                {stopwatch.running ? (
                  <Pause className={styles.pause1} />
                ) : (
                  <Play className={styles.pause1} />
                )}
                {stopwatch.running
                  ? t('ストップ', 'Stop')
                  : stopwatch.elapsed
                    ? t('再開', 'Resume')
                    : t('スタート', 'Start')}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={stopwatch.recordLap}
                disabled={!stopwatch.running && !stopwatch.elapsed}
              >
                <Flag className={styles.pause1} />
                {t('ラップ', 'Lap')}
              </Button>
              <Button
                size="lg"
                variant="outline"
                onClick={stopwatch.reset}
                disabled={!stopwatch.elapsed && !stopwatch.laps.length}
              >
                <RotateCcw className={styles.pause1} />
                {t('リセット', 'Reset')}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className={styles.card2}>
          <CardHeader className={styles.cardHeader1}>
            <CardTitle className={styles.cardTitle1}>
              {t(`ラップ (${stopwatch.laps.length})`, `Laps (${stopwatch.laps.length})`)}
            </CardTitle>
            <CopyButton value={lapsAsText} />
          </CardHeader>
          <CardContent className={styles.cardContent2}>
            {stopwatch.laps.length ? (
              <ul className={styles.ul1}>
                {stopwatch.laps.map((lap) => (
                  <li key={lap.index} className={styles.li1}>
                    <span className={styles.span2}>#{lap.index}</span>
                    <span
                      className={cn(
                        styles.span3,
                        lap.split === stopwatch.fastest && styles.span4,
                        lap.split === stopwatch.slowest && styles.span5,
                      )}
                    >
                      {formatPrecise(lap.split)}
                    </span>
                    {lap.split === stopwatch.fastest && (
                      <Badge variant="secondary" className={styles.badge1}>
                        {t('最速', 'Fastest')}
                      </Badge>
                    )}
                    <span className={styles.span6}>{formatPrecise(lap.total)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.p1}>
                {t('ラップを押すと記録されます', 'Press Lap to record a split')}
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </WorkspaceShell>
  );
};
