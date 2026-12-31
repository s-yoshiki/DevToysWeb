import { Download } from 'lucide-react';
import { useId } from 'react';
import { BatchFileList } from '@/components/batch-file-list';
import { SegmentedControl } from '@/components/segmented-control';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Pane, PaneGrid, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { maxBatchFiles } from '@/hooks/use-image-batch';
import { useTranslate } from '@/hooks/use-translate';
import { formatBytes } from '@/libs/domain/bytes';
import { imageFormatLabels, imageFormats } from '@/libs/domain/image';
import type { WorkspaceProps } from '@/workspaces/types';
import {
  maxTargetWidth,
  type TargetFormat,
  useImageConvert,
  widthPresets,
} from '../hooks/use-image-convert';
import styles from './image-convert-workspace.module.css';

export const ImageConvertWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const images = useImageConvert();
  const result = images.selected?.result;

  const formatOptions: { value: TargetFormat; label: string }[] = [
    { value: 'source', label: t('元の形式', 'Keep format') },
    ...imageFormats.map((value) => ({ value, label: imageFormatLabels[value] })),
  ];

  return (
    <WorkspaceShell tool={tool} onClear={images.clear}>
      <Card className={styles.card}>
        <CardHeader className={styles.header}>
          <CardTitle className={styles.title}>{t('変換設定', 'Conversion settings')}</CardTitle>
          {images.savedRatio > 0 && (
            <Badge variant="outline" className={styles.badge}>
              {formatBytes(images.originalBytes)} → {formatBytes(images.convertedBytes)} (−
              {Math.round(images.savedRatio)}%)
            </Badge>
          )}
        </CardHeader>
        <CardContent className={styles.content}>
          <div className={styles.settings}>
            <div className={styles.wideField}>
              <Label htmlFor={`${fieldId}-files`}>
                {t(
                  `画像ファイル（最大${maxBatchFiles}件・各15MBまで）`,
                  `Image files (up to ${maxBatchFiles}, 15 MB each)`,
                )}
              </Label>
              <Input
                key={images.inputKey}
                id={`${fieldId}-files`}
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => images.loadFiles(event.target.files)}
              />
            </div>
            <div className={styles.field}>
              <Label>{t('出力形式', 'Output format')}</Label>
              <SegmentedControl<TargetFormat>
                value={images.format}
                options={formatOptions}
                onChange={images.setFormat}
                label={t('出力形式', 'Output format')}
              />
              <p className={styles.note}>
                {t(
                  'WebPやAVIFにするとより小さくなります。',
                  'WebP and AVIF usually compress the hardest.',
                )}
              </p>
            </div>
            <div className={styles.field}>
              <Label htmlFor={`${fieldId}-quality`}>
                {t(`品質 (${images.quality}%)`, `Quality (${images.quality}%)`)}
              </Label>
              <Input
                id={`${fieldId}-quality`}
                type="range"
                min={10}
                max={100}
                value={images.quality}
                disabled={images.lossless}
                onChange={(event) => images.setQuality(Number(event.target.value))}
              />
              {images.lossless && (
                <p className={styles.note}>
                  {t(
                    'PNGは可逆圧縮のため品質設定は効きません。',
                    'PNG is lossless, so quality has no effect.',
                  )}
                </p>
              )}
            </div>
            <div className={styles.wideField}>
              <Label htmlFor={`${fieldId}-width`}>
                {t('最大幅 (px, 0で変更しない)', 'Maximum width (px, 0 keeps original)')}
              </Label>
              <div className={styles.widthControls}>
                {widthPresets.map((width) => (
                  <Button
                    key={width}
                    size="sm"
                    variant={images.maxWidth === width ? 'default' : 'outline'}
                    aria-pressed={images.maxWidth === width}
                    onClick={() => images.setMaxWidth(width)}
                  >
                    {width === 0 ? t('変更しない', 'Original') : `${width}px`}
                  </Button>
                ))}
                <Input
                  id={`${fieldId}-width`}
                  type="number"
                  min={0}
                  max={maxTargetWidth}
                  className={styles.widthInput}
                  value={images.maxWidth}
                  onChange={(event) => images.setMaxWidth(Number(event.target.value))}
                />
              </div>
            </div>
            <div className={styles.wideField}>
              <Button
                className={styles.convertButton}
                onClick={images.convert}
                disabled={!images.items.length || images.busy}
              >
                {images.busy
                  ? t('変換中…', 'Converting…')
                  : t(`${images.items.length}件を変換`, `Convert ${images.items.length} file(s)`)}
              </Button>
            </div>
          </div>
          <BatchFileList
            items={images.items}
            rejected={images.rejected}
            selectedId={images.selected?.id}
            onSelect={images.select}
            emptyMessage={t('画像を選択すると一覧に並びます', 'Selected images are listed here')}
          />
          <PaneGrid
            className={styles.previews}
            tabs={[t('元画像', 'Original'), t('変換後', 'Converted')]}
          >
            <Pane>
              <PaneHeader
                title={t('元画像', 'Original')}
                actions={
                  images.selected && (
                    <Badge variant="outline" className={styles.badge}>
                      {formatBytes(images.selected.file.size)}
                    </Badge>
                  )
                }
              />
              <div className={styles.stage}>
                {images.selectedUrl ? (
                  <img
                    src={images.selectedUrl}
                    alt={t('元画像', 'Original image')}
                    className={styles.image}
                  />
                ) : (
                  <p className={styles.placeholder}>
                    {t('画像を選択してください', 'Choose an image to start')}
                  </p>
                )}
              </div>
            </Pane>
            <Pane variant="result">
              <PaneHeader
                title={t('変換後', 'Converted')}
                actions={
                  result && (
                    <div className={styles.resultActions}>
                      <Badge variant="outline" className={styles.badge}>
                        {result.width}×{result.height} · {formatBytes(result.size)}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        nativeButton={false}
                        render={<a href={result.url} download={result.name} />}
                      >
                        <Download className={styles.icon} />
                        {t('保存', 'Save')}
                      </Button>
                    </div>
                  )
                }
              />
              <div className={styles.stage}>
                {result ? (
                  <img
                    src={result.url}
                    alt={t('変換後の画像', 'Converted image')}
                    className={styles.image}
                  />
                ) : (
                  <p className={styles.placeholder}>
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
