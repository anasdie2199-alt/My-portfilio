// Portfolio Studio: the same dashboard as the Django version, talking to /api/admin.
const S = { schema: null, content: null, chats: [], toasts: [], dirty: false, timer: null };
const two = (n) => String(n).padStart(2, "0");
const cut = (s, n) => (s.length > n ? s.slice(0, n - 1).trimEnd() + "…" : s);
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const PHOTO = "/assets/profile.jpg";

// h("a.btn", {href}, ...children): text is always added as text, never as HTML.
function h(sel, props, ...kids) {
  const [tag, ...cls] = sel.split(".");
  const el = document.createElement(tag || "div");
  if (cls.length) el.className = cls.join(" ");
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "value" || k === "checked") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...kids.flat(9).filter((x) => x != null && x !== false));
  return el;
}

async function api(path, { method = "GET", body, raw } = {}) {
  let res;
  try {
    res = await fetch("/api/" + path, { method, body: raw ?? (body ? JSON.stringify(body) : undefined), headers: body ? { "Content-Type": "application/json" } : undefined });
  } catch { throw new Error("No connection. Please check your internet and try again."); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== "login") { S.content = null; showLogin("Please log in again."); throw Object.assign(new Error("Please log in again."), { signedOut: true }); }
  if (!res.ok) throw new Error(data.error || (res.status === 429 ? "Too many tries. Please wait a minute." : "Something went wrong. Please try again."));
  return data;
}
const toast = (text, error) => S.toasts.push({ text, error });
const go = (hash) => { S.dirty = false; if (location.hash === hash) route(); else location.hash = hash; };
const fail = (e) => { if (!e.signedOut) { toast(e.message, true); route(); } };
const unread = () => S.chats.filter((c) => c.owner_unread).length;
const loadChats = async () => { S.chats = (await api("admin/chats")).chats; };
const day = (t) => new Date(t).toLocaleDateString("en", { month: "short", day: "numeric" });
const clock = (t) => new Date(t).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" });
const isEmail = (s) => /^[^\s@?&]+@[^\s@?&]+$/.test(s);
const reachHref = (c) => (isEmail(c.contact) ? `mailto:${c.contact}?subject=${encodeURIComponent("Re: your message on my portfolio")}` : `tel:${c.contact.replace(/[^\d+]/g, "")}`);

async function saveSection(key, value) {
  const r = await api("admin/content/" + key, { method: "PUT", body: { value } });
  S.content[key] = r.value;
  if (!r.live) toast("Saved. It can take up to a day to show on the website, because the page cache didn’t clear.", true);
}

