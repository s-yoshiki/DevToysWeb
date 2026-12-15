'use client';

import type { ExifEntry } from '@/features/exif/functions/exif';
import { useTranslate } from '@/hooks/use-translate';
import styles from './exif-table.module.css';

export const ExifTable = ({ entries }: { entries: ExifEntry[] | null }) => {
  const t = useTranslate();

  if (entries === null)
    return (
      <p className={styles.p1}>
        {t('JPEG画像を選択すると撮影情報を表示します', 'Choose a JPEG to inspect its capture data')}
      </p>
    );

  if (entries.length === 0)
    return (
      <p className={styles.p1}>
        {t('この画像にEXIF情報はありません', 'This image carries no EXIF data')}
      </p>
    );

  return (
    <table className={styles.table1}>
      <thead className={styles.thead1}>
        <tr>
          <th className={styles.th1}>{t('グループ', 'Group')}</th>
          <th className={styles.th1}>{t('タグ', 'Tag')}</th>
          <th className={styles.th1}>{t('値', 'Value')}</th>
        </tr>
      </thead>
      <tbody>
        {entries.map((entry) => (
          <tr key={`${entry.group}-${entry.tag}`} className={styles.tr1}>
            <td className={styles.td1}>{entry.group}</td>
            <td className={styles.td2}>{entry.tag}</td>
            <td className={styles.td3}>{entry.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};
