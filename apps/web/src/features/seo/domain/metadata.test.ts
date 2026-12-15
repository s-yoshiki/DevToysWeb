import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { tools } from '@/libs/domain/catalog';
import { locales } from '@/i18n/dictionaries';
import { toolMetadata } from './metadata';
import { ogImageFor, siteName } from './site';

describe('toolMetadata', () => {
  for (const locale of locales) {
    it(`gives every tool a unique title and description (${locale})`, () => {
      const titles = new Set<string>();
      const descriptions = new Set<string>();
      for (const tool of tools) {
        const meta = toolMetadata(tool, locale);
        titles.add(String(meta.title));
        descriptions.add(String(meta.description));
        assert.ok(!(meta.keywords as string[]).includes(tool.pathSlug.split('-')[0] ?? '#'));
      }
      assert.equal(titles.size, tools.length);
      assert.equal(descriptions.size, tools.length);
    });
  }

  it('localises the Open Graph image alt text and avoids the bare DevToys name', () => {
    assert.notEqual(ogImageFor('ja').alt, ogImageFor('en').alt);
    assert.equal(siteName, 'DevToysWeb');
  });
});
