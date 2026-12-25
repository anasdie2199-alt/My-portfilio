// A visitor starts a chat, or adds a message to the one they already have.
import { randomUUID } from "node:crypto";
import { json, readJson, sameOrigin } from "../../lib/http.mjs";
import { TOKEN, addMessage, changeChat, createChat } from "../../lib/store.mjs";

const MAX = 2000, FLOOD = 30, FLOOD_WINDOW = 10 * 60e3, MAX_MESSAGES = 500;
const str = (v) => (typeof v === "string" ? v.trim() : "");

export default async (req) => {
  if (!sameOrigin(req)) return json({ ok: false }, 403);
  let d;
  try { d = await readJson(req, 20000); } catch { return json({ ok: false }, 400); }
  const text = str(d.message);
  const errors = {};
  if (!text) errors.message = "Please write a message.";
  else if (text.length > MAX) errors.message = `Please keep it under ${MAX} characters.`;

  if (d.token !== undefined) {
    if (!TOKEN.test(d.token)) return json({ ok: false, gone: true }, 404);
    if (errors.message) return json({ ok: false, errors }, 400);
    let message;
    const chat = await changeChat(d.token, (c) => {
      const recent = c.messages.filter((m) => m.sender === "visitor" && m.at > Date.now() - FLOOD_WINDOW).length;
      if (recent >= FLOOD || c.messages.length >= MAX_MESSAGES) { message = null; return false; }
      message = addMessage(c, "visitor", text);
    });
    if (!chat) return json({ ok: false, gone: true }, 404);
    if (!message) return json({ ok: false, errors: { message: "You’re sending messages too fast. Please wait a few minutes." } }, 429);
    return json({ ok: true, message });
  }

  if (d.website) return json({ ok: true, token: "", messages: [] }); // hidden field only bots fill in
  const name = str(d.name), contact = str(d.contact);
  if (!name) errors.name = "Please tell me your name.";
  else if (name.length > 100) errors.name = "Name is too long.";
  if (!contact) errors.contact = "Add an email or phone number so I can reply.";
  else if (contact.length > 150) errors.contact = "This is too long.";
  if (Object.keys(errors).length) return json({ ok: false, errors }, 400);
  const token = randomUUID();
  const chat = { name, contact, created_at: Date.now(), messages: [] };
  addMessage(chat, "visitor", text);
  await createChat(token, chat);
  return json({ ok: true, token, name, messages: chat.messages });
};
export const config = { path: "/api/chat-send", method: "POST", rateLimit: { windowLimit: 12, windowSize: 60, aggregateBy: ["ip", "domain"] } };
