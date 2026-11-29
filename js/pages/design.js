/* Archetype — design detail page controller */
(function (AR) {
  "use strict";
  const U = AR.U, esc = U.esc, UI = AR.UI;

  function init() {
    UI.init("categories");
    const ic = UI.icon;
    const id = U.params().get("id");
    const d = AR.designMap[id];
    const main = U.$("#design");
    if (!d) {
      main.innerHTML = `<div class="wrap empty" style="margin:120px auto"><h3>Design not found</h3><p>This design may have been renamed. Browse the library to find it.</p><a class="btn btn-ink" href="category.html?c=all">Browse the library</a></div>`;
      return;
    }
    document.title = `${d.t} · ${d.cat.name} · Archetype`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", d.d);

    const siblings = AR.byCat(d.c);
    const pos = siblings.indexOf(d);
    const prev = siblings[(pos - 1 + siblings.length) % siblings.length];
    const next = siblings[(pos + 1) % siblings.length];
    const prompt = AR.Prompt.build(d);
    const words = prompt.split(/\s+/).length;
    const structure = AR.Prompt.structure(d);
    const inter = AR.Prompt.interaction(d);
    const f = d.font;
    const sw = [["Background", d.pal.bg], ["Surface", d.pal.sf], ["Text", d.pal.fg], ["Accent", d.pal.ac], ["Secondary", d.pal.ac2]];
    const fav = AR.Store.has(d.id);
    const fam = (n) => `'${n}', ${["Fraunces", "Playfair Display", "Instrument Serif", "DM Serif Display", "Cormorant Garamond"].includes(n) ? "Georgia, serif" : "system-ui, sans-serif"}`;

    main.innerHTML = `
    <section class="wrap d-head">
      <nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span><a href="category.html?c=${d.c}">${esc(d.cat.name)}</a><span>/</span><span aria-current="page">${esc(d.t)}</span></nav>
      <div class="d-title">
        <div>
          <div class="d-badges"><a class="badge" href="category.html?c=${d.c}">${esc(d.cat.name)}</a><span class="badge soft">${esc(d.ty)}</span><span class="badge soft">${d.theme === "dark" ? "Dark theme" : "Light theme"}</span></div>
          <h1 class="display-lg">${esc(d.t)}</h1>
          <p class="lead">${esc(d.d)}</p>
          <div class="tags">${d.st.concat([AR.vocab.anims[d.an]]).map((t) => `<a class="tag" href="category.html?c=all&${d.st.includes(t) ? "style=" + encodeURIComponent(t) : "anim=" + d.an}">${esc(t)}</a>`).join("")}</div>
        </div>
        <div class="d-actions">
          <button class="btn btn-ink btn-lg" data-preview="${d.id}">${ic.eye} View preview</button>
          <button class="btn btn-accent btn-lg" data-copy-prompt="${d.id}">${ic.copy} Copy prompt</button>
          <a class="btn btn-ghost btn-lg" href="category.html?c=${d.c}">${ic.left} Back to ${esc(d.cat.short)}</a>
          <button class="icon-btn icon-btn-lg card-fav-inline ${fav ? "on" : ""}" data-fav="${d.id}" aria-pressed="${fav}" aria-label="Add to favourites">${ic.heart}</button>
        </div>
      </div>
    </section>

    <section class="wrap">
      <div class="stage reveal" style="${AR.Card.shot(d)}"><div class="browser big"><div class="browser-bar"><i></i><i></i><i></i><span>${U.slug(d.b)}.com</span><button class="browser-exp" data-preview="${d.id}" aria-label="Open full preview">${ic.eye} Full screen</button></div>
        <div class="browser-body"><div class="frame is-live" data-mk="${d.id}"></div></div></div></div>
    </section>

    <section class="wrap section-sm">
      <div class="section-head"><div><span class="eyebrow">Full-page & responsive preview</span><h2 class="h2">Inspect the whole layout</h2></div>
        <div class="section-head-r"><span class="muted">Scroll inside the frames</span></div></div>
      <div class="d-previews">
        <div class="browser"><div class="browser-bar"><i></i><i></i><i></i><span>Desktop · 1280px</span></div><div class="browser-body scroll"><div class="frame is-live" data-mk="${d.id}" data-mk-mode="full"></div></div></div>
        <div class="phone-wrap"><div class="phone-frame"><div class="phone-screen"><div class="frame is-live" data-mk="${d.id}" data-mk-mode="mobile"></div></div></div><span class="muted">Mobile · 390px</span></div>
      </div>
    </section>

    <section class="wrap section-sm">
      <div class="spec-grid">
        <div class="spec reveal"><h3 class="spec-h">Colour palette</h3><div class="swatches">${sw.map(([n, c]) => `<button class="swatch" data-copy-hex="${c}" aria-label="Copy ${n} colour ${c}"><i style="background:${c}"></i><span><b>${n}</b><code>${c.toUpperCase()}</code></span></button>`).join("")}</div><p class="spec-note">Click a swatch to copy its hex value.</p></div>
        <div class="spec reveal"><h3 class="spec-h">Typography</h3>
          <div class="type-spec"><div class="type-aa" style="font-family:${fam(f.d)};font-weight:${f.dw}">Aa</div><div><b>${esc(f.d)}</b><span>Display · weight ${f.dw}</span></div></div>
          <div class="type-sample" style="font-family:${fam(f.d)};font-weight:${f.dw}">${esc(d.h.replace(/\*/g, "").replace(/\|/g, " "))}</div>
          <div class="type-spec small"><div class="type-aa" style="font-family:${fam(f.b)}">Aa</div><div><b>${esc(f.b)}</b><span>Body · 400 / 500 / 600</span></div></div>
          <p class="spec-note" style="font-family:${fam(f.b)}">${esc(d.s)}</p></div>
        <div class="spec reveal"><h3 class="spec-h">Layout structure</h3><ol class="structure">${structure.map((s) => `<li><b>${esc(s.name)}</b><span>${esc(s.desc)}</span></li>`).join("")}</ol></div>
        <div class="spec reveal"><h3 class="spec-h">Interaction & motion</h3><span class="badge">${esc(inter.label)}</span>
          <dl class="inter"><dt>Motion</dt><dd>${esc(inter.motion)}</dd><dt>Signature interaction</dt><dd>${esc(inter.detail)}</dd><dt>Responsive</dt><dd>${esc(inter.responsive)}</dd><dt>Suggested stack</dt><dd>${esc(inter.tech)}</dd></dl></div>
      </div>
    </section>

    <section class="wrap section-sm" id="prompt">
      <div class="prompt-card reveal">
        <div class="prompt-top"><div><span class="eyebrow">AI website generation prompt</span><h2 class="h2">Copy, paste, generate.</h2><p class="muted">${words} words · tuned for ${esc(d.b)} · works with any AI website builder or coding assistant</p></div>
          <div class="prompt-btns"><button class="btn btn-ghost" id="toggle-prompt" aria-expanded="false">Expand</button><button class="btn btn-accent" data-copy-prompt="${d.id}">${ic.copy} Copy prompt</button></div></div>
        <pre class="prompt-pre clamp" id="prompt-pre" tabindex="0">${esc(prompt)}</pre>
      </div>
    </section>

    <section class="wrap section-sm">
      <div class="pn">
        <a class="pn-item" href="design.html?id=${prev.id}"><span class="eyebrow">${ic.left} Previous</span><b>${esc(prev.t)}</b></a>
        <a class="pn-item r" href="design.html?id=${next.id}"><span class="eyebrow">Next ${ic.right}</span><b>${esc(next.t)}</b></a>
      </div>
    </section>
    <div id="related"></div>`;

    const others = siblings.filter((x) => x.id !== d.id);
    const related = others.length >= 3 ? others : others.concat(AR.designs.filter((x) => x.c !== d.c && x.st.some((s) => d.st.includes(s))).slice(0, 8));
    U.$("#related").innerHTML = AR.Card.rail(`More ${d.cat.name.toLowerCase()}`, related.slice(0, 10), { eyebrow: "Related designs", href: `category.html?c=${d.c}` });

    const pre = U.$("#prompt-pre"), tg = U.$("#toggle-prompt");
    tg.addEventListener("click", () => {
      const open = pre.classList.toggle("clamp") === false;
      tg.textContent = open ? "Collapse" : "Expand";
      tg.setAttribute("aria-expanded", String(open));
    });

    /* desktop + mobile previews mount eagerly; others lazily */
    U.$$(".frame[data-mk]", main).slice(0, 3).forEach((el) => AR.Mockup.mount(el, d, el.dataset.mkMode || "card"));
    AR.Mockup.lazy();
    UI.rails();
    UI.reveal();
    UI.syncFavs();
  }

  document.addEventListener("DOMContentLoaded", init);
})(window.AR);
