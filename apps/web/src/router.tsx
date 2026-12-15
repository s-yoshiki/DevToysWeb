import {
  createRootRoute,
  createRoute,
  createRouter,
  notFound,
  redirect,
} from '@tanstack/react-router';
import { LocaleLayout } from '@/app/locale-layout';
import { ContentRoute, HomePage, NotFoundPage, ToolRoute } from '@/app/pages';
import { RootLayout } from '@/app/root-layout';
import { contentPageLinks } from '@/features/content/domain/page-slugs';
import { isLocale } from '@/i18n/dictionaries';
import { findToolByPath } from '@/libs/domain/catalog';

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
    if (!findToolByPath(params.category, params.tool)) throw notFound();
  },
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  localeRoute.addChildren([homeRoute, contentRoute, toolRoute]),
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
