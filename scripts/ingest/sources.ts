/**
 * Turn what a contributor wrote under "Source" into a citation: its type, link, page and title.
 * The guess only has to be good enough for a reviewer to confirm in the pull request.
 */
import { urlsIn } from "../lib/links.ts";

export type SourceType =
  | "owners-manual"
  | "service-manual"
  | "tsb"
  | "recall"
  | "oem-website"
  | "parts-catalog"
  | "parts-maker"
  | "forum"
  | "video"
  | "article"
  | "wiki"
  | "personal-experience"
  | "other";

export type Source = { title: string; url?: string; type: SourceType; publisher?: string; locator?: string; accessed?: string; notes?: string };

/** Primary sources: the manufacturer's own documentation. */
export const PRIMARY = new Set<SourceType>(["owners-manual", "service-manual", "tsb"]);

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return undefined;
  }
};

function typeOf(text: string, url?: string): SourceType {
  const t = text.toLowerCase();
  const h = url ? (host(url) ?? "") : "";
  if (/owner'?s?['’]?\s*manual|owners['’]? manual|owner manual/.test(t)) return "owners-manual";
  if (/\btsb\b|service bulletin|technical service/.test(t)) return "tsb";
  if (/service (manual|information|info)|shop manual|workshop manual|factory (service )?manual|\bfsm\b|repair manual|techinfo|alldata|mitchell|prodemand|helm/.test(t)) return "service-manual";
  if (/\brecall\b/.test(t) || h.endsWith("nhtsa.gov")) return "recall";
  if (/youtube\.com|youtu\.be|vimeo\.com/.test(h)) return "video";
  if (/forum|reddit\.com/.test(h) || /\bforum\b|\bthread\b|\breddit\b/.test(t)) return "forum";
  if (/wikipedia\.org|wiki/.test(h)) return "wiki";
  if (/parts catalog|part number|rockauto|parts\./.test(t) || /parts/.test(h)) return "parts-catalog";
  if (/\blabel\b|sticker|decal|stamped|cast (in|into)|measured|my (car|truck|own)|i (did|changed|replaced|checked|measured)|i'?ve (done|did)|hands[- ]on|myself|own experience/.test(t)) return "personal-experience";
  if (url) return "article";
  return "other";
}

function locatorOf(text: string, type: SourceType): string | undefined {
  const pages = /\b(?:pp?\.|pages?|pg\.?)\s*(\d{1,4})(?:\s*(?:-|–|to)\s*(\d{1,4}))?/i.exec(text);
  if (pages) return pages[2] ? `pp. ${pages[1]}–${pages[2]}` : `p. ${pages[1]}`;
  const section = /\bsection\s+([^\n,;]{2,60})/i.exec(text);
  if (section) return `section ${section[1].trim().replace(/[.)]+$/, "")}`;
  if (type === "video") {
    const ts = /\b(?:at\s+)?(\d{1,2}:\d{2}(?::\d{2})?)\b/.exec(text);
    if (ts) return `at ${ts[1]}`;
  }
  const post = /\bpost\s*#?\s*(\d+)/i.exec(text);
  if (post) return `post #${post[1]}`;
  return undefined;
}

/** A short title: the first line without its link, trimmed at a word boundary. */
function titleOf(text: string, url: string | undefined, type: SourceType): string {
  let t = text.split("\n").find((l) => l.replace(/https?:\/\/\S+/g, "").trim()) ?? "";
  // The page, section, post or timestamp goes in the locator, not the title.
  t = t
    .replace(/https?:\/\/\S+/g, "")
    .replace(/,?\s*\b(?:pp?\.|pages?|pg\.?)\s*\d{1,4}(?:\s*(?:-|–|to)\s*\d{1,4})?/gi, "")
    .replace(/,?\s*\bsection\s+[^\n,;]{2,60}/i, "")
    .replace(/,?\s*\bpost\s*#?\s*\d+/i, "")
    .replace(/,?\s*\b(?:at\s+)?\d{1,2}:\d{2}(?::\d{2})?\b/, "");
  t = t.replace(/[<>]/g, "").replace(/^[-*•\s]+/, "").replace(/\s+/g, " ").trim().replace(/[\s,:;–—-]+$/, "");
  if (t.length > 120) t = `${t.slice(0, 117).replace(/\s+\S*$/, "")}…`;
  if (t) return t;
  if (url) return host(url) ?? url;
  return type === "personal-experience" ? "Contributor's own vehicle" : "Contributor report";
}

export function parseSource(text: string, today: string): Source {
  const url = urlsIn(text)[0];
  const type = typeOf(text, url);
  const s: Source = { title: titleOf(text, url, type), type };
  if (url) {
    s.url = url;
    const h = host(url);
    if (h) s.publisher = h;
  }
  const locator = locatorOf(text, type);
  if (locator) s.locator = locator;
  if (url) s.accessed = today;
  return s;
}

/** Same citation? Compare links, or titles and pages when there is no link. */
export const sameSource = (a: Source, b: Source) =>
  a.url && b.url ? a.url.replace(/\/$/, "") === b.url.replace(/\/$/, "") : a.title.toLowerCase() === b.title.toLowerCase() && (a.locator ?? "") === (b.locator ?? "");
