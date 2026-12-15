'use client';

import { useId } from 'react';

import { CopyButton } from '@/components/copy-button';
import { SegmentedControl } from '@/components/segmented-control';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { type HmacAlgorithm, hmacAlgorithms } from '@/features/hmac/functions/hmac';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useHmac } from '../hooks/use-hmac';
import styles from './hmac-workspace.module.css';

const algorithmOptions = hmacAlgorithms.map((value) => ({ value, label: value }));

export const HmacWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const hmac = useHmac();

  return (
    <WorkspaceShell tool={tool} onClear={hmac.clear}>
      <Card>
        <CardContent className={styles.cardContent1}>
          <div className={styles.div1}>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-hmac-message`}>{t('メッセージ', 'Message')}</Label>
              <Textarea
                id={`${fieldId}-hmac-message`}
                value={hmac.message}
                onChange={(event) => hmac.setMessage(event.target.value)}
              />
            </div>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-hmac-secret`}>Secret</Label>
              <Textarea
                id={`${fieldId}-hmac-secret`}
                value={hmac.secret}
                onChange={(event) => hmac.setSecret(event.target.value)}
              />
            </div>
          </div>
          <SegmentedControl<HmacAlgorithm>
            value={hmac.algorithm}
            options={algorithmOptions}
            onChange={hmac.setAlgorithm}
            label={t('ハッシュアルゴリズム', 'Hash algorithm')}
          />
          <div className={styles.div3}>
            <CopyButton value={hmac.output} />
          </div>
          <Textarea
            readOnly
            value={hmac.output}
            aria-label={t('署名', 'Signature')}
            className={styles.textarea1}
          />
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
