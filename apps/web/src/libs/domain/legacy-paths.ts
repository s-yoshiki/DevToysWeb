/**
 * Pages merged into another tool (ADR 0012), as `<category>/<pathSlug>` without
 * the locale. The CloudFront Function answers these with a 301 in production;
 * it cannot import modules, so `legacy-paths.test.ts` keeps its copy in step.
 */
export const legacyToolPaths: Record<string, string> = {
  'network/ipv4-subnet-calculator': 'network/cidr-calculator/',
  'network/connection-info': 'device/device-info/',
  'images/image-format-converter': 'images/image-converter/',
  'images/image-compressor': 'images/image-converter/',
  'calculators/scientific-calculator': 'calculators/calculator/?mode=scientific',
};

/** Slugs of merged tools that may still sit in a visitor's saved lists. */
const mergedSlugs: Record<string, string> = {
  subnet: 'cidr',
  'network-info': 'device-info',
  'image-format': 'image-convert',
  'image-compress': 'image-convert',
  'scientific-calculator': 'calculator',
};

export const currentSlug = (slug: string) => mergedSlugs[slug] ?? slug;
