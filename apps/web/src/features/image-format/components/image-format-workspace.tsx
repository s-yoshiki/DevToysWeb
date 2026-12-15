'use client';

import { useId } from 'react';

import { BatchFileList } from '@/components/batch-file-list';
import { SegmentedControl } from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import { maxBatchFiles } from '@/hooks/use-image-batch';
import { useTranslate } from '@/hooks/use-translate';
import { formatBytes } from '@/libs/domain/bytes';
import { type ImageFormat, imageFormatLabels, imageFormats } from '@/libs/domain/image';
import type { WorkspaceProps } from '@/workspaces/types';
import { useImageFormat } from '../hooks/use-image-format';
import styles from './image-format-workspace.module.css';

const formatOptions = imageFormats.map((value) => ({ value, label: imageFormatLabels[value] }));

export const ImageFormatWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const images = useImageFormat();

  return (
    <WorkspaceShell tool={tool} onClear={images.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <CardTitle className={styles.cardTitle1}>
            {t('変換設定', 'Conversion settings')}
          </CardTitle>
          {images.totalSaved > 0 && (
            <Badge variant="outline" className={styles.badge1}>
              −{formatBytes(images.totalSaved)}
            </Badge>
          )}
        </CardHeader>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div1}>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-image-format-files`}>
                {t(
                  `画像ファイル（最大${maxBatchFiles}件・各15MBまで）`,
                  `Image files (up to ${maxBatchFiles}, 15 MB each)`,
                )}
              </Label>
              <Input
                id={`${fieldId}-image-format-files`}
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => images.select(event.target.files)}
              />
            </div>
            <div className={styles.div3}>
              <Label>{t('出力形式', 'Output format')}</Label>
              <SegmentedControl<ImageFormat>
                value={images.format}
                options={formatOptions}
                onChange={images.setFormat}
                label={t('出力形式', 'Output format')}
              />
            </div>
            <div className={styles.div3}>
              <Label htmlFor={`${fieldId}-image-format-quality`}>
                {t(`品質 (${images.quality}%)`, `Quality (${images.quality}%)`)}
              </Label>
              <Input
                id={`${fieldId}-image-format-quality`}
                type="range"
                min={10}
                max={100}
                value={images.quality}
                disabled={images.format === 'image/png'}
                onChange={(event) => images.setQuality(Number(event.target.value))}
              />
            </div>
            <div className={styles.div4}>
              <Button onClick={images.convert} disabled={!images.items.length || images.busy}>
                {images.busy
                  ? t('変換中…', 'Converting…')
                  : t(`${images.items.length}件を変換`, `Convert ${images.items.length} file(s)`)}
              </Button>
            </div>
          </div>
          <BatchFileList
            items={images.items}
            rejected={images.rejected}
            emptyMessage={t('画像を選択すると一覧に並びます', 'Selected images are listed here')}
          />
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
