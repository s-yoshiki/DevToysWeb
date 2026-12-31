import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { groupOrder, tools, toolsByGroup } from './catalog';
import { findToolGuide } from './tool-guides';

describe('tool catalog', () => {
  it('lists every tool in exactly one known group', () => {
    const listed = groupOrder.flatMap(toolsByGroup).map((tool) => tool.slug);
    assert.deepEqual(listed.sort(), tools.map((tool) => tool.slug).sort());
  });

  it('has a usage guide for every tool', () => {
    for (const tool of tools) assert.ok(findToolGuide(tool.slug), `${tool.slug} has no guide`);
  });

  it('keeps slugs and paths unique', () => {
    const slugs = tools.map((tool) => tool.slug);
    const paths = tools.map((tool) => `${tool.category}/${tool.pathSlug}`);
    assert.equal(new Set(slugs).size, slugs.length);
    assert.equal(new Set(paths).size, paths.length);
  });

  it('supplies both locales for every tool', () => {
    for (const tool of tools) {
      assert.ok(tool.title.ja.length > 0, `${tool.slug} has no Japanese title`);
      assert.ok(tool.title.en.length > 0, `${tool.slug} has no English title`);
      assert.ok(tool.description.ja.length > 0, `${tool.slug} has no Japanese description`);
      assert.ok(tool.description.en.length > 0, `${tool.slug} has no English description`);
    }
  });

  it('uses lowercase kebab-case path slugs', () => {
    for (const tool of tools) {
      assert.match(tool.pathSlug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${tool.slug} has an odd path slug`);
    }
  });
});
