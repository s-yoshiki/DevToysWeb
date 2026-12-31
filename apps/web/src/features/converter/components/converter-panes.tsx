import { ArrowLeftRight, FileInput, FileOutput } from 'lucide-react';
import { CodeEditor } from '@/components/code-editor';
import { languageForFormat } from '@/components/code-editor-language';
import { CopyButton } from '@/components/copy-button';
import { HandoffMenu } from '@/components/handoff-menu';
import { useLocale } from '@/components/locale-provider';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Pane, PaneHeader } from '@/components/workspace-panes';
import { useTranslate } from '@/hooks/use-translate';
import { kindOfFormat } from '@/libs/domain/handoff';
import type { Converter } from '../hooks/use-converter';
import styles from './converter-panes.module.css';

const PaneTitle = ({ icon: Icon, label }: { icon: typeof FileInput; label: string }) => (
  <span className={styles.span1}>
    <Icon className={styles.icon1} />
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
            <Badge variant="outline" className={styles.badge1}>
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

export const OutputPane = ({
  converter,
  label,
  slug,
}: {
  converter: Converter;
  label: string;
  slug: string;
}) => {
  const { dictionary } = useLocale();
  const t = useTranslate();
  return (
    <Pane variant="result">
      <PaneHeader
        title={
          <>
            <PaneTitle icon={FileOutput} label={dictionary.output} />
            <Badge variant="outline" className={styles.badge1}>
              {label}
            </Badge>
          </>
        }
        actions={
          <div className={styles.div1}>
            {converter.supportsReverse && converter.output && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => converter.changeDirection(!converter.reverse)}
                title={t('出力を入力へ移して逆変換', 'Move output to input and reverse')}
              >
                <ArrowLeftRight className={styles.arrowLeftRight1} />
                {t('入れ替え', 'Swap')}
              </Button>
            )}
            {!converter.isGenerator && (
              <HandoffMenu from={slug} kind={kindOfFormat(label)} value={converter.output} />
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
