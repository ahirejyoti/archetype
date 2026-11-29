/* Archetype — website mockup renderer (namespace: AR.Mockup)
   Renders an original, data-driven website preview for every design at a virtual
   1280px (desktop) or 390px (mobile) width, then scales it into any frame. */
(function (AR) {
  "use strict";
  const U = AR.U, esc = U.esc;
  /* Designs listed in AR.photos (js/data/photos.js) use real CC0 photography instead of
     procedural art. Slot 0 = hero; offsets 20–23 (product grids) map to slots 1–4;
     anything else wraps over the non-hero slots so the hero isn't repeated. */
  const photos = (d) => (AR.photos && AR.photos[d.id]) || null;
  function photoAt(d, off) {
    const ph = photos(d);
    if (!ph) return null;
    let i;
    if (off >= 20 && off < 24) i = 1 + (off - 20);
    else if (off < ph.length) i = off;
    else i = 1 + (off % (ph.length - 1));
    return ph[Math.min(i, ph.length - 1)];
  }
  const photoName = (d, i, fallback) => { const p = photos(d); return (p && p[i] && p[i].n) || fallback; };
  const ART = (k, d, off = 0, o) => {
    const p = photoAt(d, off);
    if (p) return `<img class="mk-photo${o && o.bare ? " bare" : ""}" src="${esc(p.src)}" alt="${esc(p.alt || "")}" loading="lazy" decoding="async" draggable="false">`;
    return AR.Art.svg(k, d.pal, d.seed + off, o);
  };

  /* ---------------- text helpers ---------------- */
  const H = (d) => esc(d.h).replace(/\*(.+?)\*/g, "<em>$1</em>").replace(/\|/g, "<br>");
  const fmtLine = (s) => esc(s).replace(/\*(.+?)\*/g, "<em>$1</em>");
  const plain = (s) => s.replace(/\*/g, "").replace(/\|/g, " ");
  const fs = (cqw, min) => `font-size:max(${min}px,${cqw}cqw)`;
  const SERIF = ["Fraunces", "Playfair Display", "Instrument Serif", "DM Serif Display", "Cormorant Garamond"];
  const WIDE = ["Archivo Black", "Syne", "Unbounded", "Space Grotesk", "Sora", "JetBrains Mono"];

  const NAV = {
    portfolio: ["Work", "About", "Journal", "Contact"], ecommerce: ["Shop", "Collections", "Journal", "About"],
    restaurant: ["Menu", "Reservations", "Private dining", "Gift cards"], travel: ["Stays", "Experiences", "Journal", "About"],
    realestate: ["Buy", "Rent", "Sell", "Agents"], education: ["Courses", "Paths", "For teams", "Pricing"],
    healthcare: ["Services", "Doctors", "Locations", "Insurance"], gaming: ["Game", "Media", "News", "Community"],
    architecture: ["Projects", "Studio", "Research", "Contact"], editorial: ["Latest", "Culture", "Essays", "Archive"],
    fintech: ["Personal", "Business", "Cards", "Security"], mobile: ["Features", "How it works", "Reviews", "Download"],
    interactive: ["Work", "Lab", "About", "Contact"],
  };
  const CTA = {
    hero: ["Start free trial", "Book a demo"], landing: ["Get started", "See how it works"], portfolio: ["View work", "Get in touch"],
    ecommerce: ["Shop now", "Explore collection"], "3d": ["Launch experience", "Watch film"], ai: ["Try it free", "Watch demo"],
    interactive: ["Start exploring", "Watch reel"], fintech: ["Open account", "Compare plans"], realestate: ["Browse homes", "Book a viewing"],
    travel: ["Book your stay", "Explore"], restaurant: ["Reserve a table", "View menu"], education: ["Start learning", "Browse courses"],
    healthcare: ["Book appointment", "How it works"], gaming: ["Wishlist now", "Watch trailer"], architecture: ["View projects", "The studio"],
    editorial: ["Subscribe", "Read the issue"], webapp: ["Get started", "Book demo"], mobile: ["Download app", "See features"], dashboard: ["Get started", "Live demo"],
  };
  const EYE = {
    hero: "New for 2027", landing: "Trusted by 12,000 teams", portfolio: "Selected work 2019–2026", ecommerce: "New season",
    "3d": "Real-time 3D", ai: "Powered by frontier models", interactive: "Scroll to begin", fintech: "Licensed & insured",
    realestate: "Exclusive listings", travel: "Open for the 2027 season", restaurant: "Dinner · Wednesday to Sunday",
    education: "Enrolment open", healthcare: "Now accepting new patients", gaming: "Coming 2027", architecture: "Practice since 1998",
    editorial: "This week", webapp: "Workspace", mobile: "Free on iOS & Android", dashboard: "Overview",
  };
  const cta = (d) => CTA[d.c] || CTA.landing;
  const eye = (d) => EYE[d.c] || "Featured";
  const kpis = (d) => (AR.catCopy[d.c] || AR.catCopy.landing).k;
  const copy = (d) => AR.catCopy[d.c] || AR.catCopy.landing;

  /* ---------------- primitives ---------------- */
  const art = (d, kind, off = 0, style = "") => `<div class="mk-art" style="${style}">${ART(kind || d.a || "abstract", d, off)}</div>`;
  const obj = (d, kind, style = "", off = 0, cls = "") => `<div class="mk-obj ${cls}" style="${style}">${ART(kind, d, off, { bare: true })}</div>`;
  const mark = () => `<span class="mk-mark"></span>`;
  const btn = (t, cls = "") => `<span class="mk-btn ${cls}">${esc(t)}</span>`;
  const btns = (d, center) => { const [a, b] = cta(d); return `<div class="mk-row" style="margin-top:32px;${center ? "justify-content:center" : ""}">${btn(a + "  →")}${btn(b, "gh")}</div>`; };
  const lines = (n, w = [100, 92, 96, 70]) => Array.from({ length: n }, (_, i) => `<i class="mk-ln" style="width:${w[i % w.length]}%"></i>`).join("");
  const avatars = (d, n = 4) => `<span class="mk-avs">${Array.from({ length: n }, (_, i) =>
    `<i style="background:linear-gradient(135deg,${U.mix(d.pal.ac, d.pal.ac2, i / n)},${U.mix(d.pal.ac2, "#ffffff", 0.3)})"></i>`).join("")}</span>`;
  const glow = (d, at = "50% 78%") => `<div class="mk-glow" style="background:radial-gradient(640px 320px at ${at}, color-mix(in srgb, var(--ac) 32%, transparent), transparent 70%)"></div>`;
  const icons = () => `<span class="mk-ico"></span><span class="mk-ico bag"></span>`;

  function nav(d, o = {}) {
    const links = o.links || NAV[d.c] || ["Product", "Solutions", "Pricing", "Customers"];
    const right = o.right != null ? o.right : btn(o.cta || "Get started", "sm");
    return `<nav class="mk-nav ${o.cls || ""}" style="${o.style || ""}"><div class="mk-brand">${o.noMark ? "" : mark()}<span>${esc(d.b)}</span></div>
      <div class="mk-links">${links.map((x) => `<span>${esc(x)}</span>`).join("")}</div>
      <div class="mk-nav-r">${right}<span class="mk-burger"><i></i><i></i></span></div></nav>`;
  }
  const top = (inner, cls = "", style = "") => `<section class="mk-top ${cls}" style="${style}">${inner}</section>`;

  function appUI(d) {
    return `<div class="mk-win-bar"><i></i><i></i><i></i><span class="mk-win-url">app.${U.slug(d.b)}.com</span></div>
      <div class="mk-g" style="display:grid;grid-template-columns:210px 1fr;min-height:440px;text-align:left">
        <div class="mk-side mk-hide-m">${["Overview", "Workflows", "Reports", "Team", "Settings"].map((x, i) => `<div class="mk-si ${i === 0 ? "on" : ""}"><i></i>${x}</div>`).join("")}</div>
        <div style="padding:24px;display:flex;flex-direction:column;gap:16px">
          <div class="mk-g" style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px">${kpis(d).map(([n, l], i) => `<div class="mk-card"><div class="mk-eyebrow">${esc(l)}</div><div class="mk-kpi">${esc(n)}</div><div style="height:34px;margin-top:8px">${AR.Art.spark(d.pal, d.seed + i, 200, 34, false, i === 1 ? d.pal.ac2 : d.pal.ac)}</div></div>`).join("")}</div>
          <div class="mk-card" style="height:210px"><div class="mk-row" style="justify-content:space-between;align-items:center"><b>Activity</b><span class="mk-chip">Last 30 days</span></div><div style="height:140px;margin-top:14px">${AR.Art.spark(d.pal, d.seed + 9, 600, 140, true)}</div></div>
        </div></div>`;
  }

  function phone(d, screen, style = "", i = 0) {
    const p = d.pal;
    const S = {
      ring: `<div class="mk-ps-h"><b>Today</b><span>Mon 14</span></div><div style="display:flex;justify-content:center;margin:18px 0">${AR.Art.donut(p, 72, 150)}</div><div class="mk-ps-k"><div><b>7,842</b><span>steps</span></div><div><b>46</b><span>min</span></div><div><b>612</b><span>kcal</span></div></div>`,
      list: `<div class="mk-ps-h"><b>Habits</b><span>4/6</span></div>${["Morning walk", "Read 20 pages", "Drink water", "No phone after 10", "Stretch", "Journal"].map((x, k) => `<div class="mk-ps-row"><i class="${k < 4 ? "on" : ""}"></i>${x}</div>`).join("")}`,
      chart: `<div class="mk-ps-h"><b>Balance</b><span>EUR</span></div><div class="mk-ps-big">€12,480.20</div><div class="mk-ps-delta">+ €820 this month</div><div style="height:120px;margin:14px -4px">${AR.Art.spark(p, d.seed + 4 + i, 300, 120, true)}</div>${["Groceries", "Transport", "Dining"].map((x, k) => `<div class="mk-ps-row"><i class="sq" style="background:${[p.ac, p.ac2, U.mix(p.ac, p.ac2, 0.5)][k]}"></i>${x}<b style="margin-left:auto">−€${[84, 22, 46][k]}</b></div>`).join("")}`,
      video: `<div style="position:relative;height:300px;border-radius:16px;overflow:hidden">${ART("portrait", d, 7)}<span class="mk-ps-pip"></span></div><div class="mk-row" style="justify-content:center;margin-top:14px;gap:10px"><i class="mk-ps-btn"></i><i class="mk-ps-btn red"></i><i class="mk-ps-btn"></i></div><div class="mk-ps-row" style="margin-top:10px"><i class="sq"></i>Dr. Lena Ortiz · 12:04</div>`,
      breathe: `<div class="mk-ps-h"><b>Breathe</b><span>4·7·8</span></div><div class="mk-breathe"><i></i><i></i><i></i><span>Inhale</span></div><div class="mk-ps-k"><div><b>10</b><span>min</span></div><div><b>21</b><span>day streak</span></div></div>`,
      card: `<div class="mk-ps-h"><b>Cards</b><span>+</span></div><div class="mk-mini-card"><b>${esc(d.b)}</b><span>•••• 4821</span></div><div class="mk-ps-big" style="margin-top:16px">€3,214.60</div><div class="mk-ps-delta">Savings goal 64%</div><div class="mk-track" style="margin-top:10px"><i style="width:64%"></i></div>${["Coffee", "Train", "Salary"].map((x, k) => `<div class="mk-ps-row"><i class="sq"></i>${x}<b style="margin-left:auto">${["−€3.20", "−€2.80", "+€3,400"][k]}</b></div>`).join("")}`,
      shapes: `<div class="mk-ps-h"><b>Level 4</b><span>★ 120</span></div><div style="height:220px;border-radius:16px;overflow:hidden;position:relative;margin-top:8px">${ART("shapes", d, 3 + i)}</div><div class="mk-ps-row" style="margin-top:14px"><i class="on"></i>Count the circles</div><div class="mk-track" style="margin-top:10px"><i style="width:70%"></i></div>`,
    };
    return `<div class="mk-phone" style="${style}"><div class="mk-phone-s">${S[screen] || S.list}</div></div>`;
  }
  const SCREENS = {
    "habit-app-landing": ["list", "ring"], "neobank-app-landing": ["card", "chart"], "kids-learning-app": ["shapes", "list", "shapes"],
    "telehealth-app": ["video", "list"], "fitness-app-landing": ["ring", "chart", "ring"], "meditation-app-landing": ["breathe"], "finance-tracker-app": ["chart", "card"],
  };

  const productNames = {
    garment: ["Wool Overcoat", "Merino Crew", "Pleated Trouser", "Linen Shirt"], bottle: ["Ambre Nuit", "Fleur Blanche", "Cuir Sauvage", "Néroli Solaire"],
    phone: ["Volt X Pro", "Pulse Buds", "Arc Speaker", "Halo Watch"], interior: ["Oak Lounge Chair", "Lumen Orb Lamp", "Stack Stool", "Reading Chair"],
    abstract: ["Glow Serum", "Stoneware Set", "Everyday Tote", "Studio Headphones"], shapes: ["Dot Notebook", "Speckled Mug", "Linen Tote", "Desk Planter"],
  };
  const productKinds = {
    garment: ["garment", "garment", "garment", "garment"], bottle: ["bottle", "bottle", "bottle", "bottle"], phone: ["phone", "headphones", "orb", "watch"],
    interior: ["chair", "orb", "objects", "chair"], abstract: ["bottle", "objects", "garment", "headphones"], shapes: ["objects", "orb", "garment", "bottle"],
  };
  const prices = ["€240", "€128", "€96", "€310", "€58", "€185"];
  function products(d, n = 4, base) {
    const k = base || d.a || "abstract";
    const kinds = productKinds[k] || [k, k, k, k];
    const names = productNames[k] || productNames.abstract;
    return Array.from({ length: n }, (_, i) => `<div class="mk-pc"><div class="mk-prod">${ART(kinds[i % 4], d, 20 + i, { bare: true })}${i === 0 ? `<span class="mk-badge">New</span>` : ""}<span class="mk-add">+</span></div>
      <div class="mk-row" style="justify-content:space-between;margin-top:10px;font-size:14px;gap:8px"><span>${esc(photoName(d, 1 + (i % 4), names[i % 4]))}</span><b>${prices[(i + d.idx) % 6]}</b></div>
      <div class="mk-row" style="justify-content:space-between;align-items:center;margin-top:6px"><div class="mk-sw" style="margin-top:0"><i style="background:${d.pal.ac}"></i><i style="background:${d.pal.ac2}"></i><i style="background:${d.pal.fg}"></i></div><span class="mk-rate">★ ${(4.5 + ((d.seed >> i) % 5) / 10).toFixed(1)} <span>(${120 + ((d.seed >> (i + 2)) % 280)})</span></span></div></div>`).join("");
  }

  /* ---------------- layouts ---------------- */
  const L = {};

  L.centered = (d) => top(`${glow(d)}${d.a ? `<div class="mk-bgart" style="opacity:.45">${ART(d.a, d)}</div>` : ""}${nav(d)}
    <div class="mk-pad" style="flex:1;display:flex;flex-direction:column;align-items:center;text-align:center;padding:30px 56px 0;position:relative;z-index:2">
      <span class="mk-chip"><b style="color:var(--ac)">●</b>&nbsp; ${esc(d.badge || "New · Version 2.0 is live")}</span>
      <h1 class="mk-h" style="${fs(6.4, 38)};margin-top:24px;max-width:1040px">${H(d)}</h1>
      <p class="mk-p" style="margin:22px auto 0">${esc(d.s)}</p>${btns(d, true)}
      <div class="mk-win mk-rise" style="margin-top:54px;width:100%;max-width:1060px">${appUI(d)}</div>
    </div>`);

  L.minimal = (d) => top(`${nav(d, { links: ["Work", "Studio", "Journal", "Contact"], right: `<span class="mk-u">Start a project</span>` })}
    <div class="mk-pad mk-g" style="flex:1;display:grid;grid-template-columns:repeat(12,1fr);gap:24px;padding:30px 56px 56px">
      <div style="grid-column:1/8;display:flex;flex-direction:column;justify-content:flex-end">
        <div class="mk-eyebrow">(${esc(d.b)}) — ${eye(d)}</div>
        <h1 class="mk-h" style="${fs(7.8, 42)};margin-top:18px">${H(d)}</h1>
        <p class="mk-p" style="margin-top:22px">${esc(d.s)}</p>
      </div>
      <div style="grid-column:9/13;display:flex;flex-direction:column;justify-content:space-between;gap:24px">
        ${art(d, d.a, 0, "aspect-ratio:4/5;border-radius:4px")}
        <div>${["Brand identity", "Digital design", "Art direction", "Spatial"].map((x, i) => `<div class="mk-idx"><span>0${i + 1}</span>${x}<span style="margin-left:auto">↗</span></div>`).join("")}</div>
      </div></div>`);

  L.split = (d) => {
    const text = `<div class="mk-pad" style="display:flex;flex-direction:column;justify-content:center;padding:20px 56px 56px">
      <span class="mk-eyebrow">${eye(d)}</span>
      <h1 class="mk-h" style="${fs(5.4, 36)};margin-top:20px">${H(d)}</h1>
      <p class="mk-p" style="margin-top:22px">${esc(d.s)}</p>${btns(d)}
      <div class="mk-row" style="margin-top:48px;gap:40px">${kpis(d).map(([n, l]) => `<div><div class="mk-kpi d">${esc(n)}</div><div class="mk-eyebrow">${esc(l)}</div></div>`).join("")}</div></div>`;
    const pic = `<div class="mk-pad" style="padding:0 ${d.rev ? "0" : "56px"} 56px ${d.rev ? "56px" : "0"};display:flex;position:relative">${art(d, d.a, 0, "flex:1;border-radius:28px;min-height:440px")}
      <div class="mk-glass mk-hide-m mk-float" style="position:absolute;${d.rev ? "right:-24px" : "left:-24px"};bottom:110px;width:230px"><div class="mk-eyebrow">${esc(copy(d).f[0][0])}</div><div style="margin-top:6px;font-size:14px">${esc(copy(d).f[0][1])}</div></div></div>`;
    return top(`${nav(d)}<div class="mk-g" style="flex:1;display:grid;grid-template-columns:1fr 1fr">${d.rev ? pic + text : text + pic}</div>`);
  };

  function infoCard(d) {
    return `<div class="mk-eyebrow">${eye(d)}</div>${kpis(d).map(([n, l]) => `<div class="mk-row" style="justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--ln)"><span style="color:var(--mu);font-size:14px">${esc(l)}</span><b>${esc(n)}</b></div>`).join("")}`;
  }

  L.fullbleed = (d) => top(`<div class="mk-bgart">${ART(d.a, d)}</div><div class="mk-shade"></div>${nav(d, { cls: "on-img", cta: cta(d)[0] })}
    <div class="mk-pad" style="margin-top:auto;padding:0 56px 64px;display:flex;align-items:flex-end;justify-content:space-between;gap:40px;position:relative;z-index:2">
      <div style="max-width:840px"><span class="mk-eyebrow">${eye(d)}</span><h1 class="mk-h" style="${fs(6.6, 40)};margin-top:18px">${H(d)}</h1>
      <p class="mk-p" style="margin-top:20px">${esc(d.s)}</p>${btns(d)}</div>
      <div class="mk-glass mk-hide-m" style="width:290px">${infoCard(d)}</div></div>`, "mk-fb");

  L.video = (d) => top(`<div class="mk-bgart">${ART(d.a || "wave", d)}</div><div class="mk-shade" style="opacity:.55"></div>${nav(d, { cls: "on-img", links: ["Artists", "Releases", "Live", "Shop"] })}
    <div class="mk-pad" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative;z-index:2;padding:0 56px">
      <span class="mk-chip"><b class="mk-blink" style="color:var(--ac)">●</b>&nbsp; LIVE SESSION · 04:21</span>
      <h1 class="mk-h" style="${fs(9, 44)};margin-top:22px">${H(d)}</h1>
      <p class="mk-p" style="margin:20px auto 0">${esc(d.s)}</p>
      <div class="mk-row" style="margin-top:30px;justify-content:center;align-items:center"><span class="mk-play">▶</span>${btn(cta(d)[0])}</div></div>
    <div class="mk-pad" style="position:relative;z-index:2;padding:0 56px 40px"><div class="mk-row" style="justify-content:space-between;font-size:13px;color:var(--mu)"><span>Now playing: Night Drive (official visual)</span><span>02:14 / 04:21</span></div><div class="mk-track" style="margin-top:10px"><i style="width:52%"></i></div></div>`, "mk-fb");

  L.gradient = (d) => top(`<div class="mk-bgart">${ART(d.a || "blob", d)}</div>${nav(d)}
    <div class="mk-pad" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 56px 70px;position:relative;z-index:2">
      <span class="mk-chip mk-gchip">✦ ${eye(d)}</span>
      <h1 class="mk-h" style="${fs(7, 40)};margin-top:24px;max-width:1060px">${H(d)}</h1>
      <p class="mk-p" style="margin:22px auto 0">${esc(d.s)}</p>
      <div class="mk-email"><span>you@company.com</span>${btn(cta(d)[0])}</div>
      <div class="mk-row" style="margin-top:26px;justify-content:center;align-items:center;gap:14px">${avatars(d, 5)}<span style="font-size:14px;color:var(--mu)">Loved by 12,000+ people</span></div></div>`);

  L.type = (d) => {
    const ls = d.h.split("|");
    const maxLen = Math.max(...ls.map((x) => plain(x).length));
    const wide = WIDE.includes(d.font.d) ? 0.78 : SERIF.includes(d.font.d) ? 1.15 : 0.95;
    const size = Math.min(15, (150 / maxLen) * wide);
    return top(`${nav(d, { links: ["Index", "Work", "Specimens", "About"] })}
      <div class="mk-pad" style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 56px">
        <div class="mk-row mk-hide-m" style="justify-content:space-between;align-items:flex-start;margin-bottom:26px"><p class="mk-p" style="max-width:360px">${esc(d.s)}</p>${btn(cta(d)[0] + " ↗")}</div>
        ${ls.map((ln, i) => `<div class="mk-h mk-tline ${i % 2 === 1 && !/\*/.test(ln) ? "mk-outline" : ""}" style="${fs(size, 40)};line-height:.88">${fmtLine(ln)}</div>`).join("")}
      </div>
      <div class="mk-marq"><div class="mk-marquee">${Array(10).fill(`<span>${esc(d.b)}</span><span>✺</span><span>${esc(plain(d.s).split(".")[0])}</span><span>✺</span>`).join("")}</div></div>`);
  };

  const SPECS = {
    headphones: [["60h", "Battery"], ["−42dB", "Noise cancelling"], ["248g", "Weight"], ["LDAC", "Hi-res codec"]],
    watch: [["42h", "Power reserve"], ["Sapphire", "Crystal"], ["100m", "Water resistant"], ["38mm", "Case"]],
    ring: [["1.2ct", "Diamond"], ["18k", "Recycled gold"], ["VVS1", "Clarity"], ["Ethical", "Origin"]],
    phone: [["6.3″", "Display"], ["48MP", "Camera"], ["2 days", "Battery"], ["Titanium", "Frame"]],
    orb: [["30g", "Weight"], ["All-day", "Battery"], ["Voice", "Input"], ["On-device", "Privacy"]],
  };
  L.product = (d) => {
    const sp = SPECS[d.a] || SPECS.orb;
    const pos = ["left:7%;top:16%", "right:7%;top:22%", "left:10%;bottom:20%", "right:9%;bottom:16%"];
    const hot = d.hot ? [["38%", "34%"], ["60%", "52%"], ["45%", "70%"]].map(([l, t]) => `<span class="mk-hot" style="left:${l};top:${t}"></span>`).join("") : "";
    return top(`${glow(d, "50% 60%")}${nav(d)}
      <div class="mk-pad" style="text-align:center;padding:4px 56px 0;position:relative;z-index:2"><span class="mk-eyebrow">${eye(d)}</span>
        <h1 class="mk-h" style="${fs(5.2, 34)};margin-top:12px">${H(d)}</h1><p class="mk-p" style="margin:12px auto 0">${esc(d.s)}</p></div>
      <div style="flex:1;position:relative;min-height:340px">
        ${obj(d, d.a, "position:absolute;inset:2% 22%", 0, "mk-float")}
        ${sp.map((s, i) => `<div class="mk-call mk-hide-m ${i % 2 ? "r" : ""}" style="${pos[i]}"><b class="d">${esc(s[0])}</b><span>${esc(s[1])}</span></div>`).join("")}${hot}
      </div>
      <div class="mk-row" style="justify-content:center;padding-bottom:38px;position:relative;z-index:2">${btn(cta(d)[0])}${btn("Compare models", "gh")}</div>`);
  };

  L.orbit = (d) => {
    const chip = (i, n, R) => {
      const a = (i / n) * Math.PI * 2;
      const c = [d.pal.ac, d.pal.ac2, U.mix(d.pal.ac, d.pal.ac2, 0.5), d.pal.fg][i % 4];
      return `<i class="mk-oc" style="left:${50 + Math.cos(a) * 50}%;top:${50 + Math.sin(a) * 50}%;background:${c}"><b style="border-radius:${i % 3 === 0 ? "50%" : "4px"}"></b></i>`;
    };
    return top(`${nav(d)}<div style="flex:1;position:relative;display:flex;align-items:center;justify-content:center;overflow:hidden">
      <div class="mk-ring mk-spin" style="width:76cqw;height:76cqw">${Array.from({ length: 10 }, (_, i) => chip(i, 10)).join("")}</div>
      <div class="mk-ring mk-spin-r" style="width:50cqw;height:50cqw">${Array.from({ length: 6 }, (_, i) => chip(i + 1, 6)).join("")}</div>
      <div class="mk-pad" style="position:relative;text-align:center;z-index:2;max-width:680px;padding:0 24px">
        <span class="mk-chip">300+ integrations</span><h1 class="mk-h" style="${fs(5.6, 34)};margin-top:20px">${H(d)}</h1><p class="mk-p" style="margin:18px auto 0">${esc(d.s)}</p>${btns(d, true)}</div></div>`);
  };

  L.orb3d = (d) => top(`<div class="mk-gridbg"></div>${nav(d)}<div class="mk-g" style="flex:1;display:grid;grid-template-columns:1fr 1.1fr;position:relative;overflow:hidden">
      <div class="mk-floor"></div>
      <div class="mk-pad" style="padding:0 0 40px 56px;display:flex;flex-direction:column;justify-content:center;position:relative;z-index:2">
        <span class="mk-chip"><b style="color:var(--ac)">●</b>&nbsp; ${eye(d)}</span><h1 class="mk-h" style="${fs(5.8, 38)};margin-top:22px">${H(d)}</h1>
        <p class="mk-p" style="margin-top:20px">${esc(d.s)}</p>${btns(d)}
        <div class="mk-row" style="margin-top:40px;gap:28px;font-size:13px;color:var(--mu)"><span>⟲ Drag to orbit</span><span>⤢ Scroll to zoom</span></div></div>
      <div style="position:relative;min-height:420px">${obj(d, d.a, "position:absolute;inset:6% 4% 8% 0", 0, "mk-float")}
        <div class="mk-tag mk-hide-m" style="top:16%;right:12%">60 fps · WebGL</div><div class="mk-tag mk-hide-m" style="bottom:20%;left:6%">PBR materials</div></div></div>`);

  L.generator = (d) => {
    const ks = ["blob", "landscape", "portrait", d.a === "crystal" ? "crystal" : "coast"];
    return top(`${nav(d, { links: ["Explore", "Create", "Models", "Pricing"] })}
      <div class="mk-pad" style="text-align:center;padding:18px 56px 0"><h1 class="mk-h" style="${fs(5, 34)}">${H(d)}</h1><p class="mk-p" style="margin:16px auto 0">${esc(d.s)}</p>
        <div class="mk-prompt"><span style="color:var(--ac)">✦</span><span class="mk-typed">a sunlit brutalist villa above the sea, golden hour, 35mm<i class="mk-caret"></i></span>${btn("Generate")}</div>
        <div class="mk-row" style="justify-content:center;margin-top:16px">${["Cinematic", "Isometric", "Film grain", "Studio light", "Watercolour"].map((x, i) => `<span class="mk-chip ${i === 0 ? "on" : ""}">${x}</span>`).join("")}</div></div>
      <div class="mk-pad mk-g4" style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding:30px 56px 0;align-items:start">
        ${ks.map((k, i) => `<div style="position:relative">${art(d, k, i, `height:${[300, 250, 320, 270][i]}px;margin-top:${[0, 36, 8, 26][i]}px;border-radius:18px`)}<span class="mk-tag" style="left:12px;bottom:12px;top:auto">V${i + 1} · 4K</span></div>`).join("")}</div>`);
  };

  L.bento = (d) => {
    const shop = d.v === 2;
    const p = d.pal;
    const tiles = shop
      ? `<div class="mk-tile" style="grid-column:span 2;grid-row:span 2;padding:0">${art(d, "interior", 1, "position:absolute;inset:0;border-radius:inherit")}<span class="mk-tile-l">Home & living →</span></div>
         <div class="mk-tile" style="background:${U.mix(p.ac, "#fff", 0.55)}">${obj(d, "bottle", "position:absolute;inset:10% 20% 22%", 2)}<span class="mk-tile-l">${esc(photoName(d, 2, "Bath & body"))}</span></div>
         <div class="mk-tile" style="background:${U.mix(p.ac2, "#fff", 0.5)}">${obj(d, "garment", "position:absolute;inset:8% 22% 22%", 3)}<span class="mk-tile-l">${esc(photoName(d, 3, "Apparel"))}</span></div>
         <div class="mk-tile" style="background:${p.fg};color:${p.bg}"><div class="mk-eyebrow" style="color:inherit;opacity:.7">Gift guide</div><div class="mk-h" style="font-size:30px;margin-top:8px">Under €30</div><span class="mk-tile-l" style="color:inherit">Shop gifts →</span></div>
         <div class="mk-tile">${obj(d, "objects", "position:absolute;inset:8% 14% 24%", 4)}<span class="mk-tile-l">${esc(photoName(d, 4, "Desk & paper"))}</span></div>`
      : `<div class="mk-tile" style="grid-column:span 2;grid-row:span 2"><div class="mk-row" style="justify-content:space-between"><b>${esc(copy(d).f[0][0])}</b><span class="mk-chip">Live</span></div><div class="mk-kpi d" style="margin-top:14px;font-size:44px">${esc(kpis(d)[0][0])}</div><div class="mk-mu" style="font-size:14px">${esc(kpis(d)[0][1])}</div><div style="position:absolute;left:0;right:0;bottom:0;height:56%">${AR.Art.spark(p, d.seed, 500, 200, true)}</div></div>
         <div class="mk-tile" style="background:var(--ac);color:var(--on)"><div class="mk-eyebrow" style="color:inherit;opacity:.8">${esc(kpis(d)[1][1])}</div><div class="mk-h" style="font-size:52px;margin-top:10px">${esc(kpis(d)[1][0])}</div></div>
         <div class="mk-tile" style="padding:0">${art(d, d.a || "blob", 2, "position:absolute;inset:0;border-radius:inherit")}</div>
         <div class="mk-tile"><b>${esc(copy(d).f[1][0])}</b>${["Approved · Mia", "Pending · Jon", "Synced · Ops"].map((x, i) => `<div class="mk-ps-row" style="margin-top:10px">${avatars(d, 1)}${x}<i class="mk-dot" style="background:${[p.ac2, p.ac, "#999"][i]}"></i></div>`).join("")}</div>
         <div class="mk-tile"><b>${esc(copy(d).f[2][0])}</b><div class="mk-icog">${Array.from({ length: 8 }, (_, i) => `<i style="background:${U.mix(p.ac, p.ac2, i / 8)}"></i>`).join("")}</div></div>`;
    return top(`${nav(d)}
      <div class="mk-pad mk-g" style="display:grid;grid-template-columns:1.3fr 1fr;gap:40px;align-items:end;padding:20px 56px 0">
        <h1 class="mk-h" style="${fs(5.2, 34)}">${H(d)}</h1><div><p class="mk-p">${esc(d.s)}</p>${btns(d)}</div></div>
      <div class="mk-pad mk-g2" style="display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:200px 200px;gap:16px;padding:40px 56px 0">${tiles}</div>`);
  };

  const SERV = { gaming: ["Valorant", "League", "Counter-Strike", "Creators"], portfolio: ["Strategy", "Identity", "Digital", "Campaigns"] };
  L.agency = (d) => top(`${nav(d, { links: d.c === "gaming" ? ["Roster", "Matches", "Shop", "Partners"] : ["Work", "Services", "About", "Careers"], cta: d.c === "gaming" ? "Watch live" : "Let’s talk" })}
    <div class="mk-pad mk-g" style="display:grid;grid-template-columns:1fr 300px;gap:40px;padding:24px 56px 0">
      <h1 class="mk-h" style="${fs(7.6, 40)}">${H(d)}</h1>
      <div class="mk-hide-m" style="padding-top:10px">${(SERV[d.c] || ["Strategy", "Brand identity", "Digital product", "Motion"]).map((x, i) => `<div class="mk-idx"><span>0${i + 1}</span>${x}</div>`).join("")}</div></div>
    <div class="mk-pad mk-g" style="display:grid;grid-template-columns:1.6fr 1fr;gap:18px;padding:30px 56px 48px;flex:1;min-height:0">
      <div class="mk-art" style="border-radius:20px">${ART(d.a || "wave", d)}<span class="mk-play abs">▶</span><span class="mk-reel">${d.c === "gaming" ? "Grand final highlights · 03:12" : "Showreel 2026 · 01:48"}</span></div>
      <div style="display:flex;flex-direction:column;justify-content:space-between;gap:20px"><p class="mk-p">${esc(d.s)}</p>
        <div class="mk-logos">${["Northwind", "Kitestring", "Polar", "Monarch", "Fieldnote", "Acme"].map((x, i) => `<span style="font-weight:${[800, 500, 700, 400, 600, 900][i]};${i % 2 ? "font-style:italic" : ""}">${x}</span>`).join("")}</div></div></div>`);

  L.app = (d) => {
    const sc = SCREENS[d.id] || ["list", "chart", "ring"];
    const store = `<div class="mk-row" style="margin-top:30px"><span class="mk-store"><i></i><span><small>Download on the</small>App Store</span></span><span class="mk-store"><i class="tri"></i><span><small>Get it on</small>Google Play</span></span></div>`;
    const rating = `<div class="mk-row" style="margin-top:26px;align-items:center;gap:12px">${avatars(d, 4)}<span style="font-size:14px;color:var(--mu)"><b style="color:var(--fg)">4.9★</b> from 48,000 reviews</span></div>`;
    if (d.v === 2) {
      const f = copy(d).f;
      return top(`${glow(d, "50% 70%")}${nav(d, { cta: "Download" })}
        <div class="mk-pad" style="text-align:center;padding:10px 56px 0;position:relative;z-index:2"><h1 class="mk-h" style="${fs(5.2, 34)};max-width:900px;margin:0 auto">${H(d)}</h1><p class="mk-p" style="margin:16px auto 0">${esc(d.s)}</p></div>
        <div style="flex:1;position:relative;display:flex;justify-content:center;padding-top:34px;overflow:hidden">
          ${phone(d, sc[0], "width:300px")}
          <div class="mk-glass mk-float mk-hide-m" style="position:absolute;left:18%;top:30%;width:230px"><div class="mk-eyebrow">${esc(f[0][0])}</div><div style="font-size:14px;margin-top:6px">${esc(f[0][1])}</div></div>
          <div class="mk-glass mk-float2 mk-hide-m" style="position:absolute;right:17%;top:46%;width:230px"><div class="mk-eyebrow">${esc(f[1][0])}</div><div style="font-size:14px;margin-top:6px">${esc(f[1][1])}</div></div>
        </div>`);
    }
    if (d.v === 3) {
      return top(`${nav(d, { cta: "Download" })}
        <div class="mk-pad" style="text-align:center;padding:10px 56px 0;position:relative;z-index:2"><h1 class="mk-h" style="${fs(5.4, 34)};max-width:960px;margin:0 auto">${H(d)}</h1><p class="mk-p" style="margin:16px auto 0">${esc(d.s)}</p>
          <div style="display:flex;justify-content:center">${store}</div></div>
        <div style="flex:1;position:relative;overflow:hidden;min-height:300px">
          ${phone(d, sc[1] || sc[0], "width:260px;position:absolute;left:50%;top:40px;transform:translateX(-128%) rotate(-12deg)", 1)}
          ${phone(d, sc[2] || sc[0], "width:260px;position:absolute;left:50%;top:40px;transform:translateX(28%) rotate(12deg)", 2)}
          ${phone(d, sc[0], "width:280px;position:absolute;left:50%;top:10px;transform:translateX(-50%);z-index:2")}
        </div>`);
    }
    return top(`${nav(d, { cta: "Download" })}<div class="mk-g" style="flex:1;display:grid;grid-template-columns:1fr 1fr;align-items:center;overflow:hidden">
      <div class="mk-pad" style="padding:0 0 40px 56px"><span class="mk-eyebrow">${eye(d)}</span><h1 class="mk-h" style="${fs(5.4, 36)};margin-top:18px">${H(d)}</h1><p class="mk-p" style="margin-top:18px">${esc(d.s)}</p>${store}${rating}</div>
      <div style="position:relative;height:100%;min-height:440px">
        <div class="mk-blob" style="background:var(--ac)"></div>
        ${phone(d, sc[1] || sc[0], "width:270px;position:absolute;left:12%;top:70px;transform:rotate(-9deg)", 1)}
        ${phone(d, sc[0], "width:280px;position:absolute;left:44%;top:30px;transform:rotate(6deg);z-index:2")}
      </div></div>`);
  };

  L.waitlist = (d) => {
    const soon = d.mode === "soon";
    return top(`<div class="mk-bgart" style="opacity:${soon ? 0.75 : 0.55}">${ART(d.a || "blob", d)}</div>
      ${nav(d, { links: [], right: `<span class="mk-chip">Launching 2027</span>` })}
      <div class="mk-pad" style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;position:relative;z-index:2;padding:0 56px 70px">
        <h1 class="mk-h" style="${fs(6.6, 40)};max-width:980px">${H(d)}</h1><p class="mk-p" style="margin:20px auto 0">${esc(d.s)}</p>
        ${soon ? `<div class="mk-count">${[["24", "Days"], ["11", "Hours"], ["38", "Minutes"], ["09", "Seconds"]].map(([n, l]) => `<div><b class="d">${n}</b><span>${l}</span></div>`).join("")}</div>` : ""}
        <div class="mk-email" style="margin-top:30px"><span>Enter your email</span>${btn(soon ? "Notify me" : "Join waitlist")}</div>
        ${soon ? `<p style="margin-top:16px;font-size:13px;color:var(--mu)">No spam. One email when we launch.</p>` : `<div class="mk-row" style="margin-top:22px;align-items:center;justify-content:center;gap:12px">${avatars(d, 5)}<span style="font-size:14px;color:var(--mu)"><b style="color:var(--fg)">2,481</b> people ahead of you · invite 3 friends to skip the line</span></div>`}
      </div>`);
  };

  L.leadgen = (d) => {
    const clinic = d.c === "healthcare";
    const fields = clinic ? [["Specialty", "General practice"], ["Preferred date", "Thu, 3 Dec"], ["Time", "09:30"]] : [["Full name", "Jordan Smith"], ["Email", "jordan@mail.com"], ["Age range", "45–54"]];
    return top(`${nav(d, { cta: clinic ? "Book now" : "Free plan" })}<div class="mk-g mk-pad" style="flex:1;display:grid;grid-template-columns:1.1fr 1fr;gap:40px;align-items:center;padding:0 56px 50px">
      <div><span class="mk-eyebrow">${eye(d)}</span><h1 class="mk-h" style="${fs(5, 34)};margin-top:18px">${H(d)}</h1><p class="mk-p" style="margin-top:18px">${esc(d.s)}</p>
        <div style="margin-top:26px;display:flex;flex-direction:column;gap:12px">${copy(d).f.map(([t, x]) => `<div class="mk-check"><i></i><span><b>${esc(t)}</b>. ${esc(x)}</span></div>`).join("")}</div>
        <div class="mk-row" style="margin-top:30px;gap:24px;font-size:13px;color:var(--mu);align-items:center"><span style="color:var(--ac2)">★★★★★</span><span>Rated 4.9 by 3,100 clients</span></div></div>
      <div class="mk-form"><div class="mk-row" style="justify-content:space-between;align-items:center"><b style="font-size:20px" class="d">${clinic ? "Book an appointment" : "Get your free plan"}</b><span class="mk-chip">Step 1 of 2</span></div>
        ${fields.map(([l, v]) => `<label class="mk-field"><span>${l}</span><i>${v}</i></label>`).join("")}
        <span class="mk-btn" style="width:100%;justify-content:center;margin-top:8px">${clinic ? "Confirm booking" : "Build my plan"} →</span>
        <p style="font-size:12px;color:var(--mu);margin-top:12px;text-align:center">Takes 2 minutes · No obligation · Secure</p></div></div>`);
  };

  L.portfolio = (d) => top(`${nav(d, { links: ["Work", "About", "Writing", "Contact"], right: `<span class="mk-chip"><b style="color:#22c55e">●</b>&nbsp; Available for work</span>` })}
    <div class="mk-pad" style="padding:34px 56px 0"><h1 class="mk-h" style="${fs(5.2, 32)};max-width:1040px">${H(d)}</h1><p class="mk-p" style="margin-top:18px">${esc(d.s)}</p></div>
    <div class="mk-pad mk-g" style="display:grid;grid-template-columns:1.3fr 1fr 1fr;gap:18px;padding:40px 56px 0;flex:1;min-height:0">
      ${[["Northwind Bank", "Product design · 2026", "landscape"], ["Fieldnote", "Brand & app · 2025", "shapes"], ["Calma Health", "iOS app · 2024", "blob"]].map(([t, m, k], i) => `<div style="display:flex;flex-direction:column;gap:12px;min-height:0">${art(d, k, i, "flex:1;min-height:300px;border-radius:14px")}<div class="mk-row" style="justify-content:space-between"><b>${t}</b><span style="color:var(--mu);font-size:14px">${m}</span></div></div>`).join("")}</div>`);

  L.list = (d) => {
    const rows = [["Northwind", "Banking app", "2026"], ["Calma", "Health platform", "2025"], ["Velo", "Mobility", "2025"], ["Atlas", "Design system", "2024"], ["Ferry", "Booking flow", "2023"]];
    return top(`${nav(d, { links: ["Work", "Info", "Contact"], noMark: true })}
      <div class="mk-pad" style="padding:26px 56px 0;display:flex;justify-content:space-between;align-items:flex-end;gap:20px"><h1 class="mk-h" style="${fs(4, 30)}">${H(d)}</h1><span style="color:var(--mu);max-width:340px;font-size:15px">${esc(d.s)}</span></div>
      <div class="mk-pad" style="padding:26px 56px 0;position:relative;flex:1">
        ${rows.map((r, i) => `<div class="mk-lrow ${i === 1 ? "on" : ""}"><span>0${i + 1}</span><span class="mk-h" style="${fs(4.2, 26)}">${r[0]}</span><span class="mk-hide-m">${r[1]}</span><span>${r[2]}</span></div>`).join("")}
        <div class="mk-art mk-hide-m mk-float" style="position:absolute;right:15%;top:84px;width:290px;height:200px;border-radius:12px;transform:rotate(4deg);box-shadow:0 30px 60px rgba(0,0,0,.4)">${ART("landscape", d, 3)}</div>
      </div>`);
  };

  L.cursor = (d) => top(`${nav(d, { links: ["Work", "Lab", "About"], noMark: true, right: `<span class="mk-u">hello@${U.slug(d.b).replace(/-/g, "")}.studio</span>` })}
    <div class="mk-pad" style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 56px;position:relative;overflow:hidden">
      <span class="mk-eyebrow">${eye(d)}</span>
      <h1 class="mk-h" style="${fs(10, 46)};margin-top:18px;line-height:.9">${H(d)}</h1>
      <div class="mk-row" style="justify-content:space-between;margin-top:40px;align-items:flex-end"><p class="mk-p">${esc(d.s)}</p><span class="mk-hide-m" style="color:var(--mu);font-size:14px">(Move your cursor)</span></div>
      <div class="mk-cursor mk-drift"></div>
      ${[0, 1, 2, 3, 4].map((i) => `<i class="mk-trail" style="left:${45 - i * 4}%;top:${46 + i * 4}%;opacity:${0.8 - i * 0.15};transform:scale(${1 - i * 0.15})"></i>`).join("")}
    </div>`);

  L.masonry = (d) => {
    const ks = [["landscape", 260], ["portrait", 380], ["coast", 220], ["city", 300], ["arch", 240], ["landscape", 330], ["portrait", 260], ["coast", 300], ["arch", 280]];
    const cols = [0, 1, 2].map((c) => `<div style="display:flex;flex-direction:column;gap:14px">${ks.filter((_, i) => i % 3 === c).map(([k, h], i) => art(d, k, c * 3 + i, `height:${h}px;border-radius:4px`)).join("")}</div>`).join("");
    return top(`${nav(d, { links: ["Portfolio", "Series", "Prints", "About"], noMark: true })}
      <div class="mk-pad" style="padding:16px 56px 26px;display:flex;justify-content:space-between;align-items:flex-end;gap:20px"><h1 class="mk-h" style="${fs(4, 30)}">${H(d)}</h1><span style="color:var(--mu);font-size:15px">${esc(d.s)}</span></div>
      <div class="mk-pad mk-g3" style="display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:0 56px;flex:1;min-height:0;overflow:hidden">${cols}</div>`);
  };

  L.horizontal = (d) => {
    const names = d.c === "architecture" ? ["Unité 7", "Béton Hall", "Tower K", "Library 1968"] : d.c === "portfolio" ? ["Fjord House", "Sea Bath", "Cabin 04", "Ferry Terminal"] : ["Room I", "Room II", "Room III", "Room IV"];
    const kinds = d.a === "arch" ? ["arch", "arch", "arch", "arch"] : ["abstract", "shapes", "blob", "abstract"];
    return top(`${nav(d)}<div class="mk-hscroll" style="flex:1;display:flex;gap:18px;padding:16px 0 0 56px;overflow:hidden">
      <div style="flex:0 0 380px;display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:20px"><span class="mk-eyebrow">${eye(d)}</span><h1 class="mk-h" style="${fs(4.8, 34)};margin-top:16px">${H(d)}</h1><p class="mk-p" style="margin-top:16px">${esc(d.s)}</p></div>
      ${names.map((n, i) => `<div style="flex:0 0 360px;display:flex;flex-direction:column;gap:12px">${art(d, kinds[i], i + 1, "flex:1;border-radius:6px")}<div class="mk-row" style="justify-content:space-between;align-items:baseline"><span class="mk-h" style="font-size:44px">${String(i + 1).padStart(2, "0")}</span><span style="font-size:14px">${n}</span><span style="color:var(--mu);font-size:13px">${1962 + i * 13}</span></div></div>`).join("")}
      </div>
      <div class="mk-pad" style="padding:20px 56px 30px;display:flex;align-items:center;gap:20px;font-size:13px;color:var(--mu)"><span>01 / 12</span><div class="mk-track" style="flex:1"><i style="width:18%"></i></div><span>Scroll →</span></div>`);
  };

  const STORIES = {
    editorial: [["Culture", "The last cinema on the high street"], ["Essay", "What we lose when we stop writing letters"], ["Food", "A week of eating only what grows nearby"]],
    portfolio: [["Campaign", "Maison Vire · AW26"], ["Beauty", "Lumen Skin launch"], ["Culture", "Biennale identity"]],
  };
  L.editorial = (d) => {
    const st = STORIES[d.c] || STORIES.editorial;
    return top(`<div class="mk-pad" style="display:flex;justify-content:space-between;padding:16px 56px;font-size:13px;color:var(--mu);border-bottom:1px solid var(--ln)"><span>Sunday, 29 November 2026</span><span class="mk-hide-m">${d.v === 2 ? "Issue 31 · Night culture" : "Vol. XII · No. 48"}</span><span>Subscribe · Sign in</span></div>
      <div class="mk-pad" style="text-align:center;padding:18px 56px 12px"><div class="mk-h" style="${fs(7, 38)};letter-spacing:-.02em">${esc(d.b)}</div></div>
      <div class="mk-pad mk-secs" style="display:flex;justify-content:center;gap:28px;padding:12px 56px;border-top:2px solid var(--fg);border-bottom:1px solid var(--ln);font-size:12px;text-transform:uppercase;letter-spacing:.1em">${["World", "Culture", "Design", "Food", "Travel", "Ideas", "Photo"].map((x, i) => `<span style="${i === 1 ? "color:var(--ac)" : ""}">${x}</span>`).join("")}</div>
      <div class="mk-pad mk-g" style="display:grid;grid-template-columns:2fr 1fr;gap:36px;padding:26px 56px 0;flex:1;min-height:0">
        <div style="display:flex;flex-direction:column;gap:14px;min-height:0">${art(d, d.c === "editorial" ? (d.v === 2 ? "city" : "landscape") : "portrait", 0, "flex:1;min-height:250px;border-radius:2px")}<span class="mk-eyebrow" style="color:var(--ac)">Feature</span><h1 class="mk-h" style="${fs(3.2, 26)};line-height:1.06">${H(d)}</h1><p style="color:var(--mu);font-size:16px">${esc(d.s)}</p></div>
        <div class="mk-hide-m" style="display:flex;flex-direction:column;gap:18px">${st.map(([t, x], i) => `<div style="padding-bottom:16px;border-bottom:1px solid var(--ln)">${art(d, ["arch", "abstract", "food"][i], i + 2, "height:110px;border-radius:2px")}<div class="mk-eyebrow" style="margin-top:10px;color:var(--ac)">${t}</div><div class="mk-h" style="font-size:21px;line-height:1.15;margin-top:6px">${x}</div></div>`).join("")}</div>
      </div>`);
  };

  L.store = (d) => {
    const v = d.v || 1;
    let hero;
    if (v === 2) {
      hero = `<div class="mk-pad" style="padding:0 56px"><div class="mk-art" style="height:400px;border-radius:4px;display:flex;align-items:center;justify-content:center">${ART(d.a, d, 0)}<div style="position:relative;z-index:2;text-align:center"><span class="mk-eyebrow">${eye(d)}</span><h1 class="mk-h" style="${fs(5.6, 34)};margin-top:12px">${H(d)}</h1><p class="mk-p" style="margin:12px auto 0">${esc(d.s)}</p><div class="mk-row" style="justify-content:center;margin-top:22px">${btn(cta(d)[0], "inv")}</div></div><div class="mk-shade" style="opacity:.55"></div></div></div>`;
    } else if (v === 3) {
      hero = `<div class="mk-pad mk-g" style="display:grid;grid-template-columns:2fr 1fr;gap:16px;padding:0 56px"><div class="mk-promo"><div style="position:relative;z-index:2;max-width:430px"><span class="mk-chip" style="background:rgba(255,255,255,.2);color:inherit;border-color:transparent">Ends in 06:42:18</span><h1 class="mk-h" style="${fs(4.2, 30)};margin-top:16px">${H(d)}</h1><p style="margin-top:12px;opacity:.85">${esc(d.s)}</p><div style="margin-top:22px">${btn(cta(d)[0], "inv")}</div></div>${obj(d, productKinds[d.a] ? productKinds[d.a][0] : d.a, "position:absolute;right:2%;top:6%;bottom:6%;width:44%")}</div>
        <div class="mk-hide-m" style="display:grid;gap:16px">${["Top deals", "New in"].map((x, i) => `<div class="mk-tile" style="background:${i ? "var(--sf)" : U.mix(d.pal.ac2, "#fff", 0.6)}">${obj(d, (productKinds[d.a] || ["headphones", "watch"])[i + 1], "position:absolute;inset:10% 10% 30% 40%", i + 5)}<b>${x}</b><div style="font-size:13px;color:var(--mu)">Up to 40% off</div></div>`).join("")}</div></div>`;
    } else {
      hero = `<div class="mk-pad mk-g" style="display:grid;grid-template-columns:1fr 1.3fr;gap:0;padding:0 56px"><div style="background:var(--sf);padding:44px;display:flex;flex-direction:column;justify-content:center"><span class="mk-eyebrow">${eye(d)}</span><h1 class="mk-h" style="${fs(5, 34)};margin-top:14px">${H(d)}</h1><p class="mk-p" style="margin-top:14px">${esc(d.s)}</p><div style="margin-top:24px">${btn(cta(d)[0])}</div></div>
        <div class="mk-art" style="height:380px;border-radius:0">${ART(d.a === "garment" ? "portrait" : d.a, d, 0)}${d.a === "interior" ? `<span class="mk-hot" style="left:30%;top:66%"></span><span class="mk-hot" style="left:80%;top:42%"></span>` : ""}</div></div>`;
    }
    return top(`<div class="mk-announce">Free shipping over €80 · Easy 30-day returns</div>
      ${nav(d, { right: icons(), links: d.a === "phone" ? ["Phones", "Audio", "Smart home", "Deals"] : NAV.ecommerce })}${hero}
      <div class="mk-pad" style="padding:28px 56px 0"><div class="mk-row" style="justify-content:space-between;align-items:baseline"><b class="d" style="font-size:24px">${v === 3 ? "Today’s deals" : "New arrivals"}</b><span style="color:var(--mu);font-size:14px">View all →</span></div>
        <div class="mk-g4" style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:16px">${products(d, 4)}</div></div>`);
  };

  L.pdp = (d) => top(`${nav(d, { links: ["Men", "Women", "Run", "Train"], right: icons() })}
    <div class="mk-pad" style="padding:0 56px;font-size:13px;color:var(--mu)">Home / Running / ${esc(plain(d.h))}</div>
    <div class="mk-pad mk-g" style="display:grid;grid-template-columns:1.25fr 1fr;gap:48px;padding:18px 56px 40px;flex:1;min-height:0">
      <div style="display:grid;grid-template-columns:86px 1fr;gap:14px;min-height:0">
        <div class="mk-hide-m" style="display:flex;flex-direction:column;gap:12px">${[0, 1, 2, 3].map((i) => `<div class="mk-prod ${i === 0 ? "on" : ""}" style="height:86px">${ART(d.a, d, i, { bare: true })}</div>`).join("")}</div>
        <div class="mk-prod" style="min-height:420px">${ART(d.a, d, 0, { bare: true })}<span class="mk-badge">−20%</span></div></div>
      <div style="padding-top:6px"><span class="mk-chip">Bestseller</span><h1 class="mk-h" style="${fs(3.4, 30)};margin-top:14px">${H(d)}</h1>
        <div class="mk-row" style="margin-top:10px;align-items:center"><span style="color:var(--ac)">★★★★★</span><span style="color:var(--mu);font-size:14px">4.8 · 1,284 reviews</span></div>
        <div class="mk-row" style="margin-top:14px;align-items:baseline;gap:12px"><span class="mk-kpi d">€149</span><s style="color:var(--mu)">€185</s></div>
        <p style="color:var(--mu);margin-top:10px;font-size:15px">${esc(d.s)}</p>
        <div class="mk-eyebrow" style="margin-top:20px">Colour: Blaze</div><div class="mk-sw big"><i style="background:${d.pal.ac}" class="on"></i><i style="background:#1f2937"></i><i style="background:#e5e7eb"></i><i style="background:#64748b"></i></div>
        <div class="mk-eyebrow" style="margin-top:18px">Size (EU)</div><div class="mk-sizes">${[39, 40, 41, 42, 43, 44, 45, 46].map((s, i) => `<i class="${i === 3 ? "on" : ""} ${i === 6 ? "x" : ""}">${s}</i>`).join("")}</div>
        <div class="mk-row" style="margin-top:20px"><span class="mk-btn" style="flex:1;justify-content:center">Add to bag</span><span class="mk-btn gh">♡</span></div>
        ${["Details & materials", "Shipping & returns"].map((x) => `<div class="mk-acc">${x}<span>+</span></div>`).join("")}</div></div>`);

  L.catalog = (d) => {
    const ks = ["chair", "bottle", "watch", "ring", "headphones", "orb", "objects", "phone"];
    const nm = ["Lounge Chair", "Vessel 02", "Field Watch", "Band Ring", "Monitor Cans", "Glass Orb", "Desk Set", "Handset"];
    return top(`<div class="mk-pad" style="display:flex;justify-content:space-between;padding:22px 56px;font-size:12px;letter-spacing:.1em;text-transform:uppercase"><b>${esc(d.b)}</b><span class="mk-hide-m">Index · Objects · Makers · About</span><span>Bag (0)</span></div>
      <div class="mk-pad" style="padding:28px 56px 20px;display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1px solid var(--ln);gap:20px"><h1 class="mk-h" style="${fs(3.4, 28)}">${H(d)}</h1><span style="font-size:12px;text-transform:uppercase;letter-spacing:.1em;color:var(--mu)" class="mk-hide-m">All (48) · Lighting · Seating · Tableware · Wearables</span></div>
      <div class="mk-g4 mk-mx" style="display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--ln);margin:0 56px;flex:1;min-height:0">
        ${ks.map((k, i) => `<div style="background:var(--bg);padding:16px;display:flex;flex-direction:column;gap:10px"><div class="mk-prod" style="flex:1;min-height:150px;border-radius:0">${ART(k, d, i, { bare: true })}</div><div style="display:flex;justify-content:space-between;font-size:11px;text-transform:uppercase;letter-spacing:.08em"><span>No. 0${14 + i}</span><span style="color:var(--mu)">${esc(photoName(d, i, nm[i]))}</span><span>€${[420, 85, 640, 290, 360, 120, 75, 980][i]}</span></div></div>`).join("")}
      </div>`);
  };

  const STEPS = { "3d": ["Launch", "Orbit", "Drift"], interactive: ["Discover", "Understand", "Act"] };
  L.story = (d) => {
    const steps = d.id === "interactive-glacier-story" ? ["1950 · The valley", "1990 · Retreat", "2030 · What remains"] : STEPS[d.c] || STEPS.interactive;
    return top(`${nav(d)}<div class="mk-g" style="flex:1;display:grid;grid-template-columns:1fr 1.2fr;min-height:0">
      <div class="mk-pad" style="padding:10px 40px 40px 56px;display:flex;flex-direction:column;justify-content:center;position:relative">
        <div class="mk-prog mk-hide-m"><i style="height:38%"></i></div>
        <span class="mk-eyebrow">Chapter 02 / 05</span><h1 class="mk-h" style="${fs(4.8, 34)};margin-top:16px">${H(d)}</h1><p class="mk-p" style="margin-top:18px">${esc(d.s)}</p>
        <div style="margin-top:30px;display:flex;flex-direction:column;gap:12px">${steps.map((s, i) => `<div class="mk-step ${i === 1 ? "on" : ""}"><span>0${i + 1}</span>${esc(s)}</div>`).join("")}</div></div>
      <div class="mk-pad" style="padding:0 56px 44px 0;position:relative">${art(d, d.a, 0, "height:100%;border-radius:24px")}
        <div class="mk-glass mk-hide-m" style="position:absolute;left:24px;bottom:68px;width:250px"><div class="mk-eyebrow">${esc(kpis(d)[0][1])}</div><div class="mk-kpi d" style="margin-top:4px">${esc(kpis(d)[0][0])}</div><div class="mk-track" style="margin-top:10px"><i style="width:62%"></i></div></div></div></div>`);
  };

  L.type3d = (d) => {
    const c1 = U.shade(d.pal.ac, -0.35);
    let sh = [];
    for (let i = 1; i <= 16; i++) sh.push(`${i}px ${i}px 0 ${c1}`);
    sh.push(`24px 34px 40px rgba(0,0,0,.25)`);
    return top(`${nav(d, { links: ["Typefaces", "Motion", "Packaging", "Licensing"] })}
      <div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;overflow:hidden">
        <i class="mk-prim mk-float" style="left:12%;top:16%;width:70px;height:70px;border-radius:50%;background:var(--ac2)"></i>
        <i class="mk-prim mk-float2" style="right:14%;top:20%;width:60px;height:60px;background:var(--fg);transform:rotate(20deg)"></i>
        <i class="mk-prim mk-float" style="right:22%;bottom:22%;width:110px;height:40px;border-radius:40px;background:var(--ac)"></i>
        <i class="mk-prim mk-float2" style="left:18%;bottom:24%;width:0;height:0;border-left:36px solid transparent;border-right:36px solid transparent;border-bottom:62px solid var(--ac2)"></i>
        <div class="mk-h mk-tilt" style="${fs(23, 92)};color:var(--ac);text-shadow:${sh.join(",")};line-height:1">${esc(plain(d.h))}</div>
        <p class="mk-p" style="text-align:center;margin:34px auto 0">${esc(d.s)}</p>${btns(d, true)}</div>`);
  };

  L.configurator = (d) => top(`${nav(d, { links: ["Collection", "Configure", "Showrooms", "Trade"], right: icons() })}
    <div class="mk-g" style="flex:1;display:grid;grid-template-columns:1.5fr 1fr;min-height:0">
      <div class="mk-mx" style="position:relative;background:var(--sf);margin:0 0 40px 56px;border-radius:24px;min-height:380px">
        ${obj(d, d.a, "position:absolute;inset:10% 12%")}
        <div class="mk-row" style="position:absolute;left:20px;bottom:20px"><span class="mk-chip">⟲ 360°</span><span class="mk-chip">View in your room</span></div>
        <div class="mk-row mk-hide-m" style="position:absolute;top:20px;right:20px"><span class="mk-chip">Front</span><span class="mk-chip on">¾</span><span class="mk-chip">Side</span></div></div>
      <div class="mk-pad" style="padding:0 56px 40px 40px;display:flex;flex-direction:column;gap:20px">
        <div><span class="mk-eyebrow">Configure</span><h1 class="mk-h" style="${fs(3.4, 28)};margin-top:10px">${H(d)}</h1><p style="color:var(--mu);font-size:15px;margin-top:8px">${esc(d.s)}</p></div>
        <div><div class="mk-eyebrow">Material</div><div class="mk-row" style="margin-top:10px">${["Bouclé", "Leather", "Linen"].map((x, i) => `<span class="mk-chip ${i === 0 ? "on" : ""}">${x}</span>`).join("")}</div></div>
        <div><div class="mk-eyebrow">Colour · ${d.a === "chair" ? "Forest" : "Graphite"}</div><div class="mk-sw big" style="margin-top:10px">${[d.pal.ac, d.pal.ac2, d.pal.fg, "#c9b79c", "#8a9aa8"].map((c, i) => `<i style="background:${c}" class="${i === 0 ? "on" : ""}"></i>`).join("")}</div></div>
        <div><div class="mk-eyebrow">Frame</div><div class="mk-seg" style="margin-top:10px"><i class="on">Oak</i><i>Walnut</i><i>Black</i></div></div>
        <div class="mk-row" style="margin-top:auto;border-top:1px solid var(--ln);padding-top:18px;justify-content:space-between;align-items:center"><div><div style="color:var(--mu);font-size:13px">Total · ships in 4 weeks</div><div class="mk-kpi d">€2,340</div></div>${btn("Add to cart")}</div>
      </div></div>`);

  L.chat = (d) => {
    const p = d.pal;
    if (d.mode === "app") {
      return top(`<div class="mk-g" style="display:grid;grid-template-columns:260px 1fr;height:100%">
        <div class="mk-side mk-hide-m" style="padding:20px 16px"><div class="mk-brand" style="font-size:18px">${mark()}${esc(d.b)}</div><div class="mk-newchat">+ New chat</div>
          <div class="mk-eyebrow" style="margin:18px 8px 8px">Today</div>${["Trip plan for Lisbon", "Refactor auth service", "Birthday gift ideas"].map((x, i) => `<div class="mk-si ${i === 0 ? "on" : ""}">${x}</div>`).join("")}
          <div class="mk-eyebrow" style="margin:18px 8px 8px">Previous 7 days</div>${["Explain transformers", "Weekly meal prep", "Cover letter draft", "SQL window functions"].map((x) => `<div class="mk-si">${x}</div>`).join("")}</div>
        <div class="mk-pad" style="display:flex;flex-direction:column;padding:18px 56px 26px;min-width:0">
          <div class="mk-row" style="justify-content:space-between;align-items:center"><span class="mk-chip">${esc(d.b)} 3 · Advanced ▾</span>${avatars(d, 1)}</div>
          <div style="flex:1;display:flex;flex-direction:column;justify-content:center;max-width:860px;margin:0 auto;width:100%">
            <h1 class="mk-h mk-gtext" style="${fs(3.6, 28)}">${H(d)}</h1><div class="mk-h" style="${fs(3.6, 28)};color:var(--mu)">${esc(d.s)}</div>
            <div class="mk-g2" style="display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-top:34px">${[["Plan", "a 3-day trip to Kyoto in spring"], ["Write", "a thank-you note to my team"], ["Analyse", "this spreadsheet of sales"], ["Debug", "why my tests are flaky"]].map(([a, b], i) => `<div class="mk-card" style="min-height:120px"><b style="color:${[p.ac, p.ac2, p.ac, p.ac2][i]}">${a}</b><div style="color:var(--mu);font-size:14px;margin-top:6px">${b}</div></div>`).join("")}</div></div>
          <div class="mk-inrow big" style="max-width:860px;margin:0 auto;width:100%"><span>Ask ${esc(d.b)}</span><span class="mk-row" style="gap:10px"><i class="mk-ib">+</i><i class="mk-ib">◉</i><i class="mk-ib on">↑</i></span></div>
        </div></div>`, "mk-appui");
    }
    return top(`${nav(d)}<div class="mk-pad" style="flex:1;display:flex;flex-direction:column;align-items:center;padding:20px 56px 0;text-align:center">
      <h1 class="mk-h" style="${fs(4.8, 32)};max-width:960px">${H(d)}</h1><p class="mk-p" style="margin:16px auto 0">${esc(d.s)}</p>
      <div class="mk-chatbox">
        <div class="mk-bub me">What was our churn rate last month, and why did it change?</div>
        <div class="mk-bub ai"><b>Churn was 2.1%</b>, down from 2.9% in October. The drop mostly comes from annual plans renewing after the onboarding redesign.<div class="mk-mini">${AR.Art.spark(p, d.seed, 400, 70, true)}</div><span class="mk-src">Sources: Billing · Help Center · 3 more</span></div>
        <div class="mk-typing"><i></i><i></i><i></i></div>
        <div class="mk-inrow"><span>Ask about refunds, plans, onboarding…</span><i class="mk-ib on">↑</i></div></div>
      <div class="mk-row" style="justify-content:center;margin-top:16px">${["How do refunds work?", "Compare plans", "Reset my password"].map((x) => `<span class="mk-chip">${x}</span>`).join("")}</div></div>`);
  };

  const KPI = {
    "ai-automation-dashboard": [["Runs today", "1,284", "+12%"], ["Success rate", "99.2%", "+0.4%"], ["Hours saved", "312", "+38"], ["Cost", "$84", "−6%"]],
    "ai-analytics-platform": [["Revenue", "$482k", "+8.1%"], ["Orders", "6,204", "+3.4%"], ["Avg. order", "$77.7", "+1.2%"], ["Conversion", "3.8%", "−0.2%"]],
    "revenue-analytics-dashboard": [["MRR", "$128.4k", "+6.2%"], ["ARR", "$1.54M", "+6.2%"], ["Churn", "1.9%", "−0.3%"], ["NRR", "114%", "+2%"]],
    "infrastructure-monitoring": [["Uptime", "99.98%", "30d"], ["p95 latency", "182ms", "−14ms"], ["Error rate", "0.04%", "−0.01"], ["Requests", "48.2M", "+9%"]],
  };
  const ROWS = {
    "infrastructure-monitoring": [["api-gateway", "Healthy"], ["auth-service", "Healthy"], ["billing-worker", "Degraded"], ["search-index", "Healthy"]],
    def: [["Sync CRM → Warehouse", "Success"], ["Invoice reminders", "Running"], ["Lead enrichment", "Success"], ["Weekly report", "Failed"]],
  };
  L.dashboard = (d) => {
    const p = d.pal;
    const k = KPI[d.id] || KPI["revenue-analytics-dashboard"];
    const rows = ROWS[d.id] || ROWS.def;
    const pill = (s) => `<span class="mk-pill" style="--pc:${/Fail|Degr/.test(s) ? "#ef4444" : /Run/.test(s) ? p.ac2 : p.ac}">${s}</span>`;
    return top(`<div class="mk-g" style="display:grid;grid-template-columns:230px 1fr;height:100%">
      <div class="mk-side mk-hide-m" style="padding:20px 14px"><div class="mk-brand" style="font-size:18px;padding:0 8px 18px">${mark()}${esc(d.b)}</div>
        ${["Overview", "Analytics", "Automations", "Customers", "Reports", "Settings"].map((x, i) => `<div class="mk-si ${i === (d.v === 2 ? 1 : 0) ? "on" : ""}"><i></i>${x}</div>`).join("")}
        <div class="mk-card" style="margin-top:40px"><b style="font-size:14px">Upgrade to Pro</b><div style="font-size:12px;color:var(--mu);margin-top:4px">Unlimited seats and history.</div></div></div>
      <div class="mk-pad" style="padding:22px 32px;display:flex;flex-direction:column;gap:16px;min-width:0">
        <div class="mk-row" style="justify-content:space-between;align-items:center"><div><h1 class="mk-h" style="font-size:28px">${esc(plain(d.h))}</h1><div style="color:var(--mu);font-size:14px">${esc(d.s)}</div></div><div class="mk-row"><span class="mk-input mk-hide-m">Search… <span class="mk-kbd">⌘K</span></span>${btn("+ New", "sm")}</div></div>
        ${d.v === 2 ? `<div class="mk-ask"><span style="color:var(--ac)">✦</span><span style="flex:1">Why did revenue dip in week 3?</span>${btn("Ask AI", "sm")}</div>` : ""}
        <div class="mk-g2" style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px">${k.map(([l, n, dl], i) => { const kc = [p.ac, p.ac2, U.mix(p.ac, p.ac2, 0.5), "#f59e0b"][i]; return `<div class="mk-card mk-kcard" style="--kc:${kc}"><div class="mk-row" style="justify-content:space-between;align-items:flex-start;gap:10px"><span class="mk-kico"><i></i></span><div class="mk-kspark">${AR.Art.spark(p, d.seed + i * 7, 160, 46, false, kc)}</div></div><div style="color:var(--mu);font-size:13px;margin-top:12px">${l}</div><div class="mk-row" style="justify-content:space-between;align-items:baseline;gap:6px"><div class="mk-kpi">${n}</div><span class="mk-delta ${dl.startsWith("−") && i !== 3 ? "dn" : ""}">${dl}</span></div></div>`; }).join("")}</div>
        <div class="mk-g" style="display:grid;grid-template-columns:2fr 1fr;gap:14px;flex:1;min-height:0">
          <div class="mk-card" style="display:flex;flex-direction:column"><div class="mk-row" style="justify-content:space-between;align-items:center"><b>Trend</b><span class="mk-seg"><i class="on">30D</i><i>90D</i><i>1Y</i></span></div><div style="flex:1;min-height:150px;margin-top:12px">${AR.Art.spark(p, d.seed, 600, 180, true)}</div></div>
          <div class="mk-card" style="display:flex;flex-direction:column;gap:12px"><b>${d.theme === "dark" ? "Health score" : "Breakdown"}</b><div style="display:flex;justify-content:center">${d.theme === "dark" ? gauge(p, 82) : AR.Art.donut(p, 68, 130)}</div><div style="height:60px">${AR.Art.bars(p, d.seed, 10, p.ac2)}</div></div></div>
        <div class="mk-card" style="padding:6px 18px">${rows.map(([n, s], i) => `<div class="mk-tr"><span>${n}</span><span class="mk-hide-m" style="color:var(--mu)">${["2m ago", "now", "14m ago", "1h ago"][i]}</span>${pill(s)}</div>`).join("")}</div>
      </div></div>`, "mk-appui");
  };

  L.directory = (d) => {
    const tools = [["Scribe", "Meeting notes", "Free"], ["Lumen", "Image upscaler", "Freemium"], ["Quill", "Copywriting", "Paid"], ["Atlas", "Research agent", "Free"], ["Echo", "Voice cloning", "Paid"], ["Grid", "Spreadsheet AI", "Freemium"], ["Frame", "Video editing", "Paid"], ["Nova", "Code review", "Free"]];
    return top(`${nav(d, { links: ["Browse", "Categories", "Newsletter", "Submit a tool"] })}
      <div class="mk-pad" style="text-align:center;padding:18px 56px 0"><h1 class="mk-h" style="${fs(4.8, 32)}">${H(d)}</h1><p class="mk-p" style="margin:14px auto 0">${esc(d.s)}</p>
        <div class="mk-search"><span>⌕&nbsp; Search 3,200 tools…</span><span class="mk-kbd">/</span></div>
        <div class="mk-row" style="justify-content:center;margin-top:16px">${["All", "Writing", "Image", "Video", "Code", "Audio", "Productivity"].map((x, i) => `<span class="mk-chip ${i === 0 ? "on" : ""}">${x}</span>`).join("")}</div></div>
      <div class="mk-pad mk-g2" style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;padding:28px 56px 0">${tools.map(([n, x, t], i) => `<div class="mk-card mk-tool"><i class="mk-tico" style="background:${U.mix(d.pal.ac, d.pal.ac2, (i % 4) / 3)}"><b style="border-radius:${i % 2 ? "50%" : "3px"}"></b></i><div style="flex:1"><b>${n}</b><div style="font-size:13px;color:var(--mu)">${x}</div><span class="mk-chip" style="margin-top:8px;font-size:11px;padding:3px 8px">${t}</span></div><span class="mk-up">▲<b>${120 + ((d.seed >> i) % 900)}</b></span></div>`).join("")}</div>`);
  };

  L.parallax = (d) => top(`<div class="mk-bgart">${ART("landscape", d)}</div>${nav(d, { cls: "on-img" })}
    <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;z-index:1;padding-bottom:300px"><span class="mk-eyebrow">${eye(d)}</span><h1 class="mk-h" style="${fs(11, 50)};margin-top:12px">${H(d)}</h1></div>
    <div class="mk-bgart" style="z-index:2;top:auto;height:48%">${ART("ridge", d, 3)}</div>
    <div class="mk-pad" style="position:absolute;left:0;right:0;bottom:46px;z-index:3;text-align:center;padding:0 56px"><p class="mk-p" style="margin:0 auto;color:var(--fg)">${esc(d.s)}</p>${btns(d, true)}</div>`, "mk-fb");

  L.menu = (d) => top(`<div class="mk-nav"><div class="mk-brand">${mark()}${esc(d.b)}</div><span class="mk-chip">Close ✕</span></div>
    <div class="mk-pad mk-g" style="flex:1;display:grid;grid-template-columns:1.3fr 1fr;gap:40px;padding:0 56px 30px">
      <div style="display:flex;flex-direction:column;justify-content:center">${["Work", "Studio", "Approach", "Journal", "Contact"].map((x, i) => `<div class="mk-mlink ${i === 1 ? "on" : ""}"><span>0${i + 1}</span><span class="mk-h" style="${fs(6, 38)}">${x}</span>${i === 1 ? `<span class="mk-arrow">→</span>` : ""}</div>`).join("")}</div>
      <div style="display:flex;flex-direction:column;gap:14px">${art(d, d.a, 0, "flex:1;border-radius:16px")}<div class="mk-row" style="justify-content:space-between;font-size:13px"><span>Studio: our space in Lisbon</span><span style="color:var(--mu)">02 / 05</span></div></div></div>
    <div class="mk-pad mk-row" style="padding:0 56px 28px;justify-content:space-between;font-size:13px;color:var(--mu)"><span>Instagram · Vimeo · LinkedIn</span><span>hello@${U.slug(d.b)}.studio</span></div>`, "", "background:var(--sf)");

  L.brutal = (d) => top(`<div class="mk-bt-bar"><span>${esc(d.b)}</span><span>2026-11-29 14:07:31</span><span class="mk-hide-m">INDEX</span><span class="mk-hide-m">INFO</span><span>CONTACT</span></div>
    <div class="mk-g" style="display:grid;grid-template-columns:2fr 1fr;flex:1;border-bottom:2px solid var(--fg);min-height:0">
      <div style="padding:26px;border-right:2px solid var(--fg)"><h1 class="mk-h" style="${fs(8.6, 40)};line-height:.9">${H(d)}</h1><p style="margin-top:22px;max-width:560px;font-size:17px">${esc(d.s)} <a>Read the manifesto</a>.</p></div>
      <div style="display:grid;grid-template-rows:1.2fr 1fr"><div style="border-bottom:2px solid var(--fg);position:relative">${art(d, "shapes", 0, "position:absolute;inset:0;border-radius:0")}</div>
        <div style="padding:18px;font-size:14px;display:flex;flex-direction:column;gap:8px">${["01 — Unlearning the grid", "02 — Default styles", "03 — Anti-hero", "04 — Error states as art"].map((x) => `<a>${x}</a>`).join("")}</div></div></div>
    <div class="mk-marq" style="background:var(--ac);color:#fff;border-top:0"><div class="mk-marquee">${Array(10).fill("<span>NO TEMPLATES</span><span>✱</span><span>NO RULES</span><span>✱</span>").join("")}</div></div>
    <span class="mk-sticker" style="left:58%;top:24%;background:var(--ac2);transform:rotate(-12deg)">NEW!!</span>
    <span class="mk-sticker" style="left:42%;top:70%;background:#ffeb3b;color:#000;transform:rotate(8deg)">v0.9 beta</span>`, "mk-brutal");

  L.micro = (d) => {
    const p = d.pal;
    const tiles = [
      `<b>Toggle</b><div class="mk-tog on"><i></i></div><div class="mk-tog"><i></i></div>`,
      `<b>Button · pressed</b><span class="mk-btn mk-press">Save changes</span>`,
      `<b>Slider</b><div class="mk-slider"><i style="width:64%"></i><b style="left:64%"></b></div><div style="font-size:13px;color:var(--mu)">Volume 64%</div>`,
      `<b>Checkbox</b>${["Email", "Push", "SMS"].map((x, i) => `<div class="mk-check sm"><i class="${i < 2 ? "" : "off"}"></i>${x}</div>`).join("")}`,
      `<b>Like</b><div class="mk-like"><span>♥</span>${[0, 1, 2, 3, 4, 5].map((i) => `<i style="transform:rotate(${i * 60}deg) translateY(-34px)"></i>`).join("")}</div>`,
      `<b>Progress</b><div style="display:flex;justify-content:center">${AR.Art.donut(p, 76, 110)}</div>`,
      `<b>Segmented</b><div class="mk-seg"><i>Day</i><i class="on">Week</i><i>Month</i></div>`,
      `<b>Stepper</b><div class="mk-stepper"><i>−</i><b>3</b><i>+</i></div><div class="mk-toast">Added to cart ✓</div>`,
    ];
    return top(`${nav(d, { links: ["Components", "Patterns", "Docs", "Changelog"] })}
      <div class="mk-pad" style="padding:14px 56px 0;text-align:center"><h1 class="mk-h" style="${fs(4.8, 32)}">${H(d)}</h1><p class="mk-p" style="margin:14px auto 0">${esc(d.s)}</p></div>
      <div class="mk-pad mk-g2" style="display:grid;grid-template-columns:repeat(4,1fr);grid-template-rows:repeat(2,1fr);gap:16px;padding:32px 56px 46px;flex:1;min-height:0">${tiles.map((t) => `<div class="mk-card mk-mt">${t}</div>`).join("")}</div>`);
  };

  L.kanban = (d) => {
    const crm = d.c === "dashboard";
    const cols = crm ? ["Lead", "Qualified", "Proposal", "Won"] : ["Backlog", "Todo", "In progress", "Done"];
    const cards = crm
      ? [["Northwind", "€48,000"], ["Kitestring", "€12,500"], ["Polar Labs", "€86,000"], ["Monarch", "€21,000"], ["Fieldnote", "€9,800"], ["Acme Corp", "€140,000"], ["Vela", "€33,000"], ["Orbit", "€64,000"]]
      : [["TRK-142", "Rate limit on public API"], ["TRK-138", "Dark mode for settings"], ["TRK-151", "Migrate jobs to queue"], ["TRK-129", "Onboarding checklist"], ["TRK-155", "Fix flaky e2e test"], ["TRK-117", "Audit log export"], ["TRK-160", "Keyboard shortcuts help"], ["TRK-101", "SSO for enterprise"]];
    const p = d.pal;
    const tagc = [p.ac, p.ac2, U.mix(p.ac, "#22c55e", 0.5), U.mix(p.ac2, "#ef4444", 0.4)];
    return top(`<div class="mk-g" style="display:grid;grid-template-columns:230px 1fr;height:100%">
      <div class="mk-side mk-hide-m" style="padding:20px 14px"><div class="mk-brand" style="font-size:18px;padding:0 8px 16px">${mark()}${esc(d.b)}</div>
        ${(crm ? ["Pipeline", "Contacts", "Companies", "Activities", "Reports"] : ["Inbox", "My issues", "Views", "Roadmap", "Cycles"]).map((x, i) => `<div class="mk-si ${i === 0 ? "on" : ""}"><i></i>${x}<span class="mk-kbd" style="margin-left:auto">G ${"IMVRC"[i]}</span></div>`).join("")}
        <div class="mk-eyebrow" style="margin:20px 8px 8px">Teams</div>${["Engineering", "Design", "Growth"].map((x, i) => `<div class="mk-si"><i style="background:${tagc[i]}"></i>${x}</div>`).join("")}</div>
      <div class="mk-pad" style="display:flex;flex-direction:column;min-width:0;padding:20px 28px">
        <div class="mk-row" style="justify-content:space-between;align-items:center"><div><h1 class="mk-h" style="font-size:26px">${esc(plain(d.h))}</h1><div style="color:var(--mu);font-size:14px">${esc(d.s)}</div></div><div class="mk-row" style="align-items:center">${avatars(d, 4)}<span class="mk-chip">Filter</span>${btn("+ New", "sm")}</div></div>
        <div style="display:grid;grid-template-columns:repeat(4,minmax(230px,1fr));gap:14px;margin-top:18px;flex:1;min-height:0;overflow:hidden">
          ${cols.map((c, ci) => `<div class="mk-col"><div class="mk-row" style="justify-content:space-between;font-size:13px;padding:2px 4px 10px"><b><i class="mk-dot" style="background:${tagc[ci]}"></i> ${c}</b><span style="color:var(--mu)">${crm ? ["€114k", "€96k", "€226k", "€84k"][ci] : 2 + ci}</span></div>
            ${cards.slice(ci * 2, ci * 2 + 2).concat(ci === 1 ? [cards[(ci + 5) % 8]] : []).map(([a, b], k) => `<div class="mk-kc" style="--kc:${tagc[(ci + k) % 4]}"><div style="font-size:12px;color:var(--mu)">${crm ? "Deal" : a}</div><b style="font-size:14px">${crm ? a : b}</b><div class="mk-row" style="justify-content:space-between;align-items:center;margin-top:10px"><span class="mk-pill" style="--pc:var(--kc)">${crm ? b : ["High", "Medium", "Low"][(k + ci) % 3]}</span>${avatars(d, 1)}</div></div>`).join("")}</div>`).join("")}
        </div></div></div>`, "mk-appui");
  };

  L.cardHero = (d) => {
    const cc = (cls, style) => `<div class="mk-ccard ${cls}" style="${style}"><div class="mk-row" style="justify-content:space-between"><b class="d">${esc(d.b)}</b><span style="font-size:13px;opacity:.8">WORLD</span></div><i class="mk-chipi"></i><div class="mk-ccnum">•••• •••• •••• 4821</div><div class="mk-row" style="justify-content:space-between;font-size:12px;opacity:.8"><span>ALEX MORGAN</span><span>09 / 30</span></div><i class="mk-sheen"></i></div>`;
    return top(`${glow(d, "75% 50%")}${nav(d)}<div class="mk-g" style="flex:1;display:grid;grid-template-columns:1fr 1fr;align-items:center">
      <div class="mk-pad" style="padding:0 0 40px 56px"><span class="mk-eyebrow">${eye(d)}</span><h1 class="mk-h" style="${fs(5.2, 34)};margin-top:18px">${H(d)}</h1><p class="mk-p" style="margin-top:18px">${esc(d.s)}</p>${btns(d)}
        <div class="mk-row" style="margin-top:44px;gap:40px">${[["3%", "back abroad"], ["1,400+", "lounges"], ["€0", "FX fees"]].map(([n, l]) => `<div><div class="mk-kpi d">${n}</div><div class="mk-eyebrow">${l}</div></div>`).join("")}</div></div>
      <div style="position:relative;height:100%;min-height:400px;perspective:1200px">${cc("alt", "top:14%;left:30%;transform:rotateY(-24deg) rotateX(14deg) rotateZ(-4deg)")}${cc("", "top:34%;left:10%;transform:rotateY(-18deg) rotateX(10deg) rotateZ(-10deg)")}</div></div>`);
  };

  const LABV = { Location: "Marbella, Spain", Price: "€2M – €5M", Type: "Villa", City: "Lisbon", "Move-in": "Jan 2027", Budget: "€1,800 / mo", Where: "Kyoto, Japan", When: "12–19 Apr", Who: "2 adults" };
  L.listing = (d) => {
    const lab = d.lab || ["Location", "Price", "Type"];
    const ks = d.a === "coast" ? ["coast", "landscape", "city"] : d.a === "interior" ? ["interior", "arch", "interior"] : ["arch", "interior", "arch"];
    const ttl = d.c === "travel" ? ["Kyoto, Japan", "Dolomites, Italy", "Lisbon, Portugal"] : d.a === "interior" ? ["Bright 2-bed in Alfama", "Loft with terrace", "Studio near park"] : ["Villa Serena", "Casa del Mar", "The Glass House"];
    const pr = d.c === "travel" ? ["from €640", "from €820", "from €390"] : d.a === "interior" ? ["€1,650 / mo", "€2,300 / mo", "€980 / mo"] : ["€4,850,000", "€3,200,000", "€6,400,000"];
    return top(`${nav(d)}<div class="mk-pad" style="padding:0 56px;position:relative">
      <div class="mk-art" style="height:430px;border-radius:28px">${ART(d.a, d)}<div class="mk-shade dk"></div>
        <div style="position:absolute;left:40px;bottom:76px;max-width:720px;z-index:2;color:#fff"><h1 class="mk-h" style="${fs(5, 34)}">${H(d)}</h1><p style="opacity:.88;margin-top:14px;font-size:18px">${esc(d.s)}</p></div></div>
      <div class="mk-searchbar">${lab.map((l) => `<div><span class="mk-eyebrow">${l}</span><b>${LABV[l] || "Any"}</b></div>`).join("")}${btn("Search")}</div></div>
      <div class="mk-pad mk-g" style="display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding:64px 56px 0">${ks.map((k, i) => `<div>${art(d, k, i + 3, "height:200px;border-radius:16px")}<div class="mk-row" style="justify-content:space-between;margin-top:12px"><b>${ttl[i]}</b><span style="color:var(--ac)">♥</span></div><div style="color:var(--mu);font-size:14px">${d.c === "travel" ? "7 nights · flight + stay" : "4 bd · 3 ba · 320 m²"}</div><b style="display:block;margin-top:4px">${pr[i]}</b></div>`).join("")}</div>`);
  };

  L.restaurant = (d) => {
    const menu = d.v === 2 ? [["Shakshuka", "€12"], ["Ricotta pancakes", "€11"], ["Avocado sourdough", "€10"], ["Flat white", "€3.6"]] : [["Oyster, cucumber, dill", "—"], ["Turbot, brown butter", "—"], ["Lamb, wild garlic", "—"], ["Tasting menu · 9 courses", "€195"]];
    return top(`<div class="mk-g" style="display:grid;grid-template-columns:1fr 1fr;height:100%">
      <div style="position:relative;min-height:380px">${art(d, d.a, 0, "position:absolute;inset:0;border-radius:0")}<span class="mk-chip mk-gl" style="position:absolute;left:24px;bottom:24px">${d.v === 2 ? "Open daily 8:00–16:00" : "Tasting menu · 9 courses"}</span></div>
      <div style="display:flex;flex-direction:column">
        ${nav(d, { links: d.v === 2 ? ["Menu", "Visit", "Catering"] : ["Menu", "Wine", "Private dining"], cta: d.v === 2 ? "Order ahead" : "Reserve", style: "padding:26px 56px 26px 48px" })}
        <div class="mk-pad" style="flex:1;display:flex;flex-direction:column;justify-content:center;padding:0 56px 44px 48px">
          <span class="mk-eyebrow">${eye(d)}</span><h1 class="mk-h" style="${fs(4.8, 34)};margin-top:16px">${H(d)}</h1><p class="mk-p" style="margin-top:16px">${esc(d.s)}</p>
          <div class="mk-resv">${(d.v === 2 ? [["Pickup", "Today"], ["Time", "10:30"], ["Items", "3"]] : [["Date", "Fri 4 Dec"], ["Guests", "2"], ["Time", "20:00"]]).map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join("")}${btn(d.v === 2 ? "Order" : "Book")}</div>
          <div style="margin-top:28px">${menu.map(([a, b]) => `<div class="mk-menu"><span>${a}</span><i></i><b>${b}</b></div>`).join("")}</div></div></div></div>`);
  };

  /* ---------------- reference-driven layouts (v2 refresh) ---------------- */

  /* Showroom: centred uppercase statement over a styled room scene carrying price tags. */
  L.showroom = (d) => {
    const tags = [["13%", "52%", "€234"], ["44%", "74%", "€499"], ["66%", "40%", "€199"], ["80%", "66%", "€344"]];
    return top(`${nav(d, { right: icons(), links: ["Shop", "New arrivals", "About us", "Journal", "Contact"] })}
      <div class="mk-pad" style="text-align:center;padding:6px 56px 0;position:relative;z-index:3">
        <h1 class="mk-h mk-caps" style="${fs(5.2, 30)};max-width:900px;margin:0 auto">${H(d)}</h1>
        <div style="margin-top:22px">${btn(cta(d)[0])}</div></div>
      <div style="position:relative;flex:1;min-height:300px;margin-top:-56px">${art(d, d.a, 0, "position:absolute;inset:0;border-radius:0")}
        <div class="mk-scene-fade"></div>
        ${tags.map(([l, t, pr], i) => `<span class="mk-price ${i % 2 ? "mk-float2" : "mk-float"}" style="left:${l};top:${t}">${pr}</span>`).join("")}</div>`);
  };

  /* Boutique: utility bar, centred wordmark, nav row, full-bleed campaign photo, tagged product row. */
  L.boutique = (d) => {
    const tags = ["New in", "Back in stock", "Bestseller", "New in"];
    const sub = ["Undyed merino · Porto", "Recycled wool blend", "Vegetable-tanned leather", "Suede · hand-finished"];
    return top(`<div class="mk-pad mk-row" style="justify-content:space-between;align-items:center;padding:16px 56px 4px;font-size:12px;letter-spacing:.06em"><span style="color:var(--mu)">EN | €</span><b class="d" style="font-size:24px;letter-spacing:.06em;font-weight:400">${esc(d.b)}</b><span class="mk-row" style="gap:10px">${icons()}</span></div>
      <div class="mk-bq-nav mk-hide-m">${["New in", "Clothing", "Knitwear", "Outerwear", "Accessories", "Journal", "Stores"].map((x) => `<span>${x}</span>`).join("")}</div>
      <div class="mk-bq-hero" style="position:relative;height:410px;flex:none">${art(d, d.a, 0, "position:absolute;inset:0;border-radius:0")}<div class="mk-shade dk" style="opacity:.75"></div>
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;z-index:2;--ac:#fff;color:#fff"><span class="mk-eyebrow" style="color:rgba(255,255,255,.85)">${eye(d)}</span><h1 class="mk-h" style="${fs(5, 34)};margin-top:10px">${H(d)}</h1><span class="mk-sqbtn">${esc(cta(d)[0])}</span></div></div>
      <div class="mk-pad" style="padding:24px 56px 0"><div class="mk-row" style="justify-content:space-between;align-items:center"><b class="mk-caps" style="font-size:19px;letter-spacing:.02em">Made slowly, made in Portugal</b><span class="mk-row" style="gap:8px"><span class="mk-arrowbtn">‹</span><span class="mk-arrowbtn">›</span></span></div>
        <div class="mk-g4" style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:16px">${[0, 1, 2, 3].map((i) => `<div><div class="mk-prod mk-bq">${ART(d.a, d, 20 + i, { bare: true })}<span class="mk-bqtag">${tags[i]}</span><span class="mk-bqheart">♡</span></div>
          <div style="font-size:13px;margin-top:10px">${esc(photoName(d, 1 + i, (productNames[d.a] || productNames.abstract)[i]))}</div><div style="font-size:12px;color:var(--mu)">${sub[i]}</div><div style="font-size:13px;margin-top:2px">${prices[(i + d.idx) % 6]}</div></div>`).join("")}</div></div>`);
  };

  /* Panel: rounded gradient hero panel with an app window rising out of it. */
  L.panel = (d) => {
    const p = d.pal;
    const side = ["Home", "Campaigns", "Calendar", "Audiences", "Reports"];
    const acts = [["Write copy", "#22c55e"], ["Plan a launch", "#f59e0b"], ["Build audience", "#ec4899"], ["Draft report", p.ac]];
    const rows = [["Spring launch", "Email · Social", "Mar 12", "Live"], ["Webinar series", "Paid · Organic", "Mar 18", "Draft"], ["Partner push", "Social", "Mar 24", "Review"]];
    return top(`${nav(d, { cls: "mk-pillnav", right: `<span class="mk-btn sm mk-arrowcta">${esc(cta(d)[1] === "See how it works" ? "Book a demo" : cta(d)[1])}<i>→</i></span>` })}
      <div class="mk-pad" style="padding:0 40px;flex:1;display:flex;min-height:0">
        <div class="mk-panel">
          <div class="mk-panel-grid"></div>
          <div class="mk-g" style="display:grid;grid-template-columns:1.35fr 1fr;gap:40px;padding:40px 48px 0;position:relative;z-index:2">
            <div><span class="mk-chip mk-panel-chip">✦ Free for 14 days, no card needed</span><h1 class="mk-h" style="${fs(4.6, 32)};margin-top:16px;color:#fff;--ac:${U.mix(p.ac2, "#ffffff", 0.35)}">${H(d)}</h1></div>
            <div style="padding-top:36px"><p style="color:rgba(255,255,255,.84);font-size:16px;line-height:1.5">${esc(d.s)}</p><span class="mk-btn mk-arrowcta inv-w" style="margin-top:20px">${esc(cta(d)[0])}<i>→</i></span></div></div>
          <div class="mk-panel-app mk-hide-m"><div class="mk-panel-tab"><i></i><i></i><i></i></div>
            <div class="mk-panel-win">
              <div class="mk-panel-side"><div class="mk-brand" style="font-size:15px;padding:2px 6px 14px">${mark()}${esc(d.b)}</div>${side.map((x, i) => `<div class="mk-si ${i === 0 ? "on" : ""}"><i></i>${x}</div>`).join("")}</div>
              <div class="mk-panel-main">
                <div class="mk-row" style="gap:8px">${["Ask AI", "Schedule", "New campaign", "Connect apps"].map((x, i) => `<span class="mk-chip ${i === 0 ? "on" : ""}" style="font-size:12px;padding:5px 12px">${x}</span>`).join("")}</div>
                <div style="display:grid;grid-template-columns:1.2fr 1fr;gap:12px;margin-top:14px">
                  <div class="mk-card" style="padding:14px"><b style="font-size:13px">Quick actions</b><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px">${acts.map(([a, c]) => `<span class="mk-qa"><i style="background:${c}"></i>${a}</span>`).join("")}</div></div>
                  <div class="mk-card" style="padding:14px"><div class="mk-row" style="justify-content:space-between"><b style="font-size:13px">Pipeline</b><span class="mk-delta">+18%</span></div><div style="height:74px;margin-top:8px">${AR.Art.spark(p, d.seed, 300, 80, true)}</div></div></div>
                <div class="mk-card" style="padding:8px 14px;margin-top:12px">${rows.map(([a, b, c, s]) => `<div class="mk-tr" style="font-size:12.5px"><b style="font-weight:600">${a}</b><span style="color:var(--mu)">${b}</span><span style="color:var(--mu)">${c}</span><span class="mk-pill" style="--pc:${s === "Live" ? "#16a34a" : s === "Draft" ? p.ac2 : p.ac}">${s}</span></div>`).join("")}</div>
              </div></div></div>
        </div></div>`);
  };

  /* Bigword: one giant word with a pill-shaped letter, framed by two short lines, coins rising from the fold. */
  L.bigword = (d) => {
    const [pre, word, post] = d.big || ["We build", plain(d.h).split(" ")[0], "for you"];
    const oi = word.toLowerCase().indexOf("o");
    const w = oi < 0 ? esc(word) : `${esc(word.slice(0, oi))}<span class="mk-bw-o"></span>${esc(word.slice(oi + 1))}`;
    const coins = [["5%", "74%", -28, 150, "¥"], ["24%", "84%", 14, 160, "£"], ["63%", "84%", -10, 170, "€"], ["84%", "72%", 32, 140, "$"]];
    return top(`${glow(d, "50% 100%")}${nav(d, { right: `${btn("Log in", "sm gh")}${btn(cta(d)[0], "sm")}` })}
      <div class="mk-pad" style="text-align:center;padding:8px 56px 0;position:relative;z-index:3">
        <span class="mk-chip" style="gap:8px"><b class="mk-upd">⚡ New</b>${esc(eye(d))}</span>
        <div class="mk-h" style="font-size:44px;margin-top:22px;letter-spacing:-.02em">${esc(pre)}</div>
        <div class="mk-bw">${w}</div>
        <div class="mk-h" style="font-size:44px;letter-spacing:-.02em">${esc(post)}</div>
        <p class="mk-p" style="margin:18px auto 0">${esc(d.s)}</p>
        <div style="margin-top:22px">${btn(cta(d)[0] + "  →")}</div></div>
      <div class="mk-coins">${coins.map(([l, t, r, s, c], i) => `<span class="mk-coin ${i % 2 ? "mk-float2" : "mk-float"}" style="left:${l};top:${t};width:${s}px;height:${s}px;--r:${r}deg"><b>${c}</b></span>`).join("")}</div>
      <span class="mk-scrollhint">◉ Scroll for more</span>`);
  };

  /* semicircular tick gauge used by dark dashboards */
  function gauge(p, value) {
    const n = 46, out = [];
    for (let i = 0; i < n; i++) {
      const a = Math.PI + (i / (n - 1)) * Math.PI, on = i / (n - 1) <= value / 100;
      const x1 = 100 + Math.cos(a) * 70, y1 = 100 + Math.sin(a) * 70, x2 = 100 + Math.cos(a) * 88, y2 = 100 + Math.sin(a) * 88;
      out.push(`<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${on ? U.mix(p.ac2, p.ac, i / n) : "rgba(127,127,127,.25)"}" stroke-width="3.2" stroke-linecap="round"/>`);
    }
    return `<svg viewBox="0 0 200 112" width="100%" style="display:block;max-width:260px;margin:0 auto">${out.join("")}<text x="100" y="96" text-anchor="middle" font-size="30" font-weight="700" fill="currentColor">${value}</text><text x="100" y="110" text-anchor="middle" font-size="9" fill="currentColor" opacity=".6">Overall score</text></svg>`;
  }

  /* ---------------- illustrated / exploded layouts (v2 refresh, part 2) ---------------- */

  /* Exploded watch: five metallic components separating along one axis. */
  function watchSVG(d, vertical) {
    const p = d.pal, id = "w" + d.seed;
    const steel = `<linearGradient id="${id}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f5f7"/><stop offset=".28" stop-color="#8b9099"/><stop offset=".5" stop-color="#2a2d33"/><stop offset=".68" stop-color="#d7dae0"/><stop offset="1" stop-color="#4e535c"/></linearGradient>
      <linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${U.mix(p.ac, "#ffffff", 0.35)}"/><stop offset=".45" stop-color="${p.ac}"/><stop offset="1" stop-color="#1a1a1d"/></linearGradient>
      <radialGradient id="${id}d" cx=".4" cy=".35" r=".8"><stop offset="0" stop-color="#2b2f38"/><stop offset="1" stop-color="#07080a"/></radialGradient>`;
    const idx = Array.from({ length: 12 }, (_, i) => { const a = (i / 12) * Math.PI * 2; return `<line x1="${(Math.cos(a) * 46).toFixed(1)}" y1="${(Math.sin(a) * 82).toFixed(1)}" x2="${(Math.cos(a) * 54).toFixed(1)}" y2="${(Math.sin(a) * 96).toFixed(1)}" stroke="#c9ccd2" stroke-width="${i % 3 ? 1.5 : 3}"/>`; }).join("");
    const bez = ["60", "10", "20", "30", "40", "50"].map((t, i) => { const a = (i / 6) * Math.PI * 2 - Math.PI / 2; return `<text x="${(Math.cos(a) * 64).toFixed(1)}" y="${(Math.sin(a) * 112 + 4).toFixed(1)}" font-size="13" text-anchor="middle" fill="#dfe3ea" font-family="Inter" font-weight="600">${t}</text>`; }).join("");
    const links = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2; const x = Math.cos(a) * 118, y = Math.sin(a) * 196; return `<rect x="${(x - 16).toFixed(1)}" y="${(y - 9).toFixed(1)}" width="32" height="18" rx="4" fill="url(#${id}s)" transform="rotate(${((a * 180) / Math.PI + 90).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" opacity="${Math.sin(a) > 0 ? 1 : 0.55}"/>`; }).join("");
    return `<svg viewBox="${vertical ? "0 0 560 1000" : "0 0 1000 560"}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style="display:block;overflow:visible"><defs>${steel}</defs>${vertical ? `<g transform="translate(560 0) rotate(90)">` : "<g>"}
      <g class="mk-xp" style="--dx:-46px" transform="translate(250 280)"><ellipse rx="74" ry="128" fill="none" stroke="url(#${id}s)" stroke-width="26"/><ellipse rx="74" ry="128" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="2"/>${bez}</g>
      <g class="mk-xp" style="--dx:-24px" transform="translate(395 280)"><ellipse rx="62" ry="108" fill="url(#${id}d)" stroke="#3a3e46" stroke-width="2"/>${idx}<line x1="0" y1="0" x2="0" y2="-70" stroke="#e8eaee" stroke-width="3" stroke-linecap="round"/><line x1="0" y1="0" x2="28" y2="30" stroke="${p.ac}" stroke-width="3" stroke-linecap="round"/><circle r="4" fill="#e8eaee"/><text y="-36" font-size="9" text-anchor="middle" fill="#9aa0aa" font-family="Inter" letter-spacing="2">${esc(d.b.split(" ")[0].toUpperCase())}</text></g>
      <g class="mk-xp" style="--dx:0px" transform="translate(560 280)"><ellipse cx="14" rx="82" ry="136" fill="#121316"/><ellipse rx="82" ry="136" fill="url(#${id}w)"/><ellipse rx="60" ry="104" fill="#0b0c0e"/><ellipse cx="-6" cy="-6" rx="40" ry="72" fill="url(#${id}s)" opacity=".55"/><path d="M-82 0 A82 136 0 0 1 0 -136" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/></g>
      <g class="mk-xp" style="--dx:22px" transform="translate(690 300)"><circle r="20" fill="url(#${id}s)"/>${Array.from({ length: 12 }, (_, i) => `<rect x="-2" y="-24" width="4" height="7" rx="1" fill="#c9ccd2" transform="rotate(${i * 30})"/>`).join("")}<circle r="8" fill="#2a2d33"/><rect x="-40" y="-3" width="22" height="6" rx="2" fill="#8b9099"/></g>
      <g class="mk-xp" style="--dx:48px" transform="translate(850 280)">${links}<rect x="104" y="-46" width="14" height="92" rx="5" fill="url(#${id}s)"/></g>
    </g></svg>`;
  }
  L.exploded = (d) => {
    const parts = [["8%", "16%", "Bezel", "Sapphire · 60 clicks"], ["30%", "82%", "Dial", "Grand-feu enamel"], ["50%", "12%", "Case", "904L steel · 40mm"], ["66%", "82%", "Crown", "Screw-down"], ["84%", "16%", "Bracelet", "Three-link, brushed"]];
    return top(`<div class="mk-nav mk-xnav" style="justify-content:center;gap:16px;padding-top:30px"><div class="mk-brand" style="position:absolute;left:56px;font-size:17px">${mark()}${esc(d.b)}</div><span class="mk-chip mk-outline mk-hide-m">← Back</span><span class="mk-roundbtn">❚❚</span><span class="mk-chip mk-outline mk-hide-m" style="position:absolute;right:56px">Configure</span></div>
      <div style="flex:1;position:relative;min-height:0">
        <div class="mk-wh" style="position:absolute;inset:4% 3% 14%">${watchSVG(d)}</div><div class="mk-wv" style="position:absolute;inset:0 8% 2%">${watchSVG(d, true)}</div>
        ${parts.map(([l, t, a, b]) => `<div class="mk-part mk-hide-m" style="left:${l};top:${t}"><b>${a}</b><span>${b}</span></div>`).join("")}
      </div>
      <div class="mk-pad" style="padding:0 56px 34px;display:grid;grid-template-columns:1fr auto 1fr;align-items:end;gap:20px">
        <div><span class="mk-eyebrow">${eye(d)}</span><h1 class="mk-h" style="font-size:30px;margin-top:6px">${H(d)}</h1></div>
        <div class="mk-scrub"><i style="width:62%"></i><b style="left:62%"></b></div>
        <div style="text-align:right;color:var(--mu);font-size:13px" class="mk-hide-m">${esc(d.s)}</div></div>`, "", "background:radial-gradient(60% 55% at 50% 48%, color-mix(in srgb, var(--ac2) 14%, transparent), transparent 70%), var(--bg)");
  };

  /* Floating island: storybook estate map under a starry sky with glowing place markers. */
  function islandSVG(d) {
    const p = d.pal, r = U.rng(d.seed + 5), id = "i" + d.seed;
    const stars = Array.from({ length: 70 }, () => `<circle cx="${(r() * 1280).toFixed(0)}" cy="${(r() * 470).toFixed(0)}" r="${(r() * 1.6 + 0.4).toFixed(1)}" fill="#fff" opacity="${(r() * 0.6 + 0.2).toFixed(2)}"/>`).join("");
    const hills = Array.from({ length: 9 }, (_, i) => `<ellipse cx="${80 + i * 150 + r() * 40}" cy="${640 + r() * 20}" rx="${120 + r() * 80}" ry="${40 + r() * 30}" fill="#a7a98a" opacity=".9"/>`).join("");
    const cypress = Array.from({ length: 14 }, () => { const x = r() * 1280, h = 22 + r() * 26; return `<path d="M${x.toFixed(0)} ${660} q6 ${-h} 0 ${-h * 1.6} q-6 ${h * 0.6} 0 ${h * 1.6}" fill="#6f775c"/>`; }).join("");
    const flower = (x, y0, h, col, kind) => {
      const top = y0 - h, stem = `<path d="M${x} ${y0} C ${x - 10} ${y0 - h * 0.4}, ${x + 12} ${y0 - h * 0.7}, ${x} ${top}" stroke="#6fb7a6" stroke-width="3.5" fill="none"/>`;
      if (kind === 0) return `${stem}<ellipse cx="${x}" cy="${top - 34}" rx="44" ry="50" fill="${col}"/>${Array.from({ length: 16 }, (_, k) => `<circle cx="${x - 26 + (k % 4) * 17}" cy="${top - 62 + Math.floor(k / 4) * 18}" r="2.4" fill="${U.shade(col, -0.3)}"/>`).join("")}`;
      if (kind === 1) return `${stem}<path d="M${x - 40} ${top - 50} q40 -30 80 0 l-14 52 q-26 12 -52 0 z" fill="${col}"/>${[0, 1, 2, 3].map((k) => `<ellipse cx="${x - 30 + k * 20}" cy="${top - 52}" rx="12" ry="16" fill="${U.mix(col, "#ffffff", 0.25)}"/>`).join("")}`;
      return `${stem}${Array.from({ length: 10 }, (_, k) => { const a = (k / 10) * Math.PI * 2; return `<line x1="${x}" y1="${top}" x2="${(x + Math.cos(a) * 26).toFixed(1)}" y2="${(top + Math.sin(a) * 26).toFixed(1)}" stroke="${col}" stroke-width="2"/><circle cx="${(x + Math.cos(a) * 28).toFixed(1)}" cy="${(top + Math.sin(a) * 28).toFixed(1)}" r="4" fill="${col}"/>`; }).join("")}<circle cx="${x}" cy="${top}" r="6" fill="${col}"/>`;
    };
    const blocks = [[-70, -40, 40, 40], [-28, -66, 44, 66], [18, -48, 40, 48], [-50, -86, 30, 34], [0, -110, 34, 54], [44, -30, 30, 30], [-100, -22, 30, 22]];
    return `<svg viewBox="0 0 1280 800" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style="display:block"><defs>
        <linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${U.shade(p.bg, -0.2)}"/><stop offset=".55" stop-color="${p.bg}"/><stop offset=".8" stop-color="${U.mix(p.bg, "#8fb3d9", 0.55)}"/><stop offset="1" stop-color="#c9cdb7"/></linearGradient>
        <linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9e3d6"/><stop offset="1" stop-color="#9c9686"/></linearGradient></defs>
      <rect width="1280" height="800" fill="url(#${id}k)"/>${stars}
      <rect y="630" width="1280" height="170" fill="#b8b99c"/>${hills}${cypress}
      <g class="mk-float" style="transform-box:fill-box">
        <path d="M480 560 Q640 840 790 560 Z" fill="url(#${id}r)"/><path d="M500 575 Q600 700 640 790 Q610 680 520 590 Z" fill="#fff" opacity=".18"/>
        <ellipse cx="640" cy="560" rx="160" ry="44" fill="#a8e06a"/><ellipse cx="640" cy="552" rx="150" ry="38" fill="#c3ec7d"/>
        ${flower(560, 520, 270, U.mix(p.ac2, "#ffffff", 0.1), 0)}${flower(735, 520, 250, "#9fdccc", 1)}${flower(610, 520, 160, "#69c2c9", 2)}${flower(700, 520, 120, "#f0d48a", 2)}${flower(530, 525, 110, "#e8f0f2", 2)}
        <ellipse cx="640" cy="530" rx="118" ry="30" fill="#d9cfbd"/><ellipse cx="640" cy="524" rx="104" ry="24" fill="#c8bda7"/>
        <g transform="translate(640 528)">${blocks.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#e6dcc8" stroke="#bfb39b" stroke-width="1.5"/><rect x="${x + w / 2 - 4}" y="${y + h - 14}" width="8" height="14" rx="4" fill="#8c7f69"/>`).join("")}<path d="M0 -110 l17 -18 l17 18 z" fill="#79b8a8" transform="translate(0 0)"/></g>
        <path d="M540 528 Q640 552 740 528" stroke="#bfb39b" stroke-width="3" fill="none"/>
      </g>
      <g fill="${U.mix(p.ac2, "#ffffff", 0.2)}"><path d="M420 330 q-24 -30 -4 -40 q12 10 4 40 q20 -26 34 -14 q-10 18 -34 14z"/><path d="M965 120 q-30 -34 -6 -46 q14 12 6 46 q24 -30 40 -16 q-12 20 -40 16z"/></g>
    </svg>`;
  }
  L.island = (d) => {
    const spots = [["33%", "33%", "Torre Nord", "22%", "15%"], ["50%", "30%", "Il Giardino", "50%", "28%"], ["70%", "33%", "La Cantina", "78%", "15%"], ["68%", "54%", "Mare Alto", "84%", "45%"], ["33%", "57%", "Belvedere", "16%", "45%"]];
    return top(`<div class="mk-bgart">${islandSVG(d)}</div><div class="mk-shade dk" style="top:auto;height:34%"></div>
      <div class="mk-pad mk-row" style="position:relative;z-index:3;justify-content:space-between;align-items:center;padding:28px 40px;color:#fff"><div class="d" style="font-size:21px;line-height:1;text-align:center;letter-spacing:.04em">${esc(d.b).replace(" delle ", "<br>delle ")}</div><span class="mk-row" style="align-items:center;gap:14px;font-size:12px;letter-spacing:.2em;font-weight:700">MENU<span class="mk-roundbtn lg" style="border-color:var(--ac)">≡</span></span></div>
      ${spots.map(([l, t, n, ml, mt], i) => `<div class="mk-spot" style="--x:${l};--y:${t};--mx:${ml};--my:${mt}"><i style="animation-delay:${i * -0.4}s"></i><span>${n}</span></div>`).join("")}
      <div class="mk-pad" style="position:absolute;left:0;right:0;bottom:26px;z-index:3;display:flex;justify-content:space-between;align-items:flex-end;padding:0 32px;color:#fff">
        <span class="mk-row" style="align-items:center;gap:10px;font-size:11px;letter-spacing:.2em;font-weight:700"><span class="mk-roundbtn" style="border-color:var(--ac);color:var(--ac)">+</span>INFO</span>
        <div style="text-align:center"><h1 class="mk-h" style="font-size:34px;color:#fff">${H(d)}</h1><div style="font-size:13px;opacity:.8;margin-top:4px">${esc(d.s)}</div></div>
        <span style="font-size:11px;opacity:.7" class="mk-hide-m">Sound · Share</span></div>`, "mk-fb");
  };

  /* Road-trip story: layered painted mountains, a pickup from behind, hand-set title, chapter rail. */
  function roadSVG(d) {
    const p = d.pal, r = U.rng(d.seed + 9), id = "r" + d.seed;
    const ridge = (base, amp, n, col, jag) => { let s = `M0 800 L0 ${base}`; for (let i = 0; i <= n; i++) s += ` L${((i / n) * 1280).toFixed(0)} ${(base - r() * amp - (jag ? (i % 2) * amp * 0.4 : 0)).toFixed(0)}`; return `<path d="${s} L1280 800 Z" fill="${col}"/>`; };
    const clouds = Array.from({ length: 6 }, (_, i) => { const x = 60 + i * 220 + r() * 60, y = 380 + r() * 40; return `<g fill="${U.mix("#f6c97a", "#ffffff", 0.2 + r() * 0.3)}"><ellipse cx="${x}" cy="${y}" rx="${70 + r() * 50}" ry="16"/><ellipse cx="${x + 30}" cy="${y - 12}" rx="40" ry="18"/></g>`; }).join("");
    const bush = Array.from({ length: 8 }, () => { const x = r() * 1280; return `<circle cx="${x.toFixed(0)}" cy="${(735 + r() * 40).toFixed(0)}" r="${(14 + r() * 20).toFixed(0)}" fill="${U.mix(p.ac, p.ac2, r())}" opacity=".9"/>`; }).join("");
    return `<svg viewBox="0 0 1280 800" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" style="display:block"><defs>
        <linearGradient id="${id}k" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.bg}"/><stop offset=".45" stop-color="${U.mix(p.bg, "#7fb0a8", 0.55)}"/><stop offset=".6" stop-color="#f3c27a"/></linearGradient></defs>
      <rect width="1280" height="800" fill="url(#${id}k)"/>${clouds}
      ${ridge(470, 70, 9, "#7d8fb0", false)}${ridge(520, 60, 12, "#a88aa0", false)}
      ${ridge(560, 90, 7, U.mix(p.ac2, "#7a2c4a", 0.3), true)}${ridge(600, 70, 10, U.mix(p.ac, "#e9b44c", 0.4), false)}
      ${ridge(650, 60, 8, U.mix(p.ac, "#c45a2a", 0.3), false)}${ridge(700, 40, 6, "#e7a33e", false)}
      <path d="M560 800 L630 560 L650 560 L720 800 Z" fill="#5c5650"/><path d="M638 800 L639 560 L641 560 L642 800 Z" fill="#f6e7b8" opacity=".8"/>
      ${bush}
      <g transform="translate(640 690)">
        <rect x="-74" y="-40" width="148" height="80" rx="14" fill="#2f4a46"/>
        <path d="M-58 -40 Q-58 -96 0 -96 Q58 -96 58 -40 Z" fill="#355550"/>
        <rect x="-36" y="-84" width="72" height="34" rx="9" fill="#1d2b2a"/><rect x="-30" y="-80" width="60" height="26" rx="7" fill="#516f6b" opacity=".6"/>
        <rect x="-90" y="-4" width="180" height="16" rx="5" fill="#25393a"/>
        <circle cx="-62" cy="-14" r="9" fill="${p.ac2}"/><circle cx="62" cy="-14" r="9" fill="${p.ac2}"/>
        <rect x="-16" y="16" width="32" height="12" rx="3" fill="#e7d48a"/>
        <rect x="-82" y="30" width="34" height="44" rx="10" fill="#151c1c"/><rect x="48" y="30" width="34" height="44" rx="10" fill="#151c1c"/>
      </g>
    </svg>`;
  }
  L.roadtrip = (d) => {
    const chapters = ["Leaving the coast", "The salt flats", "Over the pass", "A town with no name", "Home"];
    const title = plain(d.h).toUpperCase().split(" ");
    const r = U.rng(d.seed + 3);
    const word = (w) => `<span style="display:inline-block;white-space:nowrap">${[...w].map((ch) => `<span style="display:inline-block;transform:rotate(${(r() * 8 - 4).toFixed(1)}deg) translateY(${(r() * 6 - 3).toFixed(1)}px)">${esc(ch)}</span>`).join("")}</span>`;
    return top(`<div class="mk-bgart">${roadSVG(d)}</div>
      <div class="mk-nav" style="color:#fff;align-items:flex-start"><div><div class="mk-h" style="font-size:20px;line-height:1;letter-spacing:0">${esc(d.b).replace(" ", "<br>")}</div><div style="font-size:10px;opacity:.75;margin-top:4px">Long-form stories from the open road</div></div>
        <div class="mk-links" style="color:rgba(255,255,255,.75)"><span>Our routes</span><span>Stories</span><span>Field notes</span></div><span class="mk-btn sm" style="border-radius:4px">Support us ▾</span></div>
      <div style="position:relative;z-index:3;text-align:center;color:#fff;padding:0 56px">
        <div style="font-size:15px;font-weight:600">${esc(d.s)}</div>
        <h1 class="mk-h mk-rt-title" style="${fs(8.4, 52)};margin-top:10px">${title.map(word).join(" ")}</h1></div>
      <div class="mk-chap mk-hide-m">${chapters.map((c, i) => `<div class="${i === 0 ? "on" : ""}"><span>${c}</span><i></i></div>`).join("")}</div>
      <div style="position:absolute;left:40px;bottom:30px;z-index:3;color:#fff;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase">↓&nbsp; Scroll to read</div>
      <span class="mk-sound mk-hide-m"><i>♫</i>Sound on</span>`, "mk-fb");
  };

  L.canvas = (d) => {
    const lp = { bg: "#ffffff", sf: "#f3f4f6", fg: "#111111", ac: d.pal.ac, ac2: d.pal.ac2 };
    return top(`<div class="mk-tb"><span class="mk-mark"></span>${["▢", "◯", "T", "✎", "⌗"].map((x, i) => `<i class="${i === 0 ? "on" : ""}">${x}</i>`).join("")}<span style="flex:1;text-align:center;font-size:13px">${esc(d.b)} / <b>${esc(plain(d.h))}</b></span>${avatars(d, 3)}${btn("Share", "sm")}</div>
      <div class="mk-g" style="flex:1;display:grid;grid-template-columns:220px 1fr 250px;min-height:0">
        <div class="mk-side mk-hide-m" style="padding:14px"><div class="mk-eyebrow" style="margin-bottom:10px">Layers</div>${[["Desktop — 1440", 0], ["Nav", 1], ["Hero", 1], ["Headline", 2], ["Image", 2], ["CTA", 2], ["Features", 1], ["Footer", 1]].map(([n, l], i) => `<div class="mk-si ${i === 2 ? "on" : ""}" style="padding-left:${10 + l * 14}px"><i></i>${n}</div>`).join("")}</div>
        <div class="mk-canvas"><div class="mk-frame-l">Desktop — 1440</div>
          <div class="mk-board"><div style="height:16px;display:flex;gap:6px;align-items:center"><i style="width:40px;height:8px;background:${lp.fg};border-radius:4px"></i><span style="flex:1"></span>${[0, 1, 2].map(() => `<i style="width:26px;height:6px;background:#ccc;border-radius:3px"></i>`).join("")}</div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;margin-top:20px;flex:1"><div class="mk-sel"><i style="height:16px;width:90%;background:${lp.fg};border-radius:4px"></i><i style="height:16px;width:70%;background:${lp.fg};border-radius:4px;margin-top:8px"></i><i style="height:8px;width:80%;background:#bbb;border-radius:4px;margin-top:14px"></i><i style="height:22px;width:90px;background:${lp.ac};border-radius:11px;margin-top:16px"></i><b class="h1"></b><b class="h2"></b><b class="h3"></b><b class="h4"></b></div>
            <div style="border-radius:10px;overflow:hidden;position:relative">${AR.Art.svg("blob", lp, d.seed)}</div></div></div>
          <span class="mk-cur" style="left:60%;top:38%;--cc:${d.pal.ac2}">Mia</span><span class="mk-cur" style="left:30%;top:72%;--cc:#22c55e">Jon</span></div>
        <div class="mk-side mk-hide-m" style="padding:14px;border-left:1px solid var(--ln);border-right:0"><div class="mk-eyebrow">Design</div><div class="mk-props">${["W 560", "H 320", "X 120", "Y 96"].map((x) => `<i>${x}</i>`).join("")}</div>
          <div class="mk-eyebrow" style="margin-top:18px">Fill</div><div class="mk-row" style="margin-top:8px;align-items:center;gap:8px;font-size:13px"><i style="width:18px;height:18px;border-radius:4px;background:${d.pal.ac}"></i>${d.pal.ac.toUpperCase()}</div>
          <div class="mk-eyebrow" style="margin-top:18px">Text</div><div style="font-size:13px;margin-top:8px">Inter · Bold · 64/64</div><div class="mk-eyebrow" style="margin-top:18px">Auto layout</div><div class="mk-props">${["↓ 24", "▢ 32"].map((x) => `<i>${x}</i>`).join("")}</div></div>
      </div>`, "mk-appui");
  };

  L.docs = (d) => top(`<div class="mk-g" style="display:grid;grid-template-columns:250px 1fr;height:100%">
    <div class="mk-side mk-hide-m" style="padding:16px 12px"><div class="mk-brand" style="font-size:16px;padding:0 8px 14px">${mark()}${esc(d.b)}</div><div class="mk-input" style="margin:0 6px 14px">Search</div>
      ${[["Getting started", 0], ["Product", 0], ["Roadmap 2027", 1], ["Specs", 1], ["Research", 1], ["Engineering", 0], ["Meeting notes", 0], ["Team wiki", 0]].map(([n, l], i) => `<div class="mk-si ${i === 2 ? "on" : ""}" style="padding-left:${10 + l * 16}px">▸ ${n}</div>`).join("")}</div>
    <div style="display:flex;flex-direction:column;min-width:0">
      <div class="mk-pad mk-row" style="justify-content:space-between;align-items:center;padding:14px 32px;font-size:13px;color:var(--mu)"><span>Product / Planning / Roadmap 2027</span><span class="mk-row" style="align-items:center;gap:10px">${avatars(d, 3)} Share</span></div>
      <div class="mk-pad" style="max-width:780px;margin:0 auto;padding:16px 40px;width:100%">
        ${art(d, "blob", 1, "height:110px;border-radius:10px")}
        <h1 class="mk-h" style="${fs(3.4, 28)};margin-top:24px">${H(d)}</h1><div style="font-size:13px;color:var(--mu);margin-top:6px">${esc(d.s)}</div>
        <div style="margin-top:20px;display:flex;flex-direction:column;gap:8px">${lines(3)}</div>
        <div class="mk-callout"><b>Goal</b>: ship collaborative editing to all workspaces by end of Q2, without regressions in load time.</div>
        <div class="mk-h" style="font-size:22px;margin-top:22px">Milestones</div>
        ${["Real-time cursors", "Offline drafts", "Comments v2", "Version history"].map((x, i) => `<div class="mk-check sm" style="margin-top:10px"><i class="${i < 2 ? "" : "off"}"></i><span style="${i < 2 ? "text-decoration:line-through;color:var(--mu)" : ""}">${x}</span></div>`).join("")}
      </div></div></div>`, "mk-appui");

  /* ---------------- full-page sections ---------------- */
  const SEC = {};
  SEC.logos = (d) => `<section class="mk-sec mk-logo-sec"><div class="mk-eyebrow" style="text-align:center">Trusted by teams at</div><div class="mk-logos big">${["Northwind", "Kitestring", "Polar", "Monarch", "Fieldnote", "Acme Labs"].map((x, i) => `<span style="font-weight:${[800, 500, 700, 400, 600, 900][i]};${i % 2 ? "font-style:italic" : ""}">${x}</span>`).join("")}</div></section>`;
  SEC.features = (d) => `<section class="mk-sec"><span class="mk-eyebrow">Why ${esc(d.b)}</span><h2 class="mk-h" style="${fs(4, 30)};margin-top:14px;max-width:760px">Designed around what matters most</h2>
    <div class="mk-g" style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:44px">${copy(d).f.map(([t, x], i) => `<div class="mk-card" style="padding:28px"><i class="mk-fi" style="background:${[d.pal.ac, d.pal.ac2, U.mix(d.pal.ac, d.pal.ac2, 0.5)][i]}"></i><h3 class="mk-h" style="font-size:24px;margin-top:22px">${esc(t)}</h3><p style="color:var(--mu);margin-top:10px">${esc(x)}</p></div>`).join("")}</div></section>`;
  SEC.split = (d) => `<section class="mk-sec mk-g" style="display:grid;grid-template-columns:1fr 1fr;gap:56px;align-items:center">${art(d, d.l === "store" || d.c === "ecommerce" ? "interior" : d.a && !AR.Art.bareable.includes(d.a) ? d.a : "blob", 11, "height:440px;border-radius:24px")}
    <div><span class="mk-eyebrow">${esc(copy(d).f[1][0])}</span><h2 class="mk-h" style="${fs(3.8, 28)};margin-top:14px">${esc(copy(d).f[1][1])}</h2><p class="mk-p" style="margin-top:18px">${esc(d.d)}</p>
    <div style="margin-top:26px;display:flex;flex-direction:column;gap:12px">${copy(d).f.map(([t]) => `<div class="mk-check"><i></i>${esc(t)}</div>`).join("")}</div></div></section>`;
  SEC.stats = (d) => `<section class="mk-sec" style="background:var(--sf)"><div class="mk-g" style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;text-align:center">${kpis(d).map(([n, l]) => `<div><div class="mk-h" style="${fs(6, 44)}">${esc(n)}</div><div style="color:var(--mu);margin-top:6px">${esc(l)}</div></div>`).join("")}</div></section>`;
  SEC.testimonial = (d) => { const q = copy(d).q; return `<section class="mk-sec" style="text-align:center"><div class="mk-h" style="${fs(3.6, 26)};max-width:980px;margin:0 auto;line-height:1.15">“${esc(q[0])}”</div><div class="mk-row" style="justify-content:center;align-items:center;margin-top:28px;gap:12px">${avatars(d, 1)}<span><b>${esc(q[1])}</b> · <span style="color:var(--mu)">${esc(q[2])}</span></span></div></section>`; };
  SEC.pricing = (d) => `<section class="mk-sec" style="background:var(--sf)"><h2 class="mk-h" style="${fs(4, 30)};text-align:center">Simple, honest pricing</h2>
    <div class="mk-g" style="display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:44px">${[["Starter", "€0", ["1 workspace", "Basic reports", "Community support"]], ["Pro", "€24", ["Unlimited workspaces", "Automations", "Priority support"]], ["Enterprise", "Custom", ["SSO & audit log", "Dedicated CSM", "99.99% SLA"]]].map(([n, pr, fe], i) => `<div class="mk-card ${i === 1 ? "mk-hl" : ""}" style="padding:30px"><b>${n}</b><div class="mk-h" style="font-size:46px;margin-top:12px">${pr}<small style="font-size:15px;color:var(--mu)">${i < 2 ? " / mo" : ""}</small></div>${fe.map((x) => `<div class="mk-check sm" style="margin-top:12px"><i></i>${x}</div>`).join("")}<span class="mk-btn ${i === 1 ? "" : "gh"}" style="width:100%;justify-content:center;margin-top:24px">Choose ${n}</span></div>`).join("")}</div></section>`;
  SEC.gallery = (d) => `<section class="mk-sec"><div class="mk-row" style="justify-content:space-between;align-items:baseline"><h2 class="mk-h" style="${fs(3.6, 28)}">${d.c === "portfolio" || d.c === "architecture" ? "Selected projects" : "Gallery"}</h2><span style="color:var(--mu)">View all →</span></div>
    <div class="mk-g" style="display:grid;grid-template-columns:1.4fr 1fr 1fr;gap:18px;margin-top:30px">${[d.a && !AR.Art.bareable.includes(d.a) ? d.a : "landscape", "arch", "abstract"].map((k, i) => `<div>${art(d, k, 30 + i, "height:340px;border-radius:14px")}<div class="mk-row" style="justify-content:space-between;margin-top:12px"><b>${["Chapter one", "In the studio", "Field notes"][i]}</b><span style="color:var(--mu)">202${4 + i}</span></div></div>`).join("")}</div></section>`;
  SEC.products = (d) => `<section class="mk-sec"><div class="mk-row" style="justify-content:space-between;align-items:baseline"><h2 class="mk-h" style="${fs(3.4, 28)}">Bestsellers</h2><span style="color:var(--mu)">Shop all →</span></div><div class="mk-g4" style="display:grid;grid-template-columns:repeat(4,1fr);gap:16px;margin-top:26px">${products(d, 4)}</div></section>`;
  SEC.steps = (d) => `<section class="mk-sec" style="background:var(--sf)"><h2 class="mk-h" style="${fs(4, 30)};text-align:center">How it works</h2><div class="mk-g" style="display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:44px">${copy(d).f.map(([t, x], i) => `<div><div class="mk-h" style="font-size:64px;color:var(--ac)">0${i + 1}</div><h3 class="mk-h" style="font-size:24px;margin-top:8px">${esc(t)}</h3><p style="color:var(--mu);margin-top:8px">${esc(x)}</p></div>`).join("")}</div></section>`;
  SEC.cta = (d) => `<section class="mk-sec"><div class="mk-cta"><h2 class="mk-h" style="${fs(4.4, 30)};max-width:760px">Ready when you are.</h2><p style="margin-top:14px;opacity:.85;max-width:520px">${esc(d.s)}</p><div style="margin-top:28px">${btn(cta(d)[0], "inv")}</div></div></section>`;
  SEC.footer = (d) => `<footer class="mk-sec mk-foot"><div class="mk-g" style="display:grid;grid-template-columns:2fr 1fr 1fr 1fr;gap:30px"><div><div class="mk-brand">${mark()}${esc(d.b)}</div><p style="color:var(--mu);margin-top:12px;max-width:320px;font-size:14px">${esc(d.s)}</p></div>
    ${[["Product", ["Overview", "Features", "Pricing"]], ["Company", ["About", "Careers", "Press"]], ["Legal", ["Privacy", "Terms", "Cookies"]]].map(([h, l]) => `<div><b style="font-size:14px">${h}</b>${l.map((x) => `<div style="color:var(--mu);font-size:14px;margin-top:10px">${x}</div>`).join("")}</div>`).join("")}</div>
    <div style="margin-top:48px;padding-top:20px;border-top:1px solid var(--ln);display:flex;justify-content:space-between;font-size:13px;color:var(--mu)"><span>© 2026 ${esc(d.b)}</span><span>Made with care</span></div></footer>`;

  const FAM = {
    marketing: ["logos", "features", "split", "stats", "testimonial", "cta", "footer"],
    saas: ["logos", "features", "split", "pricing", "testimonial", "cta", "footer"],
    portfolio: ["gallery", "split", "testimonial", "footer"],
    store: ["products", "split", "testimonial", "footer"],
    app: ["features", "steps", "testimonial", "cta", "footer"],
    appui: ["features", "cta", "footer"],
    editorial: ["gallery", "split", "cta", "footer"],
    venue: ["gallery", "split", "testimonial", "cta", "footer"],
  };
  const LFAM = {
    centered: "saas", panel: "saas", bigword: "marketing", bento: "saas", orbit: "saas", chat: "saas", generator: "saas", directory: "marketing",
    portfolio: "portfolio", list: "portfolio", cursor: "portfolio", masonry: "portfolio", horizontal: "portfolio", menu: "portfolio", brutal: "portfolio", minimal: "portfolio",
    store: "store", showroom: "store", exploded: "store", island: "venue", roadtrip: "editorial", boutique: "store", pdp: "store", catalog: "store", configurator: "store",
    app: "app", dashboard: "appui", kanban: "appui", canvas: "appui", docs: "appui",
    editorial: "editorial", restaurant: "venue", listing: "venue", parallax: "venue",
  };
  function sectionsFor(d) {
    if (d.l === "chat" && d.mode === "app") return FAM.appui;
    if (d.c === "travel" || d.c === "realestate" || d.c === "restaurant") return FAM.venue;
    return FAM[LFAM[d.l] || "marketing"];
  }

  /* ---------------- render + mount ---------------- */
  function vars(d) {
    const p = d.pal, f = d.font;
    const fam = (n) => `'${n}', ${SERIF.includes(n) ? "Georgia, serif" : n === "JetBrains Mono" ? "ui-monospace, monospace" : "system-ui, sans-serif"}`;
    return `--bg:${p.bg};--sf:${p.sf};--fg:${p.fg};--ac:${p.ac};--ac2:${p.ac2};--on:${U.onColor(p.ac)};--on2:${U.onColor(p.ac2)};--fd:${fam(f.d)};--fb:${fam(f.b)};--dw:${f.dw};--em:${f.it ? "italic" : "normal"}`;
  }
  function html(d, o = {}) {
    const fn = L[d.l] || L.centered;
    const body = fn(d) + (o.full ? sectionsFor(d).map((s) => SEC[s](d)).join("") : "");
    return `<div class="mk mk-l-${d.l} ${d.theme === "dark" ? "is-dark" : ""}" style="${vars(d)}">${body}</div>`;
  }

  const fits = new WeakMap();
  const ro = "ResizeObserver" in window ? new ResizeObserver((es) => es.forEach((e) => fits.get(e.target)?.())) : null;

  function mount(el, d, mode = "card") {
    const W = mode === "mobile" ? 390 : 1280;
    el.dataset.mode = mode;
    el.dataset.mounted = "1";
    el.innerHTML = `<div class="mk-scale" style="width:${W}px">${html(d, { full: mode !== "card" })}</div>`;
    const sc = el.firstElementChild;
    const fit = () => {
      const w = el.clientWidth;
      if (!w) return;
      const k = w / W;
      sc.style.transform = `scale(${k})`;
      if (mode !== "card") el.style.height = Math.ceil(sc.offsetHeight * k) + "px";
    };
    fits.set(el, fit);
    fit();
    ro?.observe(el);
    if (mode !== "card" && document.fonts) document.fonts.ready.then(fit);
  }

  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((es) => es.forEach((e) => {
        if (e.isIntersecting) {
          io.unobserve(e.target);
          const d = AR.designMap[e.target.dataset.mk];
          if (d) mount(e.target, d, e.target.dataset.mkMode || "card");
        }
      }), { rootMargin: "400px 0px" })
    : null;

  function lazy(root = document) {
    root.querySelectorAll("[data-mk]:not([data-mounted])").forEach((el) => {
      if (io) io.observe(el);
      else { const d = AR.designMap[el.dataset.mk]; if (d) mount(el, d, el.dataset.mkMode || "card"); }
    });
  }

  AR.Mockup = { html, mount, lazy, sectionsFor, layouts: Object.keys(L) };
})(window.AR);
