// Everything here needs a signed-in admin.
import { randomUUID } from "node:crypto";
import { purgeCache } from "@netlify/functions";
import { SCHEMA, cleanSection } from "../../lib/content.mjs";
import { clearCookie, json, readJson, sameOrigin, signedIn } from "../../lib/http.mjs";
import { TOKEN, addMessage, changeChat, contentStore, deleteChat, getChat, listChats, loadContent, mediaStore } from "../../lib/store.mjs";

function imageType(b) {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 8).equals(Buffer.from("89504e470d0a1a0a", "hex"))) return "png";
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return "webp";
  return null;
}

export default async (req) => {
  if (!signedIn(req)) return json({ error: "Please sign in." }, 401);
  const { method } = req;
  if (method !== "GET" && !sameOrigin(req)) return json({ error: "Not allowed." }, 403);
  const [what, id, action] = new URL(req.url).pathname.replace(/^\/api\/admin\//, "").split("/");
  try {
    if (what === "content" && !id && method === "GET") return json({ schema: SCHEMA, content: await loadContent() });
    if (what === "content" && id && method === "PUT") {
      const { value } = await readJson(req, 200000);
      let clean;
      try { clean = cleanSection(id, value); } catch (e) { return json({ error: e.message }, 400); }
      await contentStore().setJSON(id, clean);
      let live = true;
      try { await purgeCache({ tags: ["home"] }); } catch (e) { live = false; console.error("Cache purge failed", e); }
      return json({ ok: true, value: clean, live });
    }
    if (what === "chats" && !id && method === "GET") return json({ chats: await listChats() });
    if (what === "chats" && id === "read-all" && method === "POST") {
      for (const c of await listChats()) if (c.owner_unread) await changeChat(c.id, (x) => { x.owner_unread = false; });
      return json({ ok: true });
    }
    if (what === "chats" && TOKEN.test(id || "")) {
      const gone = () => json({ error: "That conversation is gone." }, 404);
      if (!action && method === "GET") {
        let chat = await getChat(id);
        if (!chat) return gone();
        if (chat.owner_unread) chat = await changeChat(id, (x) => { x.owner_unread = false; });
        return chat ? json({ chat: { id, ...chat } }) : gone();
      }
      if (!action && method === "DELETE") { await deleteChat(id); return json({ ok: true }); }
      if (action === "unread" && method === "POST") return (await changeChat(id, (x) => { x.owner_unread = true; })) ? json({ ok: true }) : gone();
      if (action === "reply" && method === "POST") {
        const { text } = await readJson(req, 20000);
        const reply = typeof text === "string" ? text.trim().slice(0, 2000) : "";
        if (!reply) return json({ error: "Write a reply first." }, 400);
        let message;
        const chat = await changeChat(id, (x) => { message = addMessage(x, "owner", reply); });
        return chat ? json({ ok: true, message }) : gone();
      }
    }
    if (what === "media" && !id && method === "POST") {
      const bytes = Buffer.from(await req.arrayBuffer());
      if (bytes.length > 3_000_000) return json({ error: "That picture is too large." }, 413);
      const ext = imageType(bytes);
      if (!ext) return json({ error: "Use a JPG, PNG or WebP picture." }, 400);
      const name = `${randomUUID()}.${ext}`;
      await mediaStore().set(name, new Blob([bytes]));
      return json({ ok: true, url: `/media/${name}` });
    }
    if (what === "logout" && method === "POST") return json({ ok: true }, 200, { "Set-Cookie": clearCookie });
    return json({ error: "Not found." }, 404);
  } catch (e) {
    console.error(e);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
};
export const config = { path: "/api/admin/*" };
