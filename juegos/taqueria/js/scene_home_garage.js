// ===== Escenas: casa de Infonavit y garage =====
const WALLS = ['#c9b27a', '#7ec8e3', '#e8a0b8', '#b0d9a0'];
const FLOORS = ['#a8845a', '#c9a46a', '#d9c9a0', '#cfcfd8'];
const HOME_SPOT = {
  cama: { x: 44, y: 34, w: 64, h: 44 }, estufa: { x: 236, y: 30, w: 32, h: 30 }, refri: { x: 282, y: 26, w: 26, h: 38 },
  compu: { x: 296, y: 92, w: 48, h: 34 }, sala: { x: 110, y: 96, w: 100, h: 44 }
};
function drawHomeItem(id, s, lv, t) {
  const x = s.x, y = s.y, C = ['#8a8a8a', '#3b6fb6', '#e8467c', '#f7c948'][lv];
  if (id === 'cama') {
    R(x, y, 64, 44, '#6b4a2b'); R(x + 3, y + 3, 58, 38, C); R(x + 3, y + 3, 16, 38, PAL.white);
    if (lv >= 2) R(x + 24, y + 8, 30, 28, 'rgba(255,255,255,.25)');
    if (lv >= 3) { R(x - 6, y + 4, 5, 6, PAL.yellow); R(x - 5, y + 2, 3, 3, PAL.white); }
  } else if (id === 'estufa') {
    R(x, y, 32, 30, lv ? PAL.white : '#b8b8b8'); R(x + 2, y + 2, 28, 16, PAL.dgray);
    [[5, 5], [19, 5], [5, 11], [19, 11]].forEach(([a, b]) => R(x + a, y + b, 8, 4, lv >= 2 ? PAL.orange : '#6a6a75'));
    R(x + 2, y + 22, 28, 6, lv ? PAL.gray : '#8a8a8a'); if (lv >= 3) R(x + 4, y - 6, 24, 5, PAL.gray);
  } else if (id === 'refri') {
    R(x, y, 26, 38, lv >= 2 ? '#cfd8e6' : PAL.white); R(x + 1, y + 1, 24, 36, lv >= 2 ? '#cfd8e6' : '#eaeaea');
    R(x, y + 15, 26, 1, PAL.gray); R(x + 20, y + 5, 2, 8, PAL.gray); R(x + 20, y + 20, 2, 12, PAL.gray);
    if (lv >= 1) R(x + 4, y + 4, 6, 6, PAL.red); if (lv >= 3) R(x + 4, y + 24, 8, 8, PAL.green);
  } else if (id === 'compu') {
    R(x, y + 14, 48, 20, PAL.brown); R(x + 2, y + 16, 44, 2, '#a8683a');
    R(x + 14, y, 20, 14, lv ? PAL.ink : '#3a3a45'); R(x + 16, y + 2, 16, 10, lv ? PAL.sky : '#565662');
    if (lv >= 2) R(x + 36, y + 18, 8, 8, PAL.pink); if (lv >= 3) R(x + 2, y + 18, 10, 10, PAL.green);
    R(x + 18, y + 20, 12, 4, PAL.gray);
  } else if (id === 'sala') {
    R(x, y + 14, 100, 30, lv ? '#b8483a' : '#8a7a6a'); R(x + 4, y + 18, 92, 22, lv ? '#d65c4a' : '#a89a8a');
    R(x, y + 14, 6, 30, '#00000030'); R(x + 94, y + 14, 6, 30, '#00000030');
    R(x + 24, y - 12, 52, 14, PAL.ink); R(x + 26, y - 10, 48, 10, lv >= 1 ? ((Math.floor(t * 2) % 2) ? '#4a8ac8' : '#5a9ad8') : '#303038');
    if (lv >= 2) { R(x - 10, y + 40, 120, 4, PAL.teal); } if (lv >= 3) { R(x - 18, y + 8, 10, 14, PAL.green); R(x - 16, y + 20, 6, 6, PAL.brown); }
  }
}

