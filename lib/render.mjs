// Turns the saved content into the home page. Every value goes through e(), so typed text can never become HTML.
const e = (v) => String(v ?? "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
const two = (n) => String(n).padStart(2, "0");
const count = (list, word) => `${two(list.length)} ${word}${list.length === 1 ? "" : "s"}`;
const tags = (s) => {
  const list = s.split(",").map((x) => x.trim()).filter(Boolean);
  return list.length ? `<div class="tag-row">${list.map((x) => `<span>${e(x)}</span>`).join("")}</div>` : "";
};

const focusCard = (a, i) => `
          <article class="focus-card${a.featured ? " focus-featured" : ""}"><div class="card-top"><span>${two(i + 1)}</span><span class="card-icon${a.icon === "✳" ? " icon-spark" : ""}">${e(a.icon)}</span></div><h3>${e(a.title)}</h3><p>${e(a.text)}</p>${tags(a.tags)}</article>`;

const job = (x) => {
  const points = x.points.split("\n").map((s) => s.trim()).filter(Boolean);
  return `
        <article class="experience-row"><div class="experience-date">${e(x.date_label)}${x.duration ? ` <span>· ${e(x.duration)}</span>` : ""}</div><div class="experience-main"><div class="role-line"><h3>${e(x.title)}</h3><span class="role-company">${e(x.company)}</span></div><p>${e(x.summary)}</p>${points.length ? `<ul class="experience-points">${points.map((s) => `<li>${e(s)}</li>`).join("")}</ul>` : ""}</div><span class="experience-arrow" aria-hidden="true">↗</span></article>`;
};

const school = (x) => `
          <article class="education-item"><span class="edu-year">${e(x.year || "—")}</span><div><h3>${e(x.title)}</h3><p>${e(x.school)}</p></div><span class="edu-status">${e(x.status)}</span></article>`;

const projectSection = (list) => `<section class="projects-section" id="projects">
        <div class="section-heading"><div><p class="section-kicker">Selected work</p><h2>Projects I’ve built</h2></div><span class="section-number">${count(list, "project")}</span></div>
        <div class="project-grid">${list.map((x) => `
          <article class="project-card">${x.image ? `<img class="project-thumb" src="${e(x.image)}" alt="Screenshot of ${e(x.title)}" loading="lazy">` : `<div class="project-thumb project-thumb-empty" aria-hidden="true">${e([...x.title][0])}</div>`}<div class="project-body"><h3>${e(x.title)}</h3><p>${e(x.description)}</p>${tags(x.tags)}${x.link ? `<a class="text-link project-link" href="${e(x.link)}" target="_blank" rel="noopener">View project <span aria-hidden="true">↗</span></a>` : ""}</div></article>`).join("")}
        </div>
      </section>`;

export function renderPage(c) {
  const p = c.profile;
  const photo = p.photo || "assets/profile.jpg";
  const wa = p.whatsapp.replace(/\D/g, "");
  const digits = p.phone.replace(/[^\d+]/g, "");
  const tel = digits.startsWith("0") ? "+88" + digits : digits;
  const projects = c.projects.filter((x) => x.published);
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f3f1eb">
  <meta name="description" content="${e(p.name)} — ${e(p.tagline)}.">
  <title>${e(p.name)} — Computer Engineer</title>
  <link rel="stylesheet" href="assets/styles.css">
  <link rel="stylesheet" href="assets/chat.css">
  <link rel="stylesheet" href="assets/theme.css">
  <script>try{if(localStorage.getItem("site_theme")==="dark")document.documentElement.setAttribute("data-theme","dark")}catch(e){}</script>
  <script src="assets/theme.js" defer></script>
  <script src="assets/chat.js" defer></script>
</head>
<body>
  <div class="page-shell">
    <header class="site-header">
      <a class="brand" href="#top" aria-label="${e(p.name)}, home"><span class="brand-mark">${e(p.initials)}</span><span>${e(p.name)}</span></a>
      <nav class="main-nav" aria-label="Main navigation">
        <a href="#about">About</a><a href="#focus">Focus</a><a href="#experience">Experience</a>${projects.length ? `<a href="#projects">Projects</a>` : ""}<a href="#education">Education</a>
      </nav>
      <div class="header-actions">
        <button type="button" class="theme-toggle" aria-pressed="false" aria-label="Switch to dark mode" title="Dark mode">
          <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 14.6A8.5 8.5 0 0 1 9.4 3a8.5 8.5 0 1 0 11.6 11.6z"/></svg>
          <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0-5 1 3h-2l1-3zm0 20-1-3h2l-1 3zM2 12l3-1v2l-3-1zm20 0-3 1v-2l3 1zM4.9 4.9l2.8 1.4-1.4 1.4-1.4-2.8zm14.2 14.2-2.8-1.4 1.4-1.4 1.4 2.8zM4.9 19.1l1.4-2.8 1.4 1.4-2.8 1.4zM19.1 4.9l-1.4 2.8-1.4-1.4 2.8-1.4z"/></svg>
        </button>
        <a class="header-contact" href="#contact" data-open-chat>Let’s talk <span aria-hidden="true">↗</span></a>
      </div>
    </header>

    <main id="top">
      <section class="hero" aria-labelledby="hero-title">
        <div class="hero-copy">
          <p class="eyebrow"><span class="status-dot"></span> ${e(p.role)} <span class="eyebrow-divider">/</span> ${e(p.location)}</p>
          <h1 id="hero-title">${e(p.hero_line_1)}<br><em>${e(p.hero_line_2)}</em></h1>
          <p class="hero-intro">${e(p.intro)}</p>
          <div class="hero-actions"><a class="button button-dark" href="mailto:${e(p.email)}">Get in touch <span aria-hidden="true">↗</span></a><a class="text-link" href="#about">More about me <span aria-hidden="true">↓</span></a></div>
          <div class="hero-meta"><span>${e(p.highlight_label)}</span><strong>${e(p.highlight_text)}</strong></div>
        </div>
        <div class="hero-art">
          <div class="art-orbit orbit-one"></div><div class="art-orbit orbit-two"></div><div class="art-orbit orbit-three"></div>
          <svg class="network" viewBox="0 0 500 500" role="img" aria-hidden="true">
            <g class="network-lines"><path d="M100 145 205 93 310 130 396 88M100 145 170 245 310 130 365 255 396 88M170 245 120 360 250 315 365 255 405 370M120 360 250 315 310 130M170 245 250 315 396 88M310 130 405 370"/></g>
            <g class="network-nodes"><circle cx="100" cy="145" r="9"/><circle cx="205" cy="93" r="6"/><circle cx="310" cy="130" r="13"/><circle cx="396" cy="88" r="8"/><circle cx="170" cy="245" r="11"/><circle cx="365" cy="255" r="7"/><circle cx="120" cy="360" r="6"/><circle cx="250" cy="315" r="15"/><circle cx="405" cy="370" r="9"/></g>
          </svg>
          <div class="art-label label-top">IDEA <span>01</span></div><div class="art-label label-bottom">PYTHON <span>AI</span></div>
          <div class="art-center art-portrait"><span class="center-ring"></span><img class="portrait-img" src="${e(photo)}" alt="Portrait of ${e(p.name)}" width="400" height="400"></div>
          <span class="art-caption">Learning in public<br>one experiment at a time.</span>
        </div>
        <div class="hero-index"><span>01</span><span class="index-line"></span><span>04</span></div>
      </section>

      <section class="intro-strip" id="about">
        <p class="section-kicker">01 / A little about me</p>
        <div class="intro-content"><h2>${e(p.about_heading)}</h2><div class="intro-aside">${p.about_text.split(/\n\s*\n/).filter((x) => x.trim()).map((x) => `<p>${e(x.trim())}</p>`).join("")}</div></div>
      </section>

      <section class="focus-section" id="focus">
        <div class="section-heading"><div><p class="section-kicker">02 / What I’m working on</p><h2>My areas of focus</h2></div><p class="section-note">A mix of engineering, creative thinking<br>and steady hands-on learning.</p></div>
        <div class="focus-grid">${c.focus.map(focusCard).join("")}</div>
      </section>

      <section class="experience-section" id="experience">
        <div class="section-heading"><div><p class="section-kicker">03 / Experience</p><h2>Learning by doing</h2></div><span class="section-number">${count(c.experience, "role")}</span></div>
        ${c.experience.map(job).join("")}
      </section>

      

      ${projects.length ? projectSection(projects) : ""}

      <section class="education-section" id="education">
        <div class="section-heading"><div><p class="section-kicker">04 / Education</p><h2>Building my foundation</h2></div><p class="section-note">Computer engineering today.<br>More to learn tomorrow.</p></div>
        <div class="education-list">${c.education.map(school).join("")}</div>
      </section>

      <section class="skills-section">
        <div class="skills-copy"><p class="section-kicker">Beyond the code</p><h2>Tools and skills I bring</h2><p>I like combining technical curiosity with creative and practical skills.</p></div>
        <div class="skill-cloud">${c.skills.map((s) => `<span>${e(s.name)}${s.detail ? ` <small>${e(s.detail)}</small>` : ""}</span>`).join("")}</div>
      </section>

      <section class="contact-section" id="contact"><div class="contact-top"><p class="section-kicker">Have an idea or opportunity?</p><span class="contact-star" aria-hidden="true">✳</span></div><h2>Let’s make something<br><em>useful together.</em></h2><a class="contact-email" href="mailto:${e(p.email)}">${e(p.email)} <span aria-hidden="true">↗</span></a><div class="contact-bottom"><span>${e(p.location)}</span>${p.phone ? `<a href="tel:${e(tel)}">${e(p.phone)}</a>` : ""}<span>${e(p.languages)}</span></div></section>
    </main>
    <footer class="site-footer"><a class="brand" href="#top"><span class="brand-mark">${e(p.initials)}</span><span>${e(p.name)}</span></a><span>${e(p.tagline)}</span><a href="#top">Back to top ↑</a></footer>
  </div>

  <!-- Contact me: floating icon + chat box -->
  <div class="chat-widget">
    <section class="chat-panel" id="chat-panel" role="dialog" aria-modal="false" aria-labelledby="chat-title" hidden>
      <header class="chat-head">
        <img class="chat-avatar" src="${e(photo)}" alt="" width="40" height="40">
        <div class="chat-head-text">
          <h2 id="chat-title">Chat with ${e(p.name)}</h2>
          <p><span class="status-dot" aria-hidden="true"></span> Replies right here in this chat</p>
        </div>
        <button type="button" class="chat-close" data-close-chat aria-label="Close chat">×</button>
      </header>

      <div class="chat-contacts" aria-label="Direct contact">
        ${p.phone ? `<a href="tel:${e(tel)}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2z"/></svg>
          <span><small>Call</small>${e(p.phone)}</span>
        </a>` : ""}
        <a class="contact-wide" href="mailto:${e(p.email)}">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h18a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1zm1 2.4V17h16V7.4l-8 5.3-8-5.3zM5.2 7 12 11.5 18.8 7H5.2z"/></svg>
          <span><small>Email</small>${e(p.email)}</span>
        </a>
        ${wa ? `<a href="https://wa.me/${wa}" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.25-.12-1.45-.72-1.68-.8-.22-.08-.39-.12-.55.13-.16.24-.63.8-.77.96-.14.16-.28.18-.53.06a6.7 6.7 0 0 1-3.3-2.9c-.25-.43.25-.4.72-1.33.08-.16.04-.3-.02-.42l-.75-1.8c-.2-.48-.4-.4-.55-.41h-.47a.9.9 0 0 0-.65.3 2.7 2.7 0 0 0-.85 2.03 4.7 4.7 0 0 0 1 2.5 10.8 10.8 0 0 0 4.1 3.65c1.53.66 2.13.72 2.9.6.47-.07 1.45-.6 1.65-1.17.2-.57.2-1.06.14-1.17-.06-.1-.22-.16-.47-.28z"/></svg>
          <span><small>WhatsApp</small>Message me</span>
        </a>` : ""}
      </div>

      <div class="chat-log" aria-live="polite">
        <div class="chat-bubble from-me">Hi! 👋 Thanks for stopping by. Tell me about your idea or project and how I can reach you — I’ll get back to you soon.</div>
      </div>

      <form class="chat-form" novalidate>
        <div class="chat-hp" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>
        <div class="chat-row chat-intro">
          <label class="chat-field"><span>Your name</span><input type="text" name="name" maxlength="100" autocomplete="name" required></label>
          <label class="chat-field"><span>Email or phone</span><input type="text" name="contact" maxlength="150" autocomplete="email" required></label>
        </div>
        <div class="chat-send">
          <label class="chat-field chat-message"><span class="visually-hidden">Message</span><textarea name="message" rows="2" maxlength="2000" placeholder="Write your message…" required></textarea></label>
          <button type="submit" class="chat-submit" aria-label="Send message">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.4 20.4 21 12 3.4 3.6 3.4 10l12.6 2-12.6 2z"/></svg>
          </button>
        </div>
        <p class="chat-error" role="alert" hidden></p>
        <p class="chat-foot" hidden><span>Chatting as <strong class="chat-who"></strong></span><button type="button" class="chat-reset">Start a new chat</button></p>
      </form>
    </section>

    <button type="button" class="chat-launcher" data-toggle-chat aria-expanded="false" aria-controls="chat-panel">
      <span class="chat-launcher-icon" aria-hidden="true">
        <svg class="icon-open" viewBox="0 0 24 24"><path d="M4 3h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2zm3 6v2h2V9H7zm4 0v2h2V9h-2zm4 0v2h2V9h-2z"/></svg>
        <svg class="icon-close" viewBox="0 0 24 24"><path d="M6.4 5 12 10.6 17.6 5 19 6.4 13.4 12l5.6 5.6-1.4 1.4-5.6-5.6L6.4 19 5 17.6l5.6-5.6L5 6.4z"/></svg>
      </span>
      <span class="chat-launcher-label">Contact me</span>
    </button>
  </div>
</body>
</html>
`;
}
