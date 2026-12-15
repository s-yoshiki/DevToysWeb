'use client';

import { CodeEditor } from '@/components/code-editor';
import { CopyButton } from '@/components/copy-button';
import { Card, CardContent } from '@/components/ui/card';
import { Pane, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { useMarkdownPreview } from '../hooks/use-markdown-preview';
import styles from './markdown-workspace.module.css';

export const MarkdownWorkspace = ({ tool }: WorkspaceProps) => {
  const t = useTranslate();
  const markdown = useMarkdownPreview();

  return (
    <WorkspaceShell tool={tool} onClear={markdown.clear}>
      <Card className={styles.card1}>
        <CardContent className={styles.cardContent1}>
          <Pane>
            <PaneHeader title="Markdown" />
            <CodeEditor
              value={markdown.input}
              onChange={(value) => markdown.setInput(value)}
              language="markdown"
              ariaLabel="Markdown"
              className={styles.codeEditor1}
            />
          </Pane>
          <Pane variant="result" className={styles.pane1}>
            <PaneHeader
              title={t('プレビュー', 'Preview')}
              actions={<CopyButton value={markdown.html} />}
            />
            <article
              className={`${styles.article1} prose prose-neutral dark:prose-invert`}
              // useMarkdownPreview runs every string through DOMPurify
              dangerouslySetInnerHTML={{ __html: markdown.html }}
            />
          </Pane>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
