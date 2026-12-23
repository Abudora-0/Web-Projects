"use strict";

(function () {

/* ---------- helpers ---------- */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const PAGE = document.body.dataset.page;
const main = $("#main");
const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const money = (n) => "$" + n.toLocaleString("en-US", Number.isInteger(n) ? {} : { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const grams = (g) => (g >= 1000 ? (g / 1000).toFixed(2) + " kg" : Number(g.toFixed(1)) + " g");
const plural = (n, word) => n + " " + word + (n === 1 ? "" : "s");
const hashValue = () => { try { return decodeURIComponent(location.hash.slice(1)); } catch (e) { return ""; } };

const ICONS = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 5 5"/>',
  heart: '<path d="M12 20.5 4.2 12.8a5 5 0 0 1 7.1-7.1l.7.7.7-.7a5 5 0 0 1 7.1 7.1z"/>',
  cart: '<path d="M8 7V5.5A1.5 1.5 0 0 1 9.5 4h5A1.5 1.5 0 0 1 16 5.500V7"/><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7v13M16 7v13"/>',
  menu: '<path d="M3 7h18M3 12h18M3 17h18"/>',
  close: '<path d="m5 5 14 14M19 5 5 19"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  star: '<path d="m12 3 2.700 5.800 6.300.8-4.600 4.400 1.200 6.200L12 17.100l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z"/>'
};
const icon = (name) => '<svg class="icon icon-' + name + '" viewBox="0 0 24 24" aria-hidden="true">' + ICONS[name] + "</svg>";

/* ---------- storage ---------- */
const KEYS = {
  cart: "terminal_cart_v2", saved: "terminal_saved_v1", kits: "terminal_rigs_v1",
  reviews: "terminal_reviews_v1", recent: "terminal_recent_v1", orders: "terminal_orders_v1",
  sold: "terminal_sold_v1", compare: "terminal_compare_v1", watch: "terminal_watch_v1"
};
const read = (k, fallback) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? fallback : v; } catch (e) { return fallback; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage full or blocked */ } };

/* ---------- catalog lookups ---------- */
const product = (id) => PRODUCTS.find((p) => p.id === id);
const department = (key) => DEPARTMENTS.find((d) => d.key === key);
const fullName = (p) => p.name + " " + p.kind.toLowerCase();
const stockOf = (p) => Math.max(0, p.stock - (read(KEYS.sold, {})[p.id] || 0));
const photo = (p, small) => "img/" + p.photos[0] + (small ? "-600" : "") + ".webp";
const thumb = (p, alt) => '<img src="' + photo(p, true) + '" alt="' + esc(alt || "") + '" width="600" height="600" loading="lazy">';

let cart = read(KEYS.cart, []).filter((l) => l && product(l.id) && l.qty > 0);
let saved = read(KEYS.saved, []).filter(product);
let compare = read(KEYS.compare, []).filter(product).slice(0, 4);

function reviewsFor(id) {
  const seed = (SEED_REVIEWS[id] || []).map(([name, stars, text]) => ({ name, stars, text }));
  return seed.concat(read(KEYS.reviews, {})[id] || []);
}
function ratingFor(id) {
  const r = reviewsFor(id);
  return { avg: r.length ? r.reduce((s, x) => s + x.stars, 0) / r.length : 0, count: r.length };
}
function stockStatus(p) {
  const n = stockOf(p);
  if (n === 0) return { cls: "is-out", text: "Sold out" };
  if (n <= 8) return { cls: "is-low", text: "Only " + n + " left" };
  return { cls: "is-in", text: "In stock" };
}

/* ---------- shared markup ---------- */
const gate = (code) => '<span class="gate">' + code + "</span>";
const status = (p) => { const s = stockStatus(p); return '<span class="status ' + s.cls + '">' + s.text + "</span>"; };
const rating = (avg) => '<span class="rating">' + icon("star") + '<span class="sr">Rated </span>' + avg.toFixed(1) + "</span>";
const stepper = (value, key) =>
  '<span class="stepper"' + (key ? ' data-key="' + key + '"' : "") + ">" +
    '<button type="button" data-step="-1" aria-label="Decrease">&minus;</button>' +
    '<output>' + value + "</output>" +
    '<button type="button" data-step="1" aria-label="Increase">+</button></span>';
const pageHead = (title, text) => '<header class="page-head"><h1>' + title + "</h1>" + (text ? "<p>" + text + "</p>" : "") + "</header>";
const empty = (title, text, link) => '<div class="empty"><h2>' + title + "</h2><p>" + text + "</p>" + (link || "") + "</div>";

function card(p) {
  const name = esc(fullName(p));
  const out = stockOf(p) === 0;
  return '<article class="card">' +
    '<div class="card-photo"><a href="product.html#' + p.id + '" tabindex="-1" aria-hidden="true">' + thumb(p) + "</a>" +
      '<button type="button" class="save" data-save="' + p.id + '" aria-label="Save ' + name + '">' + icon("heart") + "</button></div>" +
    '<div class="card-title">' + gate(p.gate) + '<h3><a href="product.html#' + p.id + '">' + esc(p.name) + "</a></h3>" +
      '<span class="price">' + money(p.price) + "</span></div>" +
    '<p class="card-kind">' + esc(p.kind) + "</p>" +
    '<p class="card-facts">' + rating(ratingFor(p.id).avg) + "<span>" + grams(p.weight) + "</span>" + status(p) + "</p>" +
    '<div class="card-actions">' +
      '<button type="button" class="btn btn-primary" data-add="' + p.id + '"' + (out ? " disabled" : "") + ' aria-label="Add ' + name + ' to cart">' + (out ? "Sold out" : "Add to cart") + "</button>" +
      '<button type="button" class="btn btn-quiet" data-compare="' + p.id + '" aria-label="Compare ' + name + '">Compare</button>' +
    "</div></article>";
}

/* ---------- state changes ---------- */
let onChange = null;

/* Updates every toggle and counter in place so photos never reload. */
function syncState() {
  const count = cart.reduce((n, l) => n + l.qty, 0);
  $$("[data-cart-count]").forEach((el) => { el.textContent = count; el.hidden = !count; });
  $$("[data-saved-count]").forEach((el) => { el.textContent = saved.length; el.hidden = !saved.length; });
  $$("[data-save]").forEach((b) => {
    const on = saved.includes(b.dataset.save);
    b.setAttribute("aria-pressed", on);
    const label = $("[data-label]", b);
    if (label) label.textContent = on ? "Saved" : "Save";
  });
  $$("[data-compare]").forEach((b) => {
    const on = compare.includes(b.dataset.compare);
    b.setAttribute("aria-pressed", on);
    if (!b.hasAttribute("data-keep-label")) b.textContent = on ? "Comparing" : "Compare";
  });
  renderTray();
}
function commit() {
  write(KEYS.cart, cart);
  write(KEYS.saved, saved);
  write(KEYS.compare, compare);
  if (onChange) onChange();
  syncState();
}

function addToCart(id, qty, quiet) {
  const p = product(id);
  const line = cart.find((l) => l.id === id);
  const room = stockOf(p) - (line ? line.qty : 0);
  if (room <= 0) { toast("No more " + p.name + " in stock", true); return false; }
  const n = Math.min(qty, room);
  if (line) line.qty += n; else cart.push({ id, qty: n });
  commit();
  if (!quiet) toast(p.name + " added to cart");
  return true;
}
function setQty(id, qty) {
  const line = cart.find((l) => l.id === id);
  if (!line) return;
  line.qty = clamp(qty, 1, Math.max(1, stockOf(product(id))));
  commit();
}
function toggleSave(id) {
  const on = !saved.includes(id);
  saved = on ? [id].concat(saved) : saved.filter((x) => x !== id);
  commit();
  toast(product(id).name + (on ? " saved" : " removed from saved"));
}
function toggleCompare(id) {
  if (compare.includes(id)) compare = compare.filter((x) => x !== id);
  else if (compare.length === 4) { toast("You can compare four at a time", true); return; }
  else compare.push(id);
  commit();
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-add], [data-save], [data-compare]");
  if (!b) return;
  if (b.dataset.add) addToCart(b.dataset.add, 1);
  else if (b.dataset.save) toggleSave(b.dataset.save);
  else toggleCompare(b.dataset.compare);
});