SC.home = {
  sel: 'cama', t: 0, enter() { },
  frame(dt) {
    this.t += dt;
    const tier = houseTier();
    R(0, 13, W, 147, WALLS[tier]); R(20, 20, 344, 136, FLOORS[tier]);
    for (let x = 20; x < 364; x += 24) R(x, 20, 1, 136, 'rgba(0,0,0,.08)');
    R(20, 20, 344, 3, 'rgba(0,0,0,.25)'); R(20, 20, 3, 136, 'rgba(0,0,0,.2)');
    R(168, 152, 48, 8, PAL.brown); // puerta
    R(70, 14, 28, 8, PAL.sky); R(72, 15, 24, 6, '#bfe6f5'); // ventana
    if (tier >= 1) { R(220, 112, 50, 30, PAL.pink); R(222, 114, 46, 26, '#f0a0c0'); }
    HOUSE_ITEMS.forEach(it => {
      const s = HOME_SPOT[it.id];
      drawHomeItem(it.id, s, houseLv(it.id), this.t);
      const b = it.id === 'sala' ? { x: s.x, y: s.y - 12, w: s.w, h: s.h + 12 } : s;
      if (this.sel === it.id) { cx.strokeStyle = PAL.white; cx.lineWidth = 1; cx.strokeRect(b.x - 3.5, b.y - 3.5, b.w + 7, b.h + 7); }
      if (mouse.clicked && inRect(b.x - 4, b.y - 4, b.w + 8, b.h + 8)) { this.sel = it.id; mouse.clicked = false; sfx('pop'); }
    });
    // titulo
    R(0, 13, tw(HOUSE_TIERS[tier]) + 10, 9, PAL.ink); T(HOUSE_TIERS[tier], 4, 14, PAL.yellow, 'left', false);
    // panel
    R(0, 160, W, 56, PAL.ink); R(0, 162, W, 54, '#3a2236');
    const it = HOUSE_ITEMS.find(i => i.id === this.sel), lv = houseLv(it.id), max = lv >= HOUSE_MAX;
    const cost = Math.round(it.base * Math.pow(2.3, lv));
    T(it.n + '  Nv ' + lv + '/' + HOUSE_MAX, 8, 168, PAL.yellow);
    wrap(it.d, 29).forEach((l, i) => T(l, 8, 180 + i * 9, PAL.cream, 'left', false));
    T('Mejoras: ' + houseTotal() + ' · 4 suben la casa', 8, 204, PAL.sky, 'left', false);
    if (btn(256, 166, 120, 18, max ? 'AL MÁXIMO' : 'MEJORAR ' + money(cost), { col: PAL.green, dis: max || G.money < cost })) { G.money -= cost; G.house[it.id]++; sfx('buy'); save(); }
    if (btn(256, 190, 120, 18, 'MAPA', { col: PAL.dgray })) go('map');
    drawHUD();
  }
};

// ---------- GARAGE ----------
const RACE = { car: 'bici', fee: 60 };
function kmoney(n) { n = Math.round(n); return n >= 10000 ? '$' + Math.round(n / 1000) + 'k' : n >= 1000 ? '$' + (Math.round(n / 100) / 10) + 'k' : '$' + n; }
SC.garage = {
  sel: 'bici', t: 0, enter() { this.sel = G.car; },
  frame(dt) {
    this.t += dt;
    R(0, 13, W, 147, '#4a4a55'); R(0, 13, W, 6, '#2f2f3a');
    for (let y = 19; y < 160; y += 12) R(0, y, W, 1, 'rgba(0,0,0,.12)');
    CARS.forEach((c, i) => {
      const x = 32 + i * 64, y = 78, own = G.cars.includes(c.id);
      R(x - 28, y - 38, 56, 82, own ? '#5a5a68' : '#3a3a45'); R(x - 28, y - 38, 56, 2, PAL.yellow);
      if (this.sel === c.id) { cx.strokeStyle = PAL.white; cx.lineWidth = 1; cx.strokeRect(x - 29.5, y - 39.5, 59, 85); }
      if (own) drawCar(c.id, x, y, 2); else { cx.globalAlpha = 0.45; drawCar(c.id, x, y, 2); cx.globalAlpha = 1; }
      T(own ? (G.car === c.id ? 'EN USO' : 'TUYO') : kmoney(c.price), x, y + 46, own ? PAL.green : (G.money >= c.price ? PAL.yellow : PAL.gray), 'center');
      if (mouse.clicked && inRect(x - 30, y - 40, 60, 86)) { this.sel = c.id; mouse.clicked = false; sfx('pop'); }
    });
    R(0, 160, W, 56, PAL.ink); R(0, 162, W, 54, '#3a2236');
    const c = carOf(this.sel), own = G.cars.includes(c.id);
    T(c.n, 8, 167, PAL.yellow);
    const st = (n, v, y) => { T(n, 8, y, PAL.cream, 'left', false); for (let k = 0; k < 5; k++) R(92 + k * 9, y, 7, 7, k < v ? PAL.orange : '#5a3a52'); };
    st('Velocidad', c.speed, 179); st('Manejo', c.hand, 190);
    T('Reparto ' + money(c.deliv) + '/taquería', 8, 201, PAL.sky, 'left', false);
    T('Premio carrera: ' + money(c.prize), 150, 179, PAL.green, 'left', false);
    if (!own) {
      if (btn(150, 190, 110, 18, 'COMPRAR', { col: PAL.red, dis: G.money < c.price })) { G.money -= c.price; G.cars.push(c.id); G.car = c.id; sfx('buy'); save(); }
    } else if (btn(150, 190, 110, 18, G.car === c.id ? 'EN USO' : 'USAR', { col: PAL.teal, dis: G.car === c.id })) { G.car = c.id; save(); }
    if (btn(268, 166, 110, 18, 'CARRERA ' + money(RACE.fee), { col: PAL.green, dis: !own || G.money < RACE.fee })) { G.car = c.id; G.money -= RACE.fee; RACE.car = c.id; go('race'); }
    if (btn(268, 190, 110, 18, 'MAPA', { col: PAL.dgray })) go('map');
    drawHUD();
  }
};
