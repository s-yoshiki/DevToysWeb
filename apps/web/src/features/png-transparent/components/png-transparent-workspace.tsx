'use client';

import { Download, Pipette } from 'lucide-react';
import { useId } from 'react';
import { ToggleRow } from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorBanner } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import { usePngTransparent } from '../hooks/use-png-transparent';
import styles from './png-transparent-workspace.module.css';

const transparencyPattern = styles.transparencyPattern1;

export const PngTransparentWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const png = usePngTransparent();

  return (
    <WorkspaceShell tool={tool} onClear={png.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardHeader className={styles.cardHeader1}>
            <CardTitle className={styles.cardTitle1}>{t('プレビュー', 'Preview')}</CardTitle>
            {png.source && (
              <Badge variant="outline" className={styles.badge1}>
                {png.source.width}×{png.source.height} · {t('透過', 'cleared')}{' '}
                {png.clearedRatio.toFixed(1)}%
              </Badge>
            )}
          </CardHeader>
          {png.error && <ErrorBanner message={png.error} />}
          <CardContent className={styles.cardContent1}>
            {png.source ? (
              <div className={cn(styles.div2, transparencyPattern)}>
                <canvas
                  ref={png.canvasRef}
                  onClick={png.pick}
                  aria-label={t('クリックで色を選択', 'Click to sample a colour')}
                  className={styles.canvas1}
                />
              </div>
            ) : (
              <p className={styles.p1}>
                {png.busy
                  ? t('読み込み中…', 'Loading…')
                  : t('画像を選択してください', 'Choose an image to begin')}
              </p>
            )}
          </CardContent>
        </Card>

        <div className={styles.div3}>
          <Card className={styles.card2}>
            <CardContent className={styles.cardContent2}>
              <div className={styles.div4}>
                <Label htmlFor={`${fieldId}-png-transparent-file`}>
                  {t('画像ファイル', 'Image file')}
                </Label>
                <Input
                  id={`${fieldId}-png-transparent-file`}
                  type="file"
                  accept="image/*"
                  onChange={(event) => png.load(event.target.files?.[0])}
                />
              </div>

              <div className={styles.div4}>
                <Label htmlFor={`${fieldId}-png-transparent-color`}>
                  {t('透明にする色', 'Colour to clear')}
                </Label>
                <div className={styles.div5}>
                  <Input
                    id={`${fieldId}-png-transparent-color`}
                    type="color"
                    value={png.color}
                    onChange={(event) => png.setColor(event.target.value)}
                    className={styles.input1}
                  />
                  <Input
                    value={png.color}
                    spellCheck={false}
                    onChange={(event) => png.setColor(event.target.value)}
                    className={styles.input2}
                  />
                </div>
                <p className={styles.p2}>
                  <Pipette className={styles.pipette1} />
                  {t(
                    'プレビューをクリックしても色を選べます。',
                    'You can also click the preview to sample a colour.',
                  )}
                </p>
              </div>

              <div className={styles.div4}>
                <Label htmlFor={`${fieldId}-png-transparent-tolerance`}>
                  {t(`許容差 (${png.tolerance}%)`, `Tolerance (${png.tolerance}%)`)}
                </Label>
                <Input
                  id={`${fieldId}-png-transparent-tolerance`}
                  type="range"
                  min={0}
                  max={100}
                  value={png.tolerance}
                  onChange={(event) => png.setTolerance(Number(event.target.value))}
                />
              </div>

              <ToggleRow
                id={`${fieldId}-png-transparent-soften`}
                label={t('境界をなめらかにする', 'Soften the edges')}
                checked={png.soften}
                onChange={png.setSoften}
              />

              <Button onClick={png.download} disabled={!png.source}>
                <Download className={styles.download1} />
                {t('PNGで保存', 'Save PNG')}
              </Button>
            </CardContent>
          </Card>

          <p className={styles.p3}>
            {t(
              '処理はすべてブラウザ内で行われ、画像はアップロードされません。',
              'Everything runs in your browser — the image is never uploaded.',
            )}
          </p>
        </div>
      </div>
    </WorkspaceShell>
  );
};