// ---------- Page frame ----------
function page({ active, title, crumb, action, body }) {
  const p = S.content.profile, photo = p.photo || PHOTO, n = unread();
  const link = (key, href, ico, label, extra) => h("a", { href, class: active === key ? "is-active" : null, "aria-current": active === key ? "page" : null }, h("span.ico", { "aria-hidden": "true" }, ico), label, extra);
  const nav = h("nav.side-nav", { id: "side-nav" },
    h("p.side-label", 0, "Workspace"),
    link("overview", "#/", "⌂", "Overview"), link("profile", "#/profile", "◉", "Profile"),
    Object.entries(S.schema).filter(([, s]) => s.list).map(([k, s]) => link(k, "#/" + k, s.nav, s.label, k === "projects" && h("span.count", 0, S.content.projects.length))),
    h("p.side-label", 0, "Engagement"),
    link("messages", "#/messages", "✉", "Messages", h(n ? "span.count.count-hot" : "span.count", { id: "unread" }, n)), link("settings", "#/settings", "⚙", "Settings"),
    h("p.side-label", 0, "Website"),
    h("a", { href: "/", target: "_blank", rel: "noopener" }, h("span.ico", 0, "◎"), "View website ", h("span.ext", 0, "↗")),
    h("a.side-logout", { href: "#/settings" }, h("span.ico", 0, "⏻"), "Log out"));
  const toggle = h("button.menu-toggle", { type: "button", "aria-expanded": "false", "aria-controls": "side-nav", onclick: () => toggle.setAttribute("aria-expanded", toggle.getAttribute("aria-expanded") !== "true") }, "Menu");
  document.title = `${title} · Portfolio Studio`;
  document.body.className = "";
  document.body.replaceChildren(h("div.studio", 0,
    h("aside.sidebar", { "aria-label": "Dashboard navigation" },
      h("a.side-brand", { href: "#/" }, h("span.mark", 0, p.initials), h("span", 0, h("strong", 0, "Portfolio Studio"), h("small", 0, "Personal workspace"))),
      toggle, nav,
      h("div.side-user", 0, h("img", { src: photo, alt: "" }), h("span", 0, h("strong", 0, p.name), h("small", 0, "Portfolio owner")), h("button.logout", { title: "Log out", "aria-label": "Log out", onclick: logout }, "⏻"))),
    h("div.main", 0,
      h("header.topbar", 0, h("p.crumbs", 0, h("a", { href: "#/" }, "Workspace"), h("span", 0, "/"), h("strong", 0, crumb || title)),
        h("div.top-actions", 0, h("a.btn.btn-ghost", { href: "/", target: "_blank", rel: "noopener" }, h("span.dot-globe", 0, "◎"), "Preview website ", h("span", { "aria-hidden": "true" }, "↗")), action)),
      h("main.content", 0,
        S.toasts.length ? h("div.toasts", { role: "status" }, S.toasts.splice(0).map((m) => h(m.error ? "p.toast.toast-error" : "p.toast", 0, (m.error ? "! " : "✓ ") + m.text))) : null,
        body))));
  window.scrollTo(0, 0);
}
const head = (kicker, title, text, right) => h("section.page-head", 0, h("div", 0, h("p.kicker", 0, kicker), h("h1", 0, title), h("p.muted", 0, text)), right);
const arrow = (s) => h("span.arrow", { "aria-hidden": "true" }, s);
const avatar = (name, big) => h(big ? "span.msg-avatar.big" : "span.msg-avatar", 0, [...name][0].toUpperCase());

// ---------- Login ----------
function showLogin(note) {
  clearTimeout(S.timer);
  document.title = "Log in · Portfolio Studio";
  document.body.className = "login-page";
  const alert = h("p.form-alert", { role: "alert", hidden: !note }, note || "");
  const user = h("input.field-input", { type: "text", name: "username", autocomplete: "username", autocapitalize: "none", spellcheck: "false", required: true });
  const pass = h("input.field-input", { type: "password", name: "password", autocomplete: "current-password", required: true });
  const btn = h("button.btn.btn-dark.btn-block", { type: "submit" }, "Log in ", arrow("↗"));
  document.body.replaceChildren(h("main.login-card", 0,
    h("div.login-brand", 0, h("span.mark", 0, "AR"), h("span", 0, h("strong", 0, "Portfolio Studio"), h("small", 0, "Personal workspace"))),
    h("h1", 0, "Welcome back"), h("p.muted", 0, "Log in to update your portfolio and read client messages."), alert,
    h("form.stack", { onsubmit: async (e) => {
      e.preventDefault(); btn.disabled = true;
      try { await api("login", { method: "POST", body: { username: user.value, password: pass.value } }); await start(); }
      catch (err) { alert.textContent = err.message; alert.hidden = false; btn.disabled = false; pass.select(); }
    } }, h("label.field", 0, h("span.field-label", 0, "Username"), user), h("label.field", 0, h("span.field-label", 0, "Password"), pass), btn),
    h("a.back-link", { href: "/" }, "← Back to website")));
  user.focus();
}
async function logout() {
  if (S.dirty && !confirm("You have changes that aren’t saved. Log out anyway?")) return;
  S.dirty = false;
  try { await api("admin/logout", { method: "POST" }); } catch (e) { return fail(e); }
  S.content = null; showLogin();
}

// ---------- Forms ----------
async function shrink(file) {
  let bmp;
  try { bmp = await createImageBitmap(file, { imageOrientation: "from-image" }); } catch { throw new Error("That file isn’t a picture this browser can open. Try a JPG or PNG."); }
  const k = Math.min(1, 1400 / Math.max(bmp.width, bmp.height));
  const c = h("canvas", { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
  const g = c.getContext("2d");
  g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height); g.drawImage(bmp, 0, 0, c.width, c.height);
  return new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error("That picture couldn’t be read."))), "image/jpeg", 0.85));
}

