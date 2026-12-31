import { type ToolDefinition, tools } from './catalog';

/** Every string a tool can reasonably be searched by, in both locales. */
const haystacks = new Map(
  tools.map((tool) => [
    tool.slug,
    [
      tool.slug,
      tool.pathSlug,
      tool.title.ja,
      tool.title.en,
      tool.description.ja,
      tool.description.en,
    ]
      .join(' ')
      .toLowerCase(),
  ]),
);

/**
 * Tools matching every whitespace-separated term, in either language. Title
 * matches come first. Shared by the home page and the command palette so the
 * same query always finds the same tools.
 */
export const searchTools = (query: string): ToolDefinition[] => {
  const terms = query.normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const inTitle = (tool: ToolDefinition) => {
    const title = `${tool.title.ja} ${tool.title.en}`.toLowerCase();
    return terms.every((term) => title.includes(term));
  };
  const matches = tools.filter((tool) => {
    const text = haystacks.get(tool.slug) ?? '';
    return terms.every((term) => text.includes(term));
  });
  return [...matches.filter(inTitle), ...matches.filter((tool) => !inTitle(tool))];
};
