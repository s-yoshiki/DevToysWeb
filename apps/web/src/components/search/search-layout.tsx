'use client';

import { ExternalLink } from 'lucide-react';
import { useLocale } from '@/components/locale-provider';
import { Button, buttonClassName } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useTranslate } from '@/hooks/use-translate';
import { cn } from '@/libs/utils';
import { CopyButton } from '../copy-button';
import type { Bilingual } from './types';
import styles from './search-layout.module.css';

export const SectionHeading = ({ children }: { children: React.ReactNode }) => (
  <h2 className={styles.h21}>{children}</h2>
);

/** Segmented control for a small, fixed set of choices such as filters and tabs. */
export const OptionGroup = <Value extends string>({
  label,
  value,
  options,
  inline,
  onChange,
}: {
  label: string;
  value: Value;
  options: { value: Value; label: Bilingual }[];
  inline?: boolean;
  onChange: (value: Value) => void;
}) => {
  const { locale } = useLocale();
  return (
    <div className={cn(inline ? styles.div1 : styles.div2)}>
      <span className={styles.span1}>{label}</span>
      <fieldset className={styles.fieldset1} aria-label={label}>
        {options.map((option) => (
          <Button
            key={option.value}
            size="sm"
            variant={value === option.value ? 'default' : 'ghost'}
            onClick={() => onChange(option.value)}
            className={styles.button1}
          >
            {option.label[locale]}
          </Button>
        ))}
      </fieldset>
    </div>
  );
};

export const FiltersCard = ({ children }: { children: React.ReactNode }) => {
  const t = useTranslate();
  return (
    <Card className={styles.card1}>
      <CardHeader className={styles.cardHeader1}>
        <CardTitle className={styles.span1}>{t('検索条件', 'Search filters')}</CardTitle>
      </CardHeader>
      <CardContent className={styles.cardContent1}>{children}</CardContent>
    </Card>
  );
};

/** Query preview, target URL and the button that leaves for the search engine. */
export const SearchPreview = ({
  query,
  url,
  queryId,
  actionLabel,
  children,
}: {
  query: string;
  url: string;
  queryId: string;
  actionLabel: string;
  children?: React.ReactNode;
}) => {
  const t = useTranslate();
  return (
    <Card className={styles.card2}>
      <CardHeader className={styles.cardHeader1}>
        <CardTitle className={styles.span1}>{t('プレビュー', 'Preview')}</CardTitle>
      </CardHeader>
      <CardContent className={styles.cardContent2}>
        <div className={styles.div2}>
          <div className={styles.div3}>
            <Label htmlFor={queryId}>{t('検索クエリ', 'Search query')}</Label>
            <CopyButton value={query} />
          </div>
          <Textarea
            id={queryId}
            readOnly
            value={query}
            placeholder={t(
              '条件を入力するとクエリが表示されます',
              'The query appears as you fill in filters',
            )}
            className={styles.textarea1}
          />
        </div>
        {children}
        <div className={styles.div2}>
          <div className={styles.div3}>
            <span className={styles.span1}>{t('検索URL', 'Search URL')}</span>
            <CopyButton value={url} />
          </div>
          <p className={styles.p1}>
            {url || t('条件を入力するとURLが表示されます', 'The URL appears once a query exists')}
          </p>
        </div>
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClassName({ className: styles.className1 })}
          >
            <ExternalLink className={styles.externalLink1} />
            {actionLabel}
          </a>
        ) : (
          <Button className={styles.className1} disabled>
            <ExternalLink className={styles.externalLink1} />
            {actionLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
