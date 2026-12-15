'use client';

import { useId } from 'react';

import { CopyButton } from '@/components/copy-button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useBase64Image } from '../hooks/use-base64-image';
import styles from './base64-image-workspace.module.css';

const checkerboard = styles.checkerboard1;

export const Base64ImageWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const image = useBase64Image();

  return (
    <WorkspaceShell tool={tool} onClear={image.clear}>
      <Card>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div1}>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-base64-image-file`}>
                {t('画像ファイル（最大5MB）', 'Image file (max 5 MB)')}
              </Label>
              <Input
                id={`${fieldId}-base64-image-file`}
                type="file"
                accept="image/*"
                onChange={(event) => image.loadFile(event.target.files?.[0])}
              />
            </div>
            <div className={styles.div2}>
              <div className={styles.div3}>
                <Label htmlFor={`${fieldId}-base64-image-data`}>Data URL</Label>
                <CopyButton value={image.value} />
              </div>
              <Textarea
                id={`${fieldId}-base64-image-data`}
                value={image.value}
                onChange={(event) => image.setValue(event.target.value)}
                className={styles.textarea1}
              />
            </div>
          </div>
          <div className={`${styles.div4} ${checkerboard}`}>
            {image.valid ? (
              // the source is a client-side data URI
              <img src={image.value} alt="Base64 preview" className={styles.img1} />
            ) : (
              <p className={styles.p1}>
                {t(
                  '有効なBase64画像Data URLを入力してください',
                  'Enter a valid Base64 image Data URL',
                )}
              </p>
            )}
          </div>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
