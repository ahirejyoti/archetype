/* Archetype — favourites persisted in localStorage (namespace: AR.Store) */
(function (AR) {
  "use strict";
  const KEY = "archetype_favorites_v1";
  let cache = null;

  function read() {
    if (cache) return cache;
    try {
      cache = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
    } catch (e) {
      cache = new Set();
    }
    return cache;
  }
  function write() {
    try {
      localStorage.setItem(KEY, JSON.stringify([...read()]));
    } catch (e) { /* storage unavailable — keep in memory */ }
    document.dispatchEvent(new CustomEvent("favs:change", { detail: { count: read().size } }));
  }

  AR.Store = {
    has: (id) => read().has(id),
    all: () => [...read()],
    count: () => read().size,
    toggle(id) {
      const s = read();
      const on = !s.has(id);
      on ? s.add(id) : s.delete(id);
      write();
      return on;
    },
  };
})(window.AR);
