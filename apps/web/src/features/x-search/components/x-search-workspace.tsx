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
import { filterModes, resultTabs, xLanguages } from '../functions/constants';
import { useXSearch } from '../hooks/use-x-search';
import styles from './x-search-workspace.module.css';

export const XSearchWorkspace = ({ tool }: WorkspaceProps) => {
  const fieldId = useId();
  const t = useTranslate();
  const { condition, set, tab, setTab, query, url, reset } = useXSearch();

  return (
    <WorkspaceShell tool={tool} onClear={reset}>
      <div className={styles.div1}>
        <FiltersCard>
          <section className={styles.section1}>
            <SectionHeading>{t('キーワード', 'Words')}</SectionHeading>
            <TextField
              id={`${fieldId}-x-all-words`}
              label={t('次のキーワードをすべて含む', 'All of these words')}
              placeholder={t('例: 新機能 リリース', 'e.g. release notes')}
              value={condition.allWords}
              onChange={(value) => set('allWords', value)}
            />
            <TextField
              id={`${fieldId}-x-exact-phrase`}
              label={t('次のフレーズを含む', 'This exact phrase')}
              placeholder={t('例: 大切なお知らせ', 'e.g. happy hour')}
              value={condition.exactPhrase}
              onChange={(value) => set('exactPhrase', value)}
            />
            <TextField
              id={`${fieldId}-x-any-words`}
              label={t('次のキーワードのいずれかを含む', 'Any of these words')}
              placeholder={t('例: 猫 犬', 'e.g. cats dogs')}
              value={condition.anyWords}
              onChange={(value) => set('anyWords', value)}
            />
            <TextField
              id={`${fieldId}-x-none-words`}
              label={t('次のキーワードを含まない', 'None of these words')}
              placeholder={t('例: 宣伝 広告', 'e.g. spam ads')}
              value={condition.noneWords}
              onChange={(value) => set('noneWords', value)}
            />
            <TextField
              id={`${fieldId}-x-hashtags`}
              label={t('次のハッシュタグを含む', 'These hashtags')}
              placeholder={t('例: #個人開発', 'e.g. #buildinpublic')}
              value={condition.hashtags}
              onChange={(value) => set('hashtags', value)}
            />
            <SelectField
              id={`${fieldId}-x-language`}
              label={t('言語', 'Language')}
              value={condition.language}
              options={xLanguages}
              onChange={(value) => set('language', value)}
            />
          </section>
          <section className={styles.section1}>
            <SectionHeading>{t('アカウント', 'Accounts')}</SectionHeading>
            <TextField
              id={`${fieldId}-x-from`}
              label={t('次のアカウントが送信', 'From these accounts')}
              placeholder={t('例: @X', 'e.g. @X')}
              hint={t(
                '複数はスペースかカンマで区切り、いずれかに一致します',
                'Separate multiple accounts with spaces or commas',
              )}
              value={condition.fromAccounts}
              onChange={(value) => set('fromAccounts', value)}
            />
            <TextField
              id={`${fieldId}-x-to`}
              label={t('次のアカウント宛て', 'To these accounts')}
              placeholder={t('例: @Support', 'e.g. @Support')}
              value={condition.toAccounts}
              onChange={(value) => set('toAccounts', value)}
            />
            <TextField
              id={`${fieldId}-x-mention`}
              label={t('次のアカウントへの@ツイート', 'Mentioning these accounts')}
              placeholder={t('例: @XDevelopers', 'e.g. @XDevelopers')}
              value={condition.mentionAccounts}
              onChange={(value) => set('mentionAccounts', value)}
            />
          </section>
          <section className={styles.section1}>
            <SectionHeading>{t('フィルター', 'Filters')}</SectionHeading>
            <OptionGroup
              inline
              label={t('返信', 'Replies')}
              value={condition.replies}
              options={filterModes}
              onChange={(value) => set('replies', value)}
            />
            <OptionGroup
              inline
              label={t('リンクを含むポスト', 'Posts with links')}
              value={condition.links}
              options={filterModes}
              onChange={(value) => set('links', value)}
            />
          </section>
          <section className={styles.section1}>
            <SectionHeading>{t('エンゲージメント', 'Engagement')}</SectionHeading>
            <div className={styles.div2}>
              <NumberField
                id={`${fieldId}-x-min-replies`}
                label={t('返信の最小数', 'Minimum replies')}
                placeholder="10"
                value={condition.minReplies}
                onChange={(value) => set('minReplies', value)}
              />
              <NumberField
                id={`${fieldId}-x-min-faves`}
                label={t('いいねの最小数', 'Minimum likes')}
                placeholder="10"
                value={condition.minFaves}
                onChange={(value) => set('minFaves', value)}
              />
              <NumberField
                id={`${fieldId}-x-min-retweets`}
                label={t('リポストの最小数', 'Minimum reposts')}
                placeholder="10"
                value={condition.minRetweets}
                onChange={(value) => set('minRetweets', value)}
              />
            </div>
          </section>
          <section className={styles.section1}>
            <SectionHeading>{t('日付', 'Dates')}</SectionHeading>
            <div className={styles.div3}>
              <DateField
                id={`${fieldId}-x-since`}
                label={t('次の日付以降', 'From date')}
                value={condition.since}
                onChange={(value) => set('since', value)}
              />
              <DateField
                id={`${fieldId}-x-until`}
                label={t('次の日付以前', 'To date')}
                value={condition.until}
                onChange={(value) => set('until', value)}
              />
            </div>
          </section>
        </FiltersCard>
        <SearchPreview
          query={query}
          url={url}
          queryId="x-query"
          actionLabel={t('Xで検索', 'Search on X')}
        >
          <OptionGroup
            label={t('結果の表示', 'Result tab')}
            value={tab}
            options={resultTabs}
            onChange={setTab}
          />
        </SearchPreview>
      </div>
    </WorkspaceShell>
  );
};
