// "Contact me" chat box: a two-way chat with the site owner.
// The conversation's private token is kept in this browser so visitors can come back to it.
document.addEventListener("DOMContentLoaded", function () {
  var panel = document.getElementById("chat-panel");
  var launcher = document.querySelector("[data-toggle-chat]");
  if (!panel || !launcher) return;

  var STORE_KEY = "portfolio_chat";
  var form = panel.querySelector(".chat-form");
  var log = panel.querySelector(".chat-log");
  var errorBox = panel.querySelector(".chat-error");
  var submit = panel.querySelector(".chat-submit");
  var intro = panel.querySelector(".chat-intro");
  var foot = panel.querySelector(".chat-foot");
  var who = panel.querySelector(".chat-who");
  var messageBox = form.elements.message;
  var wa = panel.querySelector('a[href^="https://wa.me/"]');
  var mail = panel.querySelector('a[href^="mailto:"]');

  var state = load();          // {token, name, contact} or null
  var seen = {};
  var lastId = 0;
  var unseenReplies = 0;
  var pollTimer = null;

  // ---------- storage (wrapped: some browsers block it) ----------
  function load() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || null; } catch (e) { return null; }
  }
  function save(value) {
    try {
      if (value) localStorage.setItem(STORE_KEY, JSON.stringify(value));
      else localStorage.removeItem(STORE_KEY);
    } catch (e) {}
  }

  // ---------- open / close ----------
  function openChat() {
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    markSeen();
    var first = (!state && !form.elements.name.value) ? form.elements.name : messageBox;
    setTimeout(function () { first.focus(); log.scrollTop = log.scrollHeight; }, 50);
    schedulePoll(0);
  }
  function closeChat() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
    schedulePoll();
  }
  launcher.addEventListener("click", function () { panel.hidden ? openChat() : closeChat(); });
  document.querySelectorAll("[data-open-chat]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); openChat(); });
  });
  panel.querySelector("[data-close-chat]").addEventListener("click", closeChat);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) closeChat();
  });
  messageBox.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit", { cancelable: true }));
    }
  });

  // ---------- rendering ----------
  function addBubble(m) {
    if (m.id && seen[m.id]) return false;
    if (m.id) { seen[m.id] = true; if (m.id > lastId) lastId = m.id; }
    var bubble = document.createElement("div");
    bubble.className = "chat-bubble " + (m.sender === "owner" ? "from-me" : m.sender === "note" ? "chat-note" : "from-visitor");
    bubble.textContent = m.text;
    if (m.at) {
      var time = document.createElement("small");
      time.textContent = new Date(m.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      bubble.appendChild(time);
    }
    if (m.link) {
      var a = document.createElement("a");
      a.className = "chat-note-link"; a.href = m.link.href; a.textContent = m.link.text;
      if (m.link.href.indexOf("https") === 0) { a.target = "_blank"; a.rel = "noopener"; }
      bubble.appendChild(a);
    }
    log.appendChild(bubble);
    log.scrollTop = log.scrollHeight;
    return true;
  }

  function setMode() {
    var started = !!(state && state.token);
    intro.hidden = started;
    foot.hidden = !started;
    if (started) who.textContent = state.name;
    messageBox.placeholder = started ? "Write a message…" : "Write your message…";
  }

  function markSeen() {
    unseenReplies = 0;
    if (state && state.token && lastId > (state.seenId || 0)) { state.seenId = lastId; save(state); }
    updateBadge();
  }

  function updateBadge() {
    launcher.classList.toggle("has-reply", unseenReplies > 0);
    var label = launcher.querySelector(".chat-launcher-label");
    label.textContent = unseenReplies > 0 ? "New reply" : "Contact me";
  }

  function showErrors(errors) {
    ["name", "contact", "message"].forEach(function (f) { form.elements[f].removeAttribute("aria-invalid"); });
    var list = [];
    Object.keys(errors || {}).forEach(function (f) {
      if (form.elements[f]) form.elements[f].setAttribute("aria-invalid", "true");
      list.push(errors[f]);
    });
    errorBox.textContent = list.join(" ");
    errorBox.hidden = list.length === 0;
  }

  // ---------- server calls ----------
  function send(data) {
    return fetch("/api/chat-send", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) })
      .then(function (res) {
        return res.json().catch(function () { return { ok: false }; })
          .then(function (d) { d.status = res.status; return d; });
      });
  }

  // If the chat service can't be reached, the visitor can still send the same words another way.
  function otherWay(name, contact, text) {
    var full = encodeURIComponent("Hi, I'm " + name + " (" + contact + ").\n\n" + text);
    if (wa) return { href: wa.href + "?text=" + full, text: "Send it on WhatsApp" };
    return { href: mail.href + "?subject=" + encodeURIComponent("Message from your portfolio") + "&body=" + full, text: "Send it by email" };
  }

  function poll() {
    if (!state || !state.token) return;
    if (document.hidden) return; // resumes when the visitor comes back to this tab
    fetch("/api/chat/" + state.token + "?after=" + lastId)
      .then(function (res) {
        return res.ok || res.status === 404 ? res.json() : null;
      })
      .then(function (data) {
        if (data && data.gone) { resetChat(); return; }  // conversation was deleted
        if (!data || !data.ok) return;
        data.messages.forEach(function (m) {
          if (addBubble(m) && m.sender === "owner" && panel.hidden && m.id > (state.seenId || 0)) unseenReplies++;
        });
        if (panel.hidden) updateBadge(); else markSeen();
      })
      .catch(function () {})
      .finally(function () { schedulePoll(); });
  }

  // Checks often right after activity, then more slowly, to stay inside the free hosting limits.
  var lastActive = Date.now();
  function schedulePoll(delay) {
    clearTimeout(pollTimer);
    if (!state || !state.token) return;
    if (delay != null) lastActive = Date.now();
    var quiet = Date.now() - lastActive;
    if (delay == null) delay = panel.hidden ? 120000 : quiet < 120000 ? 5000 : quiet < 600000 ? 20000 : 60000;
    pollTimer = setTimeout(poll, delay);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) schedulePoll(0); });

  function resetChat() {
    state = null;
    save(null);
    seen = {};
    lastId = 0;
    Array.prototype.slice.call(log.querySelectorAll(".chat-bubble")).slice(1).forEach(function (b) { b.remove(); });
    setMode();
    clearTimeout(pollTimer);
  }
  panel.querySelector(".chat-reset").addEventListener("click", function () {
    resetChat();
    form.elements.name.focus();
  });

  // ---------- sending ----------
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (submit.disabled) return;
    var text = messageBox.value.trim();
    var starting = !(state && state.token);
    var errors = {};
    if (starting) {
      if (!form.elements.name.value.trim()) errors.name = "Please tell me your name.";
      if (!form.elements.contact.value.trim()) errors.contact = "Add an email or phone number so I can reply.";
    }
    if (!text) errors.message = "Please write a message.";
    if (Object.keys(errors).length) { showErrors(errors); return; }
    showErrors({});
    submit.disabled = true;

    var request = starting
      ? send({
          name: form.elements.name.value.trim(),
          contact: form.elements.contact.value.trim(),
          message: text,
          website: form.elements.website.value
        })
      : send({ token: state.token, message: text });

    request
      .then(function (data) {
        if (!data.ok) {
          if (data.gone && !starting) { resetChat(); showErrors({ message: "That chat ended. Please start a new one." }); return; }
          if (data.errors) { showErrors(data.errors); return; }
          if (data.status === 429) { showErrors({ message: "You’re sending messages too fast. Please wait a minute." }); return; }
          throw new Error("not sent");
        }
        messageBox.value = "";
        if (starting) {
          if (!data.token) return;  // spam guard
          state = { token: data.token, name: data.name, contact: form.elements.contact.value.trim(), seenId: 0 };
          save(state);
          setMode();
          data.messages.forEach(addBubble);
          setTimeout(function () {
            addBubble({ sender: "note", text: "Thanks, " + state.name + "! I’ll reply right here — you can close this and come back later on this browser. I may also contact you at " + state.contact + "." });
          }, 400);
        } else {
          addBubble(data.message);
        }
        markSeen();
        lastActive = Date.now();
        schedulePoll();
      })
      .catch(function () {
        var who = starting ? { name: form.elements.name.value.trim(), contact: form.elements.contact.value.trim() } : state;
        addBubble({ sender: "note", text: "Your message couldn’t be sent from here.", link: otherWay(who.name, who.contact, text) });
      })
      .finally(function () { submit.disabled = false; });
  });

  // ---------- start ----------
  setMode();
  if (state && state.token) schedulePoll(0);
});
