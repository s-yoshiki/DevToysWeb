import { Check, ImageOff, LoaderCircle, Minus, Play, X } from 'lucide-react';
import { useId } from 'react';
import { CopyButton } from '@/components/copy-button';
import { Badge } from '@/components/ui/badge';
import { HandoffMenu } from '@/components/handoff-menu';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ErrorBanner } from '@/components/workspace-panes';
import { WorkspaceShell } from '@/components/workspace-shell';
import { usePageReport } from '@/hooks/use-page-report';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import type { WorkspaceProps } from '@/workspaces/types';
import {
  cardFields,
  type OgpField,
  openGraphFields,
  resolveAgainst,
  sharePreview,
} from '../functions/ogp';
import styles from './ogp-check-workspace.module.css';

const statusIcon = {
  ok: <Check className={styles.check1} />,
  missing: <X className={styles.x1} />,
  optional: <Minus className={styles.minus1} />,
};

const FieldTable = ({ title, fields }: { title: string; fields: OgpField[] }) => (
  <Card className={styles.card1}>
    <CardHeader className={styles.cardHeader1}>
      <CardTitle className={styles.cardTitle1}>{title}</CardTitle>
    </CardHeader>
    <CardContent className={styles.cardContent1}>
      <ul className={styles.ul1}>
        {fields.map((field) => (
          <li key={field.key} className={styles.li1}>
            <span className={styles.span1}>{statusIcon[field.status]}</span>
            <span className={styles.span2}>{field.key}</span>
            <span className={cn(styles.span3, !field.value && styles.span4)}>
              {field.value ?? (field.required ? '—' : '')}
            </span>
            {field.value && <CopyButton value={field.value} />}
          </li>
        ))}
      </ul>
    </CardContent>
  </Card>
);

export const OgpCheckWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const page = usePageReport(tool.slug, 'OGP check failed');

  const metadata = page.report?.page ?? {};
  const preview = sharePreview(metadata);
  const base = page.report?.http.finalUrl ?? page.report?.target ?? '';
  const imageUrl = resolveAgainst(preview.image, base);
  const missing = openGraphFields(metadata).filter((field) => field.status === 'missing');
  const hostname = URL.canParse(base) ? new URL(base).hostname : base;

  return (
    <WorkspaceShell tool={tool} onClear={page.clear}>
      <div className={styles.div1}>
        <Card className={styles.card2}>
          <CardContent className={styles.cardContent2}>
            <Label htmlFor={`${fieldId}-ogp-check-url`}>URL</Label>
            <div className={styles.div2}>
              <Input
                id={`${fieldId}-ogp-check-url`}
                value={page.url}
                spellCheck={false}
                onChange={(event) => page.setUrl(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') page.run();
                }}
              />
              <Button onClick={page.run} disabled={page.loading || !page.url.trim()}>
                {page.loading ? (
                  <LoaderCircle className={styles.loaderCircle1} />
                ) : (
                  <Play className={styles.play1} />
                )}
                {t('確認', 'Check')}
              </Button>
              <HandoffMenu from={tool.slug} kind="url" value={page.url.trim()} />
            </div>
            <p className={styles.p1}>
              {t(
                'OGPとX Cardのタグを取得し、SNSでの見え方を再現します。',
                'Fetches the Open Graph and X Card tags and reproduces how the page will look when shared.',
              )}
            </p>
          </CardContent>
        </Card>

        {page.error && (
          <Card className={styles.card1}>
            <ErrorBanner message={page.error} />
          </Card>
        )}

        {page.report && (
          <>
            <Card className={styles.card1}>
              <CardHeader className={styles.cardHeader2}>
                <CardTitle className={styles.cardTitle1}>
                  {t('シェアプレビュー', 'Share preview')}
                </CardTitle>
                {missing.length ? (
                  <Badge variant="destructive">
                    {t(
                      `必須タグ ${missing.length}件が未設定`,
                      `${missing.length} required tag(s) missing`,
                    )}
                  </Badge>
                ) : (
                  <Badge>{t('必須タグはすべて設定済み', 'All required tags present')}</Badge>
                )}
              </CardHeader>
              <CardContent className={styles.cardContent3}>
                <div className={styles.div3}>
                  <div className={styles.div4}>
                    {imageUrl ? (
                      // the preview must load a remote image exactly as a scraper would
                      <img
                        src={imageUrl}
                        alt={metadata['og:image:alt'] ?? ''}
                        className={styles.img1}
                      />
                    ) : (
                      <span className={styles.span5}>
                        <ImageOff className={styles.imageOff1} />
                        {t('og:imageが未設定です', 'No og:image set')}
                      </span>
                    )}
                  </div>
                  <div className={styles.div5}>
                    <p className={styles.p2}>{preview.siteName ?? hostname}</p>
                    <p className={styles.p3}>
                      {preview.title ?? t('（タイトルなし）', '(no title)')}
                    </p>
                    <p className={styles.p4}>
                      {preview.description ?? t('（説明なし）', '(no description)')}
                    </p>
                  </div>
                </div>
                <p className={styles.p5}>
                  {t('カード種別', 'Card type')}: {preview.card ?? '—'}
                </p>
              </CardContent>
            </Card>

            <div className={styles.div6}>
              <FieldTable title="Open Graph" fields={openGraphFields(metadata)} />
              <FieldTable title="X (Twitter) Card" fields={cardFields(metadata)} />
            </div>
          </>
        )}
      </div>
    </WorkspaceShell>
  );
};
