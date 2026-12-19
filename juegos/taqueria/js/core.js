// ===== Núcleo: canvas, entrada, dibujo, estado, guardado, sonido =====
const W = 384, H = 216;
const cv = document.getElementById('c');
const cx = cv.getContext('2d');
cx.imageSmoothingEnabled = false;
const FONT = '"Press Start 2P", monospace';

const mouse = { x: -99, y: -99, down: false, clicked: false };
const keys = {};
function toCanvas(e) {
  const r = cv.getBoundingClientRect();
  return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height];
}
cv.addEventListener('pointerdown', e => {
  [mouse.x, mouse.y] = toCanvas(e); mouse.down = true; mouse.clicked = true; audioInit(); e.preventDefault();
});
cv.addEventListener('pointermove', e => { [mouse.x, mouse.y] = toCanvas(e); });
addEventListener('pointerup', () => { mouse.down = false; });
addEventListener('keydown', e => { keys[e.key.toLowerCase()] = true; if (e.key.startsWith('Arrow')) e.preventDefault(); });
addEventListener('keyup', e => { keys[e.key.toLowerCase()] = false; });

// ---- dibujo ----
function R(x, y, w, h, c) { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), w, h); }
function T(s, x, y, c = PAL.cream, al = 'left', sh = true) {
  cx.font = '8px ' + FONT; cx.textAlign = al; cx.textBaseline = 'top';
  if (sh) { cx.fillStyle = PAL.ink; cx.fillText(s, Math.round(x) + 1, Math.round(y) + 1); }
  cx.fillStyle = c; cx.fillText(s, Math.round(x), Math.round(y));
}
function tw(s) { cx.font = '8px ' + FONT; return cx.measureText(s).width; }
function inRect(x, y, w, h) { return mouse.x >= x && mouse.x < x + w && mouse.y >= y && mouse.y < y + h; }
function panel(x, y, w, h, c = PAL.cream, edge = PAL.ink) {
  R(x - 2, y - 2, w + 4, h + 4, edge); R(x, y, w, h, c);
}
function box(x, y, w, h, c) { R(x, y, w, h, PAL.ink); R(x + 1, y + 1, w - 2, h - 2, c); }
// boton inmediato: devuelve true al hacer clic (y consume el clic)
function btn(x, y, w, h, label, o = {}) {
  const dis = o.dis, hov = !dis && inRect(x, y, w, h);
  const c = dis ? PAL.dgray : (o.col || PAL.orange);
  R(x - 1, y - 1, w + 2, h + 2, PAL.ink);
  R(x, y, w, h, hov ? PAL.yellow : c);
  R(x, y + h - 2, w, 2, 'rgba(0,0,0,.28)');
  if (o.sel) { R(x - 1, y - 1, w + 2, 1, PAL.white); R(x - 1, y + h, w + 2, 1, PAL.white); }
  T(label, x + w / 2, y + (h - 8) / 2 + (hov && mouse.down ? 1 : 0), dis ? PAL.gray : (hov ? PAL.ink : PAL.cream), 'center', !hov);
  if (!dis && hov && mouse.clicked) { mouse.clicked = false; sfx('click'); return true; }
  return false;
}
function bar(x, y, w, h, f, c, bg = PAL.ink) {
  R(x, y, w, h, bg); R(x + 1, y + 1, Math.max(0, (w - 2) * Math.min(1, Math.max(0, f))), h - 2, c);
}
function money(n) { return '$' + Math.round(n).toLocaleString('es-MX'); }
function rnd(a, b) { return a + Math.random() * (b - a); }
function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

// ---- sonido (chiptune simple) ----
let AC = null;
function audioInit() { try { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) { } }
function beep(f, d, type = 'square', v = 0.05, t0 = 0) {
  if (!AC) return;
  try {
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + t0;
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d);
  } catch (e) { }
}
function sfx(k) {
  if (k === 'click') beep(520, .05);
  else if (k === 'coin') { beep(880, .06); beep(1320, .1, 'square', .05, .06); }
  else if (k === 'buy') { beep(440, .08); beep(660, .08, 'square', .05, .08); beep(990, .14, 'square', .05, .16); }
  else if (k === 'bad') beep(140, .25, 'sawtooth', .06);
  else if (k === 'hit') beep(90, .2, 'sawtooth', .07);
  else if (k === 'pop') beep(700, .04, 'triangle', .06);
  else if (k === 'go') { beep(660, .25); }
}

// ---- estado y guardado ----
const SAVE_KEY = 'taqueria_cdmx_v1';
function freshShop(d) {
  return { owned: d.price === 0, days: 0, manager: false, lv: { trompo: 0, mesas: 0, charola: 0, salsas: 0, letrero: 0 }, staff: 0,
    priceLv: 1, pedido: 60, left: 0, lastSold: 0, rival: null, contract: false };
}
function freshState() {
  const shops = {};
  DISTRICTS.forEach(d => shops[d.id] = freshShop(d));
  const house = {}; HOUSE_ITEMS.forEach(i => house[i.id] = 0);
  return { money: 600, day: 1, rep: 0, shops, house, cars: ['bici'], car: 'bici', best: 0,
    menu: ['pastor', 'suadero'], stats: { days: 0, served: 0, wins: 0, rivals: 0 }, meta: 0, lastSeen: Date.now(), sound: true };
}
let G = freshState();
function save() { G.lastSeen = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(G)); } catch (e) { } }
function load() {
  try {
    const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!s) return false;
    const f = freshState(); G = Object.assign(f, s);
    DISTRICTS.forEach(d => { G.shops[d.id] = Object.assign(freshShop(d), (s.shops || {})[d.id]); });
    G.house = Object.assign(f.house, s.house); G.stats = Object.assign(f.stats, s.stats);
    OFFLINE = offlineEarnings();
    return true;
  } catch (e) { return false; }
}
function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }
function resetGame() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { } G = freshState(); OFFLINE = null; }
// guardar al salir o mandar la app al fondo (Android)
addEventListener('visibilitychange', () => { if (document.hidden && cur && cur !== SC.title) save(); });
addEventListener('pagehide', () => { if (cur && cur !== SC.title) save(); });