function field(f, value) {
  const id = "f-" + f.key;
  const help = f.help && h("small.help", { id: id + "-help" }, f.help);
  const touch = () => { S.dirty = true; };
  if (f.type === "check") {
    const box = h("input.field-check", { type: "checkbox", checked: !!value, onchange: touch });
    return { key: f.key, get: () => box.checked, el: h("div.field.field-inline.field-wide", 0, h("label.check", 0, box, h("span", 0, f.label)), help) };
  }
  const label = h("label.field-label", { for: id }, f.label, !f.required && f.type !== "choice" && h("em", 0, " optional"));
  const base = { id, "aria-describedby": help ? id + "-help" : null, oninput: touch };
  if (f.type === "image") {
    let url = value || "";
    const img = h("img", { alt: "" }), err = h("small.error", { role: "alert" });
    const remove = h("button.btn.btn-small", { type: "button", onclick: () => { url = ""; touch(); show(); } }, "Remove");
    const show = () => { img.hidden = remove.hidden = !url; if (url) img.src = url; };
    const input = h("input.field-file", { id, type: "file", accept: "image/*", onchange: async () => {
      const file = input.files[0]; if (!file) return;
      err.textContent = "Uploading…"; input.disabled = true;
      try { url = (await api("admin/media", { method: "POST", raw: await shrink(file) })).url; touch(); show(); err.textContent = ""; }
      catch (e) { err.textContent = e.message; }
      input.disabled = false; input.value = "";
    } });
    show();
    return { key: f.key, get: () => url, busy: () => input.disabled, el: h("div.field.field-wide", 0, label, h("div.field-image", 0, img, input, remove), help, err) };
  }
  let input;
  if (f.type === "choice") input = h("select.field-input", base, f.options.map(([v, l]) => h("option", { value: v, selected: v === value }, l)));
  else if (f.type === "area") input = h("textarea.field-input", { ...base, rows: f.rows || 4, maxlength: f.max, required: f.required, value: value ?? "" });
  else input = h("input.field-input", { ...base, type: f.type, maxlength: f.max, required: f.required, value: value ?? "" });
  return { key: f.key, get: () => input.value, el: h(f.wide || f.type === "area" ? "div.field.field-wide" : "div.field", 0, label, input, help) };
}
const collect = (list) => {
  if (list.some((x) => x.busy?.())) throw new Error("Please wait for the picture to finish uploading.");
  return Object.fromEntries(list.map((x) => [x.key, x.get()]));
};
// Shows an error without throwing away what was typed.
function formError(form, message) {
  form.querySelector(".form-alert")?.remove();
  form.prepend(h("p.form-alert", { role: "alert" }, message.replace(/^[^:]{1,40}: /, "")));
  window.scrollTo(0, 0);
}
function submitting(form, work) {
  return async (e) => {
    e.preventDefault();
    const buttons = document.querySelectorAll("button[type=submit]");
    buttons.forEach((b) => { b.disabled = true; });
    try { await work(e.submitter); }
    catch (err) { if (!err.signedOut) formError(form(), err.message); buttons.forEach((b) => { b.disabled = false; }); }
  };
}

