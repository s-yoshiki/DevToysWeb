import {
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
  redirect,
} from '@tanstack/react-router';
import { LocaleLayout } from '@/app/locale-layout';
import { ContentRoute, GroupRoute, HomePage, NotFoundPage, ToolRoute } from '@/app/pages';
import { RootLayout } from '@/app/root-layout';
import { contentPageLinks } from '@/features/content/domain/page-slugs';
import { isLocale } from '@/i18n/dictionaries';
import { findToolByPath, isToolGroup } from '@/libs/domain/catalog';
import { legacyToolPaths } from '@/libs/domain/legacy-paths';

const rootRoute = createRootRoute({ component: RootLayout, notFoundComponent: NotFoundPage });

// `/` has no content of its own; CloudFront redirects it, and this covers dev.
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/$locale/', params: { locale: 'ja' }, replace: true });
  },
});

const localeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '$locale',
  component: LocaleLayout,
  beforeLoad: ({ params }) => {
    if (!isLocale(params.locale)) throw notFound();
  },
});

const homeRoute = createRoute({
  getParentRoute: () => localeRoute,
  path: '/',
  component: HomePage,
});
const groupRoute = createRoute({
  getParentRoute: () => localeRoute,
  path: 'categories/$group',
  component: GroupRoute,
  beforeLoad: ({ params }) => {
    if (!isToolGroup(params.group)) throw notFound();
  },
});
const contentRoute = createRoute({
  getParentRoute: () => localeRoute,
  path: '$category',
  component: ContentRoute,
  beforeLoad: ({ params }) => {
    if (!contentPageLinks.some((link) => link.slug === params.category)) throw notFound();
  },
});
const toolRoute = createRoute({
  getParentRoute: () => localeRoute,
  path: '$category/$tool',
  component: ToolRoute,
  beforeLoad: ({ params }) => {
    // CloudFront answers retired paths first; this covers dev and in-app links.
    const moved = legacyToolPaths[`${params.category}/${params.tool}`];
    if (moved) {
      const [path, query] = moved.split('?');
      const [category = '', tool = ''] = path?.split('/') ?? [];
      throw redirect({
        to: '/$locale/$category/$tool/',
        params: { locale: params.locale, category, tool },
        search: Object.fromEntries(new URLSearchParams(query)),
        replace: true,
      });
    }
    if (!findToolByPath(params.category, params.tool)) throw notFound();
  },
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  localeRoute.addChildren([homeRoute, groupRoute, contentRoute, toolRoute]),
]);

export const router = createRouter({
  routeTree,
  trailingSlash: 'always',
  defaultPreload: 'intent',
  scrollRestoration: true,
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}
