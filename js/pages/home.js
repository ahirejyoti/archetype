/* Archetype — homepage controller */
(function (AR) {
  "use strict";
  const U = AR.U, esc = U.esc, UI = AR.UI;

  function init() {
    UI.init("home");
    const ic = UI.icon;
    const all = AR.designs;
    const byPop = [...all].sort((a, b) => b.pop - a.pop);
    const byNew = [...all].sort((a, b) => b.added - a.added);
    const pick = (slug, n = 8) => AR.byCat(slug).sort((a, b) => b.pop - a.pop).slice(0, n);

    /* hero search */
    const sel = U.$("#hero-cat");
    sel.innerHTML = `<option value="all">All categories</option>` + AR.categories.map((c) => `<option value="${c.slug}">${esc(c.name)}</option>`).join("");
    U.$("#hero-search").addEventListener("submit", (e) => {
      e.preventDefault();
      const q = U.$("#hero-q").value.trim();
      location.href = `category.html?c=${sel.value}${q ? "&q=" + encodeURIComponent(q) : ""}`;
    });
    U.$("#hero-stats").innerHTML = [[all.length, "Design directions"], [AR.categories.length, "Categories"], [all.length, "Unique AI prompts"], [AR.Mockup.layouts.length, "Layout archetypes"]]
      .map(([n, l]) => `<div><b>${n}</b><span>${l}</span></div>`).join("");

    /* showcase marquee: two rows of live mockups moving in opposite directions */
    const rowA = byPop.filter((_, i) => i % 2 === 0).slice(0, 8), rowB = byPop.filter((_, i) => i % 2 === 1).slice(0, 8);
    const mini = (d) => `<a class="show-item" href="design.html?id=${d.id}" tabindex="-1" aria-hidden="true"><div class="frame" data-mk="${d.id}"></div><span>${esc(d.t)}</span></a>`;
    U.$("#showcase").innerHTML = [rowA, rowB].map((r, i) => `<div class="show-row ${i ? "rev" : ""}"><div class="show-track">${r.concat(r).map(mini).join("")}</div></div>`).join("");

    /* featured collections */
    const cols = [
      { t: "After Dark", d: "Moody, luminous interfaces on near-black canvases.", href: "category.html?c=all&theme=dark", list: all.filter((x) => x.theme === "dark") },
      { t: "Serif & Story", d: "Editorial typography, generous margins and quiet confidence.", href: "category.html?c=all&style=Editorial", list: all.filter((x) => x.st.includes("Editorial")) },
      { t: "Built in 3D", d: "Real-time objects, depth and WebGL-inspired light.", href: "category.html?c=all&anim=3d", list: all.filter((x) => x.an === "3d") },
    ];
    U.$("#collections").innerHTML = cols.map((c, i) => `<a class="collection reveal" href="${c.href}" style="--d:${i * 80}ms">
      <div class="col-stack">${c.list.sort((a, b) => b.pop - a.pop).slice(0, 3).map((d, k) => `<div class="col-frame f${k}"><div class="frame" data-mk="${d.id}"></div></div>`).join("")}</div>
      <div class="col-body"><span class="eyebrow">Collection 0${i + 1} · ${c.list.length} designs</span><h3>${c.t}</h3><p>${c.d}</p><span class="link-arrow">Explore collection ${ic.arrow}</span></div></a>`).join("");

    /* category navigation */
    U.$("#cat-grid").innerHTML = AR.categories.map((c, i) => {
      const first = pick(c.slug, 1)[0];
      return `<a class="cat-tile reveal ${c.group}" href="category.html?c=${c.slug}" style="--d:${(i % 4) * 60}ms">
        <div class="cat-thumb"><div class="frame" data-mk="${first.id}"></div></div>
        <div class="cat-info"><span class="cat-num">${String(i + 1).padStart(2, "0")}</span><b>${esc(c.name)}</b><small>${AR.byCat(c.slug).length} designs</small></div>
        <p>${esc(c.includes.slice(0, 3).join(" · "))}${c.includes.length > 3 ? " …" : ""}</p></a>`;
    }).join("");

    /* rails */
    const rails = [
      ["Trending this week", byPop.slice(0, 10), { eyebrow: "01 · Trending", desc: "The designs whose prompts were copied the most.", href: "category.html?c=all&sort=popular", id: "trending" }],
      ["Hero sections", pick("hero", 11), { eyebrow: "02 · Featured heroes", desc: "Eleven ways to open a page, from minimal to 3D.", href: "category.html?c=hero" }],
      ["Landing page inspiration", pick("landing", 10), { eyebrow: "03 · Landing pages", desc: "Complete narratives built to convert.", href: "category.html?c=landing" }],
      ["Portfolio inspiration", pick("portfolio", 10), { eyebrow: "04 · Portfolios", desc: "Personal and studio sites that let the work lead.", href: "category.html?c=portfolio" }],
      ["E-commerce inspiration", pick("ecommerce", 10), { eyebrow: "05 · E-commerce", desc: "Boutique storefronts, catalogues and product pages.", href: "category.html?c=ecommerce" }],
      ["3D & interactive experiences", AR.byCat("3d").concat(AR.byCat("interactive")).sort((a, b) => b.pop - a.pop).slice(0, 12), { eyebrow: "06 · 3D & interactive", desc: "Depth, scroll and cursor-led experiences.", href: "category.html?c=3d" }],
      ["AI website inspiration", pick("ai", 10), { eyebrow: "07 · AI websites", desc: "Chat, generation, automation and analytics.", href: "category.html?c=ai" }],
      ["Recently added", byNew.slice(0, 10), { eyebrow: "08 · Fresh", desc: "The newest additions to the library.", href: "category.html?c=all&sort=newest" }],
    ];
    U.$("#rails").innerHTML = rails.map(([t, l, o]) => AR.Card.rail(t, l, o)).join("");

    UI.rails();
    UI.reveal();
    AR.Mockup.lazy();
    UI.syncFavs();
  }

  document.addEventListener("DOMContentLoaded", init);
})(window.AR);
