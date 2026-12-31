import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { describe, it } from 'node:test';
import { runInNewContext } from 'node:vm';
import { findTool, findToolByPath } from './catalog';
import { currentSlug, legacyToolPaths } from './legacy-paths';

type Viewer = { uri: string; querystring: Record<string, { value: string }> };
type Result = { statusCode?: number; headers?: { location: { value: string } }; uri?: string };

const source = readFileSync(
  new URL('../../../../../scripts/infra/functions/index-document-rewrite.js', import.meta.url),
  'utf8',
);
const edge = runInNewContext(`${source}; handler`) as (event: { request: Viewer }) => Result;
const visit = (uri: string, querystring: Viewer['querystring'] = {}) =>
  edge({ request: { uri, querystring } });

describe('legacy tool paths', () => {
  for (const [from, to] of Object.entries(legacyToolPaths)) {
    it(`redirects ${from} at the edge, with and without the trailing slash`, () => {
      for (const locale of ['ja', 'en']) {
        for (const uri of [`/${locale}/${from}/`, `/${locale}/${from}`]) {
          const result = visit(uri);
          assert.equal(result.statusCode, 301);
          assert.equal(result.headers?.location.value, `/${locale}/${to}`);
        }
      }
    });

    it(`retires ${from} and points at a tool that exists`, () => {
      const [oldCategory = '', oldPath = ''] = from.split('/');
      assert.equal(findToolByPath(oldCategory, oldPath), undefined);
      const [category = '', path = ''] = to.split('/');
      assert.ok(findToolByPath(category, path));
    });
  }

  it('keeps the query string through a redirect', () => {
    assert.equal(
      visit('/ja/images/image-compressor/', { a: { value: '1' } }).headers?.location.value,
      '/ja/images/image-converter/?a=1',
    );
    assert.equal(
      visit('/ja/calculators/scientific-calculator/', { a: { value: '1' } }).headers?.location
        .value,
      '/ja/calculators/calculator/?mode=scientific&a=1',
    );
  });

  it('leaves current pages alone', () => {
    assert.equal(
      visit('/ja/network/cidr-calculator/').uri,
      '/ja/network/cidr-calculator/index.html',
    );
    assert.equal(visit('/').headers?.location.value, '/ja/');
  });

  it('maps saved slugs of merged tools to their replacement', () => {
    for (const slug of ['subnet', 'network-info', 'image-format', 'scientific-calculator'])
      assert.ok(findTool(currentSlug(slug)));
    assert.equal(currentSlug('base64'), 'base64');
  });
});
