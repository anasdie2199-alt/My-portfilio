import { MEDIA_URL } from "../../lib/content.mjs";
import { mediaStore } from "../../lib/store.mjs";
const TYPES = { jpg: "image/jpeg", png: "image/png", webp: "image/webp" };

export default async (req) => {
  const path = new URL(req.url).pathname;
  if (!MEDIA_URL.test(path)) return new Response("Not found", { status: 404 });
  const file = path.slice("/media/".length);
  const data = await mediaStore().get(file, { type: "arrayBuffer" });
  if (!data) return new Response("Not found", { status: 404 });
  return new Response(data, { headers: {
    "Content-Type": TYPES[file.split(".").pop()], "X-Content-Type-Options": "nosniff",
    "Cache-Control": "public, max-age=31536000, immutable", "Netlify-CDN-Cache-Control": "public, durable, max-age=31536000, immutable",
  } });
};
export const config = { path: "/media/*", method: ["GET", "HEAD"] };