// ---------- Pages ----------
function overview() {
  const c = S.content, p = c.profile, hour = new Date().getHours(), n = c.projects.length;
  const stat = (k, label, ico, note) => h("a.stat", { href: "#/" + k }, h("span.stat-top", 0, h("span.kicker", 0, label), h("span.stat-ico", 0, ico)), h("strong", 0, two(c[k].length)), h("small", 0, note));
  const line = (href, ico, t, s, e) => h("li", 0, h("a", { href }, h("span.sq", 0, ico), h("span", 0, h("strong", 0, t), h("small", 0, s)), h("em", 0, e)));
  const bar = h("span"); bar.style.width = Math.floor(Math.min(n, 3) * 100 / 3) + "%";
  const job = c.experience[0], edu = c.education;
  page({ active: "overview", title: "Overview", action: h("a.btn.btn-dark", { href: "#/profile" }, "Edit profile ", arrow("↗")), body: [
    head("Portfolio dashboard", `${hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}, ${p.name.split(" ")[0]}`, "Manage your profile and keep your portfolio up to date.", h("span.pill", 0, h("span.live-dot"), "Website live")),
    h("section.stats", 0, stat("experience", "Experience", "▤", `role${c.experience.length === 1 ? "" : "s"} added`), stat("education", "Education", "▣", "records"), stat("skills", "Skills", "✳", "listed"), stat("projects", "Projects", "◇", n ? "added" : "add your first")),
    h("div.grid-main", 0,
      h("div.col", 0,
        h("section.card", 0, h("div.card-head", 0, h("h2", 0, "Profile overview"), h("a.link", { href: "#/profile" }, "Edit profile ↗")),
          h("a.profile-box", { href: "#/profile" }, h("img.avatar-lg", { src: p.photo || PHOTO, alt: "" }), h("span.profile-text", 0, h("strong", 0, p.name), h("span.muted", 0, p.tagline), h("span.chip.chip-mono", 0, p.location)), h("span.corner-arrow", 0, "↗")),
          h("div.profile-meta", 0, h("span", 0, "✉ " + p.email), h("span", 0, "☏ " + p.phone), h("span", 0, "⌕ " + p.languages))),
        h("div.grid-two", 0,
          h("section.card", 0, h("div.card-head", 0, h("h2", 0, "Portfolio content")), h("ul.content-list", 0,
            line("#/profile", "◉", "Profile", "Intro and contact details", "Ready"), line("#/focus", "◎", "Focus areas", "Cards about what you work on", two(c.focus.length)),
            line("#/experience", "▤", "Experience", job ? `${job.company} · ${job.title}` : "Nothing added yet", two(c.experience.length)),
            line("#/education", "▣", "Education", edu[0] ? edu[0].title + (edu.length > 1 ? ` + ${edu.length - 1} more` : "") : "Nothing added yet", two(edu.length)))),
          h("section.card", 0, h("div.card-head", 0, h("h2", 0, "Project space"), h("a.link", { href: "#/projects/new" }, "Add project ↗")),
            h("p.big-num", 0, two(n) + " ", h("small", 0, "projects added")), h("div.progress", { role: "progressbar", "aria-valuenow": Math.min(n, 3), "aria-valuemin": 0, "aria-valuemax": 3, "aria-label": "Project goal progress" }, bar),
            h("p.muted.small", 0, n >= 3 ? "Nice — your Projects section is looking full. Keep it fresh with your best work." : "Add 2–3 real projects when you are ready to show your work."),
            h("a.chip.chip-mono.chip-link", { href: n >= 3 ? "#/projects" : "#/projects/new" }, n >= 3 ? "Manage projects" : "Next step · Add projects")))),
      h("div.col", 0,
        h("section.card", 0, h("div.card-head", 0, h("h2", 0, "Website preview"), h("a.link", { href: "/", target: "_blank", rel: "noopener" }, "Open site ↗")),
          h("div.preview", 0, h("div.preview-bar", 0, h("i"), h("i"), h("i"), h("span", 0, location.host)), h("div.preview-frame", 0, h("iframe", { src: "/", title: "Website preview", loading: "lazy", tabindex: "-1", "aria-hidden": "true" }))),
          h("p.card-foot", 0, h("span.muted.small", 0, "Updates as soon as you save changes"), h("span.kicker", 0, h("span.live-dot"), "Live preview"))),
        h("section.card", 0, h("div.card-head", 0, h("h2", 0, "Skills and tools"), h("a.link", { href: "#/skills" }, "Manage ↗")),
          h("div.chips", 0, c.skills.length ? c.skills.map((s) => h("span.chip", 0, s.name, s.detail && h("small", 0, s.detail))) : h("p.muted.small", 0, "No skills yet."))),
        h("section.card", 0, h("div.card-head", 0, h("h2", 0, "Messages"), h("a.link", { href: "#/messages" }, "Open inbox ↗")),
          S.chats.length ? h("ul.msg-mini", 0, S.chats.slice(0, 3).map((x) => h("li", 0, h("a", { href: "#/messages/" + x.id, class: x.owner_unread ? "unread" : null }, avatar(x.name),
            h("span.msg-text", 0, h("strong", 0, x.name, x.owner_unread && h("em.new", 0, "New")), h("small", 0, (x.last.sender === "owner" ? "You: " : "") + cut(x.last.text, 60))), h("time", 0, day(x.updated_at))))))
            : h("div.empty", 0, h("span.empty-ico", 0, "✉"), h("strong", 0, "No messages yet"), h("small", 0, "When someone uses the chat box on your website, it shows up here."))))),
    n < 3 && h("p.tip", 0, "✳ ", h("strong", 0, "Good next step:"), " Add 2–3 real project examples when you’re ready. No project details are shown on your website until you add them."),
  ] });
}

