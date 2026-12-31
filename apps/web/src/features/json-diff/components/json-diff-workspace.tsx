import { useId } from 'react';
import { CodeEditor } from '@/components/code-editor';
import { CopyButton } from '@/components/copy-button';
import { ToggleRow } from '@/components/segmented-control';
import { ErrorBanner, Pane, PaneGrid, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import type { JsonDiffKind } from '../functions/json-diff';
import { useJsonDiff } from '../hooks/use-json-diff';
import styles from './json-diff-workspace.module.css';

const markers: Record<JsonDiffKind, string> = { added: '+', removed: '−', changed: '~' };
const maxRows = 500;
const maxValueLength = 300;

const preview = (value: unknown) => {
  const text = JSON.stringify(value);
  return text.length > maxValueLength ? `${text.slice(0, maxValueLength)}…` : text;
};

export const JsonDiffWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const diff = useJsonDiff();
  const kindLabels: Record<JsonDiffKind, string> = {
    added: t('追加', 'Added'),
    removed: t('削除', 'Removed'),
    changed: t('変更', 'Changed'),
  };
  const beforeLabel = t('変更前', 'Before');
  const afterLabel = t('変更後', 'After');
  const sides = [
    { label: beforeLabel, value: diff.before, set: diff.setBefore, error: diff.beforeError },
    { label: afterLabel, value: diff.after, set: diff.setAfter, error: diff.afterError },
  ];

  return (
    <WorkspaceShell tool={tool} onClear={diff.clear}>
      <div className={styles.root}>
        <div className={styles.options}>
          <ToggleRow
            id={`${fieldId}-ignore-order`}
            label={t('配列の順序を無視', 'Ignore array order')}
            checked={diff.ignoreOrder}
            onChange={diff.setIgnoreOrder}
          />
        </div>
        <PaneGrid tabs={[beforeLabel, afterLabel]}>
          {sides.map((side, index) => (
            <Pane key={side.label} variant={index === 0 ? 'source' : 'result'}>
              <PaneHeader title={side.label} />
              <CodeEditor
                value={side.value}
                onChange={side.set}
                language="json"
                ariaLabel={`${side.label} JSON`}
                placeholder={t('JSONを貼り付け…', 'Paste JSON…')}
              />
            </Pane>
          ))}
        </PaneGrid>
        {sides.map(
          (side) =>
            side.error && (
              <ErrorBanner
                key={side.label}
                title={t(
                  `${side.label}のJSONを解析できません`,
                  `Cannot parse the "${side.label}" JSON`,
                )}
                message={side.error}
              />
            ),
        )}
        {diff.error && (
          <ErrorBanner title={t('比較できません', 'Cannot compare')} message={diff.error} />
        )}
        <section className={styles.result} aria-labelledby={`${fieldId}-result`}>
          <div className={styles.resultHeader}>
            <h2 id={`${fieldId}-result`} className={styles.heading}>
              {t('差分', 'Differences')}
            </h2>
            {diff.entries && (
              <ul className={styles.counts} aria-live="polite">
                {(Object.keys(markers) as JsonDiffKind[]).map((kind) => (
                  <li key={kind} className={styles[kind]}>
                    <span aria-hidden="true">{markers[kind]} </span>
                    {kindLabels[kind]} {diff.entries!.filter((e) => e.kind === kind).length}
                  </li>
                ))}
              </ul>
            )}
            <CopyButton value={diff.json} />
          </div>
          {!diff.entries ? (
            <p className={styles.empty}>
              {t(
                '両方に有効なJSONを入力すると差分を表示します。',
                'Enter valid JSON on both sides to see the differences.',
              )}
            </p>
          ) : diff.entries.length === 0 ? (
            <p className={styles.empty}>{t('差分はありません。', 'No differences.')}</p>
          ) : (
            <ul className={styles.list}>
              {diff.entries.slice(0, maxRows).map((entry) => (
                <li key={`${entry.kind}:${entry.path}`} className={styles.entry}>
                  <span className={`${styles.marker} ${styles[entry.kind]}`} aria-hidden="true">
                    {markers[entry.kind]}
                  </span>
                  <div className={styles.detail}>
                    <div>
                      <code className={styles.path}>{entry.path}</code>{' '}
                      <span className={styles.kind}>{kindLabels[entry.kind]}</span>
                    </div>
                    <code className={styles.values}>
                      {entry.kind !== 'added' && preview(entry.before)}
                      {entry.kind === 'changed' && ' → '}
                      {entry.kind !== 'removed' && preview(entry.after)}
                    </code>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {diff.entries && diff.entries.length > maxRows && (
            <p className={styles.empty}>
              {t(
                `先頭の${maxRows}件を表示しています。コピーには全件が含まれます。`,
                `Showing the first ${maxRows} entries. Copy includes all of them.`,
              )}
            </p>
          )}
        </section>
      </div>
    </WorkspaceShell>
  );
};
