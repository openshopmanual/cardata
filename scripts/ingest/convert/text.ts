/** Splitting what people type into textareas into list items and steps. */

const MARKER = /^\s*(?:[-*•]|\d{1,2}[.)]|\(\d{1,2}\)|step\s*\d{1,2}\s*[:.)-])\s+/i;

const tidy = (s: string) => s.replace(/[ \t]+/g, " ").replace(/\s*\n\s*/g, " ").trim();

/**
 * Items of a list: bullets or numbers if there are any, otherwise one per paragraph, otherwise
 * one per line. A single line with commas ("jack, stands, 14 mm socket") is split on the commas.
 */
export function listItems(text: string, opts: { commas?: boolean } = {}): string[] {
  const t = text.replace(/\r\n/g, "\n").trim();
  if (!t) return [];
  const lines = t.split("\n");
  let items: string[];
  if (lines.some((l) => MARKER.test(l))) {
    items = [];
    for (const l of lines) {
      if (MARKER.test(l)) items.push(l.replace(MARKER, ""));
      else if (items.length && l.trim()) items[items.length - 1] += ` ${l.trim()}`;
      else if (l.trim()) items.push(l);
    }
  } else if (/\n\s*\n/.test(t)) {
    items = t.split(/\n\s*\n/);
  } else if (lines.length > 1) {
    items = lines;
  } else {
    items = opts.commas && t.includes(",") ? t.split(/\s*,\s*/) : [t];
  }
  const seen = new Set<string>();
  return items.map(tidy).filter((s) => s && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase()));
}

/** One paragraph, for summaries. */
export const paragraph = (text: string) => tidy(text);

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");

/** Keep @mentions in contributor text from pinging people when quoted in comments and pull requests. */
export const noMention = (s: string) => s.replace(/@(?=[a-z0-9])/gi, "@⁠");
