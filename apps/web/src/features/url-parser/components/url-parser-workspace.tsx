'use client';

import { useId } from 'react';

import { CopyButton } from '@/components/copy-button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useUrlParser } from '../hooks/use-url-parser';
import styles from './url-parser-workspace.module.css';

export const UrlParserWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const parser = useUrlParser();
  const { parts } = parser;

  return (
    <WorkspaceShell tool={tool} onClear={parser.clear}>
      <div className={styles.div1}>
        <Card className={styles.card1}>
          <CardContent className={styles.cardContent1}>
            <Label htmlFor={`${fieldId}-url-input`}>URL</Label>
            <Input
              id={`${fieldId}-url-input`}
              value={parser.input}
              onChange={(event) => parser.setInput(event.target.value)}
              className={styles.input1}
              placeholder="https://example.com/path?key=value#hash"
            />
            {parser.error && <p className={styles.p1}>{parser.error}</p>}
          </CardContent>
        </Card>

        {parts && (
          <>
            <Card className={styles.card1}>
              <CardHeader className={styles.cardHeader1}>
                <CardTitle className={styles.cardTitle1}>{t('構成要素', 'Components')}</CardTitle>
              </CardHeader>
              <CardContent className={styles.cardContent2}>
                <Row label="origin" value={parts.origin} />
                <Row label="protocol" value={parts.protocol} />
                <Row label="username" value={parts.username} />
                <Row label="password" value={parts.password} />
                <Row label="hostname" value={parts.hostname} />
                <Row label="port" value={parts.port} />
                <Row label="pathname" value={parts.pathname} />
                <Row label="search" value={parts.search} />
                <Row label="hash" value={parts.hash} />
              </CardContent>
            </Card>

            {parts.segments.length > 0 && (
              <Card className={styles.card1}>
                <CardHeader className={styles.cardHeader1}>
                  <CardTitle className={styles.cardTitle1}>
                    {t('パスセグメント', 'Path segments')}
                  </CardTitle>
                </CardHeader>
                <CardContent className={styles.cardContent3}>
                  {parts.segments.map((segment, index) => (
                    <span key={segment.key} className={styles.span1}>
                      <span className={styles.span2}>{index}</span>
                      {segment.value}
                    </span>
                  ))}
                </CardContent>
              </Card>
            )}

            <Card className={styles.card1}>
              <CardHeader className={styles.cardHeader1}>
                <CardTitle className={styles.cardTitle1}>
                  {t('クエリパラメータ', 'Query parameters')}
                  <span className={styles.span3}>{parts.query.length}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className={styles.cardContent4}>
                {parts.query.length > 0 ? (
                  <div className={styles.div2}>
                    {parts.query.map((param) => (
                      <div key={param.key} className={styles.div3}>
                        <span className={styles.span4}>{param.name}</span>
                        <div className={styles.div4}>
                          <span className={styles.span5}>{param.value}</span>
                          <CopyButton value={param.value} />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={styles.p2}>
                    {t('クエリパラメータはありません', 'No query parameters')}
                  </p>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </WorkspaceShell>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className={styles.div3}>
    <span className={styles.span6}>{label}</span>
    <div className={styles.div4}>
      <span className={styles.span5}>{value || '—'}</span>
      {value && <CopyButton value={value} />}
    </div>
  </div>
);
