import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { tools } from '@/libs/domain/catalog';
import { locales } from '@/i18n/dictionaries';
import { contentPageMetadata, homeMetadata, toolMetadata } from './metadata';
import { ogImageFor, siteName } from './site';
import { websiteJsonLd } from './structured-data';
import { homeBody } from './static-body';

describe('toolMetadata', () => {
  for (const locale of locales) {
    it(`gives every tool a unique title and description (${locale})`, () => {
      const titles = new Set<string>();
      const descriptions = new Set<string>();
      for (const tool of tools) {
        const meta = toolMetadata(tool, locale);
        titles.add(meta.title);
        descriptions.add(meta.description);
        assert.ok(!meta.keywords.includes(tool.pathSlug.split('-')[0] ?? '#'));
      }
      assert.equal(titles.size, tools.length);
      assert.equal(descriptions.size, tools.length);
    });
  }

  it('localises the Open Graph image alt text and avoids the bare DevToys name', () => {
    assert.notEqual(ogImageFor('ja').alt, ogImageFor('en').alt);
    assert.equal(siteName, 'DevToysWeb');
  });

  it('uses a consistent brand name in home metadata and structured data', () => {
    for (const locale of locales) {
      assert.ok(homeMetadata(locale).title.includes(siteName));
      assert.equal(websiteJsonLd(locale).name, siteName);
      assert.equal(websiteJsonLd(locale).alternateName, 'DevToys Web');
      assert.match(homeBody(locale), /<h1>DevToysWeb —/);
    }
  });

  it('does not repeat the site name in content page titles', () => {
    assert.equal(contentPageMetadata('about-app', 'en').title, 'About DevToysWeb');
  });
});
