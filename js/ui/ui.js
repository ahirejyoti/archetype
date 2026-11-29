/* Archetype — shared UI: header, footer, menus, toasts, modals, search, global actions (AR.UI) */
(function (AR) {
  "use strict";
  const U = AR.U, esc = U.esc;
  const UI = {};

  const ICON = {
    search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
    heart: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 20s-7-4.4-9.2-9A5 5 0 0 1 12 6a5 5 0 0 1 9.2 5C19 15.6 12 20 12 20Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h10"/></svg>',
    close: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    copy: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg>',
    eye: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    left: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M15 6l-6 6 6 6"/></svg>',
    right: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 6l6 6-6 6"/></svg>',
    check: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M5 12.5 10 17 19 7"/></svg>',
    desktop: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg>',
    mobile: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/></svg>',
    sun: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/></svg>',
    chev: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m6 9 6 6 6-6"/></svg>',
  };
  UI.icon = ICON;

  /* ---------- theme ---------- */
  function getTheme() { try { return localStorage.getItem("archetype_theme") || "light"; } catch (e) { return "light"; } }
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("archetype_theme", t); } catch (e) {}
    U.$$(".js-theme").forEach((b) => (b.innerHTML = t === "dark" ? ICON.sun : ICON.moon));
  }
  document.documentElement.dataset.theme = getTheme();

  /* ---------- header & footer ---------- */
  function logo() {
    return `<a class="logo" href="index.html" aria-label="Archetype home"><span class="logo-mark" aria-hidden="true"><i></i><i></i><i></i></span><span class="logo-word">Archetype</span></a>`;
  }
  UI.header = function (active) {
    const el = U.$("#site-header");
    if (!el) return;
    const core = AR.categories.filter((c) => c.group === "core");
    const more = AR.categories.filter((c) => c.group === "more");
    const catLink = (c) => `<a href="category.html?c=${c.slug}" class="mega-link"><span>${esc(c.name)}</span><small>${AR.byCat(c.slug).length}</small></a>`;
    el.className = "site-header";
    el.innerHTML = `<div class="nav-inner wrap">
      ${logo()}
      <nav class="nav-links" aria-label="Primary">
        <a href="category.html?c=all" class="${active === "explore" ? "on" : ""}">Explore</a>
        <div class="mega-wrap">
          <button class="mega-btn ${active === "categories" ? "on" : ""}" aria-expanded="false" aria-haspopup="true">Categories ${ICON.chev}</button>
          <div class="mega" role="menu">
            <div class="mega-col"><div class="mega-h">Core collections</div>${core.map(catLink).join("")}</div>
            <div class="mega-col two"><div class="mega-h">Industries & products</div><div class="mega-grid">${more.map(catLink).join("")}</div></div>
            <a class="mega-feature" href="prompts.html"><span class="eyebrow">Prompt library</span><b>${AR.designs.length} detailed AI prompts, ready to copy</b><span class="mega-go">Browse prompts ${ICON.arrow}</span></a>
          </div>
        </div>
        <a href="prompts.html" class="${active === "prompts" ? "on" : ""}">Prompt Library</a>
      </nav>
      <div class="nav-actions">
        <button class="icon-btn search-trigger" data-open-search aria-label="Search designs (press /)">${ICON.search}<span class="search-hint">Search designs</span><kbd>/</kbd></button>
        <button class="icon-btn js-theme" aria-label="Toggle colour theme"></button>
        <a class="icon-btn fav-link ${active === "favorites" ? "on" : ""}" href="category.html?c=favorites" aria-label="Favourites">${ICON.heart}<span class="fav-count" data-fav-count></span></a>
        <a class="btn btn-ink btn-sm hide-sm" href="category.html?c=all">Browse library</a>
        <button class="icon-btn menu-btn" aria-label="Open menu" aria-expanded="false">${ICON.menu}</button>
      </div></div>`;

    /* mobile drawer */
    const drawer = document.createElement("div");
    drawer.className = "drawer";
    drawer.setAttribute("aria-hidden", "true");
    drawer.innerHTML = `<div class="drawer-panel" role="dialog" aria-label="Menu">
      <div class="drawer-top">${logo()}<button class="icon-btn drawer-close" aria-label="Close menu">${ICON.close}</button></div>
      <button class="drawer-search" data-open-search>${ICON.search} Search designs…</button>
      <a class="drawer-main" href="category.html?c=all">Explore all designs</a>
      <a class="drawer-main" href="prompts.html">Prompt Library</a>
      <a class="drawer-main" href="category.html?c=favorites">Favourites <span data-fav-count></span></a>
      <div class="drawer-h">Categories</div>
      <div class="drawer-cats">${AR.categories.map((c) => `<a href="category.html?c=${c.slug}">${esc(c.name)}<small>${AR.byCat(c.slug).length}</small></a>`).join("")}</div>
    </div>`;
    document.body.appendChild(drawer);

    const menuBtn = U.$(".menu-btn", el);
    const openDrawer = (on) => {
      drawer.classList.toggle("open", on);
      drawer.setAttribute("aria-hidden", String(!on));
      menuBtn.setAttribute("aria-expanded", String(on));
      document.body.classList.toggle("no-scroll", on);
      if (on) U.$(".drawer-close", drawer).focus();
    };
    menuBtn.addEventListener("click", () => openDrawer(true));
    U.$(".drawer-close", drawer).addEventListener("click", () => openDrawer(false));
    drawer.addEventListener("click", (e) => { if (e.target === drawer || e.target.closest("a,[data-open-search]")) openDrawer(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && drawer.classList.contains("open")) openDrawer(false); });

    /* mega menu (click + hover) */
    const wrap = U.$(".mega-wrap", el), mb = U.$(".mega-btn", el);
    const setMega = (on) => { wrap.classList.toggle("open", on); mb.setAttribute("aria-expanded", String(on)); };
    mb.addEventListener("click", (e) => { e.stopPropagation(); setMega(!wrap.classList.contains("open")); });
    let t;
    wrap.addEventListener("mouseenter", () => { clearTimeout(t); if (matchMedia("(hover:hover)").matches) setMega(true); });
    wrap.addEventListener("mouseleave", () => { t = setTimeout(() => setMega(false), 160); });
    document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) setMega(false); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMega(false); });

    /* theme */
    U.$$(".js-theme").forEach((b) => b.addEventListener("click", () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark")));
    setTheme(getTheme());

    /* scrolled state */
    const onScroll = () => el.classList.toggle("scrolled", scrollY > 8);
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    updateFavCount();
  };

  UI.footer = function () {
    const el = U.$("#site-footer");
    if (!el) return;
    const core = AR.categories.filter((c) => c.group === "core");
    const more = AR.categories.filter((c) => c.group === "more");
    el.className = "site-footer";
    el.innerHTML = `<div class="wrap">
      <div class="foot-top">
        <div class="foot-brand">${logo()}<p>An original library of website design directions, each paired with a detailed AI generation prompt. Explore, copy, build.</p>
          <form class="foot-news" novalidate><label class="sr-only" for="news-email">Email address</label><input id="news-email" type="email" placeholder="you@studio.com" required><button class="btn btn-ink btn-sm" type="submit">Get new designs</button></form></div>
        <div class="foot-col"><h4>Core</h4>${core.map((c) => `<a href="category.html?c=${c.slug}">${esc(c.name)}</a>`).join("")}</div>
        <div class="foot-col"><h4>Industries</h4>${more.slice(0, 7).map((c) => `<a href="category.html?c=${c.slug}">${esc(c.name)}</a>`).join("")}</div>
        <div class="foot-col"><h4>More</h4>${more.slice(7).map((c) => `<a href="category.html?c=${c.slug}">${esc(c.name)}</a>`).join("")}<a href="prompts.html">Prompt Library</a><a href="category.html?c=favorites">Favourites</a></div>
      </div>
      <div class="foot-word" aria-hidden="true">Archetype<em>.</em></div>
      <div class="foot-bottom"><span>© 2026 Archetype. Every preview is an original, procedurally generated mockup.</span><a href="#top" class="to-top">Back to top ↑</a></div></div>`;
    U.$(".foot-news", el).addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = U.$("input", e.target);
      if (!/^\S+@\S+\.\S+$/.test(inp.value)) { UI.toast("Please enter a valid email address", "error"); inp.focus(); return; }
      inp.value = "";
      UI.toast("Subscribed! New designs land in your inbox every Friday.");
    });
  };

  /* ---------- toasts ---------- */
  UI.toast = function (msg, type = "ok") {
    let host = U.$(".toasts");
    if (!host) {
      host = document.createElement("div");
      host.className = "toasts";
      host.setAttribute("role", "status");
      host.setAttribute("aria-live", "polite");
      document.body.appendChild(host);
    }
    const t = document.createElement("div");
    t.className = "toast " + type;
    t.innerHTML = `<span class="toast-ico">${type === "error" ? "!" : ICON.check}</span><span>${esc(msg)}</span>`;
    host.appendChild(t);
    requestAnimationFrame(() => t.classList.add("in"));
    setTimeout(() => { t.classList.remove("in"); setTimeout(() => t.remove(), 300); }, 2600);
  };

  /* ---------- modal ---------- */
  let lastFocus = null;
  UI.modal = function (html, opts = {}) {
    UI.closeModal(true);
    lastFocus = document.activeElement;
    const m = document.createElement("div");
    m.className = "modal " + (opts.cls || "");
    m.innerHTML = `<div class="modal-panel" role="dialog" aria-modal="true" aria-label="${esc(opts.label || "Dialog")}" tabindex="-1">${html}</div>`;
    document.body.appendChild(m);
    document.body.classList.add("no-scroll");
    requestAnimationFrame(() => m.classList.add("open"));
    m.addEventListener("click", (e) => { if (e.target === m || e.target.closest("[data-close]")) UI.closeModal(); });
    const panel = U.$(".modal-panel", m);
    (U.$("[autofocus]", panel) || panel).focus();
    m.addEventListener("keydown", (e) => {
      if (e.key !== "Tab") return;
      const f = U.$$('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])', panel).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    return m;
  };
  UI.closeModal = function (silent) {
    const m = U.$(".modal");
    if (!m) return;
    m.classList.remove("open");
    document.body.classList.remove("no-scroll");
    setTimeout(() => m.remove(), silent ? 0 : 220);
    if (!silent && lastFocus && lastFocus.focus) lastFocus.focus();
  };
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && U.$(".modal")) UI.closeModal(); });

  /* ---------- prompt modal ---------- */
  UI.promptModal = function (id) {
    const d = AR.designMap[id];
    if (!d) return;
    const text = AR.Prompt.build(d);
    UI.modal(`<div class="pm-head"><div><span class="eyebrow">${esc(d.cat.name)} · AI prompt · ${text.split(/\s+/).length} words</span><h2>${esc(d.t)}</h2></div><button class="icon-btn" data-close aria-label="Close">${ICON.close}</button></div>
      <pre class="prompt-pre" tabindex="0">${esc(text)}</pre>
      <div class="pm-foot"><a class="btn btn-ghost" href="design.html?id=${d.id}">${ICON.eye} View design</a><button class="btn btn-ink" data-copy-prompt="${d.id}" autofocus>${ICON.copy} Copy prompt</button></div>`, { cls: "modal-prompt", label: d.t + " prompt" });
  };

  /* ---------- preview modal ---------- */
  UI.previewModal = function (id, mode = "desktop") {
    const d = AR.designMap[id];
    if (!d) return;
    const m = UI.modal(`<div class="pv-bar"><div class="pv-title"><b>${esc(d.t)}</b><span>${esc(d.cat.name)} · ${esc(d.b)}</span></div>
        <div class="seg" role="tablist" aria-label="Viewport"><button role="tab" data-pv="desktop" aria-selected="${mode === "desktop"}">${ICON.desktop} Desktop</button><button role="tab" data-pv="mobile" aria-selected="${mode === "mobile"}">${ICON.mobile} Mobile</button></div>
        <div class="pv-actions"><button class="btn btn-ghost btn-sm" data-copy-prompt="${d.id}">${ICON.copy} Copy prompt</button><a class="btn btn-ink btn-sm hide-sm" href="design.html?id=${d.id}">Details</a><button class="icon-btn" data-close aria-label="Close preview">${ICON.close}</button></div></div>
      <div class="pv-stage"></div>`, { cls: "modal-preview", label: d.t + " preview" });
    const stage = U.$(".pv-stage", m);
    const render = (md) => {
      U.$$("[data-pv]", m).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.pv === md)));
      stage.className = "pv-stage " + md;
      stage.innerHTML = md === "mobile"
        ? `<div class="phone-frame"><div class="phone-screen"><div class="frame is-live" data-mk-target></div></div></div>`
        : `<div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>${U.slug(d.b)}.com</span></div><div class="browser-body"><div class="frame is-live" data-mk-target></div></div></div>`;
      AR.Mockup.mount(U.$("[data-mk-target]", stage), d, md === "mobile" ? "mobile" : "full");
    };
    U.$$("[data-pv]", m).forEach((b) => b.addEventListener("click", () => render(b.dataset.pv)));
    render(mode);
  };

  /* ---------- search palette ---------- */
  UI.openSearch = function (initial = "") {
    const m = UI.modal(`<div class="sp-input">${ICON.search}<input type="search" placeholder="Search designs, categories, styles…" aria-label="Search" autofocus value="${esc(initial)}"><kbd>Esc</kbd></div><div class="sp-results" role="listbox"></div>
      <div class="sp-foot"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>Enter</kbd> open</span></div>`, { cls: "modal-search", label: "Search" });
    const inp = U.$("input", m), box = U.$(".sp-results", m);
    let items = [], sel = 0;
    const draw = () => {
      const q = inp.value.trim().toLowerCase();
      const toks = q.split(/\s+/).filter(Boolean);
      const cats = AR.categories.filter((c) => !q || toks.every((t) => (c.name + " " + c.includes.join(" ")).toLowerCase().includes(t))).slice(0, q ? 4 : 6);
      const ds = (q ? AR.designs.filter((d) => toks.every((t) => AR.Filter.haystack(d).includes(t))) : [...AR.designs].sort((a, b) => b.pop - a.pop)).slice(0, 8);
      items = cats.map((c) => ({ href: `category.html?c=${c.slug}`, html: `<span class="sp-ico cat">${c.name.charAt(0)}</span><span><b>${esc(c.name)}</b><small>Category · ${AR.byCat(c.slug).length} designs</small></span>` }))
        .concat(ds.map((d) => ({ href: `design.html?id=${d.id}`, html: `<span class="sp-ico" style="background:linear-gradient(135deg,${d.pal.bg} 50%,${d.pal.ac} 50%)"></span><span><b>${esc(d.t)}</b><small>${esc(d.cat.name)} · ${esc(d.st.join(", "))}</small></span>` })));
      if (q) items.push({ href: `category.html?c=all&q=${encodeURIComponent(inp.value.trim())}`, html: `<span class="sp-ico all">${ICON.arrow}</span><span><b>See all results for “${esc(inp.value.trim())}”</b><small>Open in the library with filters</small></span>` });
      sel = 0;
      box.innerHTML = items.length
        ? (q ? "" : `<div class="sp-h">Popular</div>`) + items.map((it, i) => `<a class="sp-item ${i === sel ? "sel" : ""}" role="option" href="${it.href}">${it.html}</a>`).join("")
        : `<div class="sp-empty">No designs match “${esc(inp.value)}”. Try “dark”, “serif” or “3D”.</div>`;
    };
    const move = (k) => {
      const els = U.$$(".sp-item", box);
      if (!els.length) return;
      sel = (sel + k + els.length) % els.length;
      els.forEach((e, i) => e.classList.toggle("sel", i === sel));
      els[sel].scrollIntoView({ block: "nearest" });
    };
    inp.addEventListener("input", draw);
    inp.addEventListener("keydown", (e) => {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter") { const a = U.$$(".sp-item", box)[sel]; if (a) location.href = a.getAttribute("href"); }
    });
    draw();
    inp.focus();
  };

  /* ---------- favourites ---------- */
  function updateFavCount() {
    const n = AR.Store.count();
    U.$$("[data-fav-count]").forEach((e) => { e.textContent = n ? n : ""; e.classList.toggle("has", n > 0); });
  }
  function syncFavButtons() {
    U.$$("[data-fav]").forEach((b) => {
      const on = AR.Store.has(b.dataset.fav);
      b.classList.toggle("on", on);
      b.setAttribute("aria-pressed", String(on));
      b.setAttribute("aria-label", on ? "Remove from favourites" : "Add to favourites");
    });
  }
  UI.syncFavs = syncFavButtons;
  document.addEventListener("favs:change", () => { updateFavCount(); syncFavButtons(); });

  /* ---------- global delegated actions ---------- */
  document.addEventListener("click", async (e) => {
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      e.preventDefault();
      const on = AR.Store.toggle(fav.dataset.fav);
      fav.classList.add("pop");
      setTimeout(() => fav.classList.remove("pop"), 400);
      UI.toast(on ? "Saved to favourites" : "Removed from favourites");
      return;
    }
    const cp = e.target.closest("[data-copy-prompt]");
    if (cp) {
      e.preventDefault();
      const d = AR.designMap[cp.dataset.copyPrompt];
      if (!d) return;
      const ok = await U.copy(AR.Prompt.build(d));
      if (ok) {
        UI.toast(`Prompt copied: “${d.t}”`);
        const old = cp.innerHTML;
        cp.classList.add("copied");
        cp.innerHTML = `${ICON.check} Copied`;
        setTimeout(() => { cp.innerHTML = old; cp.classList.remove("copied"); }, 1600);
      } else UI.toast("Couldn’t access the clipboard. Select the prompt text and copy it manually.", "error");
      return;
    }
    const vp = e.target.closest("[data-view-prompt]");
    if (vp) { e.preventDefault(); UI.promptModal(vp.dataset.viewPrompt); return; }
    const pv = e.target.closest("[data-preview]");
    if (pv) { e.preventDefault(); UI.previewModal(pv.dataset.preview, pv.dataset.previewMode || "desktop"); return; }
    if (e.target.closest("[data-open-search]")) { e.preventDefault(); UI.openSearch(); return; }
    const sw = e.target.closest("[data-copy-hex]");
    if (sw) { const ok = await U.copy(sw.dataset.copyHex); UI.toast(ok ? `Copied ${sw.dataset.copyHex}` : "Clipboard unavailable", ok ? "ok" : "error"); return; }
    const a = e.target.closest('a[href^="#"]');
    if (a && a.getAttribute("href").length > 1) {
      const target = document.getElementById(a.getAttribute("href").slice(1));
      if (target) { e.preventDefault(); target.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); }
    } else if (a && a.getAttribute("href") === "#top") { e.preventDefault(); scrollTo({ top: 0, behavior: "smooth" }); }
  });

  document.addEventListener("keydown", (e) => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || document.activeElement.isContentEditable;
    if (!typing && !U.$(".modal") && (e.key === "/" || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k"))) { e.preventDefault(); UI.openSearch(); }
  });

  /* ---------- reveal on scroll + rails ---------- */
  UI.reveal = function (root = document) {
    const els = U.$$(".reveal:not(.in)", root);
    if (!("IntersectionObserver" in window)) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } }), { rootMargin: "0px 0px -8% 0px" });
    els.forEach((e) => io.observe(e));
  };
  UI.rails = function (root = document) {
    U.$$("[data-rail]", root).forEach((rail) => {
      const scope = rail.closest("section") || rail;
      const track = U.$(".rail-track", rail);
      const prev = U.$(".rail-prev", scope), next = U.$(".rail-next", scope);
      if (!track || !prev || !next) return;
      const step = () => Math.max(300, track.clientWidth * 0.8);
      const upd = () => {
        prev.disabled = track.scrollLeft < 8;
        next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8;
      };
      prev.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
      next.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));
      track.addEventListener("scroll", U.debounce(upd, 60), { passive: true });
      upd();
    });
  };

  UI.init = function (active) {
    UI.header(active);
    UI.footer();
    syncFavButtons();
  };

  AR.UI = UI;
})(window.AR);
