/* Archetype — design card component (AR.Card) */
(function (AR) {
  "use strict";
  const esc = AR.U.esc;

  AR.Card = {
    /* tinted backdrop the preview floats on, derived from the design's own palette */
    shot(d) {
      const U = AR.U, p = d.pal;
      return `--s1:${U.mix(p.ac, "#ffffff", 0.55)};--s2:${U.mix(p.ac2, "#ffffff", 0.5)};--s0:${U.mix(p.bg, "#d9d6cf", 0.55)}`;
    },
    html(d, o = {}) {
      const ic = AR.UI.icon;
      const on = AR.Store.has(d.id);
      const tags = d.st.concat([AR.vocab.anims[d.an]]).slice(0, o.compact ? 2 : 3);
      return `<article class="card ${o.cls || ""}" data-id="${d.id}">
        <div class="card-media" style="${AR.Card.shot(d)}">
          <a href="design.html?id=${d.id}" class="card-link" aria-label="View ${esc(d.t)}"><div class="frame" data-mk="${d.id}" role="img" aria-label="Preview of ${esc(d.t)}"></div></a>
          <button class="card-fav ${on ? "on" : ""}" data-fav="${d.id}" aria-pressed="${on}" aria-label="${on ? "Remove from favourites" : "Add to favourites"}">${ic.heart}</button>
          <button class="card-quick" data-preview="${d.id}">${ic.eye} Quick preview</button>
        </div>
        <div class="card-body">
          <div class="card-meta"><a href="category.html?c=${d.c}">${esc(d.cat.short)}</a><span>·</span><span>${d.theme === "dark" ? "Dark" : "Light"}</span><span class="card-pop" title="Prompt copies">${AR.U.fmtNum(d.pop)} copies</span></div>
          <h3><a href="design.html?id=${d.id}">${esc(d.t)}</a></h3>
          ${o.compact ? "" : `<p>${esc(d.d)}</p>`}
          <div class="tags">${tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>
          <div class="card-actions"><a class="btn btn-ink btn-sm" href="design.html?id=${d.id}">View design</a><button class="btn btn-ghost btn-sm" data-view-prompt="${d.id}">View prompt</button></div>
        </div>
      </article>`;
    },
    rail(title, list, o = {}) {
      const ic = AR.UI.icon;
      return `<section class="section rail-section reveal" ${o.id ? `id="${o.id}"` : ""}>
        <div class="wrap"><div class="section-head">
          <div><span class="eyebrow">${esc(o.eyebrow || "")}</span><h2 class="h2">${o.titleHtml || esc(title)}</h2>${o.desc ? `<p class="section-desc">${esc(o.desc)}</p>` : ""}</div>
          <div class="section-head-r">${o.href ? `<a class="link-arrow" href="${o.href}">View all ${ic.arrow}</a>` : ""}<div class="rail-btns"><button class="icon-btn rail-prev" aria-label="Scroll left">${ic.left}</button><button class="icon-btn rail-next" aria-label="Scroll right">${ic.right}</button></div></div>
        </div></div>
        <div class="rail" data-rail><div class="rail-track">${list.map((d) => AR.Card.html(d, { compact: o.compact })).join("")}</div></div>
      </section>`;
    },
  };
})(window.AR);
