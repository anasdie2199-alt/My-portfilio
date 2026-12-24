// "Contact me" box for the static (GitHub Pages) site.
// There is no server here, so the message is handed to WhatsApp, or to email if no WhatsApp link is set.
document.addEventListener("DOMContentLoaded", function () {
  var panel = document.getElementById("chat-panel");
  var launcher = document.querySelector("[data-toggle-chat]");
  if (!panel || !launcher) return;
  var form = panel.querySelector(".chat-form");
  var errorBox = panel.querySelector(".chat-error");
  var fields = form.elements;
  var wa = panel.querySelector('a[href^="https://wa.me/"]');
  var mail = panel.querySelector('a[href^="mailto:"]');

  function openChat() {
    panel.hidden = false;
    launcher.setAttribute("aria-expanded", "true");
    setTimeout(function () { (fields.name.value ? fields.message : fields.name).focus(); }, 50);
  }
  function closeChat() {
    panel.hidden = true;
    launcher.setAttribute("aria-expanded", "false");
    launcher.focus();
  }
  launcher.addEventListener("click", function () { panel.hidden ? openChat() : closeChat(); });
  document.querySelectorAll("[data-open-chat]").forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); openChat(); });
  });
  panel.querySelector("[data-close-chat]").addEventListener("click", closeChat);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) closeChat(); });
  fields.message.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (fields.website.value) return; // only bots fill this in
    var needed = { name: "Please tell me your name.", contact: "Add an email or phone number so I can reply.", message: "Please write a message." };
    var errors = [];
    Object.keys(needed).forEach(function (f) {
      var empty = !fields[f].value.trim();
      if (empty) { fields[f].setAttribute("aria-invalid", "true"); errors.push(needed[f]); }
      else fields[f].removeAttribute("aria-invalid");
    });
    errorBox.textContent = errors.join(" ");
    errorBox.hidden = !errors.length;
    if (errors.length) return;
    var text = "Hi, I'm " + fields.name.value.trim() + " (" + fields.contact.value.trim() + ").\n\n" + fields.message.value.trim();
    if (wa) window.open(wa.href + "?text=" + encodeURIComponent(text), "_blank", "noopener");
    else if (mail) location.href = mail.href + "?subject=" + encodeURIComponent("Message from your portfolio") + "&body=" + encodeURIComponent(text);
  });
});