function profile() {
  const s = S.schema.profile, v = S.content.profile, fields = Object.fromEntries(s.fields.map((f) => [f.key, field(f, v[f.key])]));
  const save = () => h("button.btn.btn-dark", { type: "submit", form: "profile-form" }, "Save changes ", arrow("✓"));
  const form = h("form.form-cards", { id: "profile-form", onsubmit: submitting(() => form, async () => {
    await saveSection("profile", collect(Object.values(fields))); toast("Profile saved. Your website is updated."); go("#/profile");
  }) }, s.groups.map(([title, hint, keys]) => h("section.card", 0, h("div.card-head", 0, h("div", 0, h("h2", 0, title), h("p.muted.small", 0, hint))), h("div.form-grid", 0, keys.map((k) => fields[k].el)))),
  h("div.form-actions", 0, h("a.btn.btn-ghost", { href: "#/" }, "Cancel"), save()));
  page({ active: "profile", title: "Profile", action: save(), body: [
    head("Profile", "Your details", ["Everything here appears on your website. Change it and press ", h("strong", 0, "Save changes"), "."], h("img.avatar-xl", { src: v.photo || PHOTO, alt: "Current profile photo" })), form] });
}

const ROW = {
  focus: (o) => [cut(o.text, 70), o.featured && "Highlighted"],
  experience: (o) => [[o.company, o.date_label, o.duration].filter(Boolean).join(" · ")],
  education: (o) => [[o.school, o.year].filter(Boolean).join(" · "), S.schema.education.fields[3].options.find(([k]) => k === o.status)?.[1]],
  skills: (o) => [o.detail || "—"],
  projects: (o) => [cut(o.description, 70), o.published ? "Live" : "Hidden"],
};

function sectionList(key) {
  const s = S.schema[key], rows = S.content[key];
  const move = async (i, by) => {
    const list = [...rows]; [list[i], list[i + by]] = [list[i + by], list[i]];
    document.querySelectorAll(".icon-btn").forEach((b) => { b.disabled = true; });
    try { await saveSection(key, list); route(); } catch (e) { fail(e); }
  };
  page({ active: key, title: s.label, action: h("a.btn.btn-dark", { href: `#/${key}/new` }, "+ Add " + s.singular), body: [
    head(s.label, s.label, s.intro, h("span.pill", 0, plural(rows.length, "item"))),
    h("section.card", 0, rows.length ? h("ul.rows", 0, rows.map((o, i) => {
      const [sub, badge] = ROW[key](o), t = o[s.titleKey];
      return h("li.row", 0,
        h("div.move", 0, h("button.icon-btn", { type: "button", disabled: i === 0, "aria-label": `Move ${t} up`, title: "Move up", onclick: () => move(i, -1) }, "↑"), h("button.icon-btn", { type: "button", disabled: i === rows.length - 1, "aria-label": `Move ${t} down`, title: "Move down", onclick: () => move(i, 1) }, "↓")),
        o.image ? h("img.row-thumb", { src: o.image, alt: "" }) : h("span.sq", 0, s.icon),
        h("a.row-main", { href: `#/${key}/${i}` }, h("strong", 0, t), h("small", 0, sub)),
        badge && h(badge === "Hidden" ? "span.chip.chip-mono.chip-muted" : "span.chip.chip-mono", 0, badge),
        h("div.row-actions", 0, h("a.btn.btn-small", { href: `#/${key}/${i}` }, "Edit"), h("a.btn.btn-small.btn-danger-ghost", { href: `#/${key}/${i}/delete` }, "Delete")));
    })) : h("div.empty.empty-big", 0, h("span.empty-ico", 0, s.icon), h("strong", 0, `No ${s.label.toLowerCase()} yet`), h("small", 0, s.intro), h("a.btn.btn-dark", { href: `#/${key}/new` }, "+ Add your first " + s.singular))),
    rows.length > 1 && h("p.muted.small.hint-line", 0, "Use ↑ ↓ to change the order they appear on your website."),
  ] });
}

