/**
 * Share links go through the API's preview pages (`/s/:id`, `/m/:id`), which give link-preview
 * crawlers Open Graph tags and an image, then send people on to the app page. The dev server
 * proxies these paths to the API (vite.config.ts), production will rewrite them on Vercel; where
 * neither runs, the SPA's own `/s/:id` and `/m/:id` routes redirect, so a link always opens.
 */
export function squadShareUrl(id: string, origin = window.location.origin) {
  return `${origin}/s/${id}`;
}

export function matchShareUrl(id: string, origin = window.location.origin) {
  return `${origin}/m/${id}`;
}
