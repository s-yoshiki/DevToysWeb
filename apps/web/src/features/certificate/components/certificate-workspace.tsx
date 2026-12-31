import { Sparkles } from 'lucide-react';
import { useId } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ErrorBanner } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import type { PemError } from '../functions/pem';
import { type CertificateItem, useCertificate } from '../hooks/use-certificate';
import { CertificateCard } from './certificate-card';
import styles from './certificate-workspace.module.css';

export const CertificateWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const state = useCertificate();

  const inputErrors: Record<PemError, string> = {
    'too-large': t('入力が大きすぎます。', 'The input is too large.'),
    'too-many': t('証明書が多すぎます（最大20件）。', 'Too many certificates (20 at most).'),
    'no-certificate': t(
      '「-----BEGIN CERTIFICATE-----」で始まるPEMが見つかりません。',
      'No PEM block starting with "-----BEGIN CERTIFICATE-----" was found.',
    ),
  };
  const itemErrors: Record<Extract<CertificateItem, { error: string }>['error'], string> = {
    unterminated: t('ENDの行がありません。', 'The END line is missing.'),
    'bad-base64': t('Base64が不正です。', 'The Base64 data is invalid.'),
    'bad-der': t(
      'X.509証明書として読み取れません。',
      'The data cannot be read as an X.509 certificate.',
    ),
  };

  return (
    <WorkspaceShell tool={tool} onClear={state.clear}>
      <div className={styles.root}>
        <div className={styles.input}>
          <div className={styles.inputHeader}>
            <Label htmlFor={`${fieldId}-pem`}>
              {t('PEM証明書（チェーン可）', 'PEM certificate (or chain)')}
            </Label>
            <Button variant="ghost" size="sm" onClick={state.loadSample}>
              <Sparkles className={styles.icon} />
              {t('サンプル証明書', 'Sample certificate')}
            </Button>
          </div>
          <Textarea
            id={`${fieldId}-pem`}
            className={styles.textarea}
            value={state.input}
            onChange={(event) => state.setInput(event.target.value)}
            spellCheck={false}
            autoComplete="off"
            placeholder="-----BEGIN CERTIFICATE-----"
          />
          <p className={styles.note}>
            {t(
              '解析はブラウザ内で行います。署名や信頼チェーンの検証はしません。',
              'Decoded in your browser. Signatures and trust chains are not verified.',
            )}
          </p>
        </div>
        {state.hasPrivateKey && (
          <p className={styles.warning} role="alert">
            {t(
              '警告: 秘密鍵が含まれています。秘密鍵は解析しません。入力欄から削除し、漏えいの可能性があれば鍵を更新してください。',
              'Warning: a private key was pasted. It is not decoded. Remove it, and rotate the key if it may have been exposed.',
            )}
          </p>
        )}
        {state.error && !(state.hasPrivateKey && state.error === 'no-certificate') && (
          <ErrorBanner message={inputErrors[state.error]} />
        )}
        {state.items.map((item, index) =>
          'error' in item ? (
            <ErrorBanner
              key={index}
              title={`#${index + 1} ${itemErrors[item.error]}`}
              message={item.detail ?? ''}
            />
          ) : (
            <CertificateCard
              key={index}
              index={index}
              certificate={item.certificate}
              der={item.der}
              now={state.now}
            />
          ),
        )}
      </div>
    </WorkspaceShell>
  );
};
