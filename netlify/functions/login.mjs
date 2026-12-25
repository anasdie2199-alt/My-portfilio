import { configured, json, loginMatches, readJson, sameOrigin, sessionCookie } from "../../lib/http.mjs";

export default async (req) => {
  if (!sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  if (!configured()) return json({ error: "Set ADMIN_PASSWORD in Netlify first (at least 12 characters), then redeploy." }, 503);
  let data;
  try { data = await readJson(req, 2000); } catch { return json({ error: "Not valid." }, 400); }
  if (!loginMatches(data.username, data.password)) return json({ error: "Username or password is incorrect. Please try again." }, 401);
  return json({ ok: true }, 200, { "Set-Cookie": sessionCookie() });
};
export const config = { path: "/api/login", method: "POST", rateLimit: { windowLimit: 8, windowSize: 60, aggregateBy: ["ip", "domain"] } };