/* ---------- chrome ---------- */
const NAV = [
  { href: "./", label: "Shop", key: "shop" },
  { href: "compare.html", label: "Compare", key: "compare" },
  { href: "build.html", label: "Pack a kit", key: "kits" },
  { href: "intel.html", label: "Guides", key: "guides" }
];

function renderChrome() {
  const current = (key) => (key === PAGE ? ' aria-current="page"' : "");
  main.insertAdjacentHTML("beforebegin",
    '<a class="skip" href="#main">Skip to content</a>' +
    '<header class="sign"><div class="wrap sign-in">' +
      '<a class="brand" href="./">The Terminal</a>' +
      '<nav class="nav" id="nav" aria-label="Main">' +
        NAV.map((n) => '<a href="' + n.href + '"' + current(n.key) + ">" + n.label + "</a>").join("") +
      "</nav>" +
      '<div class="sign-tools">' +
        '<button type="button" class="tool" id="open-search">' + icon("search") + '<span class="tool-label">Search</span></button>' +
        '<a class="tool" href="saved.html"' + current("saved") + ">" + icon("heart") + '<span class="tool-label">Saved</span><b data-saved-count hidden></b></a>' +
        '<a class="tool" href="cart.html"' + current("cart") + ">" + icon("cart") + '<span class="tool-label">Cart</span><b data-cart-count hidden></b></a>' +
        '<button type="button" class="tool menu-btn" id="menu" aria-label="Menu" aria-expanded="false" aria-controls="nav">' + icon("menu") + icon("close") + "</button>" +
      "</div></div></header>");
  main.insertAdjacentHTML("afterend",
    '<footer class="footer"><div class="wrap">' +
      "<p>The Terminal is a demo shop. Nothing is charged or shipped, and your cart stays in this browser.</p>" +
      '<p>Photos from Unsplash. <a href="img/_credits.json">See the photographers</a></p>' +
    "</div></footer>" +
    '<div class="tray" id="tray" hidden></div>' +
    '<div class="toasts" id="toasts" role="status"></div>');

  const nav = $("#nav"), menu = $("#menu");
  const setMenu = (open) => { nav.classList.toggle("is-open", open); menu.setAttribute("aria-expanded", open); };
  menu.addEventListener("click", () => setMenu(!nav.classList.contains("is-open")));
  document.addEventListener("click", (e) => { if (!e.target.closest(".sign")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
}

function renderTray() {
  const tray = $("#tray");
  const show = compare.length > 0 && (PAGE === "shop" || PAGE === "product");
  tray.hidden = !show;
  document.body.classList.toggle("has-tray", show);
  if (!show) return;
  tray.innerHTML = '<div class="tray-items">' + compare.map((id) => {
    const p = product(id);
    return '<button type="button" data-compare="' + id + '" data-keep-label aria-label="Remove ' + esc(p.name) + ' from compare">' + thumb(p) + icon("close") + "</button>";
  }).join("") + "</div>" +
    (compare.length > 1
      ? '<a class="btn btn-sign" href="compare.html">Compare ' + compare.length + "</a>"
      : '<span class="tray-hint">Pick one more to compare</span>');
}

function toast(msg, isError) {
  const el = document.createElement("div");
  el.className = "toast" + (isError ? " is-error" : "");
  el.textContent = msg;
  $("#toasts").appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

/* ---------- search ---------- */
function mountSearch() {
  const dlg = document.createElement("dialog");
  dlg.className = "search";
  dlg.setAttribute("aria-label", "Search");
  dlg.innerHTML =
    '<div class="search-bar">' + icon("search") +
      '<input type="text" id="search-input" placeholder="Try USB-C, sleep or keyboard" autocomplete="off" spellcheck="false" aria-label="Search products and guides">' +
      '<button type="button" class="icon-btn" id="search-close" aria-label="Close search">' + icon("close") + "</button></div>" +
    '<div class="search-results" id="search-results"></div>';
  document.body.appendChild(dlg);
  const input = $("#search-input"), results = $("#search-results");

  function draw() {
    const q = input.value.trim().toLowerCase();
    const items = q ? PRODUCTS.filter((p) => matches(p, q)) : PRODUCTS.slice().sort((a, b) => b.added - a.added).slice(0, 5);
    const guides = q ? GUIDES.filter((g) => (g.title + " " + g.synopsis).toLowerCase().includes(q)) : [];
    results.innerHTML = items.map((p) =>
      '<a href="product.html#' + p.id + '">' + thumb(p) + "<span><strong>" + esc(p.name) + "</strong> " + esc(p.kind) + "</span><span>" + money(p.price) + "</span></a>"
    ).join("") + guides.map((g) =>
      '<a href="intel.html#' + g.slug + '">' + thumb(product(g.related[0])) + "<span><strong>" + esc(g.title) + "</strong></span><span>Guide</span></a>"
    ).join("") || '<p>Nothing matches "' + esc(q) + '". Try a shorter word, or a spec like USB-C.</p>';
  }
  function open() {
    if (dlg.open) return;
    input.value = "";
    draw();
    dlg.showModal();
    input.focus();
  }

  $("#open-search").addEventListener("click", open);
  $("#search-close").addEventListener("click", () => dlg.close());
  input.addEventListener("input", draw);
  dlg.addEventListener("click", (e) => { if (e.target === dlg || e.target.closest("a")) dlg.close(); });
  dlg.addEventListener("keydown", (e) => {
    const links = $$("a", results), i = links.indexOf(document.activeElement);
    if (e.key === "Enter" && document.activeElement === input && links[0]) { e.preventDefault(); links[0].click(); }
    if (e.key === "ArrowDown" && links.length) { e.preventDefault(); links[Math.min(i + 1, links.length - 1)].focus(); }
    if (e.key === "ArrowUp" && links.length) { e.preventDefault(); (i > 0 ? links[i - 1] : input).focus(); }
  });
  document.addEventListener("keydown", (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if ((e.key === "/" && !typing) || (e.key === "k" && (e.ctrlKey || e.metaKey))) { e.preventDefault(); open(); }
  });
}
function matches(p, q) {
  return [p.gate, p.name, p.kind, department(p.category).label, p.tagline, p.tags.join(" "), p.specs.flat().join(" ")].join(" ").toLowerCase().includes(q);
}

/* ---------- themed select: button plus listbox, native select keeps the value ---------- */
function enhanceSelect(sel) {
  const id = sel.id + "-list";
  const labelText = sel.closest("label, .field").querySelector(".label").textContent;
  const wrap = document.createElement("div");
  wrap.className = "select";
  sel.before(wrap);
  wrap.append(sel);
  sel.hidden = true;
  wrap.insertAdjacentHTML("beforeend",
    '<button type="button" class="select-btn" role="combobox" aria-haspopup="listbox" aria-expanded="false" aria-controls="' + id + '" aria-label="' + esc(labelText) + '"><span></span>' + icon("down") + "</button>" +
    '<ul class="select-list" role="listbox" id="' + id + '" hidden>' +
      Array.from(sel.options).map((o, i) => '<li role="option" id="' + id + i + '" data-i="' + i + '">' + esc(o.textContent) + "</li>").join("") + "</ul>");
  const btn = $(".select-btn", wrap), list = $(".select-list", wrap);

  function sync() {
    $("span", btn).textContent = sel.options[sel.selectedIndex].textContent;
    $$("li", list).forEach((li, i) => li.setAttribute("aria-selected", i === sel.selectedIndex));
    btn.setAttribute("aria-activedescendant", id + sel.selectedIndex);
  }
  const setOpen = (open) => { list.hidden = !open; btn.setAttribute("aria-expanded", open); };
  function pick(i) {
    sel.selectedIndex = clamp(i, 0, sel.options.length - 1);
    sel.dispatchEvent(new Event("change", { bubbles: true }));
  }
  btn.addEventListener("click", (e) => { e.preventDefault(); setOpen(list.hidden); });
  btn.addEventListener("keydown", (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step) { e.preventDefault(); if (list.hidden) setOpen(true); else pick(sel.selectedIndex + step); }
    if (e.key === "Escape" || e.key === "Tab") setOpen(false);
  });
  list.addEventListener("click", (e) => {
    e.preventDefault();
    const li = e.target.closest("li");
    if (li) { pick(Number(li.dataset.i)); setOpen(false); btn.focus(); }
  });
  document.addEventListener("click", (e) => { if (!wrap.contains(e.target)) setOpen(false); });
  sel.addEventListener("change", sync);
  sync();
}

const pages = {};

/* ---------- shop ---------- */
const BOARDS = [
  { label: "New arrivals", pick: (l) => l.sort((a, b) => b.added - a.added) },
  { label: "Top rated", pick: (l) => l.sort((a, b) => ratingFor(b.id).avg - ratingFor(a.id).avg) },
  { label: "Under $100", pick: (l) => l.filter((p) => p.price < 100).sort((a, b) => a.price - b.price) }
];
const SORTS = {
  newest: ["Newest", (a, b) => b.added - a.added],
  low: ["Price, low to high", (a, b) => a.price - b.price],
  high: ["Price, high to low", (a, b) => b.price - a.price],
  rating: ["Top rated", (a, b) => ratingFor(b.id).avg - ratingFor(a.id).avg],
  light: ["Lightest", (a, b) => a.weight - b.weight]
};
const MAX_PRICE = 250;

pages.shop = function () {
  const tags = Array.from(new Set(PRODUCTS.flatMap((p) => p.tags))).sort();
  const filter = { dept: "", q: "", sort: "newest", max: MAX_PRICE, stock: false, tags: new Set() };
  if (department(hashValue())) filter.dept = hashValue();

  main.innerHTML =
    '<section class="hero wrap">' +
      "<h1>Good gear, now arriving</h1>" +
      '<div class="arrivals">' +
        '<div class="board">' +
          '<div class="board-tabs" role="group" aria-label="Board">' + BOARDS.map((b, i) => '<button type="button" data-board="' + i + '" aria-pressed="' + (i === 0) + '">' + b.label + "</button>").join("") + "</div>" +
          '<div class="board-head" aria-hidden="true"><span>Gate</span><span>Product</span><span>Weight</span><span>Price</span></div>' +
          '<div id="board-rows"></div>' +
        "</div>" +
        '<a class="spotlight" id="spotlight"></a>' +
      "</div>" +
    "</section>" +
    '<section class="wrap" id="shop" aria-label="All products">' +
      '<div class="gates" role="group" aria-label="Department">' +
        [{ key: "", gate: "All", label: "Everything" }].concat(DEPARTMENTS).map((d) =>
          '<button type="button" data-dept="' + d.key + '"><b>' + d.gate + "</b><span>" + d.label + "</span><small>" +
          PRODUCTS.filter((p) => !d.key || p.category === d.key).length + "</small></button>").join("") +
      "</div>" +
      '<div class="toolbar">' +
        '<p id="count" aria-live="polite"></p>' +
        '<button type="button" class="btn btn-quiet" id="filter-btn" aria-expanded="false" aria-controls="filters">Filters</button>' +
        '<div class="field field-inline"><span class="label">Sort</span><select id="sort">' +
          Object.keys(SORTS).map((k) => '<option value="' + k + '">' + SORTS[k][0] + "</option>").join("") + "</select></div>" +
      "</div>" +
      '<div class="filters" id="filters" hidden>' +
        '<label class="field"><span class="label">Name or spec</span><input type="text" id="q" autocomplete="off"></label>' +
        '<label class="field"><span class="label">Up to <output id="max-out"></output></span><input type="range" id="max" min="50" max="' + MAX_PRICE + '" step="10" value="' + MAX_PRICE + '"></label>' +
        '<label class="check"><input type="checkbox" id="stock"> In stock only</label>' +
        '<div class="chips" role="group" aria-label="Features">' + tags.map((t) => '<button type="button" data-tag="' + t + '" aria-pressed="false">' + t + "</button>").join("") + "</div>" +
        '<button type="button" class="link" id="reset">Clear filters</button>' +
      "</div>" +
      '<div class="grid" id="grid"></div>' +
    "</section>" +
    '<section class="wrap block"><div class="block-head"><h2>Know before you buy</h2><a href="intel.html">All guides</a></div><div class="guide-row">' + GUIDES.slice(0, 3).map(guideCard).join("") + "</div></section>" +
    recentSection();

  /* arrivals board */
  const rows = $("#board-rows"), spot = $("#spotlight");
  let settle;
  function show(id) {
    const p = product(id);
    if (spot.dataset.id === id) return;
    spot.dataset.id = id;
    spot.href = "product.html#" + id;
    spot.innerHTML = '<img src="' + photo(p) + '" alt="' + esc(fullName(p)) + '" width="1100" height="1100">' +
      '<span class="spot-sign">' + gate(p.gate) + "<span><strong>" + esc(p.name) + "</strong>" + esc(p.kind) + "</span></span>";
    $$("a", rows).forEach((a) => a.classList.toggle("is-active", a.dataset.id === id));
  }
  function drawBoard(i) {
    const list = BOARDS[i].pick(PRODUCTS.slice()).slice(0, 6);
    rows.innerHTML = list.map((p, n) =>
      '<a href="product.html#' + p.id + '" data-id="' + p.id + '" style="--n:' + n + '">' +
        "<span>" + gate(p.gate) + "</span><span><strong>" + esc(p.name) + "</strong> <em>" + esc(p.kind) + "</em></span><span>" + grams(p.weight) + "</span><span>" + money(p.price) + "</span></a>").join("");
    spot.dataset.id = "";
    show(list[0].id);
    /* background tabs can stall the flip with rows still hidden */
    rows.classList.remove("is-settled");
    clearTimeout(settle);
    settle = setTimeout(() => rows.classList.add("is-settled"), 1000);
  }
  ["mouseover", "focusin"].forEach((ev) => rows.addEventListener(ev, (e) => { const a = e.target.closest("a"); if (a) show(a.dataset.id); }));
  $$("[data-board]").forEach((b) => b.addEventListener("click", () => {
    $$("[data-board]").forEach((x) => x.setAttribute("aria-pressed", x === b));
    drawBoard(Number(b.dataset.board));
  }));
  drawBoard(0);

  /* grid */
  function draw() {
    const q = filter.q.trim().toLowerCase();
    const list = PRODUCTS.filter((p) =>
      (!filter.dept || p.category === filter.dept) && p.price <= filter.max &&
      (!filter.stock || stockOf(p) > 0) && (!q || matches(p, q)) &&
      Array.from(filter.tags).every((t) => p.tags.includes(t))
    ).sort(SORTS[filter.sort][1]);
    const active = filter.tags.size + (q ? 1 : 0) + (filter.stock ? 1 : 0) + (filter.max < MAX_PRICE ? 1 : 0);
    $("#count").textContent = plural(list.length, "product");
    $("#filter-btn").textContent = active ? "Filters (" + active + ")" : "Filters";
    $("#max-out").textContent = money(filter.max);
    $("#max").style.setProperty("--fill", (filter.max - 50) / (MAX_PRICE - 50) * 100 + "%");
    $$("[data-dept]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.dept === filter.dept));
    $("#grid").innerHTML = list.map(card).join("") ||
      empty("No products match", "Raise the price limit or drop a feature to see more.", '<button type="button" class="btn btn-primary" data-reset>Clear filters</button>');
    syncState();
  }
  function reset() {
    Object.assign(filter, { q: "", max: MAX_PRICE, stock: false });
    filter.tags.clear();
    $("#q").value = ""; $("#max").value = MAX_PRICE; $("#stock").checked = false;
    $$("[data-tag]").forEach((b) => b.setAttribute("aria-pressed", false));
    draw();
  }
  $$("[data-dept]").forEach((b) => b.addEventListener("click", () => {
    filter.dept = b.dataset.dept;
    history.replaceState(null, "", filter.dept ? "#" + filter.dept : location.pathname);
    draw();
  }));
  $("#filter-btn").addEventListener("click", (e) => {
    const f = $("#filters");
    f.hidden = !f.hidden;
    e.currentTarget.setAttribute("aria-expanded", !f.hidden);
  });
  $("#q").addEventListener("input", (e) => { filter.q = e.target.value; draw(); });
  $("#max").addEventListener("input", (e) => { filter.max = Number(e.target.value); draw(); });
  $("#stock").addEventListener("change", (e) => { filter.stock = e.target.checked; draw(); });
  $("#sort").addEventListener("change", (e) => { filter.sort = e.target.value; draw(); });
  $$("[data-tag]").forEach((b) => b.addEventListener("click", () => {
    const t = b.dataset.tag;
    if (!filter.tags.delete(t)) filter.tags.add(t);
    b.setAttribute("aria-pressed", filter.tags.has(t));
    draw();
  }));
  $("#reset").addEventListener("click", reset);
  $("#grid").addEventListener("click", (e) => { if (e.target.closest("[data-reset]")) reset(); });
  enhanceSelect($("#sort"));
  draw();
  if (filter.dept) $("#shop").scrollIntoView();
};

function recentSection() {
  const ids = read(KEYS.recent, []).filter(product).slice(0, 6);
  if (!ids.length) return "";
  return '<section class="wrap block"><div class="block-head"><h2>Recently viewed</h2></div><div class="recent">' + ids.map((id) => {
    const p = product(id);
    return '<a href="product.html#' + id + '">' + thumb(p) + "<strong>" + esc(p.name) + "</strong><span>" + money(p.price) + "</span></a>";
  }).join("") + "</div></section>";
}
function guideCard(g) {
  return '<a class="guide-card" href="intel.html#' + g.slug + '">' + thumb(product(g.related[0])) +
    "<h3>" + esc(g.title) + "</h3><p>" + esc(g.synopsis) + "</p><small>" + g.mins + " min read</small></a>";
}

/* ---------- product ---------- */
pages.product = function () {
  const p = product(hashValue());
  window.addEventListener("hashchange", () => location.reload());
  if (!p) {
    main.innerHTML = '<div class="wrap">' + empty("We can't find that product", "The link may be out of date.", '<a class="btn btn-primary" href="./">Browse the shop</a>') + "</div>";
    return;
  }
  document.title = fullName(p) + " | The Terminal";
  write(KEYS.recent, [p.id].concat(read(KEYS.recent, []).filter((x) => x !== p.id)).slice(0, 8));

  const dept = department(p.category), r = ratingFor(p.id), out = stockOf(p) === 0;
  const bars = [["Battery", p.metrics.battery], ["Portability", p.metrics.portability], ["Capability", p.metrics.capability], ["Value", p.metrics.value]];
  const related = PRODUCTS.filter((x) => x.category === p.category && x.id !== p.id);
  const guides = GUIDES.filter((g) => g.related.includes(p.id));
  let qty = 1;

  main.innerHTML =
    '<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="./">Shop</a><a href="./#' + dept.key + '">' + dept.label + "</a><span>" + esc(p.name) + "</span></nav>" +
    '<div class="detail">' +
      '<div class="gallery"><div class="gallery-main" id="stage"></div><div class="gallery-thumbs" role="group" aria-label="Views">' +
        p.photos.map((f, i) => '<button type="button" data-view="' + i + '" aria-label="Photo ' + (i + 1) + '"><img src="img/' + f + '-600.webp" alt="" width="600" height="600"></button>').join("") +
        '<button type="button" data-view="parts" aria-label="Parts diagram">' + p.diagram + "</button></div></div>" +
      '<div class="info">' +
        '<div class="info-title">' + gate(p.gate) + "<h1>" + esc(p.name) + "<span>" + esc(p.kind) + "</span></h1></div>" +
        '<p class="lead">' + esc(p.tagline) + "</p>" +
        '<p class="card-facts">' + rating(r.avg) + '<a href="#reviews" id="to-reviews">' + plural(r.count, "review") + "</a>" + status(p) + "</p>" +
        '<div class="buy"><strong class="buy-price">' + money(p.price) + "</strong>" + stepper(1) +
          '<button type="button" class="btn btn-sign" id="add"' + (out ? " disabled" : "") + ">" + (out ? "Sold out" : "Add to cart") + "</button></div>" +
        '<div class="buy-more"><button type="button" class="btn btn-quiet btn-icon" data-save="' + p.id + '">' + icon("heart") + "<span data-label>Save</span></button>" +
          '<button type="button" class="btn btn-quiet" data-compare="' + p.id + '">Compare</button></div>' +
        '<dl class="specs">' + p.specs.map(([k, v]) => "<div><dt>" + esc(k) + "</dt><dd>" + esc(v) + "</dd></div>").join("") + "</dl>" +
        '<dl class="bars">' + bars.map(([k, v]) => "<div><dt>" + k + "</dt><dd>" +
          (v ? '<span class="bar" style="--v:' + v + '" role="img" aria-label="' + v + ' out of 5"></span>' : "Runs on external power") + "</dd></div>").join("") + "</dl>" +
      "</div></div>" +
    (guides.length ? '<section class="block"><div class="block-head"><h2>How it works</h2></div>' + guides.map((g) =>
      '<a class="guide-line" href="intel.html#' + g.slug + '"><strong>' + esc(g.title) + "</strong><span>" + esc(g.synopsis) + "</span><small>" + g.mins + " min read</small></a>").join("") + "</section>" : "") +
    '<section class="block reviews" id="reviews"><div><h2>Reviews</h2><div id="review-list"></div></div>' +
      '<form class="panel" id="review-form" novalidate><h3>Write a review</h3>' +
        '<label class="field"><span class="label">Your name</span><input type="text" id="rv-name" maxlength="24" autocomplete="off"></label>' +
        '<div class="field"><span class="label">Rating</span><select id="rv-stars">' + [5, 4, 3, 2, 1].map((n) => '<option value="' + n + '">' + plural(n, "star") + "</option>").join("") + "</select></div>" +
        '<label class="field"><span class="label">Review</span><textarea id="rv-text" rows="4" maxlength="240"></textarea></label>' +
        '<p class="error" id="rv-error" role="alert"></p><button type="submit" class="btn btn-primary">Post review</button></form></section>' +
    '<section class="block"><div class="block-head"><h2>Also at gate ' + dept.gate + '</h2></div><div class="grid">' + related.map(card).join("") + "</div></section></div>";

  function view(v) {
    $("#stage").innerHTML = v === "parts" ? p.diagram : '<img src="img/' + p.photos[v] + '.webp" alt="' + esc(fullName(p)) + '" width="1100" height="1100">';
    $$("[data-view]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.view === String(v)));
  }
  $$("[data-view]").forEach((b) => b.addEventListener("click", () => view(b.dataset.view)));
  view(0);

  $(".buy .stepper").addEventListener("click", (e) => {
    const b = e.target.closest("[data-step]");
    if (!b) return;
    qty = clamp(qty + Number(b.dataset.step), 1, Math.max(1, stockOf(p)));
    $(".buy output").textContent = qty;
  });
  $("#add").addEventListener("click", () => addToCart(p.id, qty));
  /* the hash holds the product id, so scroll instead of following the anchor */
  $("#to-reviews").addEventListener("click", (e) => { e.preventDefault(); $("#reviews").scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); });

  const drawReviews = () => {
    $("#review-list").innerHTML = reviewsFor(p.id).map((rv) =>
      '<article class="review"><header><strong>' + esc(rv.name) + "</strong>" + rating(rv.stars) + "</header><p>" + esc(rv.text) + "</p></article>").join("");
  };
  drawReviews();
  enhanceSelect($("#rv-stars"));
  $("#review-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#rv-name").value.trim(), text = $("#rv-text").value.trim();
    const problem = name.length < 2 ? "Add your name, two letters or more." : text.length < 4 ? "Write a few words about the product." : "";
    $("#rv-error").textContent = problem;
    if (problem) return;
    const all = read(KEYS.reviews, {});
    all[p.id] = (all[p.id] || []).concat({ name, stars: Number($("#rv-stars").value), text });
    write(KEYS.reviews, all);
    $("#rv-name").value = $("#rv-text").value = "";
    drawReviews();
    toast("Review posted");
  });
};

/* ---------- compare ---------- */
pages.compare = function () {
  const linked = hashValue().split(",").filter(product);
  if (linked.length) { compare = linked.slice(0, 4); write(KEYS.compare, compare); }

  function row(label, values, better) {
    const nums = values.map((v) => parseFloat(String(v).replace(/[^0-9.]/g, "")));
    const best = better && nums.every((n) => !isNaN(n)) && new Set(nums).size > 1 ? Math[better](...nums) : null;
    return '<tr><th scope="row">' + esc(label) + "</th>" + values.map((v, i) =>
      "<td" + (best !== null && nums[i] === best ? ' class="best"' : "") + ">" + esc(v) + "</td>").join("") + "</tr>";
  }
  function table(picks) {
    const keys = Array.from(new Set(picks.flatMap((p) => p.specs.map(([k]) => k)))).filter((k) => k !== "Weight");
    return '<div class="table-wrap" tabindex="0" role="region" aria-label="Comparison"><table class="compare"><thead><tr><td></td>' + picks.map((p) =>
      '<th scope="col"><a href="product.html#' + p.id + '">' + thumb(p) + "</a><strong>" + esc(p.name) + "</strong><span>" + esc(p.kind) + "</span>" +
      '<button type="button" class="link" data-compare="' + p.id + '" data-keep-label aria-label="Remove ' + esc(p.name) + '">Remove</button></th>').join("") + "</tr></thead><tbody>" +
      row("Price", picks.map((p) => money(p.price)), "min") +
      '<tr><th scope="row">Weight</th>' + (() => {
        const low = Math.min(...picks.map((p) => p.weight));
        return picks.map((p) => "<td" + (p.weight === low ? ' class="best"' : "") + ">" + grams(p.weight) + "</td>").join("");
      })() + "</tr>" +
      row("Rating", picks.map((p) => ratingFor(p.id).avg.toFixed(1)), "max") +
      keys.map((k) => row(k, picks.map((p) => (p.specs.find(([x]) => x === k) || [])[1] || "Not listed"))).join("") +
      '<tr><td></td>' + picks.map((p) => '<td><button type="button" class="btn btn-primary" data-add="' + p.id + '"' + (stockOf(p) ? "" : " disabled") + ">Add to cart</button></td>").join("") + "</tr>" +
      "</tbody></table></div>";
  }
  main.innerHTML = '<div class="wrap">' + pageHead("Compare", "Pick two to four products. The best price, weight and rating are marked in yellow.") +
    '<div id="table"></div><section class="block"><div class="block-head"><h2>Choose products</h2><button type="button" class="link" id="clear">Clear all</button></div><div class="picker">' +
    PRODUCTS.map((p) => '<button type="button" data-compare="' + p.id + '" data-keep-label>' + thumb(p) + "<strong>" + esc(p.name) + "</strong><span>" + esc(p.kind) + "</span></button>").join("") + "</div></section></div>";
  function draw() {
    const picks = compare.map(product);
    $("#table").innerHTML = picks.length > 1 ? table(picks) : "";
    $("#clear").hidden = !picks.length;
  }
  $("#clear").addEventListener("click", () => { compare = []; commit(); });
  onChange = draw;
  draw();
};

/* ---------- kits ---------- */
pages.kits = function () {
  const picks = {};
  if (location.hash.startsWith("#rig=")) hashValue().slice(4).split(".").map(product).filter(Boolean).forEach((p) => { picks[p.category] = p.id; });

  main.innerHTML = '<div class="wrap">' + pageHead("Pack a kit", "Choose up to one product from each gate. We add up the price and what it weighs in your bag.") +
    '<div class="kit"><div class="kit-gates">' + DEPARTMENTS.map((d) =>
      '<fieldset><legend><b class="gate">' + d.gate + "</b>" + d.label + '</legend><div class="kit-options">' + PRODUCTS.filter((p) => p.category === d.key).map((p) =>
        '<button type="button" data-pick="' + p.id + '" aria-pressed="false">' + thumb(p) + "<strong>" + esc(p.name) + "</strong><span>" + esc(p.kind) + "</span><span>" + money(p.price) + "</span></button>").join("") + "</div></fieldset>").join("") +
    '</div><aside class="panel kit-total" id="total" aria-live="polite"></aside></div><div id="kits"></div></div>';

  const chosen = () => DEPARTMENTS.map((d) => product(picks[d.key])).filter(Boolean);
  function draw() {
    const list = chosen();
    $$("[data-pick]").forEach((b) => b.setAttribute("aria-pressed", list.some((p) => p.id === b.dataset.pick)));
    $("#total").innerHTML = "<h2>Your kit</h2>" + (list.length
      ? '<ul class="lines">' + list.map((p) => "<li>" + thumb(p) + "<span>" + esc(p.name) + "</span><span>" + money(p.price) + "</span></li>").join("") + "</ul>" +
        '<dl class="sums"><div><dt>Weight</dt><dd>' + grams(list.reduce((s, p) => s + p.weight, 0)) + "</dd></div><div><dt>Total</dt><dd>" + money(list.reduce((s, p) => s + p.price, 0)) + "</dd></div></dl>" +
        '<button type="button" class="btn btn-sign" id="kit-cart">Add kit to cart</button>' +
        '<form id="kit-save"><label class="field"><span class="label">Save it for later</span><input type="text" id="kit-name" maxlength="28" placeholder="Weekend bag" autocomplete="off"></label><button type="submit" class="btn btn-quiet">Save kit</button></form>'
      : "<p>Nothing packed yet. Pick something from any gate to start.</p>");
  }
  function drawSaved() {
    const all = read(KEYS.kits, []);
    $("#kits").innerHTML = all.length ? '<section class="block"><div class="block-head"><h2>Saved kits</h2></div>' + all.map((k, i) => {
      const items = k.ids.map(product).filter(Boolean);
      return '<div class="kit-row"><div class="kit-thumbs">' + items.map((p) => thumb(p)).join("") + "</div><div><strong>" + esc(k.name) + "</strong><p>" + items.map((p) => esc(p.name)).join(", ") + "</p></div><span>" +
        money(items.reduce((s, p) => s + p.price, 0)) + '</span><button type="button" class="link" data-load="' + i + '">Open</button><button type="button" class="link" data-delete="' + i + '">Delete</button></div>';
    }).join("") + "</section>" : "";
  }
  main.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.pick) {
      const p = product(b.dataset.pick);
      picks[p.category] = picks[p.category] === p.id ? "" : p.id;
      draw();
    } else if (b.id === "kit-cart") {
      const added = chosen().filter((p) => addToCart(p.id, 1, true)).length;
      if (added) toast(plural(added, "product") + " added to cart");
    } else if (b.dataset.load) {
      DEPARTMENTS.forEach((d) => { picks[d.key] = ""; });
      read(KEYS.kits, [])[b.dataset.load].ids.map(product).filter(Boolean).forEach((p) => { picks[p.category] = p.id; });
      draw();
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
    } else if (b.dataset.delete) {
      const all = read(KEYS.kits, []);
      all.splice(Number(b.dataset.delete), 1);
      write(KEYS.kits, all);
      drawSaved();
    }
  });
  main.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#kit-name").value.trim();
    if (!name) { toast("Give the kit a name first", true); $("#kit-name").focus(); return; }
    write(KEYS.kits, [{ name, ids: chosen().map((p) => p.id), at: Date.now() }].concat(read(KEYS.kits, [])).slice(0, 20));
    $("#kit-name").value = "";
    drawSaved();
    toast("Kit saved");
  });
  draw();
  drawSaved();
};

