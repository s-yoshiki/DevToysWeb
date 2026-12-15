'use client';

import { Play, ScanLine, Square } from 'lucide-react';
import { CopyButton } from '@/components/copy-button';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useQrScanner } from '../hooks/use-qr-scanner';
import styles from './qr-scanner-workspace.module.css';

const errorMessages: Record<string, { ja: string; en: string }> = {
  'no-detector': {
    ja: 'このブラウザはBarcodeDetector APIに対応していません。ChromeやEdgeでお試しください。',
    en: 'This browser does not support the BarcodeDetector API. Try Chrome or Edge.',
  },
  'no-camera': {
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
  unknown: { ja: 'スキャナーの起動に失敗しました。', en: 'Failed to start the scanner.' },
};

const isLink = (value: string) => /^https?:\/\//i.test(value);

export const QrScannerWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const scanner = useQrScanner();

  return (
    <WorkspaceShell tool={tool} onClear={scanner.clear}>
      <Card>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div1}>
            <div className={styles.div2}>
              <video ref={scanner.videoRef} playsInline muted className={styles.video1} />
              {scanner.status !== 'scanning' && (
                <span className={styles.span1}>
                  {scanner.status === 'starting'
                    ? t('起動中…', 'Starting…')
                    : t('カメラでQRコードを読み取ります', 'Point your camera at a code')}
                </span>
              )}
            </div>
            <div className={styles.div3}>
              {scanner.status === 'scanning' ? (
                <Button variant="outline" onClick={scanner.stop}>
                  <Square className={styles.square1} />
                  {t('停止', 'Stop')}
                </Button>
              ) : (
                <Button
                  onClick={() => void scanner.start()}
                  disabled={scanner.status === 'starting' || !scanner.detectorSupported}
                >
                  <Play className={styles.square1} />
                  {t('スキャン開始', 'Start scanning')}
                </Button>
              )}
            </div>
            {scanner.status === 'error' && (
              <p className={styles.p1}>
                {t(
                  errorMessages[scanner.errorCode]?.ja ?? errorMessages.unknown.ja,
                  errorMessages[scanner.errorCode]?.en ?? errorMessages.unknown.en,
                )}
              </p>
            )}
            {!scanner.detectorSupported && scanner.status === 'idle' && (
              <p className={styles.p2}>
                {t(
                  'このブラウザはBarcodeDetector APIに対応していません。',
                  'This browser does not support the BarcodeDetector API.',
                )}
              </p>
            )}
          </div>

          <div className={styles.div4}>
            <div className={styles.div5}>
              <ScanLine className={styles.square1} />
              {t('読み取り結果', 'Scanned results')}
            </div>
            {scanner.results.length === 0 ? (
              <p className={styles.p2}>{t('まだ読み取っていません。', 'Nothing scanned yet.')}</p>
            ) : (
              <ul className={styles.ul1}>
                {scanner.results.map((result) => (
                  <li key={`${result.at}-${result.value}`} className={styles.li1}>
                    <div className={styles.div6}>
                      <span className={styles.span2}>{result.format}</span>
                      <CopyButton value={result.value} />
                    </div>
                    {isLink(result.value) ? (
                      <a href={result.value} target="_blank" rel="noreferrer" className={styles.a1}>
                        {result.value}
                      </a>
                    ) : (
                      <p className={styles.p3}>{result.value}</p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
