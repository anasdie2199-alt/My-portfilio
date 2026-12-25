// New messages for the visitor who holds this chat's private token.
import { json } from "../../lib/http.mjs";
import { TOKEN, getChat } from "../../lib/store.mjs";

export default async (req) => {
  const url = new URL(req.url);
  const token = url.pathname.split("/").pop();
  const chat = TOKEN.test(token) ? await getChat(token) : null;
  if (!chat) return json({ ok: false, gone: true }, 404);
  const after = Number(url.searchParams.get("after")) || 0;
  return json({ ok: true, name: chat.name, messages: chat.messages.filter((m) => m.id > after) });
};
export const config = { path: "/api/chat/*", method: "GET" };
