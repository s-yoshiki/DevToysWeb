'use client';

import { useId } from 'react';

import { SegmentedControl } from '@/components/segmented-control';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useQrCode } from '../hooks/use-qr-code';
import { type CorrectionLevel, correctionLevels } from '../types/qr-code';
import styles from './qr-code-workspace.module.css';

const levelOptions = correctionLevels.map((value) => ({ value, label: value }));

export const QrCodeWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const qr = useQrCode();

  return (
    <WorkspaceShell tool={tool} onClear={qr.clear}>
      <Card>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div1}>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-qr-content`}>{t('内容', 'Content')}</Label>
              <Textarea
                id={`${fieldId}-qr-content`}
                value={qr.input}
                onChange={(event) => qr.setInput(event.target.value)}
                className={styles.textarea1}
              />
            </div>
            <div className={styles.div3}>
              <div className={styles.div2}>
                <Label htmlFor={`${fieldId}-qr-size`}>{t('サイズ', 'Size')}</Label>
                <Input
                  id={`${fieldId}-qr-size`}
                  type="number"
                  min={128}
                  max={1024}
                  value={qr.size}
                  onChange={(event) => qr.setSize(Number(event.target.value))}
                />
              </div>
              <div className={styles.div2}>
                <Label>{t('誤り訂正', 'Error correction')}</Label>
                <SegmentedControl<CorrectionLevel>
                  value={qr.level}
                  options={levelOptions}
                  onChange={qr.setLevel}
                  label={t('誤り訂正', 'Error correction')}
                />
              </div>
            </div>
            {qr.dataUrl && (
              <Button nativeButton={false} render={<a href={qr.dataUrl} download="qr-code.png" />}>
                {t('PNGを保存', 'Save PNG')}
              </Button>
            )}
            {qr.error && <p className={styles.p1}>{qr.error}</p>}
          </div>
          <div className={styles.div4}>
            {qr.dataUrl && (
              // the source is a client-side data URI
              <img
                src={qr.dataUrl}
                alt={t('生成されたQRコード', 'Generated QR code')}
                width={qr.size}
                height={qr.size}
                className={styles.img1}
              />
            )}
          </div>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
