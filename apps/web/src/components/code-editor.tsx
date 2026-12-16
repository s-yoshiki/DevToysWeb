import { lazy, Suspense } from 'react';
import type { CodeEditorProps } from './code-editor-types';
import styles from './code-editor.module.css';

export type { CodeEditorProps };

/*
 * Monaco is heavy and needs `window`, so it is its own lazily loaded chunk. The
 * fallback matches an empty pane so there is no layout shift when the editor mounts.
 */
const CodeEditorImpl = lazy(() => import('./code-editor-impl'));

/** Monaco-backed editor used by the code-oriented tool workspaces. */
export const CodeEditor = (props: CodeEditorProps) => (
  <Suspense fallback={<div className={styles.div1} />}>
    <CodeEditorImpl {...props} />
  </Suspense>
);