function sectionEdit(key, index) {
  const s = S.schema[key], obj = index == null ? null : S.content[key][index];
  if (index != null && !obj) return go("#/" + key);
  const fields = s.fields.map((f) => field(f, obj ? obj[f.key] : f.initial));
  const title = `${obj ? "Edit" : "Add"} ${s.singular}`;
  const save = () => h("button.btn.btn-dark", { type: "submit", form: "item-form" }, "Save ", arrow("✓"));
  const form = h("form", { id: "item-form", onsubmit: submitting(() => form, async (by) => {
    const value = collect(fields), list = [...S.content[key]];
    if (obj) list[index] = value; else list.push(value);
    await saveSection(key, list);
    toast(`“${value[s.titleKey].trim()}” ${obj ? "updated" : "added"}.`);
    go(by?.name === "another" ? `#/${key}/new` : "#/" + key);
  }) }, h("section.card", 0, h("div.form-grid", 0, fields.map((f) => f.el))),
  h("div.form-actions", 0, obj && h("a.btn.btn-danger-ghost.push-left", { href: `#/${key}/${index}/delete` }, "Delete"), h("a.btn.btn-ghost", { href: "#/" + key }, "Cancel"),
    save(), !obj && h("button.btn.btn-ghost", { type: "submit", name: "another" }, "Save & add another")));
  page({ active: key, title, crumb: s.label, action: save(), body: [head(h("a", { href: "#/" + key }, "← " + s.label), title, s.intro), form] });
}

function confirmDelete({ active, kind, name, back, run }) {
  page({ active, title: "Delete " + kind, crumb: "Delete", body: h("section.card.confirm", 0, h("span.empty-ico.danger", 0, "!"), h("h1", 0, `Delete this ${kind}?`), h("p.muted", 0, `“${name}” will be removed permanently. This can’t be undone.`),
    h("div.form-actions.center", 0, h("a.btn.btn-ghost", { href: back }, "No, keep it"), h("button.btn.btn-danger", { type: "button", onclick: async (e) => { e.target.disabled = true; try { await run(); } catch (err) { fail(err); } } }, "Yes, delete"))) });
}
function sectionDelete(key, i) {
  const s = S.schema[key], o = S.content[key][i];
  if (!o) return go("#/" + key);
  confirmDelete({ active: key, kind: s.singular, name: o[s.titleKey], back: "#/" + key, run: async () => { await saveSection(key, S.content[key].filter((_, k) => k !== i)); toast(`“${o[s.titleKey]}” deleted.`); go("#/" + key); } });
}

function inbox(only) {
  const list = only ? S.chats.filter((c) => c.owner_unread) : S.chats, n = unread();
  page({ active: "messages", title: "Messages", action: n > 0 && h("button.btn.btn-dark", { type: "button", onclick: async () => { try { await api("admin/chats/read-all", { method: "POST" }); toast("All conversations marked as read."); route(); } catch (e) { fail(e); } } }, "Mark all as read ✓"), body: [
    head("Engagement", "Messages", "Chats with people who wrote to you from your website. Open one to reply.", h("div.tabs", 0, h("a", { href: "#/messages", class: only ? null : "is-active" }, "All ", h("span", 0, S.chats.length)), h("a", { href: "#/messages/unread", class: only ? "is-active" : null }, "Unread ", h("span", 0, n)))),
    h("section.card", 0, list.length ? h("ul.inbox", 0, list.map((c) => h("li", 0, h("a", { href: "#/messages/" + c.id, class: c.owner_unread ? "unread" : null }, avatar(c.name),
      h("span.msg-text", 0, h("strong", 0, c.name, c.owner_unread && h("em.new", 0, "New")), h("small.mono", 0, c.contact), h("span.preview-line", 0, c.last.sender === "owner" && h("b.you", 0, "You: "), cut(c.last.text, 110))),
      h("span.inbox-meta", 0, h("time", 0, `${day(c.updated_at)}, ${clock(c.updated_at)}`), h("small", 0, plural(c.count, "message")))))))
      : h("div.empty.empty-big", 0, h("span.empty-ico", 0, "✉"), h("strong", 0, only ? "No unread chats" : "No messages yet"), h("small", 0, "When someone uses the chat box on your website, the conversation shows up here and you can reply."))),
  ] });
}

