'use client';

import { Camera, Play, Square, SwitchCamera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useCamera } from '../hooks/use-camera';
import styles from './camera-workspace.module.css';

const errorMessages: Record<string, { ja: string; en: string }> = {
  'no-api': {
    ja: 'このブラウザはカメラAPIに対応していません。',
    en: 'This browser does not support the camera API.',
  },
  NotAllowedError: {
    ja: 'カメラの利用が拒否されました。ブラウザの権限設定を確認してください。',
    en: 'Camera access was denied. Check your browser permissions.',
  },
  NotFoundError: {
    ja: '利用可能なカメラが見つかりませんでした。',
    en: 'No camera device was found.',
  },
  NotReadableError: {
    ja: 'カメラを開始できませんでした。他のアプリが使用中の可能性があります。',
    en: 'Could not start the camera. It may be in use by another app.',
  },
  unknown: { ja: 'カメラの起動に失敗しました。', en: 'Failed to start the camera.' },
};

export const CameraWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const cam = useCamera();

  return (
    <WorkspaceShell tool={tool} onClear={cam.clear}>
      <Card>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div1}>
            <div className={styles.div2}>
              <video
                ref={cam.videoRef}
                playsInline
                muted
                className={styles.video1}
                style={{ transform: cam.facing === 'user' ? 'scaleX(-1)' : undefined }}
              />
              {cam.status !== 'live' && (
                <span className={styles.span1}>
                  {cam.status === 'starting'
                    ? t('起動中…', 'Starting…')
                    : t('カメラは停止中です', 'Camera is off')}
                </span>
              )}
            </div>
            <div className={styles.div3}>
              {cam.status === 'live' ? (
                <Button variant="outline" onClick={cam.stop}>
                  <Square className={styles.square1} />
                  {t('停止', 'Stop')}
                </Button>
              ) : (
                <Button
                  onClick={() => void cam.start(cam.facing)}
                  disabled={cam.status === 'starting'}
                >
                  <Play className={styles.square1} />
                  {t('カメラ開始', 'Start camera')}
                </Button>
              )}
              <Button variant="outline" onClick={cam.flip} disabled={cam.status !== 'live'}>
                <SwitchCamera className={styles.square1} />
                {t('切り替え', 'Flip')}
              </Button>
              <Button onClick={cam.capture} disabled={cam.status !== 'live'}>
                <Camera className={styles.square1} />
                {t('撮影', 'Capture')}
              </Button>
            </div>
            {cam.status === 'error' && (
              <p className={styles.p1}>
                {t(
                  errorMessages[cam.errorCode]?.ja ?? errorMessages.unknown.ja,
                  errorMessages[cam.errorCode]?.en ?? errorMessages.unknown.en,
                )}
              </p>
            )}
          </div>

          <div className={styles.div4}>
            <div className={styles.div5}>
              {cam.photo ? (
                // the source is a client-side data URI
                <img
                  src={cam.photo}
                  alt={t('撮影した写真', 'Captured photo')}
                  className={styles.img1}
                />
              ) : (
                <span className={styles.span2}>
                  {t('ここに撮影した写真が表示されます', 'Your captured photo appears here')}
                </span>
              )}
            </div>
            {cam.photo && (
              <Button nativeButton={false} render={<a href={cam.photo} download="capture.png" />}>
                {t('PNGを保存', 'Save PNG')}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
