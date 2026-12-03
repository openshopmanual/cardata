import { Marked } from "marked";

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * Markdown for strings inside YAML/front matter (step text, callouts, notes).
 * Content is crowd-sourced, so raw HTML is escaped rather than rendered.
 */
const marked = new Marked({
  gfm: true,
  renderer: {
    html({ text }) {
      return escapeHtml(text);
    },
  },
});

export const md = (s: string): string => marked.parse(s, { async: false });
export const mdInline = (s: string): string => marked.parseInline(s, { async: false });
