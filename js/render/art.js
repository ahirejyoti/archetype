/* Archetype — procedural SVG art engine (namespace: AR.Art)
   Every image in the library is generated here from a design's palette and seed,
   so no third-party photography or screenshots are used. */
(function (AR) {
  "use strict";
  const U = AR.U;
  let uid = 0;
  const f1 = (n) => Math.round(n * 10) / 10;

  const stops = (arr) =>
    arr.map(([o, c, op]) => `<stop offset="${o}" stop-color="${c}"${op != null ? ` stop-opacity="${op}"` : ""}/>`).join("");
  const lg = (id, arr, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops(arr)}</linearGradient>`;
  const rg = (id, arr, cx = 0.5, cy = 0.5, r = 0.5) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(arr)}</radialGradient>`;
  const blur = (id, sd) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`;
  const grain = (id) =>
    `<filter id="${id}"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>`;

  /* darker / lighter of the palette's background and text */
  const inkOf = (p) => (U.lum(p.bg) < U.lum(p.fg) ? p.bg : p.fg);
  const paperOf = (p) => (U.lum(p.bg) < U.lum(p.fg) ? p.fg : p.bg);
  const isDark = (p) => U.lum(p.bg) < 0.25;

  function ridge(base, amp, n, r, w = 400, h = 300) {
    let d = `M0 ${h} L0 ${f1(base - amp * r() * 0.4)}`;
    for (let i = 1; i <= n; i++) {
      const x = (i / n) * w;
      const peak = i % 2 === 1;
      const y = base - amp * (peak ? 0.55 + r() * 0.45 : 0.1 + r() * 0.3);
      const cx = x - w / n / 2;
      d += ` Q${f1(cx)} ${f1(y - (peak ? amp * 0.15 : 0))} ${f1(x)} ${f1(y)}`;
    }
    return d + ` L${w} ${h} Z`;
  }

  /* ---------------- art kinds ---------------- */
  const K = {};

  K.landscape = (p, r, id) => {
    const skyT = U.mix(inkOf(p), p.ac2, 0.35), skyB = U.mix(p.ac, "#ffffff", 0.3);
    const sun = U.mix(p.ac, "#ffffff", 0.55);
    const ink = inkOf(p);
    const L = [U.mix(p.ac2, skyB, 0.35), U.mix(p.ac2, ink, 0.35), U.mix(p.ac2, ink, 0.6), U.mix(ink, p.ac2, 0.12)];
    return {
      defs: lg(id + "s", [[0, skyT], [1, skyB]]) + blur(id + "b", 6),
      body: `<rect width="400" height="300" fill="url(#${id}s)"/>
        <circle cx="${f1(120 + r() * 160)}" cy="${f1(95 + r() * 30)}" r="34" fill="${sun}" opacity=".95"/>
        <circle cx="${f1(120 + r() * 160)}" cy="110" r="60" fill="${sun}" opacity=".18" filter="url(#${id}b)"/>
        <path d="${ridge(170, 70, 7, r)}" fill="${L[0]}"/>
        <path d="${ridge(205, 70, 6, r)}" fill="${L[1]}"/>
        <path d="${ridge(238, 60, 9, r)}" fill="${L[2]}"/>
        <path d="${ridge(272, 40, 5, r)}" fill="${L[3]}"/>`,
    };
  };

  K.ridge = (p, r) => ({ defs: "", body: `<path d="${ridge(250, 80, 5, r)}" fill="${U.mix(inkOf(p), p.ac2, 0.1)}"/>` });

  K.coast = (p, r, id) => {
    const ink = inkOf(p);
    const sun = U.mix(p.ac, "#ffffff", 0.45);
    let refl = "";
    for (let i = 0; i < 9; i++) refl += `<rect x="${f1(250 - i * 3 - r() * 12)}" y="${190 + i * 10}" width="${f1(40 + i * 7 + r() * 20)}" height="2.4" fill="${sun}" opacity="${f1(0.7 - i * 0.06)}"/>`;
    return {
      defs: lg(id + "s", [[0, U.mix(ink, p.ac2, 0.45)], [0.7, U.mix(p.ac, "#ffffff", 0.25)], [1, sun]]) +
        lg(id + "w", [[0, U.mix(p.ac2, ink, 0.25)], [1, U.mix(ink, p.ac2, 0.2)]]),
      body: `<rect width="400" height="300" fill="url(#${id}s)"/>
        <circle cx="270" cy="168" r="26" fill="${sun}"/>
        <rect y="186" width="400" height="114" fill="url(#${id}w)"/>${refl}
        <path d="M0 120 C40 118 70 140 92 170 C110 196 120 230 150 300 L0 300 Z" fill="${U.mix(ink, p.ac2, 0.1)}"/>
        <path d="M0 160 C30 165 60 190 80 230 L95 300 L0 300Z" fill="${ink}" opacity=".7"/>`,
    };
  };

  K.city = (p, r, id) => {
    const ink = inkOf(p);
    let b = "", w = "";
    for (let layer = 0; layer < 2; layer++) {
      let x = -10;
      const col = layer ? U.mix(ink, p.ac2, 0.08) : U.mix(ink, p.ac2, 0.28);
      while (x < 410) {
        const bw = 22 + r() * 38, bh = (layer ? 70 : 110) + r() * (layer ? 120 : 110);
        const y = 300 - bh;
        b += `<rect x="${f1(x)}" y="${f1(y)}" width="${f1(bw)}" height="${f1(bh)}" fill="${col}"/>`;
        if (layer) {
          for (let wy = y + 8; wy < 292; wy += 9) for (let wx = x + 5; wx < x + bw - 5; wx += 7)
            if (r() > 0.62) w += `<rect x="${f1(wx)}" y="${f1(wy)}" width="3" height="4" fill="${p.ac}" opacity="${f1(0.4 + r() * 0.6)}"/>`;
        }
        x += bw + (layer ? 3 : 8);
      }
    }
    return {
      defs: lg(id + "s", [[0, U.mix(ink, p.ac2, 0.12)], [1, U.mix(ink, p.ac, 0.35)]]),
      body: `<rect width="400" height="300" fill="url(#${id}s)"/><circle cx="320" cy="60" r="16" fill="${U.mix(p.ac2, "#fff", 0.6)}" opacity=".85"/>${b}${w}`,
    };
  };

  K.orb = (p, r, id, o) => ({
    defs: rg(id + "o", [[0, "#ffffff", 0.95], [0.18, U.mix(p.ac, "#fff", 0.35)], [0.62, p.ac], [1, U.mix(p.ac2, "#000", 0.35)]], 0.36, 0.3, 0.75) +
      rg(id + "g", [[0, p.ac, 0.55], [1, p.ac, 0]]) + rg(id + "m", [[0, "#ffffff", 0.9], [0.4, p.ac2], [1, U.mix(p.ac2, "#000", 0.5)]], 0.35, 0.3, 0.8) + blur(id + "b", 8),
    body: `${o.bare ? "" : `<rect width="400" height="300" fill="${p.bg}"/>`}
      <circle cx="200" cy="150" r="140" fill="url(#${id}g)"/>
      <ellipse cx="200" cy="262" rx="90" ry="12" fill="#000" opacity=".35" filter="url(#${id}b)"/>
      <circle cx="200" cy="148" r="96" fill="url(#${id}o)"/>
      <circle cx="${f1(300 + r() * 20)}" cy="${f1(80 + r() * 20)}" r="16" fill="url(#${id}m)"/>
      <circle cx="${f1(92 + r() * 20)}" cy="${f1(200 + r() * 20)}" r="10" fill="url(#${id}m)"/>
      <ellipse cx="200" cy="150" rx="150" ry="34" fill="none" stroke="${p.ac2}" stroke-opacity=".45" stroke-width="1.2" transform="rotate(-14 200 150)"/>`,
  });

  K.torus = (p, r, id, o) => ({
    defs: lg(id + "t", [[0, U.mix(p.ac, "#fff", 0.35)], [0.5, p.ac], [1, p.ac2]], 1, 1) + rg(id + "g", [[0, p.ac, 0.5], [1, p.ac, 0]]) + blur(id + "b", 10) +
      rg(id + "m", [[0, "#ffffff", 0.95], [0.4, p.ac2], [1, U.mix(p.ac2, "#000", 0.5)]], 0.35, 0.3, 0.8),
    body: `${o.bare ? "" : `<rect width="400" height="300" fill="${p.bg}"/>`}
      <circle cx="200" cy="150" r="150" fill="url(#${id}g)"/>
      <g transform="rotate(-18 200 150)">
        <ellipse cx="200" cy="150" rx="128" ry="62" fill="none" stroke="url(#${id}t)" stroke-width="46"/>
        <ellipse cx="200" cy="140" rx="128" ry="58" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="4" stroke-dasharray="120 500"/>
        <path d="M72 150 A128 62 0 0 0 328 150" fill="none" stroke="url(#${id}t)" stroke-width="46" stroke-linecap="butt" opacity=".9"/>
        <path d="M90 168 A118 52 0 0 0 310 168" fill="none" stroke="#fff" stroke-opacity=".28" stroke-width="3"/>
      </g>
      <circle cx="330" cy="70" r="14" fill="url(#${id}m)"/><circle cx="80" cy="235" r="9" fill="url(#${id}m)"/>`,
  });

  K.blob = (p, r, id) => {
    let c = "";
    const cols = [p.ac, p.ac2, U.mix(p.ac, p.ac2, 0.5), U.mix(p.ac2, "#ffffff", 0.3), p.ac];
    cols.forEach((col, i) => {
      c += `<circle cx="${f1(40 + r() * 320)}" cy="${f1(30 + r() * 240)}" r="${f1(70 + r() * 70)}" fill="${col}" opacity="${f1(0.55 + r() * 0.35)}"><animate attributeName="cx" dur="${12 + i * 3}s" values="${f1(60 + r() * 280)};${f1(60 + r() * 280)};${f1(60 + r() * 280)}" repeatCount="indefinite"/></circle>`;
    });
    return {
      defs: blur(id + "b", 42) + grain(id + "n"),
      body: `<rect width="400" height="300" fill="${p.bg}"/><g filter="url(#${id}b)">${c}</g><rect width="400" height="300" filter="url(#${id}n)" opacity=".07"/>`,
    };
  };

  K.iso = (p, r, id, o) => {
    const P = (x, y, z) => [200 + (x - y) * 0.866, 70 + (x + y) * 0.5 - z];
    const pts = (a) => a.map((q) => f1(q[0]) + "," + f1(q[1])).join(" ");
    const cols = [p.ac, p.ac2, U.mix(paperOf(p), p.ac, 0.15), U.mix(inkOf(p), p.ac2, 0.25)];
    const cells = [];
    for (let gy = 0; gy < 4; gy++) for (let gx = 0; gx < 4; gx++) if (r() > 0.18) cells.push([gx, gy, 20 + r() * 90, cols[Math.floor(r() * cols.length)]]);
    cells.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));
    const s = 46;
    let g = "";
    cells.forEach(([gx, gy, hz, c]) => {
      const x0 = gx * s, y0 = gy * s, x1 = x0 + s * 0.84, y1 = y0 + s * 0.84;
      g += `<polygon points="${pts([P(x0, y1, hz), P(x1, y1, hz), P(x1, y1, 0), P(x0, y1, 0)])}" fill="${U.shade(c, -0.12)}"/>
            <polygon points="${pts([P(x1, y0, hz), P(x1, y1, hz), P(x1, y1, 0), P(x1, y0, 0)])}" fill="${U.shade(c, -0.3)}"/>
            <polygon points="${pts([P(x0, y0, hz), P(x1, y0, hz), P(x1, y1, hz), P(x0, y1, hz)])}" fill="${U.shade(c, 0.18)}"/>`;
    });
    return { defs: "", body: `${o.bare ? "" : `<rect width="400" height="300" fill="${p.sf}"/>`}<g transform="translate(0 40)">${g}</g>` };
  };

  K.arch = (p, r, id) => {
    const ink = inkOf(p), paper = paperOf(p);
    const sky = lg(id + "s", [[0, U.mix(paper, p.ac2, 0.25)], [1, U.mix(paper, p.ac, 0.15)]]);
    const wall = U.mix(paper, p.ac, 0.12), shadow = U.mix(ink, p.ac2, 0.3), glass = U.mix(ink, p.ac2, 0.5);
    let body;
    if (r() > 0.5) {
      body = `<rect width="400" height="300" fill="url(#${id}s)"/>
        <rect x="60" y="120" width="210" height="110" fill="${wall}"/>
        <rect x="60" y="120" width="210" height="12" fill="${U.shade(wall, -0.1)}"/>
        <rect x="150" y="70" width="190" height="62" fill="${U.shade(wall, 0.06)}"/>
        <rect x="150" y="132" width="190" height="10" fill="${shadow}" opacity=".45"/>
        <rect x="165" y="84" width="160" height="34" fill="${glass}" opacity=".9"/>
        <rect x="80" y="150" width="120" height="60" fill="${glass}" opacity=".85"/>
        ${[0, 1, 2, 3, 4].map((i) => `<rect x="${170 + i * 32}" y="84" width="2" height="34" fill="${wall}"/>`).join("")}
        <rect x="0" y="230" width="400" height="70" fill="${U.mix(ink, p.ac2, 0.55)}"/>
        <rect x="0" y="230" width="400" height="6" fill="${shadow}" opacity=".5"/>
        <rect x="40" y="244" width="300" height="20" fill="${U.mix(p.ac2, "#9cc", 0.3)}" opacity=".5"/>`;
    } else {
      let arches = "";
      for (let i = 0; i < 6; i++) {
        const x = 30 + i * 58;
        arches += `<path d="M${x} 250 V150 A24 24 0 0 1 ${x + 48} 150 V250 Z" fill="${shadow}" opacity=".85"/>`;
      }
      body = `<rect width="400" height="300" fill="url(#${id}s)"/>
        <rect x="14" y="80" width="372" height="190" fill="${wall}"/>
        <rect x="14" y="80" width="372" height="22" fill="${U.shade(wall, -0.08)}"/>${arches}
        <rect x="0" y="262" width="400" height="38" fill="${U.mix(ink, p.ac, 0.3)}"/>`;
    }
    return { defs: sky, body };
  };

  K.interior = (p, r, id) => {
    const ink = inkOf(p), paper = paperOf(p);
    const wall = U.mix(paper, p.ac2, 0.18), floor = U.mix(p.ac, ink, 0.35);
    return {
      defs: lg(id + "w", [[0, U.mix(paper, "#fff", 0.6)], [1, U.mix(p.ac2, paper, 0.5)]]) + blur(id + "b", 6),
      body: `<rect width="400" height="300" fill="${wall}"/>
        <rect x="236" y="38" width="120" height="150" fill="url(#${id}w)"/><rect x="294" y="38" width="4" height="150" fill="${wall}"/>
        <polygon points="0,230 400,230 400,300 0,300" fill="${floor}"/>
        <polygon points="236,188 356,188 400,230 200,230" fill="#fff" opacity=".12"/>
        <rect x="60" y="70" width="70" height="52" fill="${p.ac2}" stroke="${ink}" stroke-width="3"/>
        <circle cx="95" cy="96" r="14" fill="${p.ac}" opacity=".8"/>
        <ellipse cx="160" cy="262" rx="130" ry="10" fill="#000" opacity=".25" filter="url(#${id}b)"/>
        <rect x="40" y="186" width="230" height="62" rx="18" fill="${p.ac}"/>
        <rect x="52" y="160" width="206" height="44" rx="16" fill="${U.shade(p.ac, 0.12)}"/>
        <rect x="70" y="170" width="54" height="34" rx="10" fill="${U.shade(p.ac2, 0.2)}"/>
        <rect x="60" y="246" width="8" height="14" fill="${ink}"/><rect x="244" y="246" width="8" height="14" fill="${ink}"/>
        <line x1="320" y1="250" x2="320" y2="120" stroke="${ink}" stroke-width="3"/>
        <path d="M300 120 L340 120 L332 98 L308 98 Z" fill="${U.mix(p.ac, "#fff", 0.5)}"/>
        <ellipse cx="372" cy="214" rx="16" ry="26" fill="#5c7a55"/><ellipse cx="360" cy="200" rx="10" ry="22" fill="#6f8f63" transform="rotate(-20 360 200)"/>
        <rect x="362" y="228" width="20" height="24" rx="3" fill="${U.mix(paper, ink, 0.2)}"/>`,
    };
  };

  K.bottle = (p, r, id, o) => {
    const ink = inkOf(p);
    return {
      defs: lg(id + "g", [[0, U.shade(p.ac, 0.25)], [0.5, p.ac], [1, U.shade(p.ac, -0.25)]], 1, 0) +
        lg(id + "bg", [[0, U.mix(p.bg, p.ac2, 0.25)], [1, p.bg]]) + blur(id + "b", 6),
      body: `${o.bare ? "" : `<rect width="400" height="300" fill="url(#${id}bg)"/>`}
        <ellipse cx="200" cy="262" rx="120" ry="16" fill="${U.mix(p.sf, ink, 0.1)}"/>
        <rect x="80" y="262" width="240" height="40" fill="${U.mix(p.sf, ink, 0.08)}"/>
        <ellipse cx="190" cy="258" rx="60" ry="8" fill="#000" opacity=".25" filter="url(#${id}b)"/>
        <rect x="150" y="104" width="84" height="152" rx="14" fill="url(#${id}g)"/>
        <rect x="174" y="76" width="36" height="32" rx="4" fill="${U.mix(p.ac, "#fff", 0.4)}"/>
        <rect x="168" y="44" width="48" height="36" rx="6" fill="${ink}"/>
        <rect x="160" y="160" width="64" height="54" rx="3" fill="${paperOf(p)}" opacity=".9"/>
        <rect x="170" y="174" width="44" height="4" fill="${ink}" opacity=".7"/><rect x="176" y="186" width="32" height="3" fill="${ink}" opacity=".4"/>
        <rect x="160" y="112" width="8" height="136" rx="4" fill="#fff" opacity=".35"/>
        <rect x="248" y="206" width="56" height="50" rx="10" fill="${U.shade(p.ac2, 0.1)}"/>
        <rect x="246" y="194" width="60" height="16" rx="5" fill="${ink}"/>`,
    };
  };

  K.chair = (p, r, id, o) => {
    const ink = inkOf(p), wood = U.mix("#a0703c", p.ac2, 0.25);
    return {
      defs: blur(id + "b", 7),
      body: `${o.bare ? "" : `<rect width="400" height="300" fill="${p.sf}"/>`}
        <ellipse cx="200" cy="262" rx="120" ry="12" fill="#000" opacity=".22" filter="url(#${id}b)"/>
        <line x1="128" y1="196" x2="104" y2="262" stroke="${wood}" stroke-width="8" stroke-linecap="round"/>
        <line x1="272" y1="196" x2="300" y2="262" stroke="${wood}" stroke-width="8" stroke-linecap="round"/>
        <line x1="160" y1="200" x2="150" y2="258" stroke="${U.shade(wood, -0.2)}" stroke-width="7" stroke-linecap="round"/>
        <line x1="244" y1="200" x2="256" y2="258" stroke="${U.shade(wood, -0.2)}" stroke-width="7" stroke-linecap="round"/>
        <path d="M110 70 C150 58 230 58 262 74 C270 120 268 160 262 186 L132 186 C120 150 110 110 110 70Z" fill="${U.shade(p.ac, -0.08)}"/>
        <path d="M96 176 C140 166 260 166 300 176 C306 196 300 208 290 212 L108 212 C96 206 92 192 96 176Z" fill="${p.ac}"/>
        <path d="M120 80 C150 72 220 72 248 82" stroke="#fff" stroke-opacity=".25" stroke-width="3" fill="none"/>
        <line x1="96" y1="160" x2="96" y2="196" stroke="${wood}" stroke-width="7" stroke-linecap="round"/>
        <line x1="300" y1="160" x2="300" y2="196" stroke="${wood}" stroke-width="7" stroke-linecap="round"/>
        <line x1="86" y1="160" x2="130" y2="160" stroke="${wood}" stroke-width="7" stroke-linecap="round"/>
        <line x1="268" y1="160" x2="310" y2="160" stroke="${wood}" stroke-width="7" stroke-linecap="round"/>`,
    };
  };

  K.watch = (p, r, id, o) => {
    const ink = inkOf(p);
    const metal = lg(id + "m", [[0, "#f4f4f4"], [0.5, U.mix(p.ac, "#c8c8c8", 0.5)], [1, "#6b6b6b"]], 1, 1);
    let ticks = "";
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r1 = i % 3 === 0 ? 50 : 56;
      ticks += `<line x1="${f1(200 + Math.sin(a) * r1)}" y1="${f1(150 - Math.cos(a) * r1)}" x2="${f1(200 + Math.sin(a) * 62)}" y2="${f1(150 - Math.cos(a) * 62)}" stroke="${paperOf(p)}" stroke-width="${i % 3 === 0 ? 4 : 2}"/>`;
    }
    return {
      defs: metal + blur(id + "b", 8),
      body: `${o.bare ? "" : `<rect width="400" height="300" fill="${p.sf}"/>`}
        <rect x="168" y="0" width="64" height="90" rx="10" fill="${U.mix(ink, p.ac2, 0.2)}"/>
        <rect x="168" y="210" width="64" height="90" rx="10" fill="${U.mix(ink, p.ac2, 0.2)}"/>
        ${[20, 40, 60].map((y) => `<rect x="176" y="${y}" width="48" height="2" fill="#fff" opacity=".12"/>`).join("")}
        <circle cx="206" cy="160" r="86" fill="#000" opacity=".3" filter="url(#${id}b)"/>
        <circle cx="200" cy="150" r="84" fill="url(#${id}m)"/>
        <rect x="282" y="140" width="14" height="20" rx="3" fill="url(#${id}m)"/>
        <circle cx="200" cy="150" r="72" fill="${U.mix(ink, p.ac2, 0.15)}"/>${ticks}
        <circle cx="200" cy="190" r="12" fill="none" stroke="${p.ac}" stroke-width="2"/>
        <line x1="200" y1="150" x2="${f1(200 + 30)}" y2="${f1(150 - 22)}" stroke="${paperOf(p)}" stroke-width="5" stroke-linecap="round"/>
        <line x1="200" y1="150" x2="${f1(200 - 14)}" y2="${f1(150 - 50)}" stroke="${paperOf(p)}" stroke-width="3.5" stroke-linecap="round"/>
        <line x1="200" y1="150" x2="${f1(200 + 44)}" y2="${f1(150 + 30)}" stroke="${p.ac}" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="200" cy="150" r="5" fill="${p.ac}"/>`,
    };
  };

  K.sneaker = (p, r, id, o) => {
    const ink = inkOf(p);
    return {
      defs: lg(id + "u", [[0, U.mix(paperOf(p), p.ac2, 0.1)], [1, U.mix(paperOf(p), ink, 0.12)]]) + blur(id + "b", 8),
      body: `${o.bare ? "" : `<rect width="400" height="300" fill="${p.sf}"/>`}
        <ellipse cx="205" cy="236" rx="150" ry="12" fill="#000" opacity=".2" filter="url(#${id}b)"/>
        <g transform="rotate(-8 200 180)">
        <path d="M58 196 C56 158 92 146 128 132 L196 98 C214 90 236 96 244 112 C258 146 316 150 344 170 C362 184 360 206 344 210 L66 214 Z" fill="url(#${id}u)" stroke="${ink}" stroke-opacity=".15"/>
        <path d="M54 206 L350 204 C356 214 352 228 336 230 L72 232 C58 230 52 220 54 206Z" fill="${paperOf(p)}" stroke="${ink}" stroke-opacity=".2"/>
        <path d="M54 214 L352 212" stroke="${p.ac}" stroke-width="4"/>
        <path d="M120 190 C170 150 240 150 330 186" stroke="${p.ac}" stroke-width="14" fill="none" stroke-linecap="round"/>
        <path d="M196 98 C214 90 236 96 244 112 L230 128 C222 112 206 108 192 116Z" fill="${p.ac}"/>
        ${[0, 1, 2, 3].map((i) => `<line x1="${150 + i * 16}" y1="${126 - i * 7}" x2="${166 + i * 16}" y2="${140 - i * 7}" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`).join("")}
        </g>`,
    };
  };

  K.headphones = (p, r, id, o) => {
    const ink = inkOf(p);
    const cup = U.mix(ink, p.ac2, 0.25);
    return {
      defs: lg(id + "c", [[0, U.shade(cup, 0.25)], [1, U.shade(cup, -0.3)]], 1, 1) + rg(id + "g", [[0, p.ac, 0.35], [1, p.ac, 0]]) + blur(id + "b", 10),
      body: `${o.bare ? "" : `<rect width="400" height="300" fill="${p.sf}"/>`}
        <circle cx="200" cy="160" r="150" fill="url(#${id}g)"/>
        <ellipse cx="200" cy="272" rx="110" ry="10" fill="#000" opacity=".35" filter="url(#${id}b)"/>
        <path d="M108 170 C100 70 300 70 292 170" fill="none" stroke="${U.shade(cup, 0.1)}" stroke-width="20" stroke-linecap="round"/>
        <path d="M118 150 C120 92 280 92 282 150" fill="none" stroke="#fff" stroke-opacity=".15" stroke-width="4"/>
        <rect x="76" y="150" width="64" height="104" rx="30" fill="url(#${id}c)"/>
        <rect x="260" y="150" width="64" height="104" rx="30" fill="url(#${id}c)"/>
        <rect x="126" y="162" width="18" height="80" rx="9" fill="${U.shade(cup, -0.4)}"/>
        <rect x="256" y="162" width="18" height="80" rx="9" fill="${U.shade(cup, -0.4)}"/>
        <circle cx="292" cy="186" r="4" fill="${p.ac}"/>`,
    };
  };

  K.phone = (p, r, id, o) => {
    const ink = U.mix(inkOf(p), "#000", 0.3);
    return {
      defs: lg(id + "s", [[0, p.ac], [1, p.ac2]], 1, 1) + blur(id + "b", 10),
      body: `${o.bare ? "" : `<rect width="400" height="300" fill="${p.sf}"/>`}
        <ellipse cx="210" cy="278" rx="80" ry="9" fill="#000" opacity=".3" filter="url(#${id}b)"/>
        <g transform="rotate(-12 200 150)">
          <rect x="140" y="16" width="124" height="252" rx="22" fill="${ink}"/>
          <rect x="146" y="22" width="112" height="240" rx="17" fill="url(#${id}s)"/>
          <rect x="182" y="30" width="40" height="10" rx="5" fill="${ink}"/>
          <circle cx="202" cy="118" r="34" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="6" stroke-dasharray="150 220" stroke-linecap="round"/>
          <rect x="160" y="176" width="84" height="12" rx="6" fill="#fff" opacity=".85"/>
          <rect x="160" y="196" width="60" height="8" rx="4" fill="#fff" opacity=".5"/>
          <rect x="160" y="222" width="84" height="26" rx="10" fill="#fff" opacity=".9"/>
          <rect x="146" y="22" width="40" height="240" rx="17" fill="#fff" opacity=".08"/>
        </g>`,
    };
  };

  K.ring = (p, r, id, o) => {
    const gold = lg(id + "g", [[0, "#fff3c4"], [0.45, p.ac], [1, U.shade(p.ac, -0.45)]], 1, 1);
    const gem = lg(id + "d", [[0, "#ffffff"], [0.5, U.mix("#dff6ff", p.ac2, 0.2)], [1, "#9fc6d8"]], 1, 1);
    let spark = "";
    for (let i = 0; i < 6; i++) {
      const x = f1(80 + r() * 240), y = f1(40 + r() * 100), s = f1(3 + r() * 5);
      spark += `<path d="M${x} ${y - s} L${x + s * 0.25} ${y} L${x} ${y + s} L${x - s * 0.25} ${y}Z M${x - s} ${y} L${x} ${y + s * 0.25} L${x + s} ${y} L${x} ${y - s * 0.25}Z" fill="#fff" opacity=".8"/>`;
    }
    return {
      defs: gold + gem + rg(id + "l", [[0, p.ac, 0.35], [1, p.ac, 0]]) + blur(id + "b", 8),
      body: `${o.bare ? "" : `<rect width="400" height="300" fill="${p.bg}"/>`}
        <circle cx="200" cy="150" r="150" fill="url(#${id}l)"/>
        <ellipse cx="200" cy="268" rx="90" ry="9" fill="#000" opacity=".35" filter="url(#${id}b)"/>
        <ellipse cx="200" cy="190" rx="78" ry="68" fill="none" stroke="url(#${id}g)" stroke-width="15"/>
        <ellipse cx="200" cy="190" rx="78" ry="68" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2" stroke-dasharray="60 400"/>
        <polygon points="200,150 168,112 180,92 220,92 232,112" fill="url(#${id}d)"/>
        <polyline points="168,112 232,112" stroke="#fff" stroke-width="1.2" fill="none"/>
        <polyline points="180,92 192,112 200,150 208,112 220,92" stroke="#7aa9bd" stroke-width="1" fill="none"/>
        <rect x="186" y="140" width="28" height="12" rx="3" fill="url(#${id}g)"/>${spark}`,
    };
  };

  K.garment = (p, r, id, o) => {
    const ink = inkOf(p);
    const col = r() > 0.5 ? p.ac2 : U.mix(p.ac2, ink, 0.3);
    return {
      defs: lg(id + "c", [[0, U.shade(col, 0.12)], [1, U.shade(col, -0.18)]], 1, 1),
      body: `${o.bare ? "" : `<rect width="400" height="300" fill="${U.mix(p.sf, p.ac2, 0.12)}"/>`}
        <path d="M200 26 C190 26 188 14 196 10 C204 6 212 14 206 22" stroke="${ink}" stroke-width="3" fill="none"/>
        <path d="M200 30 L130 64 L270 64 Z" stroke="${ink}" stroke-width="3" fill="none"/>
        <path d="M156 62 L130 70 C110 80 104 110 100 150 L92 270 L132 272 L140 160 L144 290 L256 290 L260 160 L268 272 L308 270 L300 150 C296 110 290 80 270 70 L244 62 L200 120 Z" fill="url(#${id}c)"/>
        <path d="M156 62 L200 120 L186 170 L166 100 Z" fill="${U.shade(col, -0.25)}"/>
        <path d="M244 62 L200 120 L214 170 L234 100 Z" fill="${U.shade(col, -0.25)}"/>
        <line x1="200" y1="120" x2="200" y2="290" stroke="${U.shade(col, -0.35)}" stroke-width="2"/>
        ${[160, 200, 240].map((y) => `<circle cx="210" cy="${y}" r="3.5" fill="${ink}"/>`).join("")}`,
    };
  };

  K.portrait = (p, r, id) => {
    const ink = inkOf(p);
    const skin = U.mix(p.ac2, "#d9a07c", 0.55);
    return {
      defs: lg(id + "b", [[0, U.mix(p.ac2, paperOf(p), 0.35)], [1, U.mix(p.ac, ink, 0.2)]]) + lg(id + "l", [[0, "#fff", 0.35], [1, "#fff", 0]], 1, 0),
      body: `<rect width="400" height="300" fill="url(#${id}b)"/>
        <circle cx="300" cy="70" r="70" fill="${p.ac}" opacity=".35"/>
        <path d="M90 300 C96 236 140 210 200 206 C260 210 304 236 310 300 Z" fill="${U.mix(ink, p.ac, 0.3)}"/>
        <rect x="184" y="160" width="32" height="56" rx="12" fill="${U.shade(skin, -0.15)}"/>
        <ellipse cx="200" cy="128" rx="46" ry="56" fill="${skin}"/>
        <path d="M152 124 C150 76 186 62 210 66 C246 70 256 104 250 132 C244 112 230 96 206 94 C184 94 166 104 152 124Z" fill="${U.mix(ink, p.ac2, 0.2)}"/>
        <rect x="0" y="0" width="140" height="300" fill="url(#${id}l)"/>`,
    };
  };

  K.food = (p, r, id) => {
    const ink = inkOf(p);
    let herbs = "";
    for (let i = 0; i < 14; i++) {
      const a = r() * Math.PI * 2, d = 20 + r() * 60;
      herbs += `<ellipse cx="${f1(200 + Math.cos(a) * d)}" cy="${f1(150 + Math.sin(a) * d)}" rx="6" ry="2.6" fill="${r() > 0.5 ? "#6d9a4f" : "#8fb86a"}" transform="rotate(${f1(r() * 180)} ${f1(200 + Math.cos(a) * d)} ${f1(150 + Math.sin(a) * d)})"/>`;
    }
    let bits = "";
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2 + r(), d = 30 + r() * 30;
      bits += `<circle cx="${f1(200 + Math.cos(a) * d)}" cy="${f1(150 + Math.sin(a) * d)}" r="${f1(9 + r() * 8)}" fill="${i % 2 ? p.ac : U.mix(p.ac, "#fff", 0.3)}"/>`;
    }
    return {
      defs: rg(id + "p", [[0, "#ffffff"], [0.8, "#f1ede6"], [1, "#d8d2c8"]]) + blur(id + "b", 10),
      body: `<rect width="400" height="300" fill="${U.mix(ink, p.ac2, 0.18)}"/>
        <circle cx="210" cy="160" r="128" fill="#000" opacity=".35" filter="url(#${id}b)"/>
        <circle cx="200" cy="150" r="124" fill="url(#${id}p)"/>
        <circle cx="200" cy="150" r="92" fill="#fff" opacity=".6"/>
        <path d="M150 150 C160 110 240 100 252 146 C262 190 190 210 166 186" fill="none" stroke="${U.mix(p.ac, ink, 0.25)}" stroke-width="10" stroke-linecap="round" opacity=".8"/>
        ${bits}${herbs}
        <rect x="350" y="40" width="10" height="220" rx="5" fill="#cfcac0"/><rect x="40" y="60" width="8" height="200" rx="4" fill="#cfcac0"/>`,
    };
  };

  K.wave = (p, r, id) => {
    let l = "";
    for (let i = 0; i < 22; i++) {
      const y = 40 + i * 11, a = 18 + r() * 26, ph = r() * 200;
      l += `<path d="M-20 ${y} C${f1(80 + ph * 0.2)} ${f1(y - a)} ${f1(180 - ph * 0.1)} ${f1(y + a)} ${f1(260 + ph * 0.1)} ${y} S${f1(380)} ${f1(y - a * 0.6)} 420 ${y}" fill="none" stroke="url(#${id}g)" stroke-width="1.6" opacity="${f1(0.35 + (i / 22) * 0.6)}"/>`;
    }
    return {
      defs: lg(id + "g", [[0, p.ac], [1, p.ac2]], 1, 0) + rg(id + "r", [[0, p.ac2, 0.35], [1, p.ac2, 0]]),
      body: `<rect width="400" height="300" fill="${p.bg}"/><circle cx="200" cy="150" r="200" fill="url(#${id}r)"/><g>${l}<animateTransform attributeName="transform" type="translate" values="0 0;-30 6;0 0" dur="9s" repeatCount="indefinite"/></g>`,
    };
  };

  K.grid3d = (p, r, id) => {
    const ink = inkOf(p);
    let lines = "";
    for (let i = -10; i <= 10; i++) lines += `<line x1="200" y1="170" x2="${200 + i * 60}" y2="300" stroke="${p.ac}" stroke-width="1" opacity=".75"/>`;
    for (let k = 1; k < 10; k++) {
      const y = 170 + k * k * 1.6;
      lines += `<line x1="0" y1="${f1(y)}" x2="400" y2="${f1(y)}" stroke="${p.ac}" stroke-width="1" opacity="${f1(0.3 + k * 0.07)}"/>`;
    }
    let cuts = "";
    for (let k = 0; k < 6; k++) cuts += `<rect x="130" y="${128 + k * 8}" width="140" height="${1.5 + k * 0.9}" fill="${U.mix(ink, p.ac, 0.15)}"/>`;
    return {
      defs: lg(id + "s", [[0, ink], [1, U.mix(ink, p.ac, 0.35)]]) + lg(id + "u", [[0, p.ac2], [1, p.ac]]) + lg(id + "f", [[0, U.mix(ink, p.ac, 0.15)], [1, ink]]),
      body: `<rect width="400" height="300" fill="url(#${id}s)"/>
        ${Array.from({ length: 30 }, () => `<circle cx="${f1(r() * 400)}" cy="${f1(r() * 140)}" r="${f1(0.4 + r())}" fill="#fff" opacity=".7"/>`).join("")}
        <circle cx="200" cy="140" r="64" fill="url(#${id}u)"/>${cuts}
        <rect y="170" width="400" height="130" fill="url(#${id}f)"/>
        <g>${lines}<animateTransform attributeName="transform" type="translate" values="0 0;0 4;0 0" dur="2s" repeatCount="indefinite"/></g>
        <rect y="168" width="400" height="3" fill="${p.ac}" opacity=".9"/>`,
    };
  };

  K.shapes = (p, r, id) => {
    const cols = [p.ac, p.ac2, inkOf(p), U.mix(p.ac, p.ac2, 0.5), paperOf(p)];
    let s = "";
    const cw = 100, ch = 100;
    for (let gy = 0; gy < 3; gy++) for (let gx = 0; gx < 4; gx++) {
      const x = gx * cw, y = gy * ch, c = cols[Math.floor(r() * cols.length)], t = Math.floor(r() * 5);
      if (t === 0) s += `<circle cx="${x + 50}" cy="${y + 50}" r="44" fill="${c}"/>`;
      else if (t === 1) s += `<path d="M${x} ${y + 100} A50 50 0 0 1 ${x + 100} ${y + 100}Z" fill="${c}"/>`;
      else if (t === 2) s += `<rect x="${x + 8}" y="${y + 8}" width="84" height="84" fill="${c}"/>`;
      else if (t === 3) s += `<path d="M${x} ${y} L${x + 100} ${y} A100 100 0 0 1 ${x} ${y + 100}Z" fill="${c}"/>`;
      else s += `<polygon points="${x + 50},${y + 8} ${x + 94},${y + 92} ${x + 6},${y + 92}" fill="${c}"/>`;
    }
    return { defs: "", body: `<rect width="400" height="300" fill="${U.mix(paperOf(p), p.ac2, 0.08)}"/>${s}` };
  };

  K.neural = (p, r, id) => {
    const n = [];
    for (let i = 0; i < 30; i++) n.push([20 + r() * 360, 20 + r() * 260]);
    let l = "", c = "";
    for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) {
      const d = Math.hypot(n[i][0] - n[j][0], n[i][1] - n[j][1]);
      if (d < 95) l += `<line x1="${f1(n[i][0])}" y1="${f1(n[i][1])}" x2="${f1(n[j][0])}" y2="${f1(n[j][1])}" stroke="${p.ac}" stroke-opacity="${f1(0.5 - d / 240)}" stroke-width="1"/>`;
    }
    n.forEach(([x, y], i) => (c += `<circle cx="${f1(x)}" cy="${f1(y)}" r="${i % 5 === 0 ? 4 : 2.2}" fill="${i % 3 ? p.ac : p.ac2}"${i % 5 === 0 ? ` filter="url(#${id}b)"` : ""}/>`));
    return { defs: blur(id + "b", 1.6) + rg(id + "g", [[0, p.ac, 0.25], [1, p.ac, 0]]), body: `<rect width="400" height="300" fill="${p.bg}"/><circle cx="200" cy="150" r="200" fill="url(#${id}g)"/>${l}${c}` };
  };

  K.chart = (p, r, id) => {
    let y = 220, d = "M0 220";
    const pts = [];
    for (let i = 1; i <= 16; i++) {
      y = Math.max(40, y - (r() * 24 - 6));
      pts.push([i * 25, y]);
      d += ` L${i * 25} ${f1(y)}`;
    }
    const last = pts[pts.length - 1];
    let grid = "";
    for (let g = 60; g < 300; g += 50) grid += `<line x1="0" y1="${g}" x2="400" y2="${g}" stroke="${inkOf(p)}" stroke-opacity=".08"/>`;
    return {
      defs: lg(id + "a", [[0, p.ac, 0.35], [1, p.ac, 0]]),
      body: `<rect width="400" height="300" fill="${p.sf}"/>${grid}<path d="${d} L400 300 L0 300Z" fill="url(#${id}a)"/>
        <path d="${d}" fill="none" stroke="${p.ac}" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="${last[0]}" cy="${f1(last[1])}" r="7" fill="${p.ac}" stroke="${p.sf}" stroke-width="3"/>
        <rect x="${last[0] - 86}" y="${f1(last[1] - 44)}" width="74" height="28" rx="8" fill="${p.ac2}"/>
        <text x="${last[0] - 49}" y="${f1(last[1] - 25)}" font-size="13" font-family="Inter,sans-serif" font-weight="700" text-anchor="middle" fill="${U.onColor(p.ac2)}">+38.4%</text>`,
    };
  };

  K.crystal = (p, r, id, o) => {
    const gem = (cx, cy, s, rot) => {
      const n = 7, outer = [], inner = [];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + rot;
        outer.push([cx + Math.cos(a) * s * (0.85 + r() * 0.3), cy + Math.sin(a) * s * 1.25 * (0.85 + r() * 0.3)]);
        inner.push([cx + Math.cos(a + 0.4) * s * 0.42, cy + Math.sin(a + 0.4) * s * 0.55]);
      }
      let t = "";
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n;
        const k = r();
        t += `<polygon points="${f1(outer[i][0])},${f1(outer[i][1])} ${f1(outer[j][0])},${f1(outer[j][1])} ${f1(inner[i][0])},${f1(inner[i][1])}" fill="${U.mix(p.ac, p.ac2, k)}" opacity=".95"/>`;
        t += `<polygon points="${f1(inner[i][0])},${f1(inner[i][1])} ${f1(inner[j][0])},${f1(inner[j][1])} ${f1(outer[j][0])},${f1(outer[j][1])}" fill="${U.shade(U.mix(p.ac2, p.ac, k), (r() - 0.5) * 0.5)}"/>`;
        t += `<polygon points="${f1(inner[i][0])},${f1(inner[i][1])} ${f1(inner[j][0])},${f1(inner[j][1])} ${cx},${cy}" fill="${U.shade(p.ac, 0.2 + r() * 0.4)}"/>`;
      }
      return t;
    };
    return {
      defs: rg(id + "g", [[0, p.ac, 0.45], [1, p.ac, 0]]),
      body: `${o.bare ? "" : `<rect width="400" height="300" fill="${p.bg}"/>`}<circle cx="200" cy="150" r="160" fill="url(#${id}g)"/>${gem(200, 150, 70, r())}${gem(312, 86, 24, r())}${gem(96, 220, 18, r())}`,
    };
  };

  K.planet = (p, r, id, o) => {
    let st = "";
    for (let i = 0; i < 70; i++) st += `<circle cx="${f1(r() * 400)}" cy="${f1(r() * 300)}" r="${f1(0.3 + r() * 1.2)}" fill="#fff" opacity="${f1(0.3 + r() * 0.7)}"/>`;
    return {
      defs: rg(id + "p", [[0, U.mix(p.ac2, "#fff", 0.4)], [0.55, p.ac2], [1, U.mix(p.ac, "#000", 0.55)]], 0.35, 0.3, 0.8) +
        lg(id + "r", [[0, p.ac, 0.1], [0.5, p.ac, 0.9], [1, p.ac, 0.1]], 1, 0) + rg(id + "g", [[0, p.ac2, 0.4], [1, p.ac2, 0]]),
      body: `${o.bare ? "" : `<rect width="400" height="300" fill="${inkOf(p)}"/>${st}`}
        <circle cx="230" cy="150" r="160" fill="url(#${id}g)"/>
        <path d="M86 170 A150 40 -14 0 1 374 110" fill="none" stroke="url(#${id}r)" stroke-width="10"/>
        <circle cx="230" cy="142" r="82" fill="url(#${id}p)"/>
        <path d="M86 170 A150 40 -14 0 0 374 110" fill="none" stroke="url(#${id}r)" stroke-width="10"/>
        <circle cx="80" cy="70" r="12" fill="${U.mix(p.ac, "#fff", 0.3)}"/>`,
    };
  };

  K.abstract = (p, r, id) => {
    const ink = inkOf(p);
    let dots = "";
    for (let y = 30; y < 140; y += 14) for (let x = 250; x < 380; x += 14) dots += `<circle cx="${x}" cy="${y}" r="1.6" fill="${ink}" opacity=".35"/>`;
    return {
      defs: "",
      body: `<rect width="400" height="300" fill="${U.mix(paperOf(p), p.ac2, 0.1)}"/>
        <circle cx="${f1(130 + r() * 30)}" cy="140" r="96" fill="${p.ac}"/>
        <rect x="${f1(200 + r() * 30)}" y="150" width="150" height="120" fill="${p.ac2}" opacity=".9"/>
        <rect x="40" y="40" width="80" height="80" fill="none" stroke="${ink}" stroke-width="2"/>
        <line x1="20" y1="260" x2="380" y2="${f1(40 + r() * 40)}" stroke="${ink}" stroke-width="2"/>${dots}`,
    };
  };

  K.objects = (p, r, id, o) => {
    const sph = (cx, cy, rr, c, k) =>
      `<radialGradient id="${id}s${k}" cx=".35" cy=".3" r=".8">${stops([[0, "#fff", 0.95], [0.3, U.mix(c, "#fff", 0.3)], [1, U.shade(c, -0.45)]])}</radialGradient><circle cx="${cx}" cy="${cy}" r="${rr}" fill="url(#${id}s${k})"/>`;
    return {
      defs: blur(id + "b", 8) + lg(id + "p", [[0, U.mix(p.ac2, "#fff", 0.35)], [1, U.shade(p.ac2, -0.3)]], 1, 1),
      body: `${o.bare ? "" : `<rect width="400" height="300" fill="${p.bg}"/>`}
        <ellipse cx="200" cy="262" rx="150" ry="14" fill="#000" opacity=".2" filter="url(#${id}b)"/>
        <polygon points="250,150 300,124 350,150 300,176" fill="${U.shade(p.ac2, 0.25)}"/>
        <polygon points="250,150 300,176 300,236 250,210" fill="${U.shade(p.ac2, -0.05)}"/>
        <polygon points="300,176 350,150 350,210 300,236" fill="${U.shade(p.ac2, -0.3)}"/>
        ${sph(170, 190, 66, p.ac, 1)}${sph(110, 100, 30, p.ac2, 2)}${sph(300, 82, 18, p.ac, 3)}
        <rect x="56" y="210" width="110" height="36" rx="18" fill="url(#${id}p)" transform="rotate(-18 110 228)"/>`,
    };
  };

  /* --------------- public API --------------- */
  AR.Art = {
    kinds: Object.keys(K),
    bareable: ["orb", "torus", "iso", "bottle", "chair", "watch", "sneaker", "headphones", "phone", "ring", "garment", "crystal", "planet", "objects"],
    svg(kind, pal, seed = 1, opts = {}) {
      const fn = K[kind] || K.abstract;
      const id = "a" + (++uid).toString(36);
      const out = fn(pal, U.rng(seed), id, opts);
      const par = opts.bare ? "xMidYMid meet" : "xMidYMid slice";
      return `<svg viewBox="0 0 400 300" preserveAspectRatio="${par}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><defs>${out.defs}</defs>${out.body}</svg>`;
    },
    spark(pal, seed, w = 300, h = 90, fill = true, color) {
      const r = U.rng(seed);
      const c = color || pal.ac;
      const n = 18;
      let y = h * 0.7, d = `M0 ${f1(y)}`;
      for (let i = 1; i <= n; i++) {
        y = Math.min(h - 6, Math.max(6, y - (r() * h * 0.28 - h * 0.11)));
        d += ` L${f1((i / n) * w)} ${f1(y)}`;
      }
      const id = "s" + (++uid).toString(36);
      return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="width:100%;height:100%;display:block" aria-hidden="true">
        <defs>${lg(id, [[0, c, 0.28], [1, c, 0]])}</defs>${fill ? `<path d="${d} L${w} ${h} L0 ${h}Z" fill="url(#${id})"/>` : ""}
        <path d="${d}" fill="none" stroke="${c}" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`;
    },
    bars(pal, seed, n = 12, color) {
      const r = U.rng(seed);
      return `<div style="display:flex;align-items:flex-end;gap:6px;height:100%">${Array.from({ length: n }, (_, i) =>
        `<span style="flex:1;height:${Math.round(25 + r() * 75)}%;border-radius:4px 4px 0 0;background:${i === n - 3 ? color || pal.ac : `color-mix(in srgb, ${color || pal.ac} 30%, transparent)`}"></span>`).join("")}</div>`;
    },
    donut(pal, pct = 68, size = 120, color) {
      const R = 42, C = 2 * Math.PI * R;
      return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true"><circle cx="50" cy="50" r="${R}" fill="none" stroke="currentColor" stroke-opacity=".12" stroke-width="10"/>
        <circle cx="50" cy="50" r="${R}" fill="none" stroke="${color || pal.ac}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${f1((C * pct) / 100)} ${f1(C)}" transform="rotate(-90 50 50)"/></svg>`;
    },
  };
})(window.AR);
