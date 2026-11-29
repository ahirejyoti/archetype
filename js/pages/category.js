/* Archetype — category / explore / favourites page controller */
(function (AR) {
  "use strict";
  const U = AR.U, esc = U.esc, UI = AR.UI;

  function init() {
    const params = U.params();
    let slug = params.get("c") || "all";
    if (slug !== "all" && slug !== "favorites" && !AR.catMap[slug]) slug = "all";
    const cat = AR.catMap[slug];
    UI.init(slug === "favorites" ? "favorites" : slug === "all" ? "explore" : "categories");
    const ic = UI.icon;

    const base = () => (slug === "all" ? AR.designs : slug === "favorites" ? AR.designs.filter((d) => AR.Store.has(d.id)) : AR.byCat(slug));
    const idx = cat ? AR.categories.indexOf(cat) + 1 : 0;
    const title = cat ? cat.name : slug === "favorites" ? "Your favourites" : "Explore the library";
    const desc = cat ? cat.desc : slug === "favorites" ? "Designs you’ve saved. Stored privately in this browser." : `Every design direction across ${AR.categories.length} categories. Search, filter by style, type, animation and theme, then open any design to copy its prompt.`;
    document.title = `${title} · Archetype`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", desc);

    /* category switcher */
    U.$("#cat-switch").innerHTML = [["all", "All designs", AR.designs.length], ["favorites", "♥ Favourites", ""]]
      .concat(AR.categories.map((c) => [c.slug, c.short, AR.byCat(c.slug).length]))
      .map(([s, n, k]) => `<a href="category.html?c=${s}" class="sw-chip ${s === slug ? "on" : ""}" ${s === slug ? 'aria-current="page"' : ""}>${esc(n)}${k !== "" ? `<small>${k}</small>` : ""}</a>`).join("");
    const on = U.$("#cat-switch .on");
    if (on) on.scrollIntoView({ block: "nearest", inline: "center" });

    /* header */
    const n = base().length;
    U.$("#cat-head").innerHTML = `<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">Home</a><span>/</span>${cat ? `<a href="category.html?c=all">Library</a><span>/</span>` : ""}<span aria-current="page">${esc(title)}</span></nav>
      <div class="cat-hero">
        <div><span class="eyebrow">${cat ? `Category ${String(idx).padStart(2, "0")} / ${AR.categories.length}` : slug === "favorites" ? "Saved locally" : "Library"}</span>
          <h1 class="display-xl">${esc(title)}</h1><p class="lead">${esc(desc)}</p></div>
        <div class="cat-stats"><div><b id="count-total">${n}</b><span>designs</span></div><div><b>${n}</b><span>prompts</span></div><div><b>${new Set(base().map((d) => d.l)).size}</b><span>layouts</span></div></div>
      </div>
      ${cat ? `<div class="includes"><span class="inc-label">Includes</span>${cat.includes.map((x) => `<button class="inc-chip" data-inc="${esc(x)}">${esc(x)}</button>`).join("")}</div>` : ""}`;

    /* filters */
    const state = AR.Filter.fromParams(params);
    const host = U.$("#toolbar");
    const sync = AR.Filter.toolbar(host, state, update, { base: base(), placeholder: cat ? `Search ${cat.name.toLowerCase()}…` : undefined });
    U.$$("[data-inc]").forEach((b) => b.addEventListener("click", () => {
      state.q = state.q.toLowerCase() === b.dataset.inc.toLowerCase() ? "" : b.dataset.inc;
      update();
      U.$("#toolbar").scrollIntoView({ behavior: "smooth", block: "start" });
    }));

    const grid = U.$("#gallery");
    function update() {
      const list = AR.Filter.apply(base(), state);
      sync();
      U.$$("[data-inc]").forEach((b) => b.classList.toggle("on", state.q.toLowerCase() === b.dataset.inc.toLowerCase()));
      U.$("#result-count").innerHTML = `<b>${list.length}</b> of ${base().length} designs`;
      history.replaceState(null, "", "?" + AR.Filter.toParams(state, `c=${slug}`).toString());
      if (!list.length) {
        grid.innerHTML = `<div class="empty"><div class="empty-art" aria-hidden="true"><i></i><i></i><i></i></div>
          <h3>${slug === "favorites" && !base().length ? "No favourites yet" : "No designs match these filters"}</h3>
          <p>${slug === "favorites" && !base().length ? "Tap the heart on any design to save it here." : "Try removing a filter or searching for something broader."}</p>
          ${slug === "favorites" && !base().length ? `<a class="btn btn-ink" href="category.html?c=all">Browse the library</a>` : `<button class="btn btn-ink" data-rm="all|">Clear filters</button>`}</div>`;
        const clr = U.$("[data-rm]", grid);
        if (clr) clr.addEventListener("click", () => { Object.assign(state, AR.Filter.empty()); update(); });
        return;
      }
      grid.innerHTML = list.map((d, i) => AR.Card.html(d, { cls: "g" + (i % 10) })).join("");
      AR.Mockup.lazy(grid);
      UI.syncFavs();
    }
    update();

    /* keep favourites view live */
    document.addEventListener("favs:change", () => {
      if (slug === "favorites" || state.fav) update();
      const t = U.$("#count-total");
      if (t) t.textContent = base().length;
    });
  }

  document.addEventListener("DOMContentLoaded", init);
})(window.AR);
