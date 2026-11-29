/* Archetype — prompt library page controller */
(function (AR) {
  "use strict";
  const U = AR.U, esc = U.esc, UI = AR.UI;

  function init() {
    UI.init("prompts");
    const ic = UI.icon;
    const p = U.params();
    const state = { q: p.get("q") || "", cat: p.get("c") || "all", sort: p.get("sort") || "category" };

    U.$("#lib-count").textContent = AR.designs.length;
    U.$("#lib-cats").innerHTML = [["all", "All"]].concat(AR.categories.map((c) => [c.slug, c.short]))
      .map(([s, n]) => `<button class="sw-chip" data-c="${s}">${esc(n)}</button>`).join("");

    const q = U.$("#lib-q"), sort = U.$("#lib-sort"), list = U.$("#lib-list");
    q.value = state.q;
    sort.value = state.sort;

    function render() {
      const toks = state.q.toLowerCase().split(/\s+/).filter(Boolean);
      let items = AR.designs.filter((d) => (state.cat === "all" || d.c === state.cat) && (!toks.length || toks.every((t) => (AR.Filter.haystack(d) + " " + AR.Prompt.build(d).toLowerCase()).includes(t))));
      if (state.sort === "popular") items.sort((a, b) => b.pop - a.pop);
      else if (state.sort === "newest") items.sort((a, b) => b.added - a.added);
      else if (state.sort === "az") items.sort((a, b) => a.t.localeCompare(b.t));
      U.$$("#lib-cats .sw-chip").forEach((b) => b.classList.toggle("on", b.dataset.c === state.cat));
      U.$("#lib-result").innerHTML = `<b>${items.length}</b> prompts`;
      const qs = new URLSearchParams();
      if (state.q) qs.set("q", state.q);
      if (state.cat !== "all") qs.set("c", state.cat);
      if (state.sort !== "category") qs.set("sort", state.sort);
      history.replaceState(null, "", "?" + qs.toString());

      let lastCat = null;
      list.innerHTML = items.length ? items.map((d) => {
        const text = AR.Prompt.build(d);
        const head = state.sort === "category" && d.c !== lastCat ? `<h2 class="lib-group">${esc(d.cat.name)}<small>${AR.byCat(d.c).length}</small></h2>` : "";
        lastCat = d.c;
        const preview = text.split("\n").filter((l) => l && !l.startsWith("#"))[0];
        return `${head}<article class="lib-item" data-id="${d.id}">
          <div class="lib-row">
            <a class="lib-thumb" href="design.html?id=${d.id}" aria-label="Open ${esc(d.t)}"><div class="frame" data-mk="${d.id}"></div></a>
            <div class="lib-main"><div class="card-meta"><span>${esc(d.cat.short)}</span><span>·</span><span>${text.split(/\s+/).length} words</span><span>·</span><span>${esc(d.st.join(", "))}</span></div>
              <h3><a href="design.html?id=${d.id}">${esc(d.t)}</a></h3><p>${esc(preview)}</p></div>
            <div class="lib-acts"><button class="btn btn-ghost btn-sm lib-toggle" aria-expanded="false">Read prompt ${ic.chev}</button><button class="btn btn-ink btn-sm" data-copy-prompt="${d.id}">${ic.copy} Copy</button></div>
          </div>
          <div class="lib-body" hidden><pre class="prompt-pre">${esc(text)}</pre><div class="lib-body-acts"><a class="btn btn-ghost btn-sm" href="design.html?id=${d.id}">${ic.eye} View design</a><button class="btn btn-ghost btn-sm" data-preview="${d.id}">Quick preview</button><button class="btn btn-accent btn-sm" data-copy-prompt="${d.id}">${ic.copy} Copy prompt</button></div></div>
        </article>`;
      }).join("") : `<div class="empty"><h3>No prompts match “${esc(state.q)}”</h3><p>Try a style (“luxury”), a component (“pricing”) or a technology (“Three.js”).</p></div>`;
      AR.Mockup.lazy(list);
    }

    q.addEventListener("input", U.debounce(() => { state.q = q.value.trim(); render(); }, 160));
    sort.addEventListener("change", () => { state.sort = sort.value; render(); });
    U.$("#lib-cats").addEventListener("click", (e) => { const b = e.target.closest("[data-c]"); if (b) { state.cat = b.dataset.c; render(); } });
    list.addEventListener("click", (e) => {
      const t = e.target.closest(".lib-toggle");
      if (!t) return;
      const item = t.closest(".lib-item"), body = U.$(".lib-body", item);
      const open = body.hidden;
      body.hidden = !open;
      item.classList.toggle("open", open);
      t.setAttribute("aria-expanded", String(open));
    });
    U.$("#lib-expand").addEventListener("click", (e) => {
      const open = e.currentTarget.dataset.open !== "1";
      e.currentTarget.dataset.open = open ? "1" : "0";
      e.currentTarget.textContent = open ? "Collapse all" : "Expand all";
      U.$$(".lib-item", list).forEach((it) => { U.$(".lib-body", it).hidden = !open; it.classList.toggle("open", open); U.$(".lib-toggle", it).setAttribute("aria-expanded", String(open)); });
    });
    render();
    UI.reveal();
  }

  document.addEventListener("DOMContentLoaded", init);
})(window.AR);