async function chatRoom(id, token) {
  const { chat: c } = await api("admin/chats/" + id);
  if (token !== routing) return;
  const me = S.chats.find((x) => x.id === id); if (me) me.owner_unread = false;
  let lastId = 0, lastDay = "", active = Date.now();
  const thread = h("div.thread", { "aria-live": "polite" });
  const add = (m) => {
    if (m.id <= lastId) return; lastId = m.id;
    const d = new Date(m.at).toLocaleDateString("en", { weekday: "long", month: "short", day: "numeric" });
    if (d !== lastDay) { lastDay = d; thread.append(h("p.day-sep", 0, h("span", 0, d))); }
    thread.append(h(m.sender === "owner" ? "div.bubble.mine" : "div.bubble.theirs", 0, h("p", 0, m.text), h("time", 0, clock(m.at)))); thread.scrollTop = thread.scrollHeight;
  };
  const box = h("textarea", { id: "reply-text", rows: 2, maxlength: 2000, required: true, placeholder: `Write a reply to ${c.name}…  (Enter to send, Shift+Enter for a new line)`, oninput: () => { S.dirty = !!box.value.trim(); }, onkeydown: (e) => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); composer.requestSubmit(); } } });
  const send = h("button.btn.btn-dark.send-btn", { type: "submit" }, "Send ", arrow("➤")), err = h("p.composer-error", { role: "alert", hidden: true });
  const composer = h("form.composer", { onsubmit: async (e) => {
    e.preventDefault(); const text = box.value.trim(); if (!text || send.disabled) return;
    send.disabled = true; err.hidden = true;
    try { await api(`admin/chats/${id}/reply`, { method: "POST", body: { text } }); box.value = ""; S.dirty = false; active = Date.now(); await refresh(); }
    catch (x) { if (!x.signedOut) { err.textContent = x.message; err.hidden = false; } }
    send.disabled = false; box.focus();
  } }, h("label.visually-hidden", { for: "reply-text" }, "Your reply"), box, send);
  const refresh = async () => { const r = await api("admin/chats/" + id); if (token === routing) r.chat.messages.forEach((m) => { if (m.id > lastId) active = Date.now(); add(m); }); };
  const others = S.chats.filter((x) => x.id !== id).slice(0, 8), mail = isEmail(c.contact);
  const side = (x, cur) => h("li", 0, h("a", { href: "#/messages/" + x.id, class: cur ? "is-current" : x.owner_unread ? "unread" : null }, avatar(x.name), h("span.msg-text", 0, h("strong", 0, x.name, x.owner_unread && h("em.new", 0, "New")), h("small", 0, x.contact))));
  page({ active: "messages", title: "Chat with " + c.name, crumb: "Messages", action: h("a.btn.btn-ghost", { href: reachHref(c) }, mail ? "Email ↗" : "Call ↗"), body: h("div.chat-layout", 0,
    h("aside.card.chat-list", { "aria-label": "Other conversations" }, h("a.kicker", { href: "#/messages" }, "← All messages"), h("ul.inbox.inbox-compact", 0, side({ ...c, id, owner_unread: false }, true), others.map((x) => side(x)))),
    h("section.card.chat-room", 0,
      h("header.chat-room-head", 0, avatar(c.name, true), h("div", 0, h("h1", 0, c.name), h("p.mono.muted", 0, `${c.contact} · started ${day(c.created_at)}, ${clock(c.created_at)}`)),
        h("div.chat-room-actions", 0, h("button.btn.btn-small", { type: "button", onclick: async () => { try { await api(`admin/chats/${id}/unread`, { method: "POST" }); toast("Marked as unread."); go("#/messages"); } catch (e) { fail(e); } } }, "Mark unread"), h("a.btn.btn-small.btn-danger-ghost", { href: `#/messages/${id}/delete` }, "Delete"))),
      thread, composer, err, h("p.composer-note.muted.small", 0, `${c.name} sees your reply in the chat box on your website (in the same browser they used). If they’ve left, you can also reach them by ${mail ? "email" : "phone"}.`))) });
  c.messages.forEach(add); box.focus();
  const loop = async () => {
    if (token !== routing) return;
    if (!document.hidden) await refresh().catch(() => {});
    if (token === routing) S.timer = setTimeout(loop, Date.now() - active < 120000 ? 5000 : 30000);
  };
  S.timer = setTimeout(loop, 5000);
}

