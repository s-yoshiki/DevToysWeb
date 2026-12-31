import { notFound, useParams } from '@tanstack/react-router';
import { RelatedTools } from '@/components/related-tools';
import { ToolDashboard } from '@/components/tool-dashboard';
import { ToolWorkspace } from '@/components/tool-workspace';
import { ContentPage } from '@/features/content/components/content-page';
import type { ContentPageSlug } from '@/features/content/domain/page-slugs';
import { GroupPage } from '@/features/navigation/components/group-page';
import { NotFoundView } from '@/features/navigation/components/not-found-view';
import { useHead, useNoindexHead } from '@/features/seo/components/use-head';
import {
  contentPage,
  groupPage,
  homePage,
  type PageEntry,
  toolPage,
} from '@/features/seo/domain/pages';
import { isLocale, type Locale } from '@/i18n/dictionaries';
import { findToolByPath, isToolGroup } from '@/libs/domain/catalog';

const useLocaleParam = (): Locale => {
  const { locale } = useParams({ strict: false });
  if (!locale || !isLocale(locale)) throw notFound();
  return locale;
};

const Head = ({ page }: { page: PageEntry }) => {
  useHead(page.meta, page.jsonLd);
  return null;
};

export const HomePage = () => {
  const locale = useLocaleParam();
  return (
    <>
      <Head page={homePage(locale)} />
      <ToolDashboard />
    </>
  );
};

export const GroupRoute = () => {
  const locale = useLocaleParam();
  const { group } = useParams({ strict: false });
  if (!group || !isToolGroup(group)) throw notFound();
  return (
    <>
      <Head page={groupPage(locale, group)} />
      <GroupPage group={group} />
    </>
  );
};

export const ContentRoute = () => {
  const locale = useLocaleParam();
  const { category } = useParams({ strict: false });
  const page = category ? contentPage(locale, category) : undefined;
  if (!page || !category) throw notFound();
  return (
    <>
      <Head page={page} />
      <ContentPage locale={locale} slug={category as ContentPageSlug} />
    </>
  );
};

export const ToolRoute = () => {
  const locale = useLocaleParam();
  const { category, tool: pathSlug } = useParams({ strict: false });
  const tool = category && pathSlug ? findToolByPath(category, pathSlug) : undefined;
  const page = tool ? toolPage(locale, tool.category, tool.pathSlug) : undefined;
  if (!tool || !page) throw notFound();
  return (
    <>
      <Head page={page} />
      <ToolWorkspace slug={tool.slug} />
      <RelatedTools tool={tool} />
    </>
  );
};

/** Rendered for any unmatched URL and as the prerendered `404.html`. */
export const NotFoundPage = () => {
  useNoindexHead('404');
  return <NotFoundView />;
};
