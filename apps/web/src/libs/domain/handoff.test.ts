import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { findTool } from './catalog';
import {
  clearHandoff,
  type HandoffKind,
  handoffTargets,
  kindOfFormat,
  peekHandoff,
  setHandoff,
} from './handoff';

const kinds: HandoffKind[] = [
  'json',
  'yaml',
  'xml',
  'csv',
  'toml',
  'html',
  'css',
  'sql',
  'text',
  'url',
];

describe('handoff', () => {
  it('only offers tools that exist, and never the source itself', () => {
    for (const kind of kinds) {
      for (const { slug } of handoffTargets(kind, '')) {
        assert.ok(findTool(slug), `${kind} → ${slug}`);
        assert.ok(!handoffTargets(kind, slug).some((target) => target.slug === slug));
      }
    }
  });

  it('recognises converter format labels', () => {
    assert.equal(kindOfFormat('Formatted JSON'), 'json');
    assert.equal(kindOfFormat('TOML'), 'toml');
    assert.equal(kindOfFormat('Base64'), 'text');
  });

  it('delivers text to the addressed tool only, until it is cleared', () => {
    setHandoff('base64', 'hi');
    assert.equal(peekHandoff('url'), undefined);
    assert.equal(peekHandoff('base64'), 'hi');
    clearHandoff('base64');
    assert.equal(peekHandoff('base64'), undefined);
  });
});
