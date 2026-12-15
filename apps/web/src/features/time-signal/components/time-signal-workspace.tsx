'use client';

import { BellRing, CircleAlert, Volume2 } from 'lucide-react';
import { useId } from 'react';
import { useLocale } from '@/components/locale-provider';
import { SegmentedControl, ToggleRow } from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { formatClock } from '@/libs/domain/duration';
import type { WorkspaceProps } from '@/workspaces/types';
import { formatWallClock, type SignalInterval, signalIntervals } from '../functions/time-signal';
import { type SignalStyle, useTimeSignal } from '../hooks/use-time-signal';
import styles from './time-signal-workspace.module.css';

export const TimeSignalWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const { locale } = useLocale();
  const t = useTranslate();
  const signal = useTimeSignal();

  const intervalOptions = signalIntervals.map((value) => ({
    value: String(value) as `${SignalInterval}`,
    label: value === 60 ? t('毎正時', 'Hourly') : t(`${value}分`, `${value} min`),
  }));

  return (
    <WorkspaceShell tool={tool} onClear={signal.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardContent className={styles.cardContent1}>
            <span className={styles.span1}>
              {signal.now ? formatWallClock(signal.now) : '--:--:--'}
            </span>
            <p className={styles.p1}>
              {signal.now
                ? signal.now.toLocaleDateString(locale === 'ja' ? 'ja-JP' : 'en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    weekday: 'long',
                  })
                : ' '}
            </p>
            <div className={styles.div2}>
              <Badge variant={signal.enabled ? 'default' : 'secondary'}>
                {signal.enabled ? t('時報オン', 'Signal on') : t('時報オフ', 'Signal off')}
              </Badge>
              <p className={styles.p1}>
                {t('次のお知らせまで', 'Next signal in')}{' '}
                <span className={styles.span2}>{formatClock(signal.countdownMs)}</span>
              </p>
            </div>
          </CardContent>
        </Card>

        <div className={styles.div3}>
          <Card className={styles.card1}>
            <CardContent className={styles.cardContent2}>
              <ToggleRow
                id={`${fieldId}-time-signal-enabled`}
                label={t('時報を有効にする', 'Enable the time signal')}
                checked={signal.enabled}
                onChange={signal.setEnabled}
              />
              <div className={styles.div4}>
                <Label>{t('音の種類', 'Sound')}</Label>
                <SegmentedControl<SignalStyle>
                  value={signal.style}
                  options={[
                    { value: 'telephone', label: t('117風（音声）', '117 voice') },
                    { value: 'pips', label: t('時報音（ピッ×3＋ポーン）', 'Pips') },
                    { value: 'count', label: t('時刻の数だけ鳴らす', 'Count the hour') },
                  ]}
                  onChange={signal.setStyle}
                  label={t('音の種類', 'Sound')}
                />
                {signal.style === 'telephone' && (
                  <p className={styles.p2}>
                    {t(
                      '10秒ごとに時刻を読み上げ、3秒前から時報音を鳴らします。',
                      'Announces the time every 10 seconds, with pips starting 3 seconds before.',
                    )}
                  </p>
                )}
              </div>
              {signal.style !== 'telephone' && (
                <div className={styles.div4}>
                  <Label>{t('お知らせの間隔', 'Interval')}</Label>
                  <SegmentedControl
                    value={String(signal.interval) as `${SignalInterval}`}
                    options={intervalOptions}
                    onChange={(value) => signal.setInterval(Number(value) as SignalInterval)}
                    label={t('お知らせの間隔', 'Interval')}
                  />
                </div>
              )}
              <Button variant="outline" onClick={signal.test}>
                <Volume2 className={styles.volume21} />
                {signal.style === 'telephone'
                  ? t('音声と時報音を試す', 'Test voice and signal')
                  : t('音を試す', 'Test the sound')}
              </Button>
              {!signal.supported && (
                <p className={styles.p3}>
                  <CircleAlert className={styles.circleAlert1} />
                  {t(
                    signal.style === 'telephone' && !signal.speechSupported
                      ? 'このブラウザは音声読み上げに対応していません。'
                      : 'このブラウザは音の再生に対応していません。',
                    signal.style === 'telephone' && !signal.speechSupported
                      ? 'This browser does not support speech synthesis.'
                      : 'This browser cannot play the signal sound.',
                  )}
                </p>
              )}
              <p className={styles.p2}>
                {t(
                  'このページを開いている間だけ動作します。タブを閉じると停止します。',
                  'The signal only runs while this page stays open in a tab.',
                )}
              </p>
            </CardContent>
          </Card>

          <Card className={styles.card2}>
            <CardHeader className={styles.cardHeader1}>
              <CardTitle className={styles.cardTitle1}>
                <BellRing className={styles.bellRing1} />
                {t('お知らせ履歴', 'Signal history')}
              </CardTitle>
            </CardHeader>
            <CardContent className={styles.cardContent3}>
              {signal.history.length ? (
                <ul className={styles.ul1}>
                  {signal.history.map((entry) => (
                    <li key={entry.id} className={styles.li1}>
                      {entry.time}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className={styles.p4}>{t('まだお知らせはありません', 'No signals yet')}</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </WorkspaceShell>
  );
};