/* ---------- guides ---------- */
pages.guides = function () {
  window.addEventListener("hashchange", () => location.reload());
  const g = GUIDES.find((x) => x.slug === hashValue());
  if (!g) {
    main.innerHTML = '<div class="wrap">' + pageHead("Guides", "How the gear works, and what the spec sheet leaves out.") + '<div class="guide-row guide-all">' + GUIDES.map(guideCard).join("") + "</div></div>";
    return;
  }
  document.title = g.title + " | The Terminal";
  const p = product(g.related[0]);
  main.innerHTML = '<div class="wrap"><nav class="crumbs" aria-label="Breadcrumb"><a href="intel.html">Guides</a><span>' + department(p.category).label + "</span></nav>" +
    '<article class="article"><header><h1>' + esc(g.title) + "</h1><p>" + esc(g.synopsis) + "</p><small>" + g.mins + ' min read</small></header>' +
    '<div class="article-body">' + g.body.map((b) => (b.h ? "<h2>" + esc(b.h) + "</h2>" : "") + "<p>" + esc(b.p) + "</p>").join("") + "</div>" +
    '<aside><h2>In this guide</h2>' + card(p) + "</aside></article></div>";
};

/* ---------- saved ---------- */
pages.saved = function () {
  /* a made-up daily discount so price targets have something to hit */
  function today(p) {
    const d = new Date();
    let h = d.getDate() + d.getMonth() * 31;
    for (const c of p.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return p.price - (h % 18);
  }
  const targets = {};
  function draw() {
    const watch = read(KEYS.watch, {});
    main.innerHTML = '<div class="wrap">' + pageHead("Saved", saved.length ? "Set a target and we flag it when the price gets there. Daily prices here are simulated." : "") +
      (saved.length ? '<div class="rows">' + saved.map(product).map((p) => {
        const now = today(p), target = watch[p.id];
        targets[p.id] = targets[p.id] || Math.round(p.price * 0.9);
        return '<div class="row"><a class="row-photo" href="product.html#' + p.id + '" tabindex="-1" aria-hidden="true">' + thumb(p) + "</a>" +
          '<div class="row-main"><h2><a href="product.html#' + p.id + '">' + esc(p.name) + "</a></h2><p>" + esc(p.kind) + "</p>" +
            '<p class="row-price"><strong>' + money(now) + "</strong> today" + (now < p.price ? ", list price " + money(p.price) : "") + (target && now <= target ? ' <span class="hit">Target reached</span>' : "") + "</p></div>" +
          '<div class="row-side">' + (target
            ? "<span>Watching for " + money(target) + '</span><button type="button" class="link" data-unwatch="' + p.id + '">Stop watching</button>'
            : '<span class="label">Target price</span>' + stepper(targets[p.id], p.id) + '<button type="button" class="btn btn-quiet" data-watch="' + p.id + '">Watch price</button>') + "</div>" +
          '<div class="row-end"><button type="button" class="btn btn-primary" data-add="' + p.id + '"' + (stockOf(p) ? "" : " disabled") + '>Add to cart</button><button type="button" class="link" data-remove="' + p.id + '">Remove</button></div></div>';
      }).join("") + "</div>" + (saved.length > 1 ? '<p><a class="btn btn-quiet" href="compare.html#' + saved.slice(0, 4).join(",") + '">Compare saved</a></p>' : "")
      : empty("Nothing saved yet", "Tap the heart on any product to keep it here.", '<a class="btn btn-primary" href="./">Browse the shop</a>')) + "</div>";
  }
  main.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    const watch = read(KEYS.watch, {});
    if (b.dataset.step) {
      const el = b.closest(".stepper"), id = el.dataset.key;
      targets[id] = clamp(targets[id] + Number(b.dataset.step) * 5, 5, product(id).price);
      $("output", el).textContent = targets[id];
    } else if (b.dataset.watch) {
      watch[b.dataset.watch] = targets[b.dataset.watch];
      write(KEYS.watch, watch);
      draw();
    } else if (b.dataset.unwatch) {
      delete watch[b.dataset.unwatch];
      write(KEYS.watch, watch);
      draw();
    } else if (b.dataset.remove) toggleSave(b.dataset.remove);
  });
  onChange = draw;
  draw();
};

