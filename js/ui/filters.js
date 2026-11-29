/* Archetype — search, filter and sort logic + toolbar UI (AR.Filter) */
(function (AR) {
  "use strict";
  const U = AR.U, esc = U.esc;
  const hay = {};

  const F = {};
  F.haystack = (d) =>
    hay[d.id] || (hay[d.id] = [d.t, d.b, d.d, d.cat.name, d.cat.short, d.ty, d.theme, d.st.join(" "), AR.vocab.anims[d.an], d.l, d.sig].join(" ").toLowerCase());

  F.empty = () => ({ q: "", style: [], type: [], anim: [], theme: "", sort: "newest", fav: false });

  F.fromParams = (p) => {
    const s = F.empty();
    s.q = p.get("q") || "";
    ["style", "type", "anim"].forEach((k) => (s[k] = p.getAll(k).flatMap((v) => v.split(",")).filter(Boolean)));
    s.theme = p.get("theme") || "";
    s.sort = p.get("sort") || "newest";
    s.fav = p.get("fav") === "1";
    return s;
  };
  F.toParams = (s, base) => {
    const p = new URLSearchParams(base);
    ["q", "style", "type", "anim", "theme", "sort", "fav"].forEach((k) => p.delete(k));
    if (s.q) p.set("q", s.q);
    ["style", "type", "anim"].forEach((k) => s[k].length && p.set(k, s[k].join(",")));
    if (s.theme) p.set("theme", s.theme);
    if (s.sort && s.sort !== "newest") p.set("sort", s.sort);
    if (s.fav) p.set("fav", "1");
    return p;
  };

  F.apply = (list, s) => {
    const toks = s.q.toLowerCase().split(/\s+/).filter(Boolean);
    let out = list.filter((d) =>
      (!toks.length || toks.every((t) => F.haystack(d).includes(t))) &&
      (!s.style.length || s.style.some((x) => d.st.includes(x))) &&
      (!s.type.length || s.type.includes(d.ty)) &&
      (!s.anim.length || s.anim.includes(d.an)) &&
      (!s.theme || d.theme === s.theme) &&
      (!s.fav || AR.Store.has(d.id)));
    const sorters = {
      newest: (a, b) => b.added - a.added,
      popular: (a, b) => b.pop - a.pop,
      az: (a, b) => a.t.localeCompare(b.t),
    };
    return out.sort(sorters[s.sort] || sorters.newest);
  };
  F.activeCount = (s) => s.style.length + s.type.length + s.anim.length + (s.theme ? 1 : 0) + (s.fav ? 1 : 0) + (s.q ? 1 : 0);

  /* ----- toolbar UI ----- */
  const GROUPS = () => [
    { key: "style", label: "Visual style", opts: AR.vocab.styles.map((x) => [x, x]) },
    { key: "type", label: "Design type", opts: AR.vocab.types.map((x) => [x, x]) },
    { key: "anim", label: "Animation", opts: Object.entries(AR.vocab.anims) },
  ];

  F.toolbar = function (host, state, onChange, opts = {}) {
    const ic = AR.UI.icon;
    host.innerHTML = `<div class="tb-row">
        <label class="tb-search">${ic.search}<span class="sr-only">Search designs</span><input type="search" placeholder="${esc(opts.placeholder || "Search by title, category, style…")}" value="${esc(state.q)}"></label>
        <div class="tb-filters">
          ${GROUPS().map((g) => `<div class="dd" data-dd="${g.key}"><button class="dd-btn" aria-expanded="false">${g.label}<span class="dd-n"></span>${ic.chev}</button>
            <div class="dd-menu" role="menu">${g.opts.map(([v, l]) => `<label class="dd-opt"><input type="checkbox" value="${esc(v)}"><span>${esc(l)}</span><small>${countFor(opts.base, g.key, v)}</small></label>`).join("")}</div></div>`).join("")}
          <div class="seg seg-theme" role="radiogroup" aria-label="Theme"><button data-theme-f="" role="radio">All</button><button data-theme-f="light" role="radio">Light</button><button data-theme-f="dark" role="radio">Dark</button></div>
          <button class="chip-toggle" data-fav-f aria-pressed="false">${ic.heart} Favourites</button>
        </div>
        <label class="tb-sort"><span>Sort</span><select aria-label="Sort designs"><option value="newest">Newest</option><option value="popular">Most popular</option><option value="az">A–Z</option></select></label>
      </div>
      <div class="tb-active"></div>`;

    const q = U.$(".tb-search input", host);
    q.addEventListener("input", U.debounce(() => { state.q = q.value.trim(); onChange(); }, 140));

    U.$$(".dd", host).forEach((dd) => {
      const key = dd.dataset.dd, btn = U.$(".dd-btn", dd);
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = !dd.classList.contains("open");
        U.$$(".dd.open", host).forEach((x) => { x.classList.remove("open"); U.$(".dd-btn", x).setAttribute("aria-expanded", "false"); });
        dd.classList.toggle("open", open);
        btn.setAttribute("aria-expanded", String(open));
      });
      U.$$("input", dd).forEach((cb) => cb.addEventListener("change", () => {
        state[key] = U.$$("input:checked", dd).map((x) => x.value);
        onChange();
      }));
    });
    document.addEventListener("click", (e) => { if (!e.target.closest(".dd")) U.$$(".dd.open", host).forEach((x) => { x.classList.remove("open"); U.$(".dd-btn", x).setAttribute("aria-expanded", "false"); }); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") U.$$(".dd.open", host).forEach((x) => x.classList.remove("open")); });

    U.$$("[data-theme-f]", host).forEach((b) => b.addEventListener("click", () => { state.theme = b.dataset.themeF; onChange(); }));
    U.$("[data-fav-f]", host).addEventListener("click", () => { state.fav = !state.fav; onChange(); });
    const sel = U.$(".tb-sort select", host);
    sel.addEventListener("change", () => { state.sort = sel.value; onChange(); });

    host.addEventListener("click", (e) => {
      const rm = e.target.closest("[data-rm]");
      if (!rm) return;
      const [k, v] = rm.dataset.rm.split("|");
      if (k === "q") state.q = "";
      else if (k === "theme") state.theme = "";
      else if (k === "fav") state.fav = false;
      else if (k === "all") Object.assign(state, F.empty(), { sort: state.sort });
      else state[k] = state[k].filter((x) => x !== v);
      onChange();
    });

    return function sync() {
      q.value = state.q;
      U.$$(".dd", host).forEach((dd) => {
        const key = dd.dataset.dd;
        U.$$("input", dd).forEach((cb) => (cb.checked = state[key].includes(cb.value)));
        const n = state[key].length;
        U.$(".dd-n", dd).textContent = n ? n : "";
        dd.classList.toggle("has", n > 0);
      });
      U.$$("[data-theme-f]", host).forEach((b) => b.setAttribute("aria-checked", String(b.dataset.themeF === state.theme)));
      const fb = U.$("[data-fav-f]", host);
      fb.setAttribute("aria-pressed", String(state.fav));
      sel.value = state.sort;
      const pills = [];
      if (state.q) pills.push(["q", "", `“${state.q}”`]);
      ["style", "type", "anim"].forEach((k) => state[k].forEach((v) => pills.push([k, v, k === "anim" ? AR.vocab.anims[v] : v])));
      if (state.theme) pills.push(["theme", "", state.theme === "dark" ? "Dark theme" : "Light theme"]);
      if (state.fav) pills.push(["fav", "", "Favourites only"]);
      U.$(".tb-active", host).innerHTML = pills.length
        ? pills.map(([k, v, l]) => `<button class="pill" data-rm="${k}|${esc(v)}" aria-label="Remove filter ${esc(l)}">${esc(l)} <span aria-hidden="true">×</span></button>`).join("") + `<button class="pill-clear" data-rm="all|">Clear all</button>`
        : "";
    };
  };

  function countFor(base, key, v) {
    if (!base) return "";
    return base.filter((d) => (key === "style" ? d.st.includes(v) : key === "type" ? d.ty === v : d.an === v)).length || "";
  }

  AR.Filter = F;
})(window.AR);
