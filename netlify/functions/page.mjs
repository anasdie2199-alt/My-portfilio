// The public home page, built from the saved content and cached until something is changed in /admin.
import { DEFAULT_CONTENT } from "../../lib/content.mjs";
import { renderPage } from "../../lib/render.mjs";
import { loadContent } from "../../lib/store.mjs";

export default async () => {
  let content = DEFAULT_CONTENT, cache = "public, durable, max-age=86400";
  try { content = await loadContent(); }
  catch (e) { console.error("Content could not be loaded, showing the built-in version", e); cache = "no-store"; }
  return new Response(renderPage(content), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "Netlify-CDN-Cache-Control": cache,
      "Netlify-Cache-Tag": "home",
      "X-Content-Type-Options": "nosniff",
    },
  });
};
export const config = { path: "/", method: ["GET", "HEAD"] };
