export type JsonDiffEntry =
  | { path: string; kind: 'added'; after: unknown }
  | { path: string; kind: 'removed'; before: unknown }
  | { path: string; kind: 'changed'; before: unknown; after: unknown };

export type JsonDiffKind = JsonDiffEntry['kind'];

/** Deeper documents are rejected rather than risking a stack overflow. */
export const maxDepth = 500;

type JsonObject = Record<string, unknown>;

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const identifier = /^[A-Za-z_$][A-Za-z0-9_$]*$/;
const keyPath = (path: string, key: string) =>
  identifier.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`;

const assertDepth = (value: unknown) => {
  const stack: [unknown, number][] = [[value, 0]];
  while (stack.length > 0) {
    const [current, depth] = stack.pop()!;
    if (typeof current !== 'object' || current === null) continue;
    if (depth >= maxDepth) throw new RangeError(`JSON is nested deeper than ${maxDepth} levels`);
    for (const child of Object.values(current)) stack.push([child, depth + 1]);
  }
};

/**
 * Canonical text of a value with sorted keys and sorted array items, used to
 * compare arrays as multisets.
 */
const canonicalizer = () => {
  const cache = new WeakMap<object, string>();
  const canonical = (value: unknown): string => {
    // `String` keeps an overflowing number (Infinity) distinct from null.
    if (typeof value === 'number') return String(value);
    if (typeof value !== 'object' || value === null) return JSON.stringify(value);
    let text = cache.get(value);
    if (text === undefined) {
      text = Array.isArray(value)
        ? `[${value.map(canonical).sort().join(',')}]`
        : `{${Object.keys(value)
            .sort()
            .map((key) => `${JSON.stringify(key)}:${canonical((value as JsonObject)[key])}`)
            .join(',')}}`;
      cache.set(value, text);
    }
    return text;
  };
  return canonical;
};

/** Structural difference between two parsed JSON values. Key order never matters. */
export const diffJson = (
  before: unknown,
  after: unknown,
  { ignoreOrder = false }: { ignoreOrder?: boolean } = {},
): JsonDiffEntry[] => {
  assertDepth(before);
  assertDepth(after);
  const entries: JsonDiffEntry[] = [];
  const canonical = canonicalizer();

  const compareMultisets = (left: unknown[], right: unknown[], path: string) => {
    const unmatched = new Map<string, number[]>();
    right.forEach((item, index) => {
      const key = canonical(item);
      const indexes = unmatched.get(key);
      if (indexes) indexes.push(index);
      else unmatched.set(key, [index]);
    });
    left.forEach((item, index) => {
      if (unmatched.get(canonical(item))?.pop() === undefined) {
        entries.push({ path: `${path}[${index}]`, kind: 'removed', before: item });
      }
    });
    const added = [...unmatched.values()].flat().sort((a, b) => a - b);
    for (const index of added) {
      entries.push({ path: `${path}[${index}]`, kind: 'added', after: right[index] });
    }
  };

  const walk = (left: unknown, right: unknown, path: string) => {
    if (Array.isArray(left) && Array.isArray(right)) {
      if (ignoreOrder) return compareMultisets(left, right, path);
      for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
        const itemPath = `${path}[${index}]`;
        if (index >= left.length) {
          entries.push({ path: itemPath, kind: 'added', after: right[index] });
        } else if (index >= right.length) {
          entries.push({ path: itemPath, kind: 'removed', before: left[index] });
        } else walk(left[index], right[index], itemPath);
      }
    } else if (isObject(left) && isObject(right)) {
      // `Object.hasOwn` so that `__proto__` and `constructor` are ordinary keys.
      for (const key of Object.keys(left)) {
        if (Object.hasOwn(right, key)) walk(left[key], right[key], keyPath(path, key));
        else entries.push({ path: keyPath(path, key), kind: 'removed', before: left[key] });
      }
      for (const key of Object.keys(right)) {
        if (!Object.hasOwn(left, key)) {
          entries.push({ path: keyPath(path, key), kind: 'added', after: right[key] });
        }
      }
    } else if (left !== right) {
      entries.push({ path, kind: 'changed', before: left, after: right });
    }
  };

  walk(before, after, '$');
  return entries;
};
