'use client';

import { useId } from 'react';

import { DateField, NumberField, SelectField, TextField } from '@/components/search/fields';
import {
  FiltersCard,
  OptionGroup,
  SearchPreview,
  SectionHeading,
} from '@/components/search/search-layout';
import { WorkspaceShell } from '@/components/workspace-shell';
import { useTranslate } from '@/hooks/use-translate';
import type { WorkspaceProps } from '@/workspaces/types';
import { fileTypes, googleLanguages, timeRanges } from '../functions/constants';
import { useGoogleSearch } from '../hooks/use-google-search';
import styles from './google-search-workspace.module.css';

export const GoogleSearchWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const { condition, set, query, url, reset } = useGoogleSearch();

  return (
    <WorkspaceShell tool={tool} onClear={reset}>
      <div className={styles.div1}>
        <FiltersCard>
          <section className={styles.section1}>
            <SectionHeading>{t('キーワード', 'Words')}</SectionHeading>
            <TextField
              id={`${fieldId}-g-all-words`}
              label={t('次のキーワードをすべて含む', 'All of these words')}
              placeholder={t('例: 静的サイト 配信', 'e.g. static export')}
              value={condition.allWords}
              onChange={(value) => set('allWords', value)}
            />
            <TextField
              id={`${fieldId}-g-exact-phrase`}
              label={t('次のフレーズを含む', 'This exact word or phrase')}
              placeholder={t('例: App Router', 'e.g. app router')}
              value={condition.exactPhrase}
              onChange={(value) => set('exactPhrase', value)}
            />
            <TextField
              id={`${fieldId}-g-any-words`}
              label={t('次のキーワードのいずれかを含む', 'Any of these words')}
              placeholder={t('例: Next.js Remix', 'e.g. next remix')}
              value={condition.anyWords}
              onChange={(value) => set('anyWords', value)}
            />
            <TextField
              id={`${fieldId}-g-none-words`}
              label={t('次のキーワードを含まない', 'None of these words')}
              placeholder={t('例: 広告 まとめ', 'e.g. ads roundup')}
              value={condition.noneWords}
              onChange={(value) => set('noneWords', value)}
            />
            <div className={styles.div2}>
              <NumberField
                id={`${fieldId}-g-number-from`}
                label={t('数値の範囲(最小)', 'Numbers ranging from')}
                placeholder="100"
                value={condition.numberFrom}
                onChange={(value) => set('numberFrom', value)}
              />
              <NumberField
                id={`${fieldId}-g-number-to`}
                label={t('数値の範囲(最大)', 'Numbers ranging to')}
                placeholder="500"
                value={condition.numberTo}
                onChange={(value) => set('numberTo', value)}
              />
            </div>
          </section>
          <section className={styles.section1}>
            <SectionHeading>{t('キーワードの掲載場所', 'Terms appearing')}</SectionHeading>
            <TextField
              id={`${fieldId}-g-in-title`}
              label={t('ページタイトルに含む', 'In the page title')}
              placeholder={t('例: リリースノート', 'e.g. changelog')}
              hint={t(
                '複数はスペースかカンマで区切り、いずれかに一致します',
                'Separate multiple terms with spaces or commas',
              )}
              value={condition.inTitle}
              onChange={(value) => set('inTitle', value)}
            />
            <TextField
              id={`${fieldId}-g-in-text`}
              label={t('本文に含む', 'In the page text')}
              placeholder={t('例: 移行手順', 'e.g. migration')}
              value={condition.inText}
              onChange={(value) => set('inText', value)}
            />
            <TextField
              id={`${fieldId}-g-in-url`}
              label={t('URLに含む', 'In the page URL')}
              placeholder={t('例: docs', 'e.g. docs')}
              value={condition.inUrl}
              onChange={(value) => set('inUrl', value)}
            />
          </section>
          <section className={styles.section1}>
            <SectionHeading>{t('サイトとファイル', 'Site and file')}</SectionHeading>
            <TextField
              id={`${fieldId}-g-sites`}
              label={t('次のサイトまたはドメイン', 'Site or domain')}
              placeholder="developer.mozilla.org"
              hint={t(
                'URLを貼り付けてもホスト名だけを使います',
                'Pasting a full URL keeps only the host',
              )}
              value={condition.sites}
              onChange={(value) => set('sites', value)}
            />
            <TextField
              id={`${fieldId}-g-exclude-sites`}
              label={t('次のサイトを除外', 'Exclude these sites')}
              placeholder="pinterest.com"
              value={condition.excludeSites}
              onChange={(value) => set('excludeSites', value)}
            />
            <SelectField
              id={`${fieldId}-g-file-type`}
              label={t('ファイル形式', 'File type')}
              value={condition.fileType}
              options={fileTypes}
              onChange={(value) => set('fileType', value)}
            />
            <TextField
              id={`${fieldId}-g-related`}
              label={t('次のサイトに類似', 'Similar to this site')}
              placeholder="github.com"
              value={condition.relatedSite}
              onChange={(value) => set('relatedSite', value)}
            />
          </section>
          <section className={styles.section1}>
            <SectionHeading>{t('期間と言語', 'Date and language')}</SectionHeading>
            <div className={styles.div2}>
              <DateField
                id={`${fieldId}-g-after`}
                label={t('次の日付以降', 'After date')}
                value={condition.after}
                onChange={(value) => set('after', value)}
              />
              <DateField
                id={`${fieldId}-g-before`}
                label={t('次の日付以前', 'Before date')}
                value={condition.before}
                onChange={(value) => set('before', value)}
              />
            </div>
            <OptionGroup
              label={t('最終更新', 'Last update')}
              value={condition.timeRange}
              options={timeRanges}
              onChange={(value) => set('timeRange', value)}
            />
            <SelectField
              id={`${fieldId}-g-language`}
              label={t('言語', 'Language')}
              value={condition.language}
              options={googleLanguages}
              onChange={(value) => set('language', value)}
            />
          </section>
        </FiltersCard>
        <SearchPreview
          query={query}
          url={url}
          queryId="g-query"
          actionLabel={t('Googleで検索', 'Search on Google')}
        />
      </div>
    </WorkspaceShell>
  );
};
