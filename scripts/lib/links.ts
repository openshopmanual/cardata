/**
 * Is a link still alive? Shared by `npm run check-links` and the issue importer.
 *
 * 401/403/429 mean "this site blocks scripts", not "broken": those are reported as blocked and
 * never removed automatically. Only 404/410, an unknown video or a domain that no longer exists
 * count as broken.
 */
export type LinkState = "ok" | "blocked" | "broken" | "error";
export type LinkResult = { url: string; state: LinkState; status?: number; detail: string };

const UA = `cardata-link-check/0.1 (${process.env.CARDATA_CONTACT ?? "open community repair manual"})`;
const isVideo = (url: string) => /^https:\/\/(www\.|m\.)?youtube\.com\/watch|^https:\/\/youtu\.be\//.test(url);

export async function checkLink(url: string): Promise<LinkResult> {
  try {
    if (isVideo(url)) {
      // YouTube answers 200 for removed videos; oEmbed tells the truth and gives the real title.
      const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(url)}`, { signal: AbortSignal.timeout(20_000) });
      if (res.ok) {
        const j = (await res.json()) as { title: string; author_name: string };
        return { url, state: "ok", status: res.status, detail: `"${j.title}" — ${j.author_name}` };
      }
      return { url, state: "broken", status: res.status, detail: `video unavailable or private (oEmbed ${res.status})` };
    }
    const init = { redirect: "follow", headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20_000) } as const;
    let res = await fetch(url, { ...init, method: "HEAD" });
    if ([400, 403, 405, 501].includes(res.status)) res = await fetch(url, { ...init, method: "GET" });
    if (res.ok) return { url, state: "ok", status: res.status, detail: String(res.status) };
    if ([401, 403, 429, 999].includes(res.status)) return { url, state: "blocked", status: res.status, detail: `${res.status} (the site refuses scripts; check in a browser)` };
    if (res.status === 404 || res.status === 410) return { url, state: "broken", status: res.status, detail: String(res.status) };
    return { url, state: "error", status: res.status, detail: String(res.status) };
  } catch (e) {
    const code = (e as Error & { cause?: { code?: string } }).cause?.code ?? (e as Error).message;
    return { url, state: code === "ENOTFOUND" ? "broken" : "error", detail: code === "ENOTFOUND" ? "domain not found" : code };
  }
}

/** The Internet Archive's closest snapshot of a page, if it has one. */
export async function waybackSnapshot(url: string): Promise<string | undefined> {
  try {
    const res = await fetch(`https://archive.org/wayback/available?url=${encodeURIComponent(url)}`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(20_000) });
    if (!res.ok) return undefined;
    const j = (await res.json()) as { archived_snapshots?: { closest?: { available?: boolean; url?: string; status?: string } } };
    const c = j.archived_snapshots?.closest;
    if (!c?.available || !c.url || (c.status && !c.status.startsWith("2"))) return undefined;
    return c.url.replace(/^http:\/\//, "https://");
  } catch {
    return undefined;
  }
}

/** URLs in a block of text, without trailing punctuation or an unbalanced closing parenthesis. */
export function urlsIn(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(/https?:\/\/[^\s"'<>\]]+/g)) {
    let url = m[0].replace(/[.,;:!?]+$/, "");
    while (url.endsWith(")") && url.split("(").length < url.split(")").length) url = url.slice(0, -1).replace(/[.,;:!?]+$/, "");
    out.push(url);
  }
  return out;
}