/* ---------- cart ---------- */
pages.cart = function () {
  const FIELDS = [["name", "Full name", "name"], ["address", "Address", "street-address"], ["city", "City", "address-level2"], ["zip", "Postal code", "postal-code"], ["country", "Country", "country-name"]];
  const form = {};
  let step = "items";
  const total = () => cart.reduce((s, l) => s + product(l.id).price * l.qty, 0);
  const weight = () => cart.reduce((s, l) => s + product(l.id).weight * l.qty, 0);
  const summary = (button) => '<aside class="panel"><h2>Summary</h2><dl class="sums"><div><dt>Items</dt><dd>' + cart.reduce((n, l) => n + l.qty, 0) +
    "</dd></div><div><dt>Weight</dt><dd>" + grams(weight()) + "</dd></div><div><dt>Total</dt><dd>" + money(total()) + "</dd></div></dl>" + button + "</aside>";

  function history() {
    const orders = read(KEYS.orders, []);
    if (!orders.length) return "";
    return '<section class="block"><div class="block-head"><h2>Past orders</h2></div>' + orders.map((o) =>
      '<details class="order"><summary><strong>' + esc(o.id) + "</strong><span>" + new Date(o.at).toLocaleDateString() + "</span><span>" + money(o.total) + "</span>" + icon("down") + "</summary><ul>" +
      o.items.map((it) => { const p = product(it.id); return "<li><span>" + it.qty + " x " + esc(p ? fullName(p) : it.name) + "</span><span>" + money(it.price * it.qty) + "</span></li>"; }).join("") +
      '</ul><button type="button" class="btn btn-quiet" data-reorder="' + esc(o.id) + '">Order again</button></details>').join("") + "</section>";
  }
  function drawItems() {
    main.innerHTML = '<div class="wrap">' + pageHead("Cart") + (cart.length
      ? '<div class="checkout"><div class="rows">' + cart.map((l) => {
          const p = product(l.id);
          return '<div class="row"><a class="row-photo" href="product.html#' + p.id + '" tabindex="-1" aria-hidden="true">' + thumb(p) + "</a>" +
            '<div class="row-main"><h2><a href="product.html#' + p.id + '">' + esc(p.name) + "</a></h2><p>" + esc(p.kind) + "</p></div>" +
            '<div class="row-side">' + stepper(l.qty, p.id) + '<button type="button" class="link" data-remove="' + p.id + '" aria-label="Remove ' + esc(p.name) + '">Remove</button></div>' +
            '<strong class="row-end">' + money(p.price * l.qty) + "</strong></div>";
        }).join("") + "</div>" + summary('<button type="button" class="btn btn-sign" id="checkout">Check out</button>') + "</div>"
      : empty("Your cart is empty", "Add something from the shop and it will wait here.", '<a class="btn btn-primary" href="./">Browse the shop</a>')) + history() + "</div>";
  }
  function drawShipping() {
    main.innerHTML = '<div class="wrap">' + pageHead("Where should it go?", "This is a demo, so a made-up address is fine.") +
      '<form class="checkout" id="ship" novalidate><div class="panel ship">' + FIELDS.map(([k, label, ac]) =>
        '<label class="field field-' + k + '"><span class="label">' + label + '</span><input type="text" name="' + k + '" autocomplete="' + ac + '" value="' + esc(form[k] || "") + '" aria-describedby="err-' + k + '"><span class="error" id="err-' + k + '"></span></label>').join("") +
      "</div>" + summary('<button type="submit" class="btn btn-sign">Place order</button><button type="button" class="btn btn-quiet" id="back">Back to cart</button>') + "</form></div>";
  }
  function placeOrder() {
    const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const order = {
      id: "TRM-" + Array.from({ length: 6 }, () => letters[Math.floor(Math.random() * letters.length)]).join(""),
      at: Date.now(), total: total(), ship: Object.assign({}, form),
      items: cart.map((l) => ({ id: l.id, name: fullName(product(l.id)), qty: l.qty, price: product(l.id).price }))
    };
    const mass = weight(), sold = read(KEYS.sold, {});
    cart.forEach((l) => { sold[l.id] = (sold[l.id] || 0) + l.qty; });
    write(KEYS.sold, sold);
    write(KEYS.orders, [order].concat(read(KEYS.orders, [])).slice(0, 20));
    cart = [];
    step = "done";
    commit();
    const fact = (k, v) => "<div><dt>" + k + "</dt><dd>" + esc(v) + "</dd></div>";
    main.innerHTML = '<div class="wrap">' + pageHead("Order placed", "Nothing was charged and nothing left this browser. Here is your pass.") +
      '<div class="pass"><div class="pass-main"><div class="pass-strip"><span>The Terminal</span><span>Order pass</span></div>' +
        '<dl>' + fact("Name", form.name) + fact("Destination", form.city + ", " + form.country) + fact("Date", new Date(order.at).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })) + fact("Weight", grams(mass)) + "</dl>" +
        "<ul>" + order.items.map((it) => "<li>" + gate(product(it.id).gate) + "<span>" + it.qty + " x " + esc(it.name) + "</span><span>" + money(it.price * it.qty) + "</span></li>").join("") + "</ul></div>" +
        '<div class="pass-stub"><div class="pass-strip"></div><dl>' + fact("Order", order.id) + fact("Total", money(order.total)) + '</dl><div class="barcode" aria-hidden="true"></div></div></div>' +
      '<p><a class="btn btn-primary" href="./">Keep browsing</a></p></div>';
    window.scrollTo(0, 0);
    main.focus();
  }
  function draw() {
    if (step === "items" || (step === "shipping" && !cart.length)) { step = "items"; drawItems(); }
    else if (step === "shipping") drawShipping();
  }

  main.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.step) {
      const id = b.closest(".stepper").dataset.key;
      setQty(id, cart.find((l) => l.id === id).qty + Number(b.dataset.step));
      const again = $('.stepper[data-key="' + id + '"] [data-step="' + b.dataset.step + '"]');
      if (again) again.focus();
    } else if (b.dataset.remove) { cart = cart.filter((l) => l.id !== b.dataset.remove); commit(); }
    else if (b.id === "checkout") { step = "shipping"; draw(); window.scrollTo(0, 0); $("[name=name]").focus(); }
    else if (b.id === "back") { step = "items"; draw(); syncState(); }
    else if (b.dataset.reorder) {
      const o = read(KEYS.orders, []).find((x) => x.id === b.dataset.reorder);
      const added = o.items.filter((it) => product(it.id) && addToCart(it.id, it.qty, true)).length;
      if (added) { toast(plural(added, "product") + " added to cart"); window.scrollTo(0, 0); }
    }
  });
  main.addEventListener("input", (e) => {
    if (!e.target.name) return;
    form[e.target.name] = e.target.value.trim();
    e.target.removeAttribute("aria-invalid");
    $("#err-" + e.target.name).textContent = "";
  });
  main.addEventListener("submit", (e) => {
    e.preventDefault();
    const missing = FIELDS.filter(([k]) => !form[k]);
    missing.forEach(([k, label]) => {
      $("[name=" + k + "]").setAttribute("aria-invalid", "true");
      $("#err-" + k).textContent = "Enter your " + label.toLowerCase() + ".";
    });
    if (missing.length) $("[name=" + missing[0][0] + "]").focus();
    else placeOrder();
  });
  onChange = () => { if (step === "items") draw(); };
  draw();
};

/* ---------- start ---------- */
main.tabIndex = -1;
renderChrome();
mountSearch();
pages[PAGE]();
syncState();

})();
