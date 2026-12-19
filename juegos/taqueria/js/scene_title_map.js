// ===== Escenas: título y mapa de la CDMX =====
const SC = {};
function wrap(s, n) {
  const out = []; let line = '';
  s.split(' ').forEach(w => { if ((line + ' ' + w).trim().length > n) { out.push(line.trim()); line = w; } else line += ' ' + w; });
  if (line.trim()) out.push(line.trim());
  return out;
}
function drawHUD() {
  R(0, 0, W, 13, PAL.ink);
  T(money(G.money), 5, 3, PAL.yellow);
  T('Día ' + G.day, 120, 3, PAL.cream);
  T('Rep ' + Math.floor(G.rep), 200, 3, PAL.pink);
  const c = carOf(G.car); T(c.n, W - 5, 3, PAL.sky, 'right');
}

// ---------- TÍTULO ----------
SC.title = {
  t: 0, enter() { this.t = 0; },
  frame(dt) {
    this.t += dt;
    const t = this.t;
    R(0, 0, W, H, '#f28c28'); R(0, 0, W, 70, '#f7c948'); R(0, 70, W, 40, '#e8467c'); R(0, 110, W, 106, '#2b1a24');
    R(150, 30, 84, 84, '#fff3b0'); R(160, 22, 64, 100, '#fff3b0');
    // skyline
    const sk = [[10, 60], [34, 40], [52, 76], [72, 50], [94, 90], [110, 56], [270, 66], [292, 84], [316, 48], [338, 70], [360, 56]];
    sk.forEach(([x, h]) => { R(x, 128 - h, 18, h, '#3a2236'); for (let i = 0; i < h - 6; i += 8) R(x + 4, 132 - h + i, 3, 3, i % 16 ? '#f7c948' : '#5a3a52'); });
    R(176, 32, 4, 96, '#3a2236'); R(172, 60, 12, 4, '#3a2236'); R(175, 24, 6, 8, '#3a2236'); // torre
    R(0, 128, W, 88, '#2b1a24'); R(0, 128, W, 2, '#5a3a52');
    // calle con letrero
    for (let i = 0; i < 10; i++) R(10 + i * 40 + (Math.floor(t * 20) % 40), 188, 20, 3, '#6b4f60');
    drawTrompo(60, 142, t); drawTrompo(324, 142, t + 1);
    // titulo grande
    cx.font = '20px ' + FONT; cx.textAlign = 'center'; cx.textBaseline = 'top';
    cx.fillStyle = PAL.ink; cx.fillText('LA TAQUERÍA', W / 2 + 2, 14 + 2);
    cx.fillStyle = PAL.red; cx.fillText('LA TAQUERÍA', W / 2, 14);
    T('¡Del trompo al imperio de tacos en la CDMX!', W / 2, 44, PAL.ink, 'center', false);
    if (hasSave()) {
      if (btn(112, 152, 160, 20, 'CONTINUAR', { col: PAL.green })) { load(); go('map'); }
      if (btn(112, 178, 160, 18, 'NUEVA PARTIDA', { col: PAL.blue })) { resetGame(); go('map'); }
    } else if (btn(112, 160, 160, 22, 'JUGAR', { col: PAL.green })) { resetGame(); go('map'); }
    T('Toca o haz clic', W / 2, 204, PAL.gray, 'center');
  }
};

