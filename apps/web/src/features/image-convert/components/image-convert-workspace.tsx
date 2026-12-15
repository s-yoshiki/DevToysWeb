'use client';

import { Download } from 'lucide-react';
import { useId } from 'react';
import { SegmentedControl } from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pane, PaneGrid, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { formatBytes } from '@/libs/domain/bytes';
import { type ImageFormat, imageFormatLabels, imageFormats } from '@/libs/domain/image';
import type { WorkspaceProps } from '@/workspaces/types';
import { useImageConvert } from '../hooks/use-image-convert';
import styles from './image-convert-workspace.module.css';

const formatOptions = imageFormats.map((value) => ({ value, label: imageFormatLabels[value] }));

export const ImageConvertWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const image = useImageConvert();

  return (
    <WorkspaceShell tool={tool} onClear={image.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <CardTitle className={styles.cardTitle1}>
            {t('変換設定', 'Conversion settings')}
          </CardTitle>
        </CardHeader>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div1}>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-image-file`}>
                {t('画像ファイル（最大15MB）', 'Image file (max 15 MB)')}
              </Label>
              <Input
                id={`${fieldId}-image-file`}
                type="file"
                accept="image/*"
                onChange={(event) => image.loadFile(event.target.files?.[0])}
              />
            </div>
            <div className={styles.div3}>
              <Label>{t('出力形式', 'Output format')}</Label>
              <SegmentedControl<ImageFormat>
                value={image.format}
                options={formatOptions}
                onChange={image.setFormat}
                label={t('出力形式', 'Output format')}
              />
            </div>
            <div className={styles.div3}>
              <Label htmlFor={`${fieldId}-image-quality`}>
                {t(`品質 (${image.quality}%)`, `Quality (${image.quality}%)`)}
              </Label>
              <Input
                id={`${fieldId}-image-quality`}
                type="range"
                min={10}
                max={100}
                value={image.quality}
                disabled={image.format === 'image/png'}
                onChange={(event) => image.setQuality(Number(event.target.value))}
              />
            </div>
            <div className={styles.div3}>
              <Label htmlFor={`${fieldId}-image-width`}>
                {t('最大幅 (px, 0で無効)', 'Max width (px, 0 disables)')}
              </Label>
              <Input
                id={`${fieldId}-image-width`}
                type="number"
                min={0}
                max={10000}
                value={image.maxWidth}
                onChange={(event) => image.setMaxWidth(Number(event.target.value))}
              />
            </div>
            <div className={styles.div4}>
              <Button onClick={image.convert} disabled={!image.source || image.busy}>
                {image.busy ? t('変換中…', 'Converting…') : t('変換する', 'Convert')}
              </Button>
            </div>
          </div>
          {image.error && <p className={styles.p1}>{image.error}</p>}
          <PaneGrid className={styles.paneGrid1}>
            <Pane>
              <PaneHeader
                title={t('元画像', 'Original')}
                actions={
                  image.source && (
                    <Badge variant="outline" className={styles.badge1}>
                      {formatBytes(image.source.file.size)}
                    </Badge>
                  )
                }
              />
              <div className={styles.div5}>
                {image.source ? (
                  // the source is a local object URL
                  <img
                    src={image.source.url}
                    alt={t('元画像', 'Original image')}
                    className={styles.img1}
                  />
                ) : (
                  <p className={styles.p2}>
                    {t('画像を選択してください', 'Choose an image to start')}
                  </p>
                )}
              </div>
            </Pane>
            <Pane variant="result">
              <PaneHeader
                title={t('変換後', 'Converted')}
                actions={
                  image.result && (
                    <div className={styles.div6}>
                      <Badge variant="outline" className={styles.badge1}>
                        {image.result.width}×{image.result.height} ·{' '}
                        {formatBytes(image.result.size)}
                        {image.savedRatio > 0 && ` (−${image.savedRatio.toFixed(0)}%)`}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        nativeButton={false}
                        render={
                          <a
                            href={image.result.url}
                            download={`converted.${imageFormatLabels[image.format].toLowerCase()}`}
                          />
                        }
                      >
                        <Download className={styles.download1} />
                        {t('保存', 'Save')}
                      </Button>
                    </div>
                  )
                }
              />
              <div className={styles.div5}>
                {image.result ? (
                  // the source is a local object URL
                  <img
                    src={image.result.url}
                    alt={t('変換後の画像', 'Converted image')}
                    className={styles.img1}
                  />
                ) : (
                  <p className={styles.p2}>
                    {t('結果がここに表示されます', 'The result will appear here')}
                  </p>
                )}
              </div>
            </Pane>
          </PaneGrid>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
