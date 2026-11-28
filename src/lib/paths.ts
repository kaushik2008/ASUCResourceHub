// The site can be served from a sub-path (GitHub Pages serves a project site
// from /<repo>/), so every internal link goes through url().
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

/** Prefixes a root-relative path ("/suggest/") with the site's base path. */
export const url = (path: string) => `${base}${path}`;
