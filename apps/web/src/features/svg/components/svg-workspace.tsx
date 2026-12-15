'use client';

import { CodeEditor } from '@/components/code-editor';
import { CopyButton } from '@/components/copy-button';
import { useLocale } from '@/components/locale-provider';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Pane, PaneHeader } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import { formatBytes } from '@/libs/domain/bytes';
import type { WorkspaceProps } from '@/workspaces/types';
import { useSvgOptimizer } from '../hooks/use-svg-optimizer';
import styles from './svg-workspace.module.css';

const checkerboard = styles.checkerboard1;

export const SvgWorkspace = ({ tool }: WorkspaceProps) => {
  const { dictionary } = useLocale();
  const t = useTranslate();
  const svg = useSvgOptimizer();

  return (
    <WorkspaceShell tool={tool} onClear={svg.clear}>
      <Card className={styles.card1}>
        <CardHeader className={styles.cardHeader1}>
          <div className={styles.div1}>
            <CardTitle className={styles.cardTitle1}>{t('SVGを最適化', 'Optimise SVG')}</CardTitle>
            {svg.output && (
              <Badge variant="secondary" className={styles.badge1}>
                {formatBytes(svg.input.length)} → {formatBytes(svg.output.length)} (−
                {svg.savedRatio.toFixed(1)}%)
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className={styles.cardContent1}>
          {svg.error && <p className={styles.p1}>{svg.error}</p>}
          <div className={styles.div2}>
            <Pane className={styles.pane1}>
              <PaneHeader title={dictionary.input} />
              <CodeEditor
                value={svg.input}
                onChange={(value) => svg.setInput(value)}
                language="xml"
                ariaLabel={dictionary.input}
                className={styles.codeEditor1}
              />
            </Pane>
            <div className={`${styles.div3} ${checkerboard}`}>
              {svg.dataUri && (
                // the source is a client-side data URI
                <img
                  src={svg.dataUri}
                  alt={t('SVGプレビュー', 'SVG preview')}
                  className={styles.img1}
                />
              )}
            </div>
          </div>
          <div className={styles.div4}>
            <div className={styles.div5}>
              <span className={styles.span1}>{t('最適化後のSVG', 'Optimised SVG')}</span>
              <CopyButton value={svg.output} />
            </div>
            <CodeEditor
              readOnly
              value={svg.output}
              language="xml"
              ariaLabel={t('最適化後のSVG', 'Optimised SVG')}
              className={styles.codeEditor2}
            />
            <div className={styles.div6}>
              <span className={styles.span1}>CSS data URI</span>
              <CopyButton value={svg.dataUri} />
            </div>
            <CodeEditor
              readOnly
              value={svg.dataUri}
              wordWrap
              ariaLabel="CSS data URI"
              className={styles.codeEditor3}
            />
          </div>
        </CardContent>
      </Card>
    </WorkspaceShell>
  );
};
