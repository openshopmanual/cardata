/**
 * Edit YAML in place, touching only the lines that change.
 *
 * Content files mix styles (long lines and folded ones, `[a, b]` and `{ from: 2019 }`), so
 * re-serialising a whole file would rewrite lines nobody changed and bury the real edit in a
 * pull request. These helpers find a node's position in the source and splice in just the
 * new text, rendered in the file's own flow style.
 *
 * Every helper takes the source text and returns the new text.
 */
import { Document, isMap, isScalar, isSeq, parseDocument, visit, type Node, type Pair, type YAMLMap } from "yaml";

export type Path = (string | number)[];

/** Keys whose scalar lists are written on one line, e.g. `engines: [1.5l-turbo]`. */
const FLOW_LISTS = new Set(["engines", "related_codes", "related_procedures", "contributors", "tags", "specs", "diagrams", "body_styles", "markets"]);

type Style = { padMaps: boolean; padSeqs: boolean };
/** The file's flow style: `{ from: 2019 }` or `{from: 2019}`, `[ a ]` or `[a]`. */
function styleOf(src: string): Style {
  return { padMaps: /\{ \S/.test(src) || !/\{\S/.test(src), padSeqs: /\[ \S/.test(src) };
}

function parse(src: string) {
  const doc = parseDocument(src);
  if (doc.errors.length) throw new Error(`YAML error: ${doc.errors[0].message}`);
  return doc;
}

const keyOf = (p: Pair) => String((p.key as { value?: unknown })?.value ?? p.key);
const nodeAt = (doc: Document, path: Path) => (path.length ? doc.getIn(path, true) : doc.contents) as Node | null | undefined;
const lineStart = (src: string, i: number) => src.lastIndexOf("\n", i - 1) + 1;
const column = (src: string, i: number) => i - lineStart(src, i);
const splice = (src: string, start: number, end: number, text: string) => src.slice(0, start) + text + src.slice(end);
const isBlock = (n: unknown): n is YAMLMap => (isMap(n) || isSeq(n)) && !(n as YAMLMap).flow;
/** End of the line containing offset `i`, after its newline. */
const lineEnd = (src: string, i: number) => (src[i - 1] === "\n" ? i : (src.indexOf("\n", i) + 1 || src.length));

/** Render a value the way this file writes it; continuation lines are indented by `indent`. */
export function render(value: unknown, indent: number, style: Style): string {
  const doc = new Document(value);
  visit(doc, {
    Map(_, node) {
      const keys = node.items.map(keyOf);
      if (keys.length && keys.every((k) => k === "from" || k === "to")) node.flow = true;
    },
    Pair(_, pair) {
      if (FLOW_LISTS.has(keyOf(pair)) && isSeq(pair.value) && pair.value.items.every(isScalar)) pair.value.flow = true;
    },
  });
  let text = doc.toString({ lineWidth: 0, flowCollectionPadding: false }).replace(/\n$/, "");
  if (style.padMaps) text = text.replace(/\{([^{}\s][^{}]*[^{}\s])\}/g, "{ $1 }");
  if (style.padSeqs) text = text.replace(/\[([^[\]\s][^[\]]*[^[\]\s])\]/g, "[ $1 ]");
  return text.replace(/\n/g, `\n${" ".repeat(indent)}`);
}

/** Set `path` to `value`: replaces an existing value, or adds the key after `after` (or at the end of its map). */
export function setIn(src: string, path: Path, value: unknown, opts: { after?: string } = {}): string {
  const doc = parse(src);
  const style = styleOf(src);
  const parentPath = path.slice(0, -1);
  const key = path[path.length - 1];
  const parent = nodeAt(doc, parentPath);

  if (isSeq(parent) && typeof key === "number") {
    const item = parent.items[key] as Node;
    const [start, end] = item.range!;
    const text = render(value, column(src, start), style);
    return splice(src, start, end, isBlock(item) ? `${text}\n` : text);
  }
  if (!isMap(parent)) {
    if (parentPath.length && parent == null) return setIn(src, parentPath, { [key]: value }, opts);
    throw new Error(`Can't set ${path.join(".")}: its parent is not a map.`);
  }

  const pair = parent.items.find((p) => keyOf(p) === String(key)) as Pair<Node, Node> | undefined;
  if (pair) {
    const keyStart = pair.key!.range![0];
    const old = pair.value;
    const end = old?.range ? old.range[1] : pair.key!.range![1];
    const text = render({ [key]: value }, column(src, keyStart), style);
    return splice(src, keyStart, end, isBlock(old) ? `${text}\n` : text);
  }

  const first = parent.items[0] as Pair<Node, Node> | undefined;
  const indent = first ? column(src, first.key!.range![0]) : 0;
  let at = parent.range ? parent.range[1] : src.length;
  if (opts.after) {
    const prev = parent.items.find((p) => keyOf(p) === opts.after) as Pair<Node, Node> | undefined;
    if (prev) at = prev.value?.range ? (isBlock(prev.value) ? prev.value.range[1] : lineEnd(src, prev.value.range[1])) : lineEnd(src, prev.key!.range![1]);
  } else {
    at = lineEnd(src, at);
  }
  if (at > 0 && src[at - 1] !== "\n") {
    src = splice(src, at, at, "\n");
    at += 1;
  }
  return splice(src, at, at, `${" ".repeat(indent)}${render({ [key]: value }, indent, style)}\n`);
}

/** Remove a map key or a sequence item. */
export function deleteIn(src: string, path: Path): string {
  const doc = parse(src);
  const parent = nodeAt(doc, path.slice(0, -1));
  const key = path[path.length - 1];
  if (isSeq(parent) && typeof key === "number") {
    const item = parent.items[key] as Node;
    if (parent.flow) {
      const items = parent.toJSON() as unknown[];
      items.splice(key, 1);
      return setIn(src, path.slice(0, -1), items);
    }
    return splice(src, lineStart(src, item.range![0]), isBlock(item) ? item.range![1] : lineEnd(src, item.range![1]), "");
  }
  if (!isMap(parent)) throw new Error(`Can't delete ${path.join(".")}: its parent is not a map.`);
  const i = parent.items.findIndex((p) => keyOf(p) === String(key));
  if (i < 0) return src;
  const pair = parent.items[i] as Pair<Node, Node>;
  const keyStart = pair.key!.range![0];
  const ls = lineStart(src, keyStart);
  if (src.slice(ls, keyStart).trim() !== "") {
    // First key of a list item ("- key: …"): pull the next key up onto the dash line.
    const next = parent.items[i + 1] as Pair<Node, Node> | undefined;
    if (!next) throw new Error(`Can't delete the only key of ${path.slice(0, -1).join(".")}; delete the item instead.`);
    return splice(src, keyStart, next.key!.range![0], "");
  }
  const v = pair.value;
  const end = v?.range ? (isBlock(v) ? v.range[1] : lineEnd(src, v.range[1])) : lineEnd(src, pair.key!.range![1]);
  return splice(src, ls, end, "");
}

/** Append `value` to the list at `path`, creating the key if it is missing. */
export const appendIn = (src: string, path: Path, value: unknown) => insertIn(src, path, Infinity, value);

/** Insert `value` into the list at `path` before item `index` (Infinity appends). */
export function insertIn(src: string, path: Path, index: number, value: unknown): string {
  const doc = parse(src);
  const seq = nodeAt(doc, path);
  if (seq == null || (isScalar(seq) && seq.value == null)) return setIn(src, path, [value]);
  if (!isSeq(seq)) throw new Error(`${path.join(".")} is not a list.`);
  if (seq.flow || !seq.items.length) {
    const items = seq.toJSON() as unknown[];
    items.splice(Math.min(index, items.length), 0, value);
    return setIn(src, path, items);
  }
  const first = seq.items[0] as Node;
  const ls = lineStart(src, first.range![0]);
  const dash = src.slice(ls).search(/\S/);
  const text = `${" ".repeat(dash)}- ${render(value, dash + 2, styleOf(src))}\n`;
  if (index < seq.items.length) {
    const at = lineStart(src, (seq.items[index] as Node).range![0]);
    return splice(src, at, at, text);
  }
  const lastItem = seq.items[seq.items.length - 1] as Node;
  let at = isBlock(lastItem) ? lastItem.range![1] : lineEnd(src, lastItem.range![1]);
  if (src[at - 1] !== "\n") {
    src = splice(src, at, at, "\n");
    at += 1;
  }
  return splice(src, at, at, text);
}

/** Plain JS value of the whole document, or of one path. */
export function getIn(src: string, path: Path = []): unknown {
  const doc = parse(src);
  const n = nodeAt(doc, path);
  return n && typeof (n as { toJSON?: unknown }).toJSON === "function" ? (n as { toJSON: () => unknown }).toJSON() : n;
}

/** Split a Markdown file into its front matter and body. */
export function splitFrontMatter(src: string): { yaml: string; body: string } {
  const m = /^---\r?\n([\s\S]*?\r?\n)---\r?\n?/.exec(src);
  if (!m) throw new Error("No front matter.");
  return { yaml: m[1], body: src.slice(m[0].length) };
}
export const joinFrontMatter = (yaml: string, body: string) => `---\n${yaml.endsWith("\n") ? yaml : `${yaml}\n`}---\n${body}`;

/** Render a whole new file. */
export const renderFile = (value: unknown, style: Partial<Style> = {}) =>
  `${render(value, 0, { padMaps: style.padMaps ?? false, padSeqs: style.padSeqs ?? false })}\n`;
