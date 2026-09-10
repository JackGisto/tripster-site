/**
 * Prefixes a path in `public/` with the deployment's base path.
 *
 * `next/link` and `next/image` apply `basePath` on their own, but a plain
 * `<img src="/media/...">` does not — and this site uses plain images on
 * purpose, because the optimizer is off for a static export. Anything served
 * out of `public/` goes through here.
 *
 * The value is inlined at build time, so it costs nothing at runtime.
 */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function asset(path: string): string {
  return `${BASE}${path}`;
}
