/**
 * Post-build step: turns the single SPA shell into one HTML file per route so
 * crawlers and social scrapers receive page-specific `<head>` tags without
 * running JavaScript. The body stays client-rendered (see ADR 0007).
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { headTags, noindexTags, renderHeadHtml } from '@/features/seo/domain/head';
import { allPages, homePage, robotsTxt, sitemapXml } from '@/features/seo/domain/pages';

const dist = join(dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const marker = '<!--head-->';

const shell = await readFile(join(dist, 'index.html'), 'utf8');
if (!shell.includes(marker)) throw new Error(`index.html is missing ${marker}`);

const write = async (file: string, html: string) => {
  await mkdir(dirname(join(dist, file)), { recursive: true });
  await writeFile(join(dist, file), html);
};

const render = (title: string, tags: ReturnType<typeof headTags>, lang = 'ja') =>
  shell
    .replace(marker, renderHeadHtml(title, tags))
    .replace('<html lang="ja"', `<html lang="${lang}"`);

const pages = allPages();
for (const page of pages) {
  await write(
    `${page.url.slice(1)}index.html`,
    render(page.meta.title, headTags(page.meta, page.jsonLd), page.locale),
  );
}

// `/` is redirected by CloudFront; the file only has to point crawlers at /ja/.
const root = homePage('ja');
await write('index.html', render(root.meta.title, headTags(root.meta, root.jsonLd)));
// Served with a 404 status for every unmatched path; the SPA renders NotFound.
await write('404.html', render('404', noindexTags()));
await write('sitemap.xml', sitemapXml());
await write('robots.txt', robotsTxt());

console.log(`prerendered ${pages.length} pages`);
