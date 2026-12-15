'use client';

import { Download, MapPin, ShieldCheck } from 'lucide-react';
import { useId } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { formatBytes } from '@/libs/domain/bytes';
import type { WorkspaceProps } from '@/workspaces/types';
import { useExif } from '../hooks/use-exif';
import { ExifTable } from './exif-table';
import styles from './exif-workspace.module.css';

export const ExifWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const exif = useExif();

  return (
    <WorkspaceShell tool={tool} onClear={exif.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <CardTitle className={styles.cardTitle1}>{t('EXIFを読み取る', 'Read EXIF')}</CardTitle>
        </CardHeader>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div1}>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-exif-file`}>
                {t('JPEG画像（最大15MB）', 'JPEG image (max 15 MB)')}
              </Label>
              <Input
                id={`${fieldId}-exif-file`}
                type="file"
                accept="image/jpeg,image/jpg"
                onChange={(event) => exif.loadFile(event.target.files?.[0] ?? null)}
              />
            </div>
            <Button variant="outline" disabled={!exif.file} onClick={exif.strip}>
              <ShieldCheck className={styles.shieldCheck1} />
              {t('メタデータを削除', 'Strip metadata')}
            </Button>
          </div>
          {exif.error && <p className={styles.p1}>{exif.error}</p>}
          {exif.located && (
            <p className={styles.p2}>
              <MapPin className={styles.mapPin1} />
              {t(
                'この画像には位置情報が含まれています。共有前に削除を検討してください。',
                'This image carries GPS coordinates. Consider stripping them before sharing.',
              )}
            </p>
          )}
          {exif.cleaned && (
            <div className={styles.div3}>
              <ShieldCheck className={styles.shieldCheck2} />
              <span>
                {t(
                  `メタデータを除去しました（${formatBytes(exif.cleaned.size)}）`,
                  `Metadata removed (${formatBytes(exif.cleaned.size)})`,
                )}
              </span>
              <Button
                variant="ghost"
                size="sm"
                nativeButton={false}
                render={
                  <a href={exif.cleaned.url} download={`clean-${exif.fileName || 'image.jpg'}`} />
                }
              >
                <Download className={styles.shieldCheck1} />
                {t('保存', 'Save')}
              </Button>
            </div>
          )}
          <div className={styles.div4}>
            <ExifTable entries={exif.entries} />
          </div>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