// ---------- MAPA ----------
let mapBG = null;
function buildMap() {
  mapBG = document.createElement('canvas'); mapBG.width = W; mapBG.height = 160;
  const c = mapBG.getContext('2d'), r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  r(0, 0, W, 160, '#8a9a5b');
  for (let i = 0; i < 80; i++) { const x = (i * 53) % 380, y = (i * 37) % 150; r(x, y, 14 + (i % 4) * 4, 8 + (i % 3) * 4, i % 3 ? '#a89a72' : '#7a8a4d'); }
  // lago/chinampas sur
  r(224, 112, 90, 30, '#4aa3c7'); r(230, 106, 70, 8, '#4aa3c7'); for (let i = 0; i < 7; i++) r(228 + i * 12, 120 + (i % 2) * 8, 8, 3, '#2d7da3');
  // parques (Chapultepec)
  r(70, 66, 40, 22, '#3f9b4b'); r(76, 60, 28, 8, '#3f9b4b'); r(72, 70, 6, 4, '#1f5e3a'); r(90, 76, 8, 5, '#1f5e3a');
  // calles
  for (let x = 20; x < 370; x += 34) r(x, 14, 2, 138, '#c9c0a8');
  for (let y = 30; y < 150; y += 28) r(8, y, 370, 2, '#c9c0a8');
  // Periferico
  for (let a = 0; a < Math.PI * 2; a += 0.025) { const x = 190 + Math.cos(a) * 160, y = 88 + Math.sin(a) * 66; r(x - 2, y - 2, 4, 4, '#4a4a55'); }
  for (let a = 0; a < Math.PI * 2; a += 0.09) { const x = 190 + Math.cos(a) * 160, y = 88 + Math.sin(a) * 66; r(x, y, 1, 1, '#f7c948'); }
  // Reforma (diagonal) y Angel
  for (let i = 0; i < 70; i++) { const x = 108 + i * 1.3, y = 62 + i * 0.5; r(x - 1, y - 1, 3, 3, '#6b6b78'); }
  r(166, 94, 4, 4, PAL.yellow);
  // Zocalo
  r(188, 76, 16, 10, '#d9c9a0'); r(194, 78, 4, 6, '#b8a880');
  c.fillStyle = '#4a4a55'; for (let a = 0; a < Math.PI * 2; a += 0.05) { }
}
SC.map = {
  sel: 'iztapalapa', t: 0, conf: 0,
  enter() { if (!mapBG) buildMap(); if (!distOf(this.sel)) this.sel = 'iztapalapa'; },
  frame(dt) {
    this.t += dt;
    R(0, 0, W, H, '#2b1a24');
    cx.drawImage(mapBG, 0, 14);
    if (OFFLINE) {
      panel(62, 50, 260, 100, PAL.ink); R(64, 52, 256, 96, '#3a2236');
      T('MIENTRAS NO ESTABAS', W / 2, 60, PAL.yellow, 'center');
      T('Pasaron ' + (OFFLINE.hrs ? OFFLINE.hrs + ' h ' : '') + OFFLINE.mins + ' min', W / 2, 78, PAL.cream, 'center', false);
      T('Tus gerentes trabajaron ' + OFFLINE.days + ' días', W / 2, 90, PAL.cream, 'center', false);
      T('+' + money(OFFLINE.total), W / 2, 106, PAL.green, 'center');
      if (btn(142, 124, 100, 18, '¡ÓRALE!', { col: PAL.green })) { OFFLINE = null; sfx('coin'); save(); }
      drawHUD(); return;
    }
    // nodos
    DISTRICTS.forEach(d => {
      const s = G.shops[d.id], st = s.owned ? 'owned' : (G.money >= d.price ? 'buy' : 'locked');
      const lbl = d.n === 'Centro Histórico' ? 'Centro' : d.n, lw = tw(lbl);
      if (this.sel === d.id) { cx.strokeStyle = PAL.white; cx.lineWidth = 1; cx.strokeRect(d.x - Math.max(lw / 2, 13) - 2.5, d.y - 13.5, Math.max(lw, 26) + 5, 41); }
      drawShopIcon(d.x, d.y + 14, st, this.t);
      if (s.rival) { R(d.x + 14, d.y + 2, 10, 10, PAL.ink); R(d.x + 15, d.y + 3, 8, 8, PAL.red); T('!', d.x + 19, d.y + 3, PAL.white, 'center', false); }
      if (s.manager) { R(d.x - 24, d.y + 2, 10, 10, PAL.ink); R(d.x - 23, d.y + 3, 8, 8, PAL.pink); T('G', d.x - 19, d.y + 3, PAL.white, 'center', false); }
      R(d.x - lw / 2 - 2, d.y + 16, lw + 4, 10, 'rgba(43,26,36,.78)');
      T(lbl, d.x, d.y + 17, st === 'locked' ? PAL.gray : PAL.cream, 'center', false);
      if (mouse.clicked && inRect(d.x - 18, d.y - 14, 36, 42)) { this.sel = d.id; mouse.clicked = false; sfx('pop'); }
    });
    // panel inferior
    R(4, 164, 288, 48, '#2b1a24'); R(6, 166, 284, 44, '#3a2236');
    const d = distOf(this.sel), s = G.shops[d.id];
    T(d.shop, 10, 169, PAL.yellow);
    wrap(d.desc, 33).forEach((l, i) => T(l, 10, 180 + i * 9, PAL.cream));
    if (!s.owned) T('Renta ' + money(d.rent) + ' Precio x' + d.mult.toFixed(1) + ' Gente x' + d.traffic.toFixed(1), 10, 200, PAL.sky, 'left', false);
    else if (s.manager) T('Gerente: +' + money(passiveInfo(d.id).net) + '/día neto', 10, 200, PAL.green, 'left', false);
    else T('Sin gerente (' + Math.max(0, MANAGER_DAYS - (s.days || 0)) + ' días para contratar)', 10, 200, PAL.pink, 'left', false);
    if (s.owned) { if (btn(196, 167, 92, 14, 'ENTRAR', { col: PAL.green })) { G.curShop = d.id; go('shop'); } }
    else if (btn(196, 167, 92, 14, 'COMPRAR ' + kmoney(d.price), { col: PAL.red, dis: G.money < d.price })) {
      G.money -= d.price; s.owned = true; sfx('buy'); save();
    }
    // navegacion
    if (btn(298, 165, 82, 13, 'METAS', { col: PAL.orange })) go('metas');
    if (btn(298, 181, 82, 13, 'CASA', { col: PAL.teal })) go('home');
    if (btn(298, 197, 82, 13, 'GARAGE', { col: PAL.blue })) go('garage');
    if (G.stats.days === 0) T('Toca tu taquería y entra a abrirla', W / 2, 17, PAL.white, 'center');
    else T(titulo(), W / 2, 17, PAL.yellow, 'center');
    drawHUD();
  }
};

// ---------- METAS ----------
SC.metas = {
  enter() {},
  frame(dt) {
    R(0, 0, W, H, '#2b1a24');
    T('METAS', W / 2, 18, PAL.yellow, 'center');
    T(titulo(), W / 2, 30, PAL.pink, 'center', false);
    const start = clamp(G.meta - 4, 0, Math.max(0, METAS.length - 11));
    METAS.slice(start, start + 11).forEach((m, k) => {
      const i = start + k, y = 44 + k * 13, done = i < G.meta, now = i === G.meta;
      R(20, y, 344, 12, now ? '#5a3a52' : '#3a2236');
      T(done ? '✓' : (now ? '>' : '·'), 26, y + 2, done ? PAL.green : PAL.yellow, 'left', false);
      T(m.n, 40, y + 2, done ? PAL.gray : (now ? PAL.white : PAL.cream), 'left', false);
      T('+' + kmoney(m.premio), 358, y + 2, done ? PAL.gray : PAL.yellow, 'right', false);
    });
    if (G.meta >= METAS.length) T('¡Todas! Ahora juegas en modo libre', W / 2, 190, PAL.green, 'center', false);
    if (btn(150, 196, 84, 16, 'MAPA', { col: PAL.dgray })) go('map');
    drawHUD();
  }
};