// ---- ganancias mientras no juegas: tus gerentes siguen vendiendo ----
const OFF_MIN_PER_DAY = 10, OFF_MAX_DAYS = 36;   // 1 día de juego cada 10 min, máximo 6 horas
let OFFLINE = null;
function offlineEarnings() {
  const mins = (Date.now() - (G.lastSeen || Date.now())) / 60000;
  const days = Math.min(OFF_MAX_DAYS, Math.floor(mins / OFF_MIN_PER_DAY));
  const per = DISTRICTS.filter(d => G.shops[d.id].owned && G.shops[d.id].manager).reduce((a, d) => a + passiveInfo(d.id).net, 0);
  if (days < 1 || per <= 0) return null;
  const total = per * days;
  G.money += total; G.lastSeen = Date.now();
  return { days, total, hrs: Math.floor(mins / 60), mins: Math.floor(mins % 60) };
}

// ---- avisos flotantes (metas, eventos) ----
const TOASTS = [];
function toast(s, c = PAL.yellow) { TOASTS.push({ s, c, l: 3.2 }); }
function drawToasts(dt) {
  TOASTS.forEach((t, i) => {
    t.l -= dt; const y = 24 + i * 15, w = tw(t.s) + 14;
    R(W / 2 - w / 2 - 1, y - 1, w + 2, 14, PAL.ink); R(W / 2 - w / 2, y, w, 12, '#3a2236');
    T(t.s, W / 2, y + 2, t.c, 'center', false);
  });
  for (let i = TOASTS.length - 1; i >= 0; i--) if (TOASTS[i].l <= 0) TOASTS.splice(i, 1);
}
function checkMetas() {
  if (G.meta >= METAS.length) return;
  const m = METAS[G.meta];
  if (m.ok()) {
    G.money += m.premio; G.meta++; sfx('buy');
    toast('¡Meta! ' + m.n + '  +' + money(m.premio));
    if (G.meta === METAS.length) toast('¡Eres el Rey del Taco! Sigue en modo libre', PAL.pink);
    save();
  }
}
function titulo() { return G.meta >= METAS.length ? TITULOS[4] : TITULOS[Math.min(3, Math.floor(G.meta / METAS.length * 4))]; }

// ---- bonos derivados ----
function houseLv(id) { return G.house[id] || 0; }
function houseTotal() { return HOUSE_ITEMS.reduce((a, i) => a + houseLv(i.id), 0); }
function houseTier() { return Math.min(3, Math.floor(houseTotal() / 4)); }
function carOf(id) { return CARS.find(c => c.id === id); }
function distOf(id) { return DISTRICTS.find(d => d.id === id); }
function shopMods(id) {
  const s = G.shops[id], d = distOf(id), L = s.lv;
  return {
    prep: Math.max(0.35, 2.0 * (1.0 - 0.13 * L.trompo) * (1 - 0.06 * houseLv('cama'))),
    seats: 4 + 2 * L.mesas,
    spoil: Math.max(0.1, 0.5 - 0.1 * L.charola),
    tip: 0.04 * L.salsas,
    patience: 1 + 0.1 * L.salsas,
    spawn: (1 + 0.12 * L.letrero) * (1 + 0.06 * houseLv('compu')) * d.traffic * (1 + Math.min(G.rep, 400) / 400 * 0.6)
      * PRICE_LV[s.priceLv].traffic * (1 + 0.08 * (G.menu.length - 2)) * (s.rival ? 0.7 : 1),
    price: d.mult * (1 + 0.03 * L.letrero) * PRICE_LV[s.priceLv].mul,
    costMul: (1 - 0.05 * houseLv('estufa')) * (s.contract ? 0.9 : 1),
    workers: 1 + s.staff,
    freeStock: houseLv('refri') * 5,
    repGain: 0.35 * (1 + 0.5 * houseLv('sala')) * PRICE_LV[s.priceLv].rep
  };
}
function upgCost(base, lv, d) { return Math.round(base * Math.pow(2.1, lv) * d.costMul); }
function staffCost(n, d) { return Math.round(STAFF_COST[n] * d.costMul); }
function managerCost(d) { return Math.round(MANAGER_BASE * d.costMul); }
function managerSalary(d) { return Math.round(60 + 0.1 * d.passive); }
// ingreso diario de una taqueria con gerente (se maneja sola)
function passiveInfo(id) {
  const d = distOf(id), s = G.shops[id], lv = Object.values(s.lv).reduce((p, q) => p + q, 0);
  const gross = Math.round(d.passive * (1 + 0.12 * lv + 0.2 * s.staff) * (1 + 0.08 * (G.menu.length - 2)) * (s.rival ? 0.7 : 1)), sal = managerSalary(d);
  return { gross, sal, net: gross - d.rent - sal };
}
function ownedCount() { return Object.values(G.shops).filter(s => s.owned).length; }
// costo de insumos por taco (carne, tortilla, salsa) en una zona
function unitCost(id) {
  const d = distOf(id), m = shopMods(id), avg = G.menu.reduce((a, t) => a + TACOS.find(x => x.id === t).price, 0) / G.menu.length;
  return Math.max(2, Math.round(avg * 0.4 * (0.6 + 0.4 * d.mult) * m.costMul));
}
