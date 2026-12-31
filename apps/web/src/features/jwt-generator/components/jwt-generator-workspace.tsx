import { Eye, EyeOff } from 'lucide-react';
import { useId, useState } from 'react';
import { CodeEditor } from '@/components/code-editor';
import { CopyButton } from '@/components/copy-button';
import { SegmentedControl } from '@/components/segmented-control';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorBanner, Pane, PaneGrid, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { type JwtAlgorithm, jwtAlgorithms, minimumSecretBytes } from '../functions/jwt-generator';
import { useJwtGenerator } from '../hooks/use-jwt-generator';
import styles from './jwt-generator-workspace.module.css';

const algorithmOptions = jwtAlgorithms.map((value) => ({ value, label: value }));

export const JwtGeneratorWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const jwt = useJwtGenerator();
  const [visible, setVisible] = useState(false);
  const secretBytes = new TextEncoder().encode(jwt.secret).length;
  const toggleLabel = visible
    ? t('シークレットを隠す', 'Hide secret')
    : t('シークレットを表示', 'Show secret');

  return (
    <WorkspaceShell tool={tool} onClear={jwt.clear}>
      <div className={styles.root}>
        <p className={styles.notice}>
          {t(
            'テスト用のツールです。本番のシークレットは入力しないでください。署名はブラウザ内で行われます。',
            'For testing only. Do not enter production secrets. Signing happens in your browser.',
          )}
        </p>
        <div className={styles.options}>
          <div className={styles.field}>
            <Label htmlFor={`${fieldId}-secret`}>{t('HMACシークレット', 'HMAC secret')}</Label>
            <div className={styles.secretRow}>
              <Input
                id={`${fieldId}-secret`}
                type={visible ? 'text' : 'password'}
                autoComplete="off"
                spellCheck={false}
                value={jwt.secret}
                onChange={(event) => jwt.setSecret(event.target.value)}
                aria-invalid={!jwt.secret}
                aria-describedby={`${fieldId}-secret-note`}
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setVisible(!visible)}
                aria-pressed={visible}
                aria-label={toggleLabel}
                title={toggleLabel}
              >
                {visible ? <EyeOff className={styles.icon} /> : <Eye className={styles.icon} />}
              </Button>
            </div>
            <p
              id={`${fieldId}-secret-note`}
              className={jwt.secret ? styles.note : styles.error}
              aria-live="polite"
            >
              {!jwt.secret
                ? t('シークレットを入力してください。', 'Enter a secret.')
                : secretBytes < minimumSecretBytes[jwt.algorithm]
                  ? t(
                      `${jwt.algorithm}には${minimumSecretBytes[jwt.algorithm]}バイト以上が推奨です（現在${secretBytes}）。`,
                      `${jwt.algorithm} calls for at least ${minimumSecretBytes[jwt.algorithm]} bytes (now ${secretBytes}).`,
                    )
                  : t(`${secretBytes}バイト`, `${secretBytes} bytes`)}
            </p>
          </div>
          <SegmentedControl<JwtAlgorithm>
            value={jwt.algorithm}
            options={algorithmOptions}
            onChange={jwt.setAlgorithm}
            label={t('署名アルゴリズム', 'Signing algorithm')}
          />
        </div>
        {!jwt.payloadValid && (
          <ErrorBanner
            title={t('ペイロードが不正です', 'Invalid payload')}
            message={t('JSONオブジェクトを入力してください。', 'Enter a JSON object.')}
          />
        )}
        {!jwt.headerValid && (
          <ErrorBanner
            title={t('追加ヘッダーが不正です', 'Invalid extra header')}
            message={t(
              'JSONオブジェクトか空欄にしてください。',
              'Use a JSON object or leave it empty.',
            )}
          />
        )}
        {jwt.signError && <ErrorBanner message={jwt.signError} />}
        <PaneGrid>
          <Pane>
            <PaneHeader title={t('ペイロード', 'Payload')} />
            <div className={styles.claims}>
              <Button
                variant="outline"
                size="sm"
                disabled={!jwt.payloadValid}
                onClick={() => jwt.applyClaim('iat', 0)}
              >
                {t('iatを現在に', 'Set iat to now')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!jwt.payloadValid}
                onClick={() => jwt.applyClaim('exp', 3600)}
              >
                {t('expを1時間後に', 'Set exp to +1h')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={!jwt.payloadValid}
                onClick={() => jwt.applyClaim('exp', 86_400)}
              >
                {t('expを1日後に', 'Set exp to +1d')}
              </Button>
            </div>
            <div className={styles.payloadEditor}>
              <CodeEditor
                value={jwt.payload}
                onChange={jwt.setPayload}
                language="json"
                ariaLabel={t('ペイロード（JSON）', 'Payload (JSON)')}
              />
            </div>
            <PaneHeader title={t('追加ヘッダー（任意）', 'Extra header (optional)')} />
            <div className={styles.headerEditor}>
              <CodeEditor
                value={jwt.header}
                onChange={jwt.setHeader}
                language="json"
                ariaLabel={t('追加ヘッダー（JSON）', 'Extra header (JSON)')}
                placeholder='{ "kid": "key-1" }'
              />
            </div>
            {jwt.headerHasAlg && (
              <p className={styles.padded}>
                {t('algは選択した値が使われます。', 'alg always uses the selected algorithm.')}
              </p>
            )}
          </Pane>
          <Pane variant="result">
            <PaneHeader title="JWT" actions={<CopyButton value={jwt.token} />} />
            <output className={styles.token} aria-label="JWT">
              {jwt.token}
            </output>
          </Pane>
        </PaneGrid>
      </div>
    </WorkspaceShell>
  );
};
