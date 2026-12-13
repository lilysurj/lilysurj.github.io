// The site's inner pages, in nav order. Also read by vite.config.ts to give each page its own route.
export const PAGES = ['about', 'words', 'gallery', 'projects'] as const;
export type Page = (typeof PAGES)[number];
