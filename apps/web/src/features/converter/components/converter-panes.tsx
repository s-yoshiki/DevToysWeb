'use client';

import { ArrowLeftRight, FileInput, FileOutput } from 'lucide-react';
import { CodeEditor } from '@/components/code-editor';
import { languageForFormat } from '@/components/code-editor-language';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pane, PaneHeader } from '@/components/workspace-panes';
import { useTranslate } from '@/hooks/use-translate';
import type { Converter } from '../hooks/use-converter';

const PaneTitle = ({ icon: Icon, label }: { icon: typeof FileInput; label: string }) => (
  <span className="flex items-center gap-1.5">
    <Icon className="size-3.5 text-primary" />
    {label}
  </span>
);

export const InputPane = ({
  converter,
  onCursorChange,
}: {
  converter: Converter;
  onCursorChange?: (position: { line: number; column: number }) => void;
}) => {
  const { dictionary } = useLocale();
  const t = useTranslate();
  return (
    <Pane>
      <PaneHeader
        title={
          <>
            <PaneTitle icon={FileInput} label={dictionary.input} />
            <Badge variant="outline" className="font-mono">
              {converter.inputFormat}
            </Badge>
          </>
        }
      />
      <CodeEditor
        value={converter.input}
        onChange={(value) => converter.setInput(value)}
        onCursorChange={onCursorChange}
        language={languageForFormat(converter.inputFormat)}
        ariaLabel={`${dictionary.input}: ${converter.inputFormat}`}
        placeholder={`${converter.inputFormat} ${t('を入力または貼り付け', '— type or paste here')}…`}
      />
    </Pane>
  );
};

export const OutputPane = ({ converter, label }: { converter: Converter; label: string }) => {
  const { dictionary } = useLocale();
  const t = useTranslate();
  return (
    <Pane variant="result">
      <PaneHeader
        title={
          <>
            <PaneTitle icon={FileOutput} label={dictionary.output} />
            <Badge variant="outline" className="font-mono">
              {label}
            </Badge>
          </>
        }
        actions={
          <div className="flex items-center gap-1">
            {converter.supportsReverse && converter.output && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => converter.changeDirection(!converter.reverse)}
                title={t('出力を入力へ移して逆変換', 'Move output to input and reverse')}
              >
                <ArrowLeftRight className="size-4" />
                {t('入れ替え', 'Swap')}
              </Button>
            )}
            <CopyButton value={converter.output} />
          </div>
        }
      />
      <CodeEditor
        readOnly
        value={converter.output}
        language={languageForFormat(label)}
        ariaLabel={`${dictionary.output}: ${label}`}
        placeholder={t('変換結果がここに表示されます', 'The result will appear here')}
      />
    </Pane>
  );
};
