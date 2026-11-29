/* Archetype — AI website prompt builder (namespace: AR.Prompt)
   Each prompt is assembled from the design's own brand, copy, palette, fonts,
   layout archetype, motion and audience, so every design gets a distinct brief. */
(function (AR) {
  "use strict";
  const plain = (s) => s.replace(/\*/g, "").replace(/\|/g, " ");

  /* Layout archetypes: hero composition, signature components, responsive rules, interactions */
  const LAYOUT = {
    centered:   { name: "Centred hero with product window", hero: "A centred stack: announcement pill, two-line display headline, one-sentence subline, primary + ghost CTA, then a large product UI window that bleeds off the bottom of the first viewport.", comps: ["Announcement pill with status dot", "App window with sidebar, KPI cards and an activity chart", "Primary and ghost pill buttons", "Soft radial glow behind the window"], resp: "Stack stays centred; the product window keeps a 16:10 crop and hides its sidebar under 768px; headline drops to 2–3 lines.", ia: "Product window rises 40px and fades in on load; KPI sparklines draw from left to right." },
    minimal:    { name: "Minimal asymmetric grid hero", hero: "An asymmetric 12-column layout: the headline sits low on the left spanning 7 columns, a portrait image and a numbered service index occupy columns 9–12, all tied together by hairline rules.", comps: ["Bracketed eyebrow label", "Numbered service index with arrows", "Single portrait image", "Underlined text link in the nav"], resp: "Collapses to one column: headline first, then image, then index. Keep generous top whitespace.", ia: "Index rows shift 6px right and reveal an arrow on hover; image has a slow 1.03 scale on hover." },
    split:      { name: "50/50 split-screen hero", hero: "A halved viewport: copy column (eyebrow, headline, subline, CTAs, three stats) and a full-height rounded image panel with a floating glass note card overlapping its edge.", comps: ["Eyebrow label", "Stat trio with display numerals", "Rounded image panel", "Floating glass info card"], resp: "Image moves below the copy on mobile at 4:5 ratio; stats wrap to two rows.", ia: "Image panel reveals with a clip-path wipe; glass card floats with a 6s ease-in-out loop." },
    fullbleed:  { name: "Full-bleed image hero", hero: "Edge-to-edge imagery fills the viewport; a gradient rises from the bottom so the headline, subline and CTAs can sit bottom-left on the image, balanced by a glass info card bottom-right.", comps: ["Transparent nav over image", "Bottom gradient scrim", "Glass info card with three key facts", "Pill CTAs"], resp: "Image keeps its focal point with object-position; the info card hides on mobile and the copy block becomes full-width.", ia: "Background scales from 1.08 to 1 on load and drifts in slow parallax on scroll." },
    video:      { name: "Video background hero", hero: "A looping muted background video with a dark scrim, a centred headline, a live/rec style chip, a circular play button and a thin timeline scrubber along the bottom edge.", comps: ["Muted autoplay looping video", "LIVE chip with blinking dot", "Circular play button", "Timeline scrubber with timestamps"], resp: "Serve a lighter poster image on mobile and on prefers-reduced-motion; keep the scrubber.", ia: "Play opens a full-screen player modal; scrubber progress tracks the loop." },
    gradient:   { name: "Mesh gradient hero", hero: "A centred hero over slow-moving blurred colour blobs and subtle film grain, with a frosted inline email capture and an avatar row for social proof.", comps: ["Animated mesh gradient (blurred blobs)", "Frosted glass email capture pill", "Overlapping avatar stack", "Grain overlay at 6–8% opacity"], resp: "Reduce blob count on mobile; the email field stacks above the button.", ia: "Blobs drift on 12–20s loops; the email pill gains a focus ring and the button shows a success tick on submit." },
    type:       { name: "Typography-led hero", hero: "Display type sized so each line nearly spans the viewport width, alternating filled and outlined lines, with a small intro paragraph and CTA above and a full-width marquee strip below.", comps: ["Viewport-width display lines", "Outlined text line (text-stroke)", "Infinite marquee strip", "Compact intro paragraph with CTA"], resp: "Use clamp() so lines stay on one row; the marquee speed scales with viewport width.", ia: "Lines reveal with a staggered upward mask; the marquee reverses direction on scroll-up." },
    product:    { name: "Product-centred hero", hero: "The product floats centre-stage over a soft glow, with the headline above and four hairline call-outs (specs) pinned around it, and CTAs beneath.", comps: ["Floating product render", "Four spec call-outs with leader rules", "Optional pulsing hotspots", "Primary + compare CTAs"], resp: "Call-outs become a 2×2 spec grid under the product on mobile.", ia: "Product bobs gently; hotspots pulse and open spring-animated detail cards." },
    orbit:      { name: "Orbit integrations hero", hero: "A centred headline encircled by two counter-rotating dashed orbit rings carrying integration chips, conveying a hub that connects many tools.", comps: ["Two dashed orbit rings", "Integration icon chips", "Count pill (e.g. 300+ integrations)", "Centred CTAs"], resp: "Orbits scale with viewport width (cqw/vw) and the outer ring is clipped on mobile.", ia: "Rings rotate at 45s and 60s; hovering a chip pauses the orbit and shows its name." },
    orb3d:      { name: "3D object hero", hero: "Copy on the left, a large real-time 3D object on the right floating above a receding perspective grid floor, with small glass tags describing the tech.", comps: ["Real-time 3D object", "Perspective grid floor with fade mask", "Glass tech tags", "Interaction hints (drag / zoom)"], resp: "Object moves above the copy on mobile and the scene renders at reduced pixel ratio.", ia: "Object tilts toward the cursor, can be dragged to orbit and eases back when released." },
    generator:  { name: "AI generator hero", hero: "A headline above a prominent prompt bar with a blinking caret, style chips, and a staggered masonry of freshly generated image variations.", comps: ["Prompt input with Generate button", "Style preset chips", "Staggered result tiles with version labels", "Caret and loading shimmer states"], resp: "Results grid becomes 2 columns; the prompt bar wraps its button below the text.", ia: "Typing animates the placeholder; Generate shows a shimmer then fades results in one by one." },
    bento:      { name: "Bento feature grid", hero: "A two-column intro (headline left, subline and CTAs right) followed by a 4-column bento grid of live UI fragments: chart, stat, imagery, activity list and integrations.", comps: ["Bento tiles of mixed spans", "Live chart tile", "Accent stat tile", "Activity list with avatars", "Integration icon grid"], resp: "Bento collapses to two columns, then one; the big chart tile stays first.", ia: "Tiles lift 4px with shadow on hover; numbers count up when tiles enter the viewport." },
    agency:     { name: "Agency manifesto layout", hero: "A massive two-line manifesto with a numbered services column on the right, followed by a wide showreel tile with a play button and a client logo grid.", comps: ["Display manifesto headline", "Numbered services list", "Showreel tile with play button", "Client wordmark grid"], resp: "Services list moves under the headline as chips; showreel goes full width.", ia: "Showreel expands into a full-screen player; services underline on hover." },
    app:        { name: "Mobile app showcase", hero: "Device-led hero with phone mockups showing real app screens, app store badges, and a rating row; layout varies between tilted pair, centred phone with floating cards, or three fanned phones.", comps: ["Phone mockups with real UI screens", "App Store / Google Play badges", "Rating and avatar row", "Floating benefit cards"], resp: "Show a single phone on mobile; badges stay side by side.", ia: "Phones float out of phase; screens auto-advance through three states." },
    waitlist:   { name: "Waitlist / coming-soon page", hero: "A single-focus centred page: headline, subline, optional live countdown, and one email capture, over an atmospheric animated background.", comps: ["Live countdown cells", "Single email capture", "Queue position / referral line", "Atmospheric animated background"], resp: "Countdown cells shrink; email field stacks; background simplifies.", ia: "Countdown ticks every second; submitting reveals a referral link with copy button." },
    leadgen:    { name: "Lead-generation split", hero: "Benefit-led copy with a checklist and trust row on the left, and a raised short form card on the right showing step progress.", comps: ["Benefit checklist", "Short form card (3 fields)", "Step indicator", "Star rating trust line"], resp: "Form moves directly under the headline on mobile so it is above the fold.", ia: "Inline validation with friendly errors; step 2 slides in from the right." },
    portfolio:  { name: "Personal portfolio intro", hero: "A conversational display intro and short bio, an availability chip in the nav, and a three-up project grid with role and year captions.", comps: ["Availability status chip", "Conversational intro headline", "Project cards with captions"], resp: "Projects stack to one column with 4:3 images.", ia: "Project images zoom slightly and captions slide up on hover." },
    list:       { name: "Case-study index list", hero: "A large list of projects as full-width rows (number, title, discipline, year); hovering a row brightens it and shows a floating preview image near the cursor.", comps: ["Oversized project rows", "Cursor-following preview image", "Muted vs. active row states"], resp: "Discipline column hides; preview image is replaced by inline thumbnails.", ia: "Preview image follows the cursor with lerp smoothing and swaps per row." },
    cursor:     { name: "Cursor-effect hero", hero: "Huge display type with a large custom cursor circle using mix-blend-mode: difference so it inverts the type it passes over, plus a fading trail.", comps: ["Custom blend-mode cursor", "Cursor trail dots", "Oversized display headline"], resp: "Disable the custom cursor on touch devices and show a slow ambient drift instead.", ia: "Cursor grows over links, snaps magnetically to buttons and leaves a fading trail." },
    masonry:    { name: "Photography masonry", hero: "A near-invisible header and a three-column masonry of photographs with varied heights; the images are the interface.", comps: ["Minimal text nav", "Masonry image columns", "Lightbox-ready tiles"], resp: "Two columns on tablet, one on small phones; lazy-load everything below the fold.", ia: "Click opens a full-screen lightbox with keyboard navigation and swipe." },
    horizontal: { name: "Horizontal scroll gallery", hero: "Vertical scroll is mapped to horizontal travel through tall panels, starting with an intro panel, with a progress bar and counter pinned at the bottom.", comps: ["Pinned horizontal track", "Tall panels with index numerals", "Progress bar and counter", "Scroll hint"], resp: "On touch devices use native horizontal swipe with scroll-snap instead of pinning.", ia: "Track translates with scroll (GSAP ScrollTrigger pin); panels scale from 0.96 to 1 as they centre." },
    editorial:  { name: "Magazine masthead layout", hero: "A dateline bar, large centred masthead, ruled section navigation, then a lead story with large image and a sidebar of three stories.", comps: ["Dateline bar", "Masthead wordmark", "Ruled section nav", "Lead story", "Sidebar story stack"], resp: "Sidebar stories move under the lead; section nav becomes a horizontal scroll.", ia: "Headlines underline on hover; images reveal with a subtle fade on scroll." },
    exploded:   { name: "Exploded product viewer", hero: "A near-black full-viewport stage: brand at the left, a centred ‘Back’ pill and round pause button, the product separated into five components along one horizontal axis, hairline-ruled part labels above and below, and a bottom row holding the headline, a scrub slider and a one-line caption.", comps: ["Exploded product render (5 parts)", "Hairline part labels", "Scrub slider with knob", "Back pill and pause button"], resp: "Parts stack vertically on mobile and labels collapse into a list under the slider.", ia: "Dragging the slider (or scrolling) separates the parts along the X axis; pause freezes the idle drift; hovering a part highlights its label." },
    island:     { name: "Illustrated map explorer", hero: "A full-bleed illustrated night scene: starry gradient sky, soft distant hills with cypresses, and a floating island carrying a walled hill town and oversized whimsical flowers, overlaid with five pulsing place markers, a centred stacked wordmark, a round menu button and a round ‘info’ button.", comps: ["Illustrated full-bleed scene", "Pulsing place markers with labels", "Round menu and info buttons", "Stacked serif wordmark"], resp: "The scene crops around the island; markers shrink and their labels move into a bottom sheet.", ia: "The island bobs slowly; markers pulse and open a place card on click; the scene parallaxes a few pixels with the cursor." },
    roadtrip:   { name: "Illustrated scrollytelling story", hero: "A full-bleed painted landscape: layered mountain ridges in sunset colours, a road vanishing to the centre with a vintage pickup seen from behind, a hand-set wobbly display title above it, a vertical chapter rail on the right, a ‘Scroll to read’ cue and a ‘Sound on’ pill.", comps: ["Layered SVG landscape", "Hand-set display title", "Chapter rail with active dot", "Scroll cue and sound toggle"], resp: "The chapter rail becomes a top progress bar; the title wraps to three lines.", ia: "Each ridge layer parallaxes at a different speed while the truck drives forward; chapters advance as the reader scrolls." },
    showroom:   { name: "Showroom storefront", hero: "Centred shop nav, a centred uppercase two-line statement with a single pill CTA, and a wide styled-room photograph rising beneath it, faded into the page at the top, with round white price tags floating over individual pieces.", comps: ["Centred uppercase headline", "Styled room scene", "Floating price-tag bubbles", "Product cards with + add button and star rating"], resp: "Headline drops to 34px; the room photo crops to 4:5 and keeps two price tags.", ia: "Price tags bob on staggered 6–7.5s loops and open a mini product card on hover; + buttons add to bag with a count bump." },
    boutique:   { name: "Boutique storefront", hero: "Utility bar (language · currency · icons) with a centred wordmark, a letter-spaced category nav row, a full-bleed campaign photograph with centred title and a square white button, then a tagged product row with carousel arrows.", comps: ["Centred wordmark", "Letter-spaced nav row", "Full-bleed campaign photo", "Square white CTA", "Product tiles with ‘New in’ tags and heart"], resp: "Nav row collapses into a drawer; product row becomes a swipeable 2-up carousel.", ia: "Campaign photo slowly scales from 1.06 to 1; tiles swap to a second photo on hover; heart toggles fill." },
    panel:      { name: "Gradient panel SaaS hero", hero: "Pill-shaped nav and an arrow CTA above a large rounded gradient panel: headline on the left, supporting copy and a white arrow button on the right, and a tabbed product window rising out of the panel's lower edge.", comps: ["Pill nav", "Arrow-in-circle CTA buttons", "Rounded gradient panel with faint grid", "Tabbed app window (sidebar, quick actions, chart, table)"], resp: "The app window is hidden below 700px and the panel becomes a full-width card with stacked copy.", ia: "Product window slides up 60px and fades in after the headline; grid lines fade towards the bottom of the panel." },
    bigword:    { name: "Giant-word hero", hero: "A centred stack: update badge, short lead-in line, one oversized word (15vw) whose ‘o’ is drawn as an outlined pill, a closing line, subline and a single CTA, with tilted 3D coins rising from the bottom edge and a ‘scroll for more’ pill.", comps: ["Update badge", "Oversized display word with pill letter", "3D coin objects", "Scroll hint pill"], resp: "The word scales to 92px; coins shrink to 55% and two of them are hidden.", ia: "Coins float on staggered loops and parallax with the cursor; the pill letter stretches slightly on scroll." },
    store:      { name: "Storefront homepage", hero: "Announcement bar, shop nav with search and bag icons, a campaign banner (split, full-bleed or promo variant) and a four-up product grid immediately below.", comps: ["Announcement bar", "Campaign banner", "Product cards with swatches and price", "Search and bag icons"], resp: "Product grid becomes 2 columns; banner text overlays the image on mobile.", ia: "Product cards swap to a second image on hover and show quick-add; bag icon bounces when an item is added." },
    pdp:        { name: "Product detail page", hero: "Gallery with vertical thumbnail rail on the left; on the right title, rating, price, colourway swatches, size grid with unavailable sizes struck through, add-to-bag and accordions.", comps: ["Thumbnail rail and main image", "Colour swatches", "Size grid with sold-out states", "Add to bag + wishlist", "Accordions"], resp: "Gallery becomes a swipeable carousel with dots; add-to-bag becomes a sticky bottom bar.", ia: "Selecting a swatch swaps imagery; size selection is required before add-to-bag enables." },
    catalog:    { name: "Minimal product catalogue", hero: "A tiny uppercase header and a strict four-column catalogue of objects on pale plinths separated by 1px rules, each with a catalogue number, name and price.", comps: ["Uppercase micro-type header", "1px ruled grid", "Catalogue numbers", "Plinth product imagery"], resp: "Two columns on mobile; filters collapse into a single dropdown.", ia: "Hover reveals a second angle; filter changes animate with FLIP." },
    story:      { name: "Scrollytelling chapter layout", hero: "A pinned two-column scene: chapter text with step list and vertical progress on the left; a large visual on the right that changes per step, with a data caption card.", comps: ["Chapter counter", "Step list with active state", "Vertical progress line", "Changing visual stage", "Data caption card"], resp: "Visual sits above the text and steps become swipeable cards on mobile.", ia: "Scroll advances steps; the visual cross-fades and data numbers count up per step." },
    type3d:     { name: "Extruded 3D typography", hero: "One huge word rendered with stacked extrusion shadows that tilts in 3D, surrounded by floating primitive shapes, with a short line and CTAs beneath.", comps: ["Extruded display word", "Floating primitives", "Centred CTA row"], resp: "Word scales with vw; reduce extrusion depth on small screens.", ia: "Word tilts toward the cursor (or device orientation) and primitives drift with parallax." },
    configurator:{ name: "3D product configurator", hero: "A large 3D stage on the left with view and AR controls, and an options panel on the right (material, colour, frame) with a running total and add-to-cart.", comps: ["3D stage with orbit controls", "Material chips", "Colour swatches", "Segmented frame control", "Running total + CTA"], resp: "Stage on top, options below in an accordion; sticky total bar.", ia: "Option changes update the model materials live with a short cross-fade; total animates." },
    chat:       { name: "Chat-first AI interface", hero: "The chat itself is the hero: either a landing page with a working conversation preview and suggestion chips, or a full assistant app with sidebar history, greeting and suggestion cards.", comps: ["Message bubbles with sources", "Typing indicator", "Pill input with send", "Suggestion chips or cards", "Conversation sidebar (app mode)"], resp: "Sidebar becomes a drawer; suggestion cards become a horizontal scroller.", ia: "Answers stream token by token; chips prefill the input; Enter sends, Shift+Enter adds a line." },
    dashboard:  { name: "Analytics dashboard", hero: "Sidebar navigation, top bar with search and primary action, KPI cards with deltas, a large trend chart, a breakdown card (donut + bars) and a status table.", comps: ["Sidebar nav", "KPI cards with delta pills", "Trend chart with range toggle", "Donut and bar breakdown", "Status table with pills"], resp: "Sidebar collapses to a bottom tab bar; KPI cards scroll horizontally; table becomes stacked rows.", ia: "Range toggle animates chart transitions; table rows highlight on hover; tooltips on chart points." },
    directory:  { name: "Tools directory", hero: "A centred headline, a bold search field with keyboard shortcut, category chips and a grid of tool cards with icon, description, pricing tag and upvote counter.", comps: ["Search with / shortcut", "Category chips", "Tool cards", "Upvote counters"], resp: "Two-column card grid; chips scroll horizontally.", ia: "Search filters instantly; upvote animates with a bounce and count increment." },
    parallax:   { name: "Layered parallax landscape", hero: "Several landscape layers moving at different speeds, with the title placed between layers so the front ridge overlaps it, and copy and CTAs at the bottom.", comps: ["4–5 parallax layers", "Title between layers", "Bottom copy and CTAs"], resp: "Reduce to two layers on mobile; disable parallax on reduced motion.", ia: "Layers translate at 0.1–0.6× scroll speed; the title fades as the front ridge rises." },
    menu:       { name: "Full-screen menu navigation", hero: "An open full-screen menu: giant numbered links on the left, the active link highlighted with an arrow, and a preview image on the right that changes per link.", comps: ["Giant numbered menu links", "Preview image panel", "Close control", "Social and email footer"], resp: "Preview image hides; links stack at 15vw.", ia: "Hovering a link swaps the preview with a clip reveal; menu opens with a staggered link cascade." },
    brutal:     { name: "Experimental brutalist grid", hero: "A raw grid with thick borders, monospaced type, default-blue underlined links, a running timestamp, a marquee and rotated stickers that break the grid.", comps: ["Bordered raw grid", "Timestamp bar", "Underlined system-blue links", "Rotated stickers", "Marquee strip"], resp: "Grid stacks; stickers reposition but keep rotation.", ia: "Stickers are draggable; cursor is a crosshair; the timestamp ticks live." },
    micro:      { name: "Micro-interaction showcase", hero: "A grid of live UI components (toggle, button press, slider, checkboxes, like burst, progress ring, segmented control, stepper with toast) each frozen mid-animation.", comps: ["Toggle", "Pressed button", "Slider", "Checkbox list", "Like burst", "Progress ring", "Segmented control", "Stepper + toast"], resp: "Two-column component grid.", ia: "Every component is interactive with spring physics and haptic-like scale feedback." },
    kanban:     { name: "Kanban workspace UI", hero: "App shell with sidebar (keyboard hints, teams), a header with avatars, filter and new button, and four status columns of cards with tags and owners.", comps: ["Sidebar with keyboard hints", "Status columns with totals", "Cards with tag pills and avatars", "Filter and New actions"], resp: "Columns become a horizontal scroller with snap; sidebar becomes a drawer.", ia: "Cards drag between columns with placeholder shadows; keyboard shortcuts move focus." },
    cardHero:   { name: "Premium card hero", hero: "Copy and stats on the left; two tilted 3D credit cards on the right with brushed-metal texture and a light sheen sweeping across.", comps: ["Tilted 3D cards", "Brushed metal texture", "Animated sheen", "Benefit stats"], resp: "Cards stack above copy at smaller size.", ia: "Cards tilt with the cursor via perspective transforms; sheen follows tilt angle." },
    listing:    { name: "Search-led listings", hero: "A rounded hero image with headline overlay and a pill search bar overlapping its bottom edge, followed by a row of listing cards.", comps: ["Hero image with overlay copy", "Overlapping pill search bar", "Listing cards with favourite hearts and prices"], resp: "Search bar becomes a stacked card under the image; listings stack.", ia: "Search fields open popovers (date picker, guests); hearts toggle with a pop animation." },
    restaurant: { name: "Restaurant split with reservations", hero: "Full-height food photograph on the left; on the right the nav, headline, a reservation pill (date, guests, time, book) and a menu preview with dotted leaders.", comps: ["Full-height dish photo", "Reservation pill", "Menu with dotted leaders", "Opening-hours chip"], resp: "Photo becomes a top banner; reservation pill stacks.", ia: "Reservation fields open pickers; menu categories switch with a sliding underline." },
    canvas:     { name: "Design tool canvas UI", hero: "Toolbar, layers panel, a dotted canvas holding a selected frame with handles and multiplayer cursors, and a properties panel.", comps: ["Toolbar", "Layers tree", "Canvas with selection handles", "Multiplayer cursors", "Properties panel"], resp: "Panels become toggleable sheets; canvas fills the screen.", ia: "Live cursors move smoothly; selecting a layer highlights it on canvas." },
    docs:       { name: "Docs & notes app", hero: "Page-tree sidebar, breadcrumb bar with collaborators, and a centred document with cover, serif title, paragraphs, callout and checklist.", comps: ["Page tree", "Cover image", "Serif document title", "Callout block", "Checklist"], resp: "Sidebar becomes a drawer; document padding reduces to 20px.", ia: "Slash command menu; checklist items strike through with a soft animation." },
  };

  const SECTION = {
    logos: "Logo cloud: six customer wordmarks in muted tone",
    features: "Feature grid: three cards with icon tile, title and one-line benefit",
    split: "Alternating feature row: large image beside a heading, paragraph and checklist",
    stats: "Stats band: three oversized numbers on a surface-tinted band",
    testimonial: "Testimonial: one large quote in the display face with avatar, name and role",
    pricing: "Pricing: three tiers with the middle plan highlighted",
    gallery: "Work / gallery grid: three image tiles with captions and years",
    products: "Bestsellers: four product cards with swatches and prices",
    steps: "How it works: three numbered steps in accent numerals",
    cta: "Call-to-action band: accent-coloured rounded panel with headline and inverted button",
    footer: "Footer: brand blurb plus Product, Company and Legal columns",
  };

  const ANIM = {
    static: { label: "Static", text: "Keep motion minimal: 150–200ms colour and opacity transitions on hover/focus only. No scroll-triggered effects.", tech: "Pure CSS transitions" },
    subtle: { label: "Subtle motion", text: "Gentle entrance animations (fade + 16–40px rise, 600–900ms, ease-out cubic-bezier(.2,.8,.2,1)), soft floating loops on decorative elements and smooth hover states.", tech: "CSS keyframes + IntersectionObserver for reveal-on-scroll" },
    scroll: { label: "Scroll-driven", text: "Tie key animations to scroll position: staggered text reveals, pinned sections, progress indicators and scrubbed transforms. Use smooth inertial scrolling.", tech: "GSAP + ScrollTrigger (or CSS scroll-driven animations with a fallback) and Lenis for smooth scrolling" },
    "3d": { label: "3D / WebGL", text: "Render the hero object in real time with physically based materials, soft environment lighting and gentle idle rotation; respond to cursor and scroll.", tech: "Three.js (or React Three Fiber) with GLTF/procedural geometry, capped devicePixelRatio of 2 and a static image fallback" },
    cursor: { label: "Cursor effects", text: "Replace the cursor with a custom follower that lerps behind the pointer, grows over interactive elements and uses blend modes; add magnetic buttons.", tech: "requestAnimationFrame loop with lerp, pointer events and mix-blend-mode; disabled on touch" },
    parallax: { label: "Parallax", text: "Move background layers at different speeds relative to scroll for depth; keep text layers stable and legible.", tech: "transform: translate3d driven by scroll (GSAP or a lightweight rAF loop), disabled under prefers-reduced-motion" },
    micro: { label: "Micro-interactions", text: "Give every control tactile feedback: spring-based scale on press, animated state changes, counters that tick, toasts that confirm actions.", tech: "CSS transitions with spring-like cubic-beziers or Motion One / Framer Motion for springs" },
  };

  const STYLE = {
    Minimal: "restrained palette, abundant whitespace, one accent used sparingly",
    Bold: "oversized type, high contrast and confident blocks of colour",
    Editorial: "magazine-like hierarchy, serif display moments and ruled grids",
    Luxury: "slow pacing, refined serif type, generous margins and precious accent colour",
    Brutalist: "raw borders, visible structure, default-looking elements used deliberately",
    Glass: "frosted translucent surfaces with backdrop blur and soft borders",
    Playful: "rounded shapes, cheerful colour and bouncy motion",
    Corporate: "trustworthy structure, clear hierarchy and conservative motion",
    Futuristic: "dark surfaces, luminous accents and technical detailing",
    Organic: "warm natural tones, soft curves and tactile imagery",
    Retro: "nostalgic colour and type references with a modern grid",
    Monochrome: "a single-hue system where contrast and type do the work",
  };

  function spacing(d) {
    const st = d.st;
    if (st.includes("Minimal") || st.includes("Luxury") || st.includes("Editorial"))
      return "12-column grid, 1280px max content width, 24px gutters, 8pt spacing scale (8/16/24/40/64/96/160). Section padding 140–180px desktop, 72–96px mobile. Let the hero breathe: at least 96px above the headline.";
    if (st.includes("Brutalist"))
      return "Visible 12-column grid with 2px borders as dividers, zero radius, tight 16px internal padding, sections butt against each other with no gaps.";
    if (d.l === "dashboard" || d.l === "kanban" || d.l === "canvas" || d.l === "docs" || (d.l === "chat" && d.mode === "app"))
      return "App shell: 230–260px sidebar, 24–32px content padding, 14–16px card gaps, 4pt micro-scale for dense UI, 12–16px card radius.";
    return "12-column grid, 1200–1280px max width, 24px gutters, 8pt spacing scale. Section padding 110–140px desktop, 64–80px mobile. 16–28px corner radii on cards and panels.";
  }

  function build(d) {
    const L = LAYOUT[d.l] || LAYOUT.centered;
    const A = ANIM[d.an] || ANIM.subtle;
    const f = d.font, p = d.pal;
    const secs = AR.Mockup.sectionsFor(d);
    const cat = d.cat;
    const fullPage = !["dashboard", "kanban", "canvas", "docs"].includes(d.l) && !(d.l === "chat" && d.mode === "app");
    const copy = AR.catCopy[d.c] || AR.catCopy.landing;
    const n = (i) => String(i).padStart(2, "0");

    const out = [];
    out.push(`# ${d.title || d.t}: AI website generation prompt`);
    out.push("");
    out.push(`Design and build a ${d.ty.toLowerCase()} for "${d.b}". ${d.d}`);
    out.push("");
    out.push(`## 1. Website purpose`);
    const kind = cat.short === "AI" || cat.short === "3D" ? cat.short : cat.short.toLowerCase();
    out.push(`${d.b} is ${/^[aeiou]/i.test(kind) ? "an" : "a"} ${kind} brand. The page must communicate one idea in under five seconds: "${plain(d.h)}". Supporting message: "${d.s}" The primary goal is to drive the main action ("${(AR.Mockup && ctaFor(d)[0]) || "Get started"}") while building trust through ${copy.f.map((x) => x[0].toLowerCase()).join(", ")}.`);
    out.push("");
    out.push(`## 2. Target audience`);
    out.push(`${d.au}. Assume they are scanning quickly, often on mobile, and judge credibility from visual polish. Write copy in a confident, plain-spoken voice that respects their time.`);
    out.push("");
    out.push(`## 3. Visual direction`);
    out.push(`Style: ${d.st.join(" + ")}, meaning ${d.st.map((s) => STYLE[s]).filter(Boolean).join("; ")}. ${d.theme === "dark" ? "Dark theme" : "Light theme"} throughout.`);
    out.push(`Signature moment: ${d.sig}.`);
    out.push(`The overall impression should feel original, premium and intentional, not template-like.`);
    out.push("");
    out.push(`## 4. Layout`);
    out.push(`Archetype: ${L.name}.`);
    out.push(`Hero: ${L.hero}`);
    if (fullPage) {
      out.push(`Then, in order:`);
      secs.forEach((s, i) => out.push(`${n(i + 2)}. ${SECTION[s]}.`));
    } else {
      out.push(`This is an application screen; prioritise the working UI over marketing sections. Below the fold add: ${secs.map((s) => SECTION[s].split(":")[0].toLowerCase()).join(", ")}.`);
    }
    out.push("");
    out.push(`## 5. Typography`);
    out.push(`- Display: ${f.d}, weight ${f.dw}, letter-spacing -2% to -3%, line-height 0.95–1.05.${f.it ? " Use the italic for the accent word in each headline." : " Highlight the accent word in each headline with the accent colour instead of italics."}`);
    out.push(`- Body: ${f.b}, 400/500/600, 16–19px, line-height 1.5–1.6, max line length 60–70 characters.`);
    out.push(`- Scale: hero headline clamp(2.4rem, 6.5vw, 6.5rem); H2 clamp(2rem, 4vw, 3.5rem); eyebrow 12px uppercase with +12% tracking.`);
    out.push(`- Pairing note: ${f.note}. Load via Google Fonts with font-display: swap and metric-matched fallbacks.`);
    out.push(`- Hero copy: headline "${plain(d.h)}"; subline "${d.s}".`);
    out.push("");
    out.push(`## 6. Colour palette`);
    out.push(`- Background ${p.bg}: page canvas`);
    out.push(`- Surface ${p.sf}: cards, panels, inputs`);
    out.push(`- Text ${p.fg}: headings and body (use a 60–65% mix toward the background for secondary text)`);
    out.push(`- Accent ${p.ac}: primary buttons, accent words, active states`);
    out.push(`- Secondary accent ${p.ac2}: highlights, charts, illustrations, hover details`);
    out.push(`Define these as CSS custom properties. Keep the accent to roughly 10% of any screen. All text must meet WCAG AA contrast (4.5:1 body, 3:1 large text).`);
    out.push("");
    out.push(`## 7. Components`);
    L.comps.forEach((c) => out.push(`- ${c}`));
    out.push(`- Navigation: logo "${d.b}", 3–5 links, primary CTA; collapses into an accessible hamburger drawer under 768px`);
    out.push(`- Buttons: pill-shaped primary (accent fill) and ghost (1.5px outline) variants with visible focus rings`);
    out.push("");
    out.push(`## 8. Spacing & grid`);
    out.push(spacing(d));
    out.push("");
    out.push(`## 9. Animations`);
    out.push(`Motion profile: ${A.label}. ${A.text}`);
    out.push(`Respect prefers-reduced-motion by replacing movement with simple opacity fades.`);
    out.push("");
    out.push(`## 10. Interactions`);
    out.push(`- ${L.ia}`);
    out.push(`- Hover: links shift colour within 150ms; cards lift 4px with a soft shadow; buttons darken 6% and scale to 0.98 on press.`);
    out.push(`- Every interactive element is reachable by keyboard with a visible focus state.`);
    out.push("");
    out.push(`## 11. Responsive behaviour`);
    out.push(`- Breakpoints: 1440 / 1024 / 768 / 390.`);
    out.push(`- ${L.resp}`);
    out.push(`- Touch targets at least 44×44px; no horizontal scrolling at any width; hero fits within the first viewport on a 390×844 screen.`);
    out.push("");
    out.push(`## 12. Technical implementation`);
    out.push(`- Semantic HTML5 landmarks (header, nav, main, section, footer), one h1, logical heading order, alt text on all imagery.`);
    out.push(`- Styling with modern CSS (custom properties, Grid, Flexbox, clamp(), container queries where useful). No CSS framework is required; Tailwind is acceptable if preferred.`);
    out.push(`- Motion stack: ${A.tech}.`);
    out.push(`- Performance: LCP under 2.5s, CLS under 0.1, responsive AVIF/WebP images with width/height set, lazy-load below-the-fold media, preload the display font.`);
    out.push(`- Accessibility: WCAG 2.2 AA, aria-labels on icon buttons, focus management for any modal or drawer.`);
    out.push(`- SEO: descriptive <title> and meta description, Open Graph tags, and structured data appropriate to a ${cat.short.toLowerCase()} site.`);
    out.push("");
    out.push(`## 13. Deliverable`);
    out.push(`A complete, production-ready, responsive page with realistic copy (no lorem ipsum), original imagery or tasteful placeholders that match the palette, and clean, well-commented code.`);
    return out.join("\n");
  }

  function ctaFor(d) {
    const map = {
      hero: ["Start free trial"], landing: ["Get started"], portfolio: ["View work"], ecommerce: ["Shop now"], "3d": ["Launch experience"], ai: ["Try it free"],
      interactive: ["Start exploring"], fintech: ["Open account"], realestate: ["Browse homes"], travel: ["Book your stay"], restaurant: ["Reserve a table"],
      education: ["Start learning"], healthcare: ["Book appointment"], gaming: ["Wishlist now"], architecture: ["View projects"], editorial: ["Subscribe"],
      webapp: ["Get started"], mobile: ["Download app"], dashboard: ["Get started"],
    };
    return map[d.c] || ["Get started"];
  }

  /* Structured info for the detail page */
  function structure(d) {
    const L = LAYOUT[d.l] || LAYOUT.centered;
    return [{ name: "Hero · " + L.name, desc: L.hero }].concat(
      AR.Mockup.sectionsFor(d).map((s) => {
        const [name, desc] = SECTION[s].split(": ");
        return { name, desc: desc.charAt(0).toUpperCase() + desc.slice(1) + "." };
      })
    );
  }
  function interaction(d) {
    const L = LAYOUT[d.l] || LAYOUT.centered;
    const A = ANIM[d.an] || ANIM.subtle;
    return { label: A.label, motion: A.text, detail: L.ia, tech: A.tech, responsive: L.resp };
  }

  const cache = {};
  AR.Prompt = {
    build: (d) => cache[d.id] || (cache[d.id] = build(d)),
    structure,
    interaction,
    layoutName: (d) => (LAYOUT[d.l] || LAYOUT.centered).name,
    anim: ANIM,
  };
})(window.AR);
