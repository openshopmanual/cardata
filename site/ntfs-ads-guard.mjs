// @ts-check
/**
 * Workaround for checkouts on NTFS volumes mounted with alternate data streams enabled
 * (Linux ntfs3 with the `ads` option). There, a path like `node_modules/astro:content` is read as
 * stream "content" of the `node_modules/astro` directory and stats as a directory. Vite then
 * resolves Astro's virtual modules (`astro:content`, `astro:assets`, `astro:toolbar:internal`…)
 * as real packages and the build fails with errors such as
 *   "The requested module 'astro:content' does not provide an export named 'defineCollection'".
 *
 * On those filesystems only, file-system lookups for any `node_modules/<name containing ":">`
 * path are answered with ENOENT. No npm package name can contain a colon, so nothing real is
 * hidden. Everywhere else (CI, macOS, Windows, normal Linux disks) this module does nothing.
 */
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";
import { fileURLToPath } from "node:url";

const BOGUS = /[\\/]node_modules[\\/](?:@[^\\/]+[\\/])?[^\\/]*:/;

/** True when this checkout's filesystem resolves "package:stream" paths. */
export function adsFilesystemDetected() {
  const probe = fileURLToPath(new URL("../node_modules/astro:content", import.meta.url));
  return fs.existsSync(probe);
}

/** @param {unknown} p */
function isBogus(p) {
  const s = p instanceof URL ? (p.protocol === "file:" ? fileURLToPath(p) : "") : typeof p === "string" ? p : "";
  return s !== "" && BOGUS.test(s);
}

/** @param {unknown} p */
function enoent(p) {
  return Object.assign(new Error(`ENOENT: no such file or directory, '${String(p)}'`), {
    code: "ENOENT",
    errno: -2,
    path: String(p),
  });
}

let installed = false;

export function installAdsGuard() {
  if (installed) return;
  installed = true;
  /** @type {any} */
  const f = fs;

  for (const name of ["statSync", "lstatSync"]) {
    const orig = f[name];
    f[name] = function (/** @type {any} */ p, /** @type {any} */ opts) {
      if (isBogus(p)) {
        if (opts && opts.throwIfNoEntry === false) return undefined;
        throw enoent(p);
      }
      return orig.call(this, p, opts);
    };
  }
  const existsSync = f.existsSync;
  f.existsSync = (/** @type {any} */ p) => (isBogus(p) ? false : existsSync(p));

  for (const name of ["accessSync", "readFileSync", "readdirSync", "openSync"]) {
    const orig = f[name];
    f[name] = function (/** @type {any[]} */ ...args) {
      if (isBogus(args[0])) throw enoent(args[0]);
      return orig.apply(this, args);
    };
  }
  const realpathSync = f.realpathSync;
  /** @type {any} */
  const guardedRealpath = (/** @type {any[]} */ ...args) => {
    if (isBogus(args[0])) throw enoent(args[0]);
    return realpathSync.apply(f, args);
  };
  guardedRealpath.native = function (/** @type {any[]} */ ...args) {
    if (isBogus(args[0])) throw enoent(args[0]);
    return realpathSync.native.apply(f, args);
  };
  f.realpathSync = guardedRealpath;

  for (const name of ["stat", "lstat", "access", "readFile", "realpath", "readdir"]) {
    const orig = f[name];
    f[name] = function (/** @type {any[]} */ ...args) {
      const cb = args[args.length - 1];
      if (isBogus(args[0]) && typeof cb === "function") return process.nextTick(cb, enoent(args[0]));
      return orig.apply(this, args);
    };
  }
  for (const name of ["stat", "lstat", "access", "readFile", "realpath", "readdir", "open"]) {
    const orig = f.promises[name];
    f.promises[name] = function (/** @type {any[]} */ ...args) {
      if (isBogus(args[0])) return Promise.reject(enoent(args[0]));
      return orig.apply(this, args);
    };
  }
  syncBuiltinESMExports();
}

/**
 * @param {any} f
 * @param {string} id
 * @returns {boolean}
 */
function filterMatches(f, id) {
  if (f == null) return true;
  if (f instanceof RegExp) return f.test(id);
  if (typeof f === "string") return f === id;
  if (Array.isArray(f)) return f.some((/** @type {any} */ x) => filterMatches(x, id));
  if (typeof f === "object") {
    if (f.exclude != null && filterMatches(f.exclude, id)) return false;
    return f.include == null || filterMatches(f.include, id);
  }
  return true;
}

/**
 * Vite 8 resolves bare imports natively (Rolldown/oxc), outside Node's fs, so the guard above
 * cannot stop it from finding `node_modules/astro:assets` and externalizing it. This `pre`
 * plugin hands `astro:*` ids straight to Astro's own resolvers before that happens.
 */
export function astroVirtualModules() {
  /** @type {any[]} */
  let plugins = [];
  return {
    name: "cardata:astro-virtual-modules",
    enforce: /** @type {const} */ ("pre"),
    configResolved(/** @type {any} */ config) {
      plugins = config.plugins.filter((/** @type {any} */ p) => p.name !== "cardata:astro-virtual-modules" && !p.name.startsWith("vite:"));
    },
    /**
     * @param {string} source
     * @param {string | undefined} importer
     * @param {any} options
     * @returns {Promise<any>}
     */
    async resolveId(source, importer, options) {
      if (!source.startsWith("astro:")) return null;
      // Dev: the current environment's plugins. Build: Astro's resolvers may only be in the
      // top-level list, so try both.
      /** @type {any[]} */
      // @ts-ignore -- Vite 6+ exposes the environment on the plugin context
      const envPlugins = this.environment?.plugins ?? [];
      /** @type {any[]} */
      const candidates = [...new Set([...envPlugins, ...plugins])].filter(
        (p) => p.name !== "cardata:astro-virtual-modules" && !p.name.startsWith("vite:"),
      );
      for (const p of candidates) {
        /** @type {any} */
        const hook = p.resolveId;
        if (!hook) continue;
        /** @type {Function} */
        const handler = typeof hook === "function" ? hook : hook.handler;
        if (typeof hook === "object" && !filterMatches(hook.filter?.id, source)) continue;
        /** @type {any} */
        const r = await handler.call(this, source, importer, options);
        const rid = typeof r === "string" ? r : r?.id;
        // Skip answers that are not a real resolution: the bogus stream path (from plugins that
        // re-resolve through Vite), the id itself, or the id marked external.
        if (!rid || BOGUS.test(rid) || rid === source || (typeof r === "object" && r.external)) continue;
        return r;
      }
      return null;
    },
  };
}

/**
 * Vite's dependency optimizer bundles with Rolldown, whose native resolver does not go
 * through Node's fs, so the dev-toolbar virtual module also needs resolving there.
 */
export function devToolbarStub() {
  const id = "astro:toolbar:internal";
  const resolved = "\0cardata:toolbar-stub";
  return {
    name: "cardata:dev-toolbar-stub",
    resolveId(/** @type {string} */ source) {
      return source === id ? resolved : null;
    },
    load(/** @type {string} */ source) {
      return source === resolved ? "export const loadDevToolbarApps = async () => [];" : null;
    },
  };
}
