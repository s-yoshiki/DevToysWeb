import { useEffect, useState } from 'react';
import { useImageBatch } from '@/hooks/use-image-batch';
import { useShareableSetting } from '@/hooks/use-shareable-setting';
import { useTranslate } from '@/hooks/use-translate';
import {
  encodeImage,
  type ImageFormat,
  imageFormats,
  maxImageFileSize,
  sourceImageFormat,
  withImageExtension,
} from '@/libs/domain/image';

/** `source` keeps each file in the format it arrived in. */
export type TargetFormat = 'source' | ImageFormat;

export const widthPresets = [0, 3840, 2560, 1920, 1280, 800] as const;
export const maxTargetWidth = 10000;

const targetFormats: readonly string[] = ['source', ...imageFormats];
const isTargetFormat = (value: TargetFormat) => targetFormats.includes(value);
const isQuality = (value: number) => Number.isInteger(value) && value >= 10 && value <= 100;
const isWidth = (value: number) => Number.isInteger(value) && value >= 0 && value <= maxTargetWidth;

export const useImageConvert = () => {
  const t = useTranslate();
  const [format, setFormat] = useShareableSetting<TargetFormat>(
    'format',
    'image/webp',
    isTargetFormat,
  );
  const [quality, setQuality] = useShareableSetting<number>('quality', 80, isQuality);
  const [maxWidth, setMaxWidth] = useShareableSetting<number>('width', 0, isWidth);
  const [selectedId, setSelectedId] = useState('');
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);
  const [inputKey, setInputKey] = useState(0);

  const batch = useImageBatch((file) => {
    if (!file.type.startsWith('image/')) return t('画像ではありません', 'Not an image file');
    if (file.size > maxImageFileSize) return t('15MBを超えています', 'Larger than 15 MB');
    return '';
  });

  const selected = batch.items.find((item) => item.id === selectedId) ?? batch.items[0];
  const selectedFile = selected?.file;

  // Created inside the effect so that a re-run always yields a URL that is still valid.
  useEffect(() => {
    if (!selectedFile) return;
    const url = URL.createObjectURL(selectedFile);
    setPreview({ file: selectedFile, url });
    return () => URL.revokeObjectURL(url);
  }, [selectedFile]);

  const converted = batch.items.filter((item) => item.result);
  const originalBytes = converted.reduce((total, item) => total + item.file.size, 0);
  const convertedBytes = originalBytes - batch.totalSaved;

  return {
    items: batch.items,
    rejected: batch.rejected,
    busy: batch.busy,
    format,
    setFormat,
    quality,
    setQuality,
    lossless: format === 'image/png',
    maxWidth,
    setMaxWidth: (value: number) =>
      setMaxWidth(Math.min(maxTargetWidth, Math.max(0, Math.round(value) || 0))),
    selected,
    selectedUrl: preview && preview.file === selectedFile ? preview.url : '',
    select: setSelectedId,
    inputKey,
    loadFiles: (files: FileList | null) => {
      setSelectedId('');
      batch.select(files);
    },
    originalBytes,
    convertedBytes,
    savedRatio: originalBytes ? (batch.totalSaved / originalBytes) * 100 : 0,
    convert: () =>
      batch.run(async (file) => {
        const target = format === 'source' ? sourceImageFormat(file) : format;
        const { blob, width, height } = await encodeImage(file, {
          format: target,
          quality,
          maxWidth,
        });
        return { blob, width, height, name: withImageExtension(file.name, target) };
      }),
    clear: () => {
      setSelectedId('');
      setPreview(null);
      setInputKey((key) => key + 1);
      batch.clear();
    },
  };
};
