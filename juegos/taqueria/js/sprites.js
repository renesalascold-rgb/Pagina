// ===== Sprites pixel art dibujados con rectángulos =====
function drawTaco(x, y, col, dim) {
  const t = dim ? '#8a8a8a' : '#f0d37a';
  R(x, y + 2, 8, 3, t); R(x + 1, y + 1, 6, 1, t);
  R(x + 2, y + 1, 4, 2, dim ? '#666' : col);
  if (!dim) R(x + 3, y, 2, 1, PAL.green);
}
function tacoCol(id) { return TACOS.find(t => t.id === id).col; }

const SKINS = ['#f0c29a', '#d9a273', '#b37a4c', '#8a5a36'];
const HAIRS = ['#2b1a24', '#4b2e1c', '#1a1a1a', '#7a4a2b', '#c9c9c9'];
const SHIRTS = ['#d63d2e', '#3b6fb6', '#3f9b4b', '#e8467c', '#f7c948', '#2ba3a0', '#f28c28', '#6b4aa8'];
function drawPerson(x, y, o, t = 0) {
  const step = Math.floor(t * 6) % 2;
  R(x + 1, y + 11 + (step ? 1 : 0), 3, 3 - (step ? 1 : 0), PAL.dgray);
  R(x + 4, y + 11 + (step ? 0 : 1), 3, 3 - (step ? 0 : 1), PAL.dgray);
  R(x, y + 5, 8, 6, o.shirt);
  R(x - 1, y + 6, 1, 4, o.skin); R(x + 8, y + 6, 1, 4, o.skin);
  R(x + 1, y, 6, 5, o.skin);
  R(x + 1, y, 6, 2, o.hair);
  if (o.hat) { R(x, y - 1, 8, 2, o.hat); R(x + 1, y - 3, 6, 2, o.hat); }
  R(x + 2, y + 3, 1, 1, PAL.ink); R(x + 5, y + 3, 1, 1, PAL.ink);
}
function randPerson() { return { skin: pick(SKINS), hair: pick(HAIRS), shirt: pick(SHIRTS), hat: Math.random() < 0.15 ? PAL.sand : null }; }

// taquero: gorro y mandil
function drawTaquero(x, y, t) {
  drawPerson(x, y, { skin: SKINS[1], hair: PAL.ink, shirt: PAL.white }, t);
  R(x + 1, y - 2, 6, 2, PAL.white); R(x + 2, y + 8, 4, 3, PAL.red);
}

// ---- coches vistos desde arriba, centro (x,y), hacia arriba ----
function drawCar(id, x, y, s = 1) {
  x = Math.round(x); y = Math.round(y);
  const r = (dx, dy, w, h, c) => R(x + dx * s, y + dy * s, w * s, h * s, c);
  const c = carOf(id);
  if (id === 'bici') {
    r(-1, -12, 2, 24, PAL.dgray); r(-6, -9, 12, 2, PAL.dgray);
    r(-3, -3, 6, 7, PAL.red); r(-2, -6, 4, 4, SKINS[1]); r(-3, 6, 6, 5, '#d9b26f'); r(-3, 7, 6, 1, PAL.red);
    return;
  }
  if (id === 'combi') {
    r(-7, -16, 14, 32, c.col); r(-7, -2, 14, 5, PAL.white); r(-6, -15, 12, 5, PAL.sky);
    r(-6, 11, 12, 3, PAL.sky); r(-8, -11, 2, 5, PAL.ink); r(6, -11, 2, 5, PAL.ink); r(-8, 8, 2, 5, PAL.ink); r(6, 8, 2, 5, PAL.ink);
    r(-6, -17, 3, 1, PAL.yellow); r(3, -17, 3, 1, PAL.yellow); return;
  }
  if (id === 'pickup') {
    r(-7, -15, 14, 30, c.col); r(-6, -8, 12, 6, PAL.sky); r(-6, -1, 12, 14, PAL.dgray); r(-5, 0, 10, 12, '#2f2f3a');
    r(-8, -12, 2, 5, PAL.ink); r(6, -12, 2, 5, PAL.ink); r(-8, 7, 2, 5, PAL.ink); r(6, 7, 2, 5, PAL.ink);
    r(-6, -16, 3, 1, PAL.yellow); r(3, -16, 3, 1, PAL.yellow); return;
  }
  const L = id === 'alebrije' ? 13 : 11, Wd = id === 'vocho' ? 7 : 6.5;
  r(-Wd - 1, -L + 3, 2, 5, PAL.ink); r(Wd - 1, -L + 3, 2, 5, PAL.ink); r(-Wd - 1, L - 8, 2, 5, PAL.ink); r(Wd - 1, L - 8, 2, 5, PAL.ink);
  r(-Wd, -L, Wd * 2, L * 2, c.col);
  if (id === 'vocho') { r(-Wd + 1, -L - 1, Wd * 2 - 2, 1, c.col); r(-Wd + 1, L, Wd * 2 - 2, 1, c.col); }
  r(-Wd + 1, -L + 4, Wd * 2 - 2, 4, PAL.sky);
  r(-Wd + 1, L - 6, Wd * 2 - 2, 3, PAL.sky);
  if (id === 'tsuru') { r(-3, -2, 6, 3, PAL.yellow); r(-Wd, -L + 9, Wd * 2, 1, PAL.red); }
  if (id === 'alebrije') {
    r(-Wd, -1, Wd * 2, 2, PAL.yellow); r(-Wd, 3, Wd * 2, 2, PAL.teal); r(-Wd, -5, Wd * 2, 2, PAL.orange);
    r(-Wd - 1, L - 2, Wd * 2 + 2, 2, PAL.ink);
  }
  r(-Wd + 1, -L - 1, 2, 1, PAL.yellow); r(Wd - 3, -L - 1, 2, 1, PAL.yellow);
}