function settings() {
  page({ active: "settings", title: "Settings", body: [head("Settings", "Account", "Your password and quick links."), h("div.grid-two", 0,
    h("section.card", 0, h("div.card-head", 0, h("div", 0, h("h2", 0, "Change password"), h("p.muted.small", 0, "The password is kept in Netlify, not in the website’s code."))),
      h("ol.steps", 0, h("li", 0, "Open your site in Netlify, then its environment variables."), h("li", 0, "Change ", h("code", 0, "ADMIN_PASSWORD"), " (12 characters or more)."), h("li", 0, "Deploy the site again."), h("li", 0, "Every device is logged out. Log in with the new password."))),
    h("section.card", 0, h("div.card-head", 0, h("h2", 0, "Useful links")), h("ul.content-list", 0,
      h("li", 0, h("a", { href: "/", target: "_blank", rel: "noopener" }, h("span.sq", 0, "◎"), h("span", 0, h("strong", 0, "Your website"), h("small", 0, "See it as visitors do")), h("em", 0, "↗"))),
      h("li", 0, h("a", { href: "#/messages" }, h("span.sq", 0, "✉"), h("span", 0, h("strong", 0, "Messages"), h("small", 0, "Client inbox")), h("em", 0, unread() + " new")))),
      h("div.form-actions", 0, h("button.btn.btn-ghost", { type: "button", onclick: logout }, "Log out ⏻"))))] });
}

// ---------- Routes ----------
let routing = 0, shown = "";
async function route() {
  if (!S.content) return;
  clearTimeout(S.timer);
  const token = ++routing;
  S.dirty = false; shown = location.hash;
  const [a = "", b, c] = location.hash.replace(/^#\/?/, "").split("/");
  try {
    if (a === "" || a === "messages") await loadChats();
    if (token !== routing) return;
    if (a === "") overview();
    else if (a === "profile") profile();
    else if (a === "settings") settings();
    else if (a === "messages") {
      const chat = S.chats.find((x) => x.id === b);
      if (!b || b === "unread") inbox(b === "unread");
      else if (!chat) go("#/messages");
      else if (c === "delete") confirmDelete({ active: "messages", kind: "conversation", name: `${chat.name} (${chat.contact})`, back: "#/messages/" + b, run: async () => { await api("admin/chats/" + b, { method: "DELETE" }); toast("Conversation deleted."); go("#/messages"); } });
      else await chatRoom(b, token);
    } else if (Object.hasOwn(S.schema, a)) {
      if (b === undefined) sectionList(a);
      else if (b === "new") sectionEdit(a);
      else if (c === "delete") sectionDelete(a, Number(b));
      else sectionEdit(a, Number(b));
    } else go("#/");
  } catch (e) {
    if (e.signedOut || token !== routing) return;
    page({ active: a || "overview", title: "Problem", body: h("section.card.confirm", 0, h("span.empty-ico.danger", 0, "!"), h("h1", 0, "This page couldn’t load"), h("p.muted", 0, e.message), h("div.form-actions.center", 0, h("button.btn.btn-dark", { type: "button", onclick: route }, "Try again"))) });
  }
}
window.addEventListener("hashchange", () => {
  if (location.hash === shown) return;
  if (S.dirty && !confirm("You have changes that aren’t saved. Leave this page?")) { history.replaceState(null, "", shown || "#/"); return; }
  route();
});
window.addEventListener("beforeunload", (e) => { if (S.dirty) e.preventDefault(); });

async function start() {
  const r = await api("admin/content");
  S.schema = r.schema; S.content = r.content;
  await route();
}
start().catch((e) => { if (!e.signedOut) showLogin(e.message); });
