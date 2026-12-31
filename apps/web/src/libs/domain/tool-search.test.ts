import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { searchTools } from './tool-search';

const slugs = (query: string) => searchTools(query).map((tool) => tool.slug);

describe('searchTools', () => {
  it('matches in both languages regardless of the page locale', () => {
    assert.ok(slugs('正規表現').includes('regex'));
    assert.ok(slugs('regular').includes('regex'));
  });

  it('needs every term, in any order', () => {
    assert.ok(slugs('csv json').includes('json-csv'));
    assert.ok(!slugs('csv json').includes('json-toml'));
  });

  it('ranks title matches first and accepts full-width input', () => {
    assert.match(searchTools('ｊｗｔ')[0]?.title.en ?? '', /JWT/);
  });

  it('returns nothing for a blank query', () => {
    assert.deepEqual(slugs('  '), []);
  });
});