// ---- obstaculos de carrera ----
function drawObstacle(o) {
  const x = Math.round(o.x), y = Math.round(o.y);
  switch (o.k) {
    case 'tope': for (let i = 0; i < o.w; i += 8) { R(x + i, y, 4, 5, PAL.yellow); R(x + i + 4, y, 4, 5, PAL.ink); } break;
    case 'bache': R(x - 6, y - 3, 12, 6, '#3a2f35'); R(x - 4, y - 5, 8, 10, '#3a2f35'); R(x - 3, y - 2, 6, 4, '#241a20'); break;
    case 'cono': R(x - 3, y - 5, 6, 10, PAL.orange); R(x - 2, y - 2, 4, 2, PAL.white); R(x - 4, y + 4, 8, 2, PAL.dgray); break;
    case 'perro': R(x - 4, y - 3, 8, 6, PAL.brown); R(x - 2, y - 6, 4, 3, PAL.brown); R(x - 1, y + 3, 2, 3, PAL.brown); break;
    case 'pesero':
      R(x - 8, y - 16, 16, 32, PAL.green); R(x - 8, y - 6, 16, 4, PAL.white); R(x - 7, y - 15, 14, 5, PAL.sky);
      R(x - 7, y + 11, 14, 3, PAL.sky); R(x - 9, y - 11, 2, 5, PAL.ink); R(x + 7, y - 11, 2, 5, PAL.ink); R(x - 9, y + 7, 2, 5, PAL.ink); R(x + 7, y + 7, 2, 5, PAL.ink); break;
    case 'peso': R(x - 4, y - 4, 8, 8, PAL.yellow); R(x - 3, y - 5, 6, 10, PAL.yellow); R(x - 1, y - 3, 2, 6, '#c9962a'); break;
    case 'taco': drawTaco(x - 4, y - 3, PAL.red); R(x - 5, y - 4, 10, 1, 'rgba(255,255,255,.5)'); break;
  }
}

// ---- cosas de la taquería ----
function drawTrompo(x, y, t) {
  R(x - 1, y - 6, 2, 34, PAL.gray);
  for (let i = 0; i < 6; i++) {
    const w = 8 + i * 2, off = Math.round(Math.sin(t * 3 + i) * 1);
    R(x - w / 2 + off, y + i * 4, w, 4, i % 2 ? '#e8742a' : '#c9561c');
  }
  R(x - 3, y - 5, 6, 4, PAL.yellow);
  R(x - 4, y + 25, 8, 2, PAL.dgray);
}
function drawStool(x, y, on) {
  if (!on) { R(x, y + 8, 10, 3, 'rgba(0,0,0,.25)'); return; }
  R(x - 3, y + 6, 16, 8, 'rgba(0,0,0,.25)');
  R(x, y, 10, 10, PAL.brown); R(x + 1, y + 1, 8, 8, '#9a6238'); R(x + 4, y + 10, 2, 3, PAL.ink);
}
function drawTable(x, y, w) {
  R(x, y + 2, w, 9, PAL.ink); R(x + 1, y, w - 2, 9, PAL.red); R(x + 1, y + 4, w - 2, 1, PAL.white); R(x + 1, y + 6, w - 2, 1, PAL.white);
}
function drawShopIcon(x, y, st, t = 0) {
  // st: 'owned' | 'buy' | 'locked'
  const wall = st === 'locked' ? '#8a8490' : PAL.cream, toldo = st === 'locked' ? '#6c6672' : PAL.red;
  R(x - 11, y - 2, 22, 2, 'rgba(0,0,0,.3)');
  R(x - 10, y - 12, 20, 11, wall); R(x - 10, y - 12, 20, 1, PAL.ink);
  for (let i = 0; i < 5; i++) R(x - 11 + i * 5, y - 14, 5, 4, i % 2 ? PAL.white : toldo);
  R(x - 11, y - 10, 22, 1, PAL.ink);
  R(x - 3, y - 8, 6, 7, st === 'locked' ? '#4a4a55' : PAL.brown);
  R(x - 9, y - 8, 4, 4, PAL.sky); R(x + 5, y - 8, 4, 4, PAL.sky);
  if (st === 'owned') { R(x + 8, y - 25, 1, 11, PAL.ink); R(x + 9, y - 25, 6, 4, PAL.green); R(x + 11, y - 24, 2, 2, PAL.red); }
  if (st === 'buy') { const b = Math.round(Math.sin(t * 5) * 1.5); R(x - 5, y - 24 + b, 10, 8, PAL.yellow); R(x - 4, y - 23 + b, 8, 6, PAL.ink); T('$', x, y - 23 + b, PAL.yellow, 'center', false); }
}
