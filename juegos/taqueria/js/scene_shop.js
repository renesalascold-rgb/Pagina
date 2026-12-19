// ===== Escena: taquería (tycoon: tu equipo atiende, tú decides) =====
const DAYLEN = 75;
const SEAT = i => ({ x: 40 + (i % 6) * 54, y: 86 + Math.floor(i / 6) * 42 });
const SPEEDS = [1, 2, 4];

SC.shop = {
  phase: 'pre', t: 0, tab: 0, spd: 0,
  enter() {
    this.id = G.curShop; this.d = distOf(this.id);
    this.newDay();
  },
  newDay() {
    const st = G.shops[this.id];
    this.phase = 'pre'; this.mods = shopMods(this.id); this.hover = '';
    let tot = EVENTS.reduce((a, e) => a + e.w, 0), r = Math.random() * tot;
    this.event = Object.assign({}, EVENTS.find(e => (r -= e.w) < 0) || EVENTS[0]);
    this.costToday = 1; this.promo = false; this.dil = null; this.dilMsg = '';
    // a veces, una decisión antes de abrir
    if (G.stats.days >= 2 && Math.random() < 0.2) this.dil = pick(DILEMAS);
    // a veces abre un rival enfrente
    if (!st.rival && st.days >= 3 && G.stats.days >= 4 && Math.random() < 0.08) {
      st.rival = { n: pick(RIVALES), hp: 3 };
      toast(st.rival.n + ' abrió enfrente', PAL.red); sfx('bad'); save();
    }
    if (!st.pedido) st.pedido = 80;
  },
  choose(opt) {
    const d = this.d, st = G.shops[this.id], dl = this.dil, o = dl[opt];
    if (o.cost) { const c = o.cost(d); if (G.money < c) { sfx('bad'); return; } G.money -= c; }
    if (dl.id === 'inspector' && opt === 'b') {
      if (Math.random() < 0.5) { const f = 300 + d.rent * 2; G.money = Math.max(0, G.money - f); this.dilMsg = 'Te multaron con ' + money(f) + '.'; sfx('bad'); }
      else this.dilMsg = 'Hoy no encontró nada. Suerte.';
    } else this.dilMsg = o.res;
    if (dl.id === 'america' && opt === 'a') this.event = { t: '¡Partido del América en pantalla!', m: this.event.m * 1.6 };
    if (dl.id === 'tortillas') { if (opt === 'a') st.contract = true; else this.costToday = 1.25; }
    if (dl.id === 'influencer' && opt === 'a') G.rep += 25;
    this.dilBad = opt === 'b' && dl.id !== 'america' && !/Suerte/.test(this.dilMsg);
    this.dil = null; this.mods = shopMods(this.id); sfx('click'); save();
  },
  startDay() {
    const st = G.shops[this.id], m = this.mods = shopMods(this.id);
    const buy = Math.max(0, st.pedido), uc = Math.round(unitCost(this.id) * this.costToday);
    const cost = buy * uc;
    if (G.money < cost) { sfx('bad'); toast('No te alcanza para ese pedido', PAL.red); return; }
    G.money -= cost;
    this.phase = 'run'; this.tm = 0;
    this.stock = buy + (st.left || 0) + m.freeStock; this.stock0 = this.stock;
    this.cust = []; this.fl = []; this.fly = [];
    this.workers = []; for (let i = 0; i < m.workers; i++) this.workers.push({ t: 0, job: null });
    this.spawnT = 1; this.inc = 0; this.cost = cost; this.served = 0; this.lost = 0; this.noSeat = 0; this.noMeat = 0; this.sold = 0;
    this.promoToday = this.promo;
    if (this.promo) { this.mods.spawn *= 1.5; this.mods.price *= 0.6; }
    sfx('go');
  },
  float(x, y, s, c) { this.fl.push({ x, y, s, c, l: 1.1 }); },
  deliver(c, i) {
    const tdef = TACOS.find(t => t.id === c.order[i]);
    const happy = c.pat / c.patMax > 0.5;
    const pay = Math.round(tdef.price * this.mods.price * (1 + this.mods.tip + (happy ? 0.1 : 0)));
    c.got[i] = 2; this.inc += pay; G.money += pay; this.sold++;
    if (Math.random() < 0.35) sfx('coin');
    this.float(c.x + 2, c.y - 24, '+' + pay, PAL.yellow);
  },
  frame(dt) {
    this.t += dt;
    const run = this.phase === 'run';
    if (run) { const k = SPEEDS[this.spd]; for (let i = 0; i < k && this.phase === 'run'; i++) this.update(dt); }
    this.drawRoom();
    if (run) this.drawPeople();
    (this.fl || []).forEach(f => { f.l -= dt; f.y -= 14 * dt; if (f.l > 0) T(f.s, f.x, f.y, f.c, 'center'); });
    if (this.fl) this.fl = this.fl.filter(f => f.l > 0);
    if (this.phase === 'pre') this.drawPre();
    else if (this.phase === 'run') this.drawRun();
    else this.drawEnd();
    drawHUD();
  },
  update(dt) {
    const m = this.mods, used = new Set();
    this.tm += dt;
    // llegan clientes
    if (this.tm < DAYLEN - 6) {
      this.spawnT -= dt;
      if (this.spawnT <= 0) {
        this.cust.forEach(c => { if (c.state !== 'out') used.add(c.seat); });
        const free = []; for (let i = 0; i < m.seats; i++) if (!used.has(i)) free.push(i);
        if (free.length) {
          const seat = pick(free), n = Math.random() < 0.4 ? 1 : (Math.random() < 0.67 ? 2 : 3);
          const order = []; for (let k = 0; k < n; k++) order.push(pick(G.menu));
          const pm = (9 + n * 4) * m.patience;
          this.cust.push({ p: randPerson(), x: 188, y: 150, seat, state: 'in', order, got: order.map(() => 0), pat: pm, patMax: pm, eat: 0 });
        } else this.noSeat++;
        this.spawnT = rnd(0.7, 1.3) * 2.6 / (m.spawn * this.event.m) * (this.tm < 6 ? 1.6 : 1);
      }
    }
    // clientes
    this.cust.forEach(c => {
      const s = SEAT(c.seat), tx = s.x + 1, ty = s.y - 10;
      if (c.state === 'in') {
        const dx = tx - c.x, dy = ty - c.y, L = Math.hypot(dx, dy), sp = 70 * dt;
        if (L <= sp) { c.x = tx; c.y = ty; c.state = 'wait'; } else { c.x += dx / L * sp; c.y += dy / L * sp; }
      } else if (c.state === 'wait') {
        c.pat -= dt;
        if (c.got.every(g => g === 2)) {
          c.state = 'eat'; c.eat = 2.2; G.rep += m.repGain; this.served++; G.stats.served++;
          this.float(c.x + 2, c.y - 24, '¡Gracias!', PAL.green);
        } else if (c.pat <= 0) {
          c.state = 'out'; G.rep = Math.max(0, G.rep - 1); this.lost++; sfx('bad');
          this.float(c.x + 2, c.y - 24, this.stock <= 0 ? '¡Sin carne!' : '¡Qué lento!', PAL.red);
          this.workers.forEach(w => { if (w.job && w.job.c === c) w.job = null; });
        }
      } else if (c.state === 'eat') {
        c.eat -= dt; if (c.eat <= 0) c.state = 'out';
      } else if (c.state === 'out') {
        const dx = 188 - c.x, dy = 152 - c.y, L = Math.hypot(dx, dy), sp = 80 * dt;
        if (L <= sp) c.dead = true; else { c.x += dx / L * sp; c.y += dy / L * sp; }
      }
    });
    this.cust = this.cust.filter(c => !c.dead);
    // tu equipo: cada taquero agarra el taco pendiente del cliente más desesperado
    this.workers.forEach(w => {
      if (w.job) {
        w.t += dt;
        if (w.t >= m.prep) { const { c, i } = w.job; w.job = null; if (c.state === 'wait') this.deliver(c, i); }
        return;
      }
      if (this.stock <= 0) return;
      const c = this.cust.filter(c => c.state === 'wait' && c.got.includes(0)).sort((a, b) => a.pat / a.patMax - b.pat / b.patMax)[0];
      if (!c) return;
      const i = c.got.indexOf(0); c.got[i] = 1; this.stock--; w.job = { c, i }; w.t = 0;
    });
    if (this.stock <= 0) this.noMeat = 1;
    // tocar a un cliente: echas la mano y le sirves un taco al instante
    if (mouse.clicked) {
      const c = this.cust.find(c => c.state === 'wait' && inRect(c.x - 6, c.y - 26, 20, 46));
      if (c) {
        mouse.clicked = false;
        const i = c.got.indexOf(0);
        if (i >= 0 && this.stock > 0) { c.got[i] = 1; this.stock--; this.deliver(c, i); sfx('pop'); }
        else if (i >= 0) { sfx('bad'); this.float(c.x + 2, c.y - 24, 'Sin carne', PAL.red); }
      }
    }
    // fin del día
    if (this.tm >= DAYLEN) {
      this.cust.forEach(c => { if (c.state === 'wait') c.state = 'out'; });
      if (this.cust.every(c => c.state === 'out' || c.state === 'eat') && this.tm > DAYLEN + 1.5) this.finishDay();
    }
  },
  finishDay() {
    const d = this.d, st = G.shops[this.id], m = this.mods;
    st.days = (st.days || 0) + 1; G.stats.days++;
    st.left = Math.floor(this.stock * (1 - m.spoil)); st.lastSold = this.sold;
    const spoiled = this.stock - st.left;
    const pas = DISTRICTS.filter(x => x.id !== this.id && G.shops[x.id].owned && G.shops[x.id].manager).reduce((a, x) => a + passiveInfo(x.id).net, 0);
    const deliv = carOf(G.car).deliv * ownedCount();
    const pay = st.staff * 80;
    const net = this.inc - this.cost - d.rent - pay + pas + deliv;
    G.money = Math.max(0, G.money - d.rent - pay + pas + deliv);
    // guerra contra el rival: precio barato o promo le ganan clientes
    let rivalMsg = '';
    if (st.rival) {
      const hit = (this.promoToday ? 2 : 0) + (st.priceLv === 0 ? 1 : 0);
      if (hit) {
        st.rival.hp -= hit;
        if (st.rival.hp <= 0) { rivalMsg = '¡' + st.rival.n + ' cerró! +20 rep'; st.rival = null; G.stats.rivals++; G.rep += 20; }
        else rivalMsg = st.rival.n + ' se tambalea (' + st.rival.hp + ')';
      } else rivalMsg = st.rival.n + ' te sigue quitando clientes';
    }
    this.rep = { inc: this.inc, cost: this.cost, rent: d.rent, pay, pas, deliv, net, served: this.served, lost: this.lost, noSeat: this.noSeat, noMeat: this.noMeat, spoiled, left: st.left, rivalMsg };
    // sugerir el pedido de mañana: lo vendido + 15%, redondeado
    st.pedido = clamp(Math.ceil((this.sold * 1.15 - st.left) / STOCK_STEP) * STOCK_STEP, 0, STOCK_MAX);
    G.day++; this.phase = 'end'; save(); sfx('buy');
  },
  // ---------- dibujo ----------
  drawRoom() {
    const t = this.t, run = this.phase === 'run';
    R(0, 13, W, 43, '#e8467c'); R(0, 13, W, 3, '#b8285c');
    const cols = [PAL.yellow, PAL.green, PAL.blue, PAL.orange, PAL.white, PAL.teal];
    for (let x = 0; x < W; x += 10) { R(x, 24, 8, 1, PAL.ink); const c = cols[(x / 10) % 6]; R(x, 25, 8, 4, c); R(x + 1, 29, 6, 2, c); R(x + 2, 31, 4, 1, c); }
    for (let y = 56; y < 154; y += 8) for (let x = 0; x < W; x += 8) R(x, y, 8, 8, ((x + y) / 8) % 2 ? '#d9b26f' : '#cc9f5b');
    R(0, 54, W, 16, PAL.ink); R(0, 56, W, 12, PAL.brown); R(0, 56, W, 2, '#a8683a'); R(0, 64, W, 3, '#5a3418');
    drawTrompo(40, 32, t);
    R(100, 42, 56, 12, PAL.dgray); R(102, 44, 52, 4, '#2f2f3a');
    for (let i = 0; i < 6; i++) R(106 + i * 8, 44 + Math.round(Math.sin(t * 9 + i * 2)), 3, 2, i % 2 ? PAL.orange : PAL.yellow);
    R(300, 40, 40, 14, PAL.cream); R(302, 42, 36, 4, PAL.red); R(304, 48, 8, 4, PAL.green); R(316, 48, 8, 4, PAL.orange);
    // equipo detrás de la barra
    const n = run ? this.workers.length : 1 + G.shops[this.id].staff;
    for (let i = 0; i < n; i++) {
      const x = 184 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 18, w = run ? this.workers[i] : null, busy = w && w.job;
      if (i === 0) drawTaquero(x, 34, busy ? t : 0);
      else drawPerson(x, 34, { skin: SKINS[i % 4], hair: PAL.ink, shirt: PAL.red, hat: PAL.white }, busy ? t + i : 0);
      if (busy) bar(x - 8, 28, 24, 4, w.t / this.mods.prep, PAL.green);
    }
    const seats = this.mods.seats;
    for (let i = 0; i < seats; i++) { const s = SEAT(i); drawTable(s.x - 3, s.y + 8, 16); drawStool(s.x, s.y, true); }
    R(166, 150, 44, 8, '#4a4a55'); R(176, 150, 24, 3, PAL.sky);
    R(0, 152, W, 6, '#3a3a45');
    // el rival enfrente
    const st = G.shops[this.id];
    if (st.rival && run) { R(318, 132, 62, 18, PAL.ink); R(319, 133, 60, 16, '#5a1f1f'); T('RIVAL', 349, 137, PAL.red, 'center', false); }
  },
  drawPeople() {
    [...this.cust].sort((a, b) => a.y - b.y).forEach(c => {
      drawPerson(c.x, c.y, c.p, c.state === 'wait' || c.state === 'eat' ? 0 : this.t);
      if (c.state === 'wait') {
        const n = c.order.length, w = n * 10 + 3, bx = c.x + 4 - w / 2, by = c.y - 20;
        box(bx, by, w, 10, PAL.white);
        c.order.forEach((t, i) => drawTaco(bx + 2 + i * 10, by + 3, tacoCol(t), c.got[i] !== 2));
        const f = c.pat / c.patMax;
        bar(bx, by + 11, w, 3, f, f > 0.5 ? PAL.green : f > 0.25 ? PAL.yellow : PAL.red);
      } else if (c.state === 'eat') { R(c.x + 1, c.y + 14, 6, 2, PAL.cream); drawTaco(c.x, c.y + 11, PAL.orange); }
    });
  },
  drawPre() {
    const d = this.d, st = G.shops[this.id];
    let hov = '';
    // ---- panel central: el día de hoy ----
    panel(40, 72, 304, 76, PAL.ink);
    T(d.shop + ' · día ' + ((st.days || 0) + 1), W / 2, 77, PAL.yellow, 'center');
    if (this.dil) {
      const dl = this.dil, c = dl.a.cost(d);
      T(dl.t, W / 2, 92, PAL.pink, 'center', false);
      T(dl.q, W / 2, 104, PAL.cream, 'center', false);
      if (btn(52, 122, 146, 18, dl.a.n + kmoney(c), { col: PAL.green, dis: G.money < c })) this.choose('a');
      if (btn(204, 122, 128, 18, dl.b.n, { col: PAL.dgray })) this.choose('b');
      return; // primero decide
    }
    T(this.event.t, W / 2, 89, PAL.cream, 'center', false);
    T(this.dilMsg || (st.rival ? st.rival.n + ' enfrente: -30% clientes' : 'Clientes x' + this.event.m.toFixed(2) + '  ·  Renta ' + money(d.rent)), W / 2, 99, this.dilMsg ? (this.dilBad ? PAL.red : PAL.green) : (st.rival ? PAL.red : PAL.sky), 'center', false);
    // pedido de carne
    const uc = Math.round(unitCost(this.id) * this.costToday), have = (st.left || 0) + this.mods.freeStock;
    T('Pedido de carne', 48, 113, PAL.cream, 'left', false);
    if (btn(48, 124, 16, 16, '-', { col: PAL.dgray, dis: st.pedido <= 0 })) st.pedido = Math.max(0, st.pedido - STOCK_STEP);
    box(68, 124, 80, 16, PAL.cream); T(st.pedido + ' tacos', 108, 128, PAL.ink, 'center', false);
    if (btn(152, 124, 16, 16, '+', { col: PAL.dgray, dis: st.pedido >= STOCK_MAX })) st.pedido = Math.min(STOCK_MAX, st.pedido + STOCK_STEP);
    T('= ' + money(st.pedido * uc), 174, 128, G.money >= st.pedido * uc ? PAL.yellow : PAL.red, 'left', false);
    if (have || st.lastSold) T((have ? '+' + have + ' guardados  ' : '') + (st.lastSold ? 'ayer: ' + st.lastSold : ''), 336, 113, PAL.green, 'right', false);
    if (inRect(48, 110, 290, 32)) hov = 'Cada taco cuesta ' + money(uc) + '. Si sobra, se echa a perder una parte';
    // ---- panel inferior ----
    R(0, 158, W, 58, PAL.ink); R(0, 160, W, 56, '#3a2236');
    ['LOCAL', 'MENÚ', 'EQUIPO'].forEach((n, i) => { if (btn(4, 162 + i * 17, 58, 14, n, { col: this.tab === i ? PAL.orange : PAL.dgray, sel: this.tab === i })) this.tab = i; });
    const bx = [68, 146, 224], by = [163, 183];
    if (this.tab === 0) {
      SHOP_UPG.forEach((u, i) => {
        const lv = st.lv[u.id], x = bx[i % 3], y = by[Math.floor(i / 3)], c = upgCost(u.base, lv, d), max = lv >= SHOP_MAX;
        if (inRect(x, y, 74, 17)) hov = u.d + (max ? '' : ' · ' + money(c));
        if (btn(x, y, 74, 17, u.n + ' ' + (max ? 'MAX' : lv), { col: PAL.blue, dis: max || G.money < c })) { G.money -= c; st.lv[u.id]++; sfx('buy'); save(); this.mods = shopMods(this.id); }
      });
      if (inRect(bx[2], by[1], 74, 17)) hov = 'Precio: ' + PRICE_LV[st.priceLv].d;
      if (btn(bx[2], by[1], 74, 17, PRICE_LV[st.priceLv].n, { col: [PAL.green, PAL.teal, PAL.red][st.priceLv] })) { st.priceLv = (st.priceLv + 1) % 3; this.mods = shopMods(this.id); save(); }
    } else if (this.tab === 1) {
      TACOS.forEach((tc, i) => {
        const x = bx[i % 3], y = by[Math.floor(i / 3)], has = G.menu.includes(tc.id);
        if (inRect(x, y, 74, 17)) hov = has ? tc.n + ': en el menú ($' + tc.price + ' base)' : 'Agrega ' + tc.n + ' al menú en todas tus taquerías: ' + money(tc.unlock);
        if (btn(x, y, 74, 17, has ? '' : '', { col: has ? PAL.dgreen : PAL.brown, dis: !has && G.money < tc.unlock }) && !has) { G.money -= tc.unlock; G.menu.push(tc.id); sfx('buy'); save(); this.mods = shopMods(this.id); }
        drawTaco(x + 4, y + 6, tc.col, !has && G.money < tc.unlock); T(has ? tc.n : kmoney(tc.unlock), x + 15, y + 5, has ? PAL.cream : PAL.yellow, 'left', false);
      });
    } else {
      const smax = st.staff >= STAFF_COST.length, sc = smax ? 0 : staffCost(st.staff, d);
      if (inRect(bx[0], by[0], 74, 17)) hov = 'Otro taquero: atiende en paralelo. Sueldo $80/día' + (smax ? '' : ' · ' + money(sc));
      if (btn(bx[0], by[0], 74, 17, smax ? 'Equipo MAX' : '+Taquero', { col: PAL.teal, dis: smax || G.money < sc })) { G.money -= sc; st.staff++; sfx('buy'); save(); this.mods = shopMods(this.id); }
      const dl = MANAGER_DAYS - (st.days || 0), mc = managerCost(d), pi = passiveInfo(this.id);
      if (inRect(bx[1], by[0], 152, 17)) hov = st.manager ? 'Gana ' + money(pi.net) + ' netos al día sin ti, aunque cierres el juego' : dl > 0 ? 'Trabaja aquí ' + MANAGER_DAYS + ' días para poder contratarlo' : 'La taquería se maneja sola: ganas aunque no juegues · ' + money(mc);
      if (st.manager) { box(bx[1], by[0], 152, 17, PAL.dgray); T('Gerente +' + kmoney(pi.net) + '/día', bx[1] + 76, by[0] + 5, PAL.green, 'center', false); }
      else if (btn(bx[1], by[0], 152, 17, dl > 0 ? 'Gerente en ' + dl + ' días' : 'Contratar gerente', { col: PAL.pink, dis: dl > 0 || G.money < mc })) { G.money -= mc; st.manager = true; sfx('buy'); save(); }
      const pc = 300 + d.rent * 3;
      if (inRect(bx[0], by[1], 230, 17)) hov = st.rival ? 'Promo 2x1 hoy: x1.5 clientes, precio -40%. Le pega doble al rival · ' + money(pc) : 'Promo 2x1 hoy: x1.5 clientes, precio -40% · ' + money(pc);
      if (btn(bx[0], by[1], 230, 17, this.promo ? 'Promo 2x1 lista para hoy' : 'Promo 2x1 hoy', { col: PAL.orange, dis: this.promo || G.money < pc })) { G.money -= pc; this.promo = true; sfx('buy'); }
    }
    if (btn(306, 162, 74, 30, 'ABRIR', { col: PAL.green })) this.startDay();
    if (btn(306, 197, 74, 15, 'MAPA', { col: PAL.dgray })) go('map');
    if (hov) {
      const ls = wrap(hov, 44), h = ls.length * 10 + 4, y = 156 - h;
      R(8, y - 1, W - 16, h + 2, PAL.yellow); R(9, y, W - 18, h, PAL.ink);
      ls.forEach((l, i) => T(l, W / 2, y + 3 + i * 10, PAL.cream, 'center', false));
    } else T('Toca un botón para ver qué hace', 186, 204, PAL.gray, 'center', false);
  },
  drawRun() {
    const hr = 13 + this.tm / DAYLEN * 9, hh = Math.min(22, Math.floor(hr)), mm = Math.floor((hr % 1) * 60 / 10) * 10;
    R(0, 13, W, 7, PAL.ink); bar(2, 14, 150, 5, this.tm / DAYLEN, PAL.orange);
    T(hh + ':' + (mm < 10 ? '0' : '') + mm, 158, 12, PAL.cream, 'left', false);
    T('Ventas ' + money(this.inc), W - 4, 12, PAL.yellow, 'right', false);
    R(0, 158, W, 58, PAL.ink); R(0, 160, W, 56, '#3a2236');
    T('Carne', 6, 166, PAL.cream, 'left', false);
    bar(56, 165, 150, 9, this.stock / Math.max(1, this.stock0), this.stock > this.stock0 * 0.2 ? PAL.orange : PAL.red);
    T(this.stock + ' tacos', 212, 166, this.stock ? PAL.cream : PAL.red, 'left', false);
    T('Atendidos ' + this.served + '   Se fueron ' + this.lost, 6, 182, PAL.sky, 'left', false);
    T(this.event.t, 6, 196, PAL.pink, 'left', false);
    T('Toca a un cliente para echar la mano', 6, 207, PAL.gray, 'left', false);
    SPEEDS.forEach((s, i) => { if (btn(300 + i * 27, 163, 24, 16, 'x' + s, { col: this.spd === i ? PAL.orange : PAL.dgray, sel: this.spd === i })) this.spd = i; });
  },
  drawEnd() {
    const r = this.rep;
    panel(70, 22, 244, 160, PAL.ink); R(72, 24, 240, 156, '#3a2236');
    T('FIN DEL DÍA ' + (G.day - 1), W / 2, 30, PAL.yellow, 'center');
    const rows = [['Ventas', r.inc, PAL.green], ['Carne y tortillas', -r.cost, PAL.red], ['Renta', -r.rent, PAL.red], ['Sueldos', -r.pay, PAL.red],
      ['Gerentes (otras)', r.pas, PAL.green], ['Reparto en coche', r.deliv, PAL.green]];
    rows.forEach((x, i) => { T(x[0], 82, 44 + i * 11, PAL.cream, 'left', false); T((x[1] < 0 ? '-' : '+') + money(Math.abs(x[1])), 304, 44 + i * 11, x[1] ? x[2] : PAL.gray, 'right', false); });
    R(82, 111, 222, 1, PAL.gray);
    T('Ganancia', 82, 115, PAL.cream); T((r.net < 0 ? '-' : '+') + money(Math.abs(r.net)), 304, 115, r.net < 0 ? PAL.red : PAL.yellow, 'right');
    T(r.served + ' atendidos, ' + r.lost + ' se fueron enojados', W / 2, 129, PAL.sky, 'center', false);
    // consejo del día
    const tip = r.noMeat ? 'Se acabó la carne: pide más mañana' : r.noSeat > 4 ? r.noSeat + ' no encontraron lugar: compra mesas' :
      r.lost > 3 ? 'Tu equipo no se da abasto: trompo o taquero' : r.spoiled > 10 ? 'Se echaron a perder ' + r.spoiled + ' tacos: pide menos' : 'Buen día. Guardaste ' + r.left + ' tacos';
    T(r.rivalMsg || tip, W / 2, 141, r.rivalMsg ? PAL.pink : PAL.cream, 'center', false);
    if (btn(80, 156, 100, 18, 'OTRO DÍA', { col: PAL.green })) this.newDay();
    if (btn(190, 156, 114, 18, 'IR AL MAPA', { col: PAL.blue })) go('map');
  }
};
