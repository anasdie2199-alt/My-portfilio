import { getStore } from "@netlify/blobs";
import { DEFAULT_CONTENT, SCHEMA } from "./content.mjs";

// Strong consistency: a save is visible to the very next read.
const open = (name) => getStore({ name, consistency: "strong" });
export const contentStore = () => open("site-content");
const chatStore = () => open("chats");
export const mediaStore = () => open("media");

// Each section is its own record, so saving one can never overwrite another.
export async function loadContent() {
  const store = contentStore();
  const keys = Object.keys(SCHEMA);
  const saved = await Promise.all(keys.map((k) => store.get(k, { type: "json" })));
  return Object.fromEntries(keys.map((k, i) => [k, saved[i] ?? DEFAULT_CONTENT[k]]));
}

// ---------- Chats: one record per conversation, keyed by the visitor's private token ----------
export const TOKEN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export const createChat = (token, chat) => chatStore().setJSON(token, chat, { onlyIfNew: true });
export const getChat = (token) => chatStore().get(token, { type: "json" });
export const deleteChat = (token) => chatStore().delete(token);

// Changes a chat only if nobody else changed it meanwhile, so a visitor's message and a reply can't erase each other.
export async function changeChat(token, change) {
  const store = chatStore();
  for (let i = 0; i < 6; i++) {
    const found = await store.getWithMetadata(token, { type: "json" });
    if (!found) return null;
    const result = change(found.data);
    if (result === false) return found.data;
    const { modified } = await store.setJSON(token, found.data, { onlyIfMatch: found.etag });
    if (modified) return found.data;
    await new Promise((r) => setTimeout(r, 40 + Math.random() * 120));
  }
  throw new Error("The chat is busy.");
}

export function addMessage(chat, sender, text) {
  const msg = { id: (chat.messages.at(-1)?.id ?? 0) + 1, sender, text, at: Date.now() };
  chat.messages.push(msg);
  chat.updated_at = msg.at;
  chat.owner_unread = sender === "visitor";
  return msg;
}

export async function listChats() {
  const { blobs } = await chatStore().list();
  const rows = await Promise.all(blobs.filter((b) => TOKEN.test(b.key)).map(async ({ key }) => {
    const c = await getChat(key);
    return c && { id: key, name: c.name, contact: c.contact, created_at: c.created_at, updated_at: c.updated_at, owner_unread: c.owner_unread, count: c.messages.length, last: c.messages.at(-1) };
  }));
  return rows.filter(Boolean).sort((a, b) => b.updated_at - a.updated_at);
}
