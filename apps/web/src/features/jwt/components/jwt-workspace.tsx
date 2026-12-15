'use client';

import { LoaderCircle, Play } from 'lucide-react';
import { useId } from 'react';
import { ApiResult } from '@/components/api-result';
import { SegmentedControl } from '@/components/segmented-control';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { type KeyMode, keyModes, useJwtVerify } from '../hooks/use-jwt-verify';
import styles from './jwt-workspace.module.css';

const keyLabels: Record<KeyMode, string> = {
  secret: 'HMAC Secret',
  jwks: 'JWKS URL',
  publicKey: 'PEM public key',
};

const keyOptions = keyModes.map((value) => ({ value, label: keyLabels[value] }));

export const JwtWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const jwt = useJwtVerify();

  return (
    <WorkspaceShell tool={tool} onClear={jwt.clear}>
      <Card>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div1}>
            <Label htmlFor={`${fieldId}-jwt-token`}>JWT</Label>
            <Textarea
              id={`${fieldId}-jwt-token`}
              value={jwt.token}
              onChange={(event) => jwt.setToken(event.target.value)}
              className={styles.textarea1}
            />
          </div>
          <SegmentedControl<KeyMode>
            value={jwt.mode}
            options={keyOptions}
            onChange={jwt.changeMode}
            label={t('鍵の種類', 'Key material')}
          />
          <div className={styles.div1}>
            <Label htmlFor={`${fieldId}-jwt-key`}>{keyLabels[jwt.mode]}</Label>
            {jwt.mode === 'publicKey' ? (
              <Textarea
                id={`${fieldId}-jwt-key`}
                value={jwt.key}
                onChange={(event) => jwt.setKey(event.target.value)}
                className={styles.textarea2}
              />
            ) : (
              <Input
                id={`${fieldId}-jwt-key`}
                type={jwt.mode === 'secret' ? 'password' : 'url'}
                value={jwt.key}
                onChange={(event) => jwt.setKey(event.target.value)}
                placeholder={jwt.mode === 'jwks' ? 'https://example.com/.well-known/jwks.json' : ''}
              />
            )}
          </div>
          <div className={styles.div2}>
            <div className={styles.div1}>
              <Label htmlFor={`${fieldId}-jwt-issuer`}>Issuer (optional)</Label>
              <Input
                id={`${fieldId}-jwt-issuer`}
                value={jwt.issuer}
                onChange={(event) => jwt.setIssuer(event.target.value)}
              />
            </div>
            <div className={styles.div1}>
              <Label htmlFor={`${fieldId}-jwt-audience`}>Audience (optional)</Label>
              <Input
                id={`${fieldId}-jwt-audience`}
                value={jwt.audience}
                onChange={(event) => jwt.setAudience(event.target.value)}
              />
            </div>
          </div>
          <div className={styles.div3}>
            <Button onClick={jwt.run} disabled={jwt.loading || !jwt.canSubmit}>
              {jwt.loading ? (
                <LoaderCircle className={styles.loaderCircle1} />
              ) : (
                <Play className={styles.play1} />
              )}
              {t('署名を検証', 'Verify signature')}
            </Button>
          </div>
          <p className={styles.p1}>
            {t(
              '入力したJWTと鍵は保存されません。機密性の高い秘密鍵は入力しないでください。',
              'Tokens and keys are not stored. Never enter a private key.',
            )}
          </p>
          <ApiResult value={jwt.output} error={jwt.error} />
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
