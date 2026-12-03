/**
 * Content links to other pages from the site root, like [vehicles](/vehicles/). On GitHub Pages
 * the site lives under a base path (/cardata/), so this Sätteri hast plugin prefixes those links
 * with it. astro.config.mjs adds it to the Markdown processor, which MDX uses too.
 * @param {string} basePath
 * @returns {import("satteri").HastPluginDefinition}
 */
export function baseLinks(basePath) {
  const prefix = basePath.replace(/\/+$/, "");
  /** @param {unknown} v */
  const needsPrefix = (v) =>
    typeof v === "string" && v.startsWith("/") && !v.startsWith("//") && v !== prefix && !v.startsWith(`${prefix}/`);
  return {
    name: "base-links",
    element: {
      filter: ["a", "img"],
      visit(node, ctx) {
        if (!prefix) return;
        for (const key of ["href", "src"]) {
          const v = node.properties?.[key];
          if (needsPrefix(v)) ctx.setProperty(node, key, prefix + v);
        }
      },
    },
  };
}
