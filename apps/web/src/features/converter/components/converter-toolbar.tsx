'use client';

import { ArrowRight, Play } from 'lucide-react';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslate } from '@/hooks/use-translate';
import type { Converter } from '../hooks/use-converter';
import styles from './converter-toolbar.module.css';

const DirectionSwitch = ({ converter }: { converter: Converter }) => {
  const t = useTranslate();
  const [from, to] = converter.formats;
  return (
    <fieldset className={styles.fieldset1} aria-label={t('変換方向', 'Conversion direction')}>
      <Button
        size="sm"
        variant={converter.reverse ? 'ghost' : 'default'}
        onClick={() => converter.changeDirection(false)}
        className={styles.button1}
      >
        {from} <ArrowRight className={styles.arrowRight1} /> {to}
      </Button>
      <Button
        size="sm"
        variant={converter.reverse ? 'default' : 'ghost'}
        onClick={() => converter.changeDirection(true)}
        className={styles.button1}
      >
        {to} <ArrowRight className={styles.arrowRight1} /> {from}
      </Button>
    </fieldset>
  );
};

/** Card header: what the workspace does, plus its direction or run control. */
export const ConverterToolbar = ({ converter }: { converter: Converter }) => {
  const { dictionary } = useLocale();
  const t = useTranslate();
  // Nothing to show (no direction switch, not a generator): skip the empty band.
  if (!converter.isGenerator && !converter.supportsReverse) return null;
  return (
    <CardHeader className={styles.cardHeader1}>
      <div className={styles.div1}>
        {/* The conversion flow lives in the status bar; only generators need a label. */}
        {converter.isGenerator ? (
          <CardTitle className={styles.cardTitle1}>{t('生成設定', 'Generator settings')}</CardTitle>
        ) : (
          <span />
        )}
        <div className={styles.div2}>
          {converter.supportsReverse && <DirectionSwitch converter={converter} />}
          {converter.isGenerator && (
            <Button size="sm" onClick={converter.run}>
              <Play className={styles.play1} />
              {dictionary.generate}
            </Button>
          )}
        </div>
      </div>
    </CardHeader>
  );
};
