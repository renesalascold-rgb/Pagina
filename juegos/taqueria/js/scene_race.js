// ===== Minijuego: carrera por el Periférico =====
const GOAL = 3000, PY = 172, RX0 = 112, RX1 = 272;
const OB = {
  tope: { w: 56, h: 5, slow: 0.5 }, bache: { w: 12, h: 8, slow: 0.6 }, cono: { w: 8, h: 12, slow: 0.7 },
  perro: { w: 8, h: 9, slow: 0.6 }, pesero: { w: 16, h: 32, slow: 0.4 }, peso: { w: 10, h: 10 }, taco: { w: 10, h: 8 }
};
SC.race = {
  enter() {
    const c = carOf(RACE.car); this.c = c;
    this.st = 'count'; this.cd = 3.4; this.dist = 0; this.v = 0; this.px = 192; this.obs = []; this.nextSp = 260;
    this.target = 90 + c.speed * 14; this.rd = 0; this.rv = rnd(124, 134); this.boost = 0; this.inv = 0; this.shake = 0;
    this.coins = 0; this.hits = 0; this.lost = false; this.won = false; this.prize = 0; this.t = 0;
  },
  spawn() {
    while (this.nextSp < this.dist + 230 && this.nextSp < GOAL - 80) {
      const wy = this.nextSp, r = Math.random(), x = rnd(RX0 + 14, RX1 - 14);
      if (r < 0.3) { for (let i = 0; i < 3; i++) this.obs.push({ k: 'peso', x: x, wy: wy + i * 22, vy: 0 }); }
      else if (r < 0.34) this.obs.push({ k: 'taco', x, wy, vy: 0 });
      else if (r < 0.46) this.obs.push({ k: 'tope', x: rnd(RX0 + 30, RX1 - 30), wy, vy: 0 });
      else if (r < 0.60) this.obs.push({ k: 'bache', x, wy, vy: 0 });
      else if (r < 0.74) this.obs.push({ k: 'cono', x, wy, vy: 0 });
      else if (r < 0.82) this.obs.push({ k: 'perro', x, wy, vy: 0, dx: Math.random() < 0.5 ? -26 : 26 });
      else this.obs.push({ k: 'pesero', x, wy, vy: 48 });
      this.nextSp += rnd(46, 92);
    }
  },
  frame(dt) {
    this.t += dt; const c = this.c;
    if (this.st === 'count') { this.cd -= dt; if (this.cd <= 0) { this.st = 'go'; sfx('go'); } }
    if (this.st === 'go' || this.st === 'end') {
      if (this.st === 'go') this.update(dt);
      else { this.v = Math.max(0, this.v - 120 * dt); this.dist += this.v * dt; }
    }
    this.draw();
    drawHUD();
    // barra de progreso
    R(0, 13, W, 9, PAL.ink); R(8, 16, 368, 3, '#5a3a52');
    const pp = Math.min(1, this.dist / GOAL), rp = Math.min(1, this.rd / GOAL);
    R(8 + rp * 360, 14, 8, 7, PAL.red); R(8 + pp * 360, 14, 8, 7, PAL.yellow); R(366, 13, 2, 9, PAL.white);
    if (this.st === 'go') T(Math.round(this.v * 0.8) + ' km/h', 6, 200, PAL.white, 'left');
    if (this.st === 'go' || this.st === 'end') T('Monedas ' + money(this.coins), W - 6, 200, PAL.yellow, 'right');
    if (this.st === 'count') {
      cx.font = '24px ' + FONT; cx.textAlign = 'center'; cx.textBaseline = 'top';
      const s = this.cd > 0.4 ? String(Math.ceil(this.cd - 0.4)) : '¡YA!'; cx.fillStyle = PAL.ink; cx.fillText(s, W / 2 + 2, 82); cx.fillStyle = PAL.yellow; cx.fillText(s, W / 2, 80);
      T('Arrastra o usa A / D para esquivar', W / 2, 120, PAL.white, 'center');
    }
    if (this.st === 'end') this.drawEnd();
  },
  update(dt) {
    const c = this.c; this.spawn();
    this.inv = Math.max(0, this.inv - dt); this.shake = Math.max(0, this.shake - dt); this.boost = Math.max(0, this.boost - dt);
    const tv = this.target * (this.boost > 0 ? 1.4 : 1);
    this.v += clamp(tv - this.v, -200 * dt, 90 * dt);
    this.dist += this.v * dt; this.rd += this.rv * dt;
    if (this.rd >= GOAL && this.dist < GOAL) this.lost = true;
    // direccion
    const sp = (110 + c.hand * 45) * dt;
    if (mouse.down) this.px += clamp(mouse.x - this.px, -sp, sp);
    if (keys['a'] || keys['arrowleft']) this.px -= sp;
    if (keys['d'] || keys['arrowright']) this.px += sp;
    this.px = clamp(this.px, RX0 + 10, RX1 - 10);
    // obstaculos
    this.obs.forEach(o => {
      o.wy += (o.vy || 0) * dt; if (o.dx) o.x += o.dx * dt * (o.wy - this.dist < 120 ? 1 : 0);
      const sy = PY - (o.wy - this.dist), d = OB[o.k];
      if (o.hit || sy < -40 || sy > 260) return;
      if (Math.abs(o.x - this.px) < (d.w + 14) / 2 && Math.abs(sy - PY) < (d.h + 22) / 2) {
        if (o.k === 'peso') { o.hit = true; this.coins += 10; sfx('coin'); }
        else if (o.k === 'taco') { o.hit = true; this.boost = 1.6; sfx('buy'); }
        else if (!this.inv) { o.hit = true; this.v *= d.slow; this.inv = 0.7; this.shake = 0.25; this.hits++; sfx('hit'); }
      }
    });
    this.obs = this.obs.filter(o => !o.hit && PY - (o.wy - this.dist) < 260);
    if (this.dist >= GOAL) {
      this.st = 'end'; this.won = !this.lost; this.prize = this.won ? this.c.prize : 0;
      G.money += this.coins + this.prize; if (this.won) G.stats.wins++; save(); sfx(this.won ? 'buy' : 'bad');
    }
  },
  draw() {
    const sx = this.shake > 0 ? Math.round(rnd(-2, 2)) : 0;
    cx.save(); cx.translate(sx, 0);
    R(-4, 22, W + 8, 194, '#3f9b4b');
    for (let i = 0; i < 9; i++) {
      const y = ((i * 52 + this.dist) % 468) - 52, xl = 14 + (i * 37) % 70, xr = 290 + (i * 53) % 70;
      if (i % 4 === 0) { R(xl, y, 38, 20, PAL.yellow); R(xl + 2, y + 2, 34, 16, PAL.red); R(xl + 8, y + 7, 22, 4, PAL.yellow); R(xl + 16, y + 20, 4, 8, PAL.brown); }
      else { R(xl + 3, y + 10, 4, 6, PAL.brown); R(xl - 2, y, 14, 12, PAL.dgreen); }
      R(xr + 3, y + 22, 4, 6, PAL.brown); R(xr - 2, y + 12, 14, 12, PAL.dgreen);
    }
    R(RX0 - 6, 22, 6, 194, '#9a9aa5'); R(RX1, 22, 6, 194, '#9a9aa5');
    R(RX0, 22, RX1 - RX0, 194, '#4a4a55');
    R(RX0, 22, 2, 194, PAL.white); R(RX1 - 2, 22, 2, 194, PAL.white);
    for (let k = 1; k < 3; k++) for (let y = -24 + (this.dist % 24); y < 216; y += 24) R(RX0 + k * 160 / 3 - 1, y, 2, 12, PAL.cream);
    // meta
    const fy = PY - (GOAL - this.dist);
    if (fy > 14 && fy < 230) for (let i = 0; i < 20; i++) { R(RX0 + i * 8, fy, 8, 4, i % 2 ? PAL.white : PAL.ink); R(RX0 + i * 8, fy + 4, 8, 4, i % 2 ? PAL.ink : PAL.white); }
    this.obs.forEach(o => {
      const sy = PY - (o.wy - this.dist); if (sy < 18 || sy > 230) return;
      const d = OB[o.k]; drawObstacle({ k: o.k, x: o.k === 'tope' ? o.x - d.w / 2 : o.x, y: sy, w: d.w });
    });
    // rival (sombra roja) y jugador
    const ry = PY - (this.rd - this.dist);
    if (this.rd < GOAL && ry > 24 && ry < 230) { drawCar('tsuru', 232, ry, 1); }
    if (!(this.inv > 0 && Math.floor(this.t * 14) % 2)) drawCar(this.c.id, this.px, PY, 1);
    if (this.boost > 0) { R(this.px - 3, PY + 14, 6, 6 + Math.round(rnd(0, 5)), PAL.orange); }
    cx.restore();
  },
  drawEnd() {
    panel(82, 40, 220, 118, PAL.ink); R(84, 42, 216, 114, '#3a2236');
    T(this.won ? '¡GANASTE LA CARRERA!' : 'El rival llegó primero', W / 2, 50, this.won ? PAL.yellow : PAL.red, 'center');
    T('Monedas', 96, 72, PAL.cream, 'left', false); T('+' + money(this.coins), 288, 72, PAL.green, 'right', false);
    T('Premio', 96, 84, PAL.cream, 'left', false); T('+' + money(this.prize), 288, 84, this.prize ? PAL.green : PAL.gray, 'right', false);
    T('Gasolina', 96, 96, PAL.cream, 'left', false); T('-' + money(RACE.fee), 288, 96, PAL.red, 'right', false);
    T('Golpes: ' + this.hits, 96, 112, PAL.sky, 'left', false);
    if (btn(94, 130, 96, 18, 'OTRA VEZ', { col: PAL.green, dis: G.money < RACE.fee })) { G.money -= RACE.fee; this.enter(); }
    if (btn(196, 130, 96, 18, 'GARAGE', { col: PAL.blue })) go('garage');
  }
};
