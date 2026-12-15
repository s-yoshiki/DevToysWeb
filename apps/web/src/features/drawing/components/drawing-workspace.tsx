'use client';

import { Download, Eraser, Pencil, Redo2, Trash2, Undo2 } from 'lucide-react';
import { useId } from 'react';
import { SegmentedControl } from '@/components/segmented-control';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import type { Background } from '../functions/canvas';
import { brushColors, useDrawing } from '../hooks/use-drawing';
import styles from './drawing-workspace.module.css';

/** Checkerboard so a transparent canvas reads as transparent, not as white. */
const transparencyPattern = styles.transparencyPattern1;

export const DrawingWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const drawing = useDrawing();

  return (
    <WorkspaceShell tool={tool} onClear={drawing.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardContent className={styles.cardContent1}>
            <div className={cn(styles.div2, transparencyPattern)}>
              <canvas
                ref={drawing.canvasRef}
                width={drawing.canvasWidth}
                height={drawing.canvasHeight}
                onPointerDown={drawing.begin}
                onPointerMove={drawing.extend}
                onPointerUp={drawing.end}
                onPointerCancel={drawing.end}
                onPointerLeave={drawing.end}
                aria-label={t('キャンバス', 'Drawing canvas')}
                className={styles.canvas1}
              />
            </div>
          </CardContent>
        </Card>

        <div className={styles.div3}>
          <Card className={styles.card2}>
            <CardContent className={styles.cardContent2}>
              <div className={styles.div4}>
                <Label>{t('ツール', 'Tool')}</Label>
                <SegmentedControl<'brush' | 'eraser'>
                  value={drawing.erasing ? 'eraser' : 'brush'}
                  options={[
                    { value: 'brush', label: t('ペン', 'Brush') },
                    { value: 'eraser', label: t('消しゴム', 'Eraser') },
                  ]}
                  onChange={(value) => drawing.setErasing(value === 'eraser')}
                  label={t('ツール', 'Tool')}
                />
              </div>

              <div className={styles.div4}>
                <Label htmlFor={`${fieldId}-drawing-size`}>
                  {t(`太さ (${drawing.size}px)`, `Size (${drawing.size}px)`)}
                </Label>
                <Input
                  id={`${fieldId}-drawing-size`}
                  type="range"
                  min={1}
                  max={72}
                  value={drawing.size}
                  onChange={(event) => drawing.setSize(Number(event.target.value))}
                />
              </div>

              <div className={styles.div4}>
                <Label htmlFor={`${fieldId}-drawing-color`}>{t('色', 'Colour')}</Label>
                <div className={styles.div5}>
                  {brushColors.map((swatch) => (
                    <button
                      key={swatch}
                      type="button"
                      onClick={() => {
                        drawing.setColor(swatch);
                        drawing.setErasing(false);
                      }}
                      aria-label={swatch}
                      aria-pressed={!drawing.erasing && drawing.color === swatch}
                      style={{ backgroundColor: swatch }}
                      className={cn(
                        styles.button1,
                        !drawing.erasing && drawing.color === swatch
                          ? styles.button2
                          : styles.button3,
                      )}
                    />
                  ))}
                </div>
                <Input
                  id={`${fieldId}-drawing-color`}
                  type="color"
                  value={drawing.color}
                  onChange={(event) => {
                    drawing.setColor(event.target.value);
                    drawing.setErasing(false);
                  }}
                  className={styles.input1}
                />
              </div>

              <div className={styles.div4}>
                <Label>{t('背景', 'Background')}</Label>
                <SegmentedControl<Background>
                  value={drawing.background}
                  options={[
                    { value: 'white', label: t('白', 'White') },
                    { value: 'dark', label: t('黒', 'Dark') },
                    { value: 'transparent', label: t('透明', 'None') },
                  ]}
                  onChange={drawing.setBackground}
                  label={t('背景', 'Background')}
                />
              </div>
            </CardContent>
          </Card>

          <Card className={styles.card2}>
            <CardContent className={styles.cardContent3}>
              <Button
                variant="outline"
                size="sm"
                onClick={drawing.undo}
                disabled={!drawing.canUndo}
              >
                <Undo2 className={styles.undo21} />
                {t('元に戻す', 'Undo')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={drawing.redo}
                disabled={!drawing.canRedo}
              >
                <Redo2 className={styles.undo21} />
                {t('やり直す', 'Redo')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={drawing.clear}
                disabled={!drawing.canUndo}
              >
                <Trash2 className={styles.undo21} />
                {t('全消去', 'Clear')}
              </Button>
              <Button size="sm" onClick={drawing.download}>
                <Download className={styles.undo21} />
                {t('PNGで保存', 'Save PNG')}
              </Button>
            </CardContent>
          </Card>

          <p className={styles.p1}>
            {drawing.erasing ? (
              <Eraser className={styles.eraser1} />
            ) : (
              <Pencil className={styles.eraser1} />
            )}
            {t(
              '描いた内容は端末の外に送信されません。ページを離れると消えます。',
              'Nothing leaves your device, and the drawing is lost when you leave the page.',
            )}
          </p>
        </div>
      </div>
    </WorkspaceShell>
  );
};
