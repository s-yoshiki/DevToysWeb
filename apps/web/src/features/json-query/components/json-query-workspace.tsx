import { useId } from 'react';

import { HandoffMenu } from '@/components/handoff-menu';
import { ResultCard } from '@/components/result-card';
import { SegmentedControl } from '@/components/segmented-control';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { type JsonQueryMode, useJsonQuery } from '../hooks/use-json-query';
import styles from './json-query-workspace.module.css';

const modeOptions: { value: JsonQueryMode; label: string }[] = [
  { value: 'path', label: 'JSONPath' },
  { value: 'schema', label: 'JSON Schema' },
];

export const JsonQueryWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const jsonQuery = useJsonQuery();
  const queryLabel = jsonQuery.mode === 'path' ? 'JSONPath' : 'JSON Schema';

  return (
    <WorkspaceShell tool={tool} onClear={jsonQuery.clear}>
      <div className={styles.div1}>
        <SegmentedControl
          value={jsonQuery.mode}
          options={modeOptions}
          onChange={jsonQuery.setMode}
          label={t('クエリの種類', 'Query type')}
        />
        <Card>
          <CardContent className={styles.cardContent1}>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-json-query-source`}>JSON</Label>
              <Textarea
                id={`${fieldId}-json-query-source`}
                value={jsonQuery.json}
                onChange={(event) => jsonQuery.setJson(event.target.value)}
                className={styles.textarea1}
              />
            </div>
            <div className={styles.div2}>
              <Label htmlFor={`${fieldId}-json-query-expression`}>{queryLabel}</Label>
              {jsonQuery.mode === 'path' ? (
                <Input
                  id={`${fieldId}-json-query-expression`}
                  value={jsonQuery.query}
                  onChange={(event) => jsonQuery.setQuery(event.target.value)}
                  className={styles.input1}
                />
              ) : (
                <Textarea
                  id={`${fieldId}-json-query-expression`}
                  value={jsonQuery.schema}
                  onChange={(event) => jsonQuery.setSchema(event.target.value)}
                  className={styles.textarea1}
                />
              )}
            </div>
          </CardContent>
        </Card>
        <ResultCard
          title={t('結果', 'Result')}
          value={jsonQuery.value}
          error={jsonQuery.error}
          actions={
            !jsonQuery.error && <HandoffMenu from={tool.slug} kind="json" value={jsonQuery.value} />
          }
        />
      </div>
    </WorkspaceShell>
  );
};
