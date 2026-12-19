// ===== Bucle principal y cambio de escena =====
let cur = null, last = 0;
function go(name) { cur = SC[name]; if (cur.enter) cur.enter(); mouse.clicked = false; }
function loop(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts;
  cx.imageSmoothingEnabled = false;
  cur.frame(dt);
  if (cur !== SC.title) { checkMetas(); drawToasts(dt); }
  mouse.clicked = false;
  requestAnimationFrame(loop);
}
function start() {
  go('title');
  requestAnimationFrame(loop);
}
// esperar la fuente pixel (si no carga, sigue con monospace)
(document.fonts && document.fonts.load ? Promise.race([document.fonts.load('8px "Press Start 2P"', 'Taquería'), new Promise(r => setTimeout(r, 1500))]) : Promise.resolve()).then(start, start);
