'use client';

import { ArrowRight, Play } from 'lucide-react';
import { useLocale } from '@/components/locale-provider';
import { Button } from '@/components/ui/button';
import { CardHeader, CardTitle } from '@/components/ui/card';
import { useTranslate } from '@/hooks/use-translate';
import type { Converter } from '../hooks/use-converter';

const DirectionSwitch = ({ converter }: { converter: Converter }) => {
  const t = useTranslate();
  const [from, to] = converter.formats;
  return (
    <fieldset
      className="flex rounded-md border bg-background p-0.5"
      aria-label={t('変換方向', 'Conversion direction')}
    >
      <Button
        size="sm"
        variant={converter.reverse ? 'ghost' : 'default'}
        onClick={() => converter.changeDirection(false)}
        className="h-6 px-3 text-xs"
      >
        {from} <ArrowRight className="size-3" /> {to}
      </Button>
      <Button
        size="sm"
        variant={converter.reverse ? 'default' : 'ghost'}
        onClick={() => converter.changeDirection(true)}
        className="h-6 px-3 text-xs"
      >
        {to} <ArrowRight className="size-3" /> {from}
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
    <CardHeader className="border-b bg-editor-bar py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* The conversion flow lives in the status bar; only generators need a label. */}
        {converter.isGenerator ? (
          <CardTitle className="text-xs font-semibold">
            {t('生成設定', 'Generator settings')}
          </CardTitle>
        ) : (
          <span />
        )}
        <div className="flex flex-wrap items-center gap-2">
          {converter.supportsReverse && <DirectionSwitch converter={converter} />}
          {converter.isGenerator && (
            <Button size="sm" onClick={converter.run}>
              <Play className="size-4" />
              {dictionary.generate}
            </Button>
          )}
        </div>
      </div>
    </CardHeader>
  );
};
