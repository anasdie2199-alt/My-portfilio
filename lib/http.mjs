import { createHash, createHmac, timingSafeEqual } from "node:crypto";

const COOKIE = "__Host-admin";
const DAYS = 7;
const MIN_PASSWORD = 12;
const USERNAME = "anas"; // not a secret; the password is

export const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers } });

// Browsers always send Origin on a cross-site POST, so another website can't use a visitor's login.
export function sameOrigin(req) {
  const origin = req.headers.get("origin");
  return !!origin && origin === new URL(req.url).origin;
}

export async function readJson(req, maxBytes) {
  const text = await req.text();
  if (Buffer.byteLength(text) > maxBytes) throw new Error("That is too large.");
  const data = JSON.parse(text);
  if (!data || typeof data !== "object") throw new Error("Not valid.");
  return data;
}

const password = () => {
  const p = process.env.ADMIN_PASSWORD || "";
  return p.length >= MIN_PASSWORD ? p : null;
};
export const configured = () => password() !== null;

const sha = (s) => createHash("sha256").update(s).digest();
export function loginMatches(username, given) {
  if (!configured() || typeof username !== "string" || typeof given !== "string") return false;
  return timingSafeEqual(sha(given), sha(password())) && username.trim().toLowerCase() === USERNAME;
}

// Signed with the password itself: changing ADMIN_PASSWORD signs every device out.
const sign = (exp) => createHmac("sha256", sha("session:" + password())).update(String(exp)).digest("hex");

export function sessionCookie() {
  const exp = Date.now() + DAYS * 864e5;
  return `${COOKIE}=${exp}.${sign(exp)}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${DAYS * 86400}`;
}
export const clearCookie = `${COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;

export function signedIn(req) {
  if (!configured()) return false;
  const m = (req.headers.get("cookie") || "").match(/(?:^|;\s*)__Host-admin=(\d{13})\.([0-9a-f]{64})(?:;|$)/);
  if (!m || Number(m[1]) < Date.now()) return false;
  return timingSafeEqual(Buffer.from(m[2], "hex"), Buffer.from(sign(m[1]), "hex"));
}
