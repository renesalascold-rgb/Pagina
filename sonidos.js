/* Sonidos de la página — efectos hechos con ElevenLabs.
   Uso: poner los MP3 en /sonidos/ y antes de </body>:
   <script src="sonidos.js" defer></script>
   Añade un botón de bocina en el menú que recuerda la elección. */
(() => {
  const RUTA = 'sonidos/';
  const VOL = { clic: .5, hover: .18, tema: .55, pasar: .45, abrir: .5, cerrar: .45, filtro: .5 };
  let ctx, buf = {}, mudo = false;
  try { mudo = localStorage.getItem('sonido') === 'off'; } catch (e) {}

  // Qué suena en cada elemento (el primero que coincide gana)
  const REGLAS = [
    ['#tema', 'tema'],
    ['.fx-item, #lbp, #lbn', 'pasar'],
    ['#vcerrar, #lbc', 'cerrar'],
    ['.cov, .pola, .fr, #vfull', 'abrir'],
    ['[aria-pressed], [data-g], .mas', 'filtro'],
    ['button, a, .btn', 'clic'],
  ];

  async function cargar() {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    await Promise.all(Object.keys(VOL).map(async n => {
      try {
        const r = await fetch(RUTA + n + '.mp3');
        buf[n] = await ctx.decodeAudioData(await r.arrayBuffer());
      } catch (e) {}
    }));
  }

  function tocar(n) {
    if (mudo || !ctx || !buf[n]) return;
    if (ctx.state === 'suspended') ctx.resume();
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf[n];
    s.playbackRate.value = 0.96 + Math.random() * 0.08; // pequeña variación, menos repetitivo
    g.gain.value = VOL[n];
    s.connect(g).connect(ctx.destination);
    s.start();
  }

  // Para que la página pida un sonido, por ejemplo al cambiar de proyecto en la vitrina
  window.sonido = n => tocar(n);

  const cual = el => { for (const [sel, n] of REGLAS) if (el.closest(sel)) return n; };

  // El navegador solo deja sonar después del primer toque
  addEventListener('pointerdown', cargar, { once: true, capture: true });
  addEventListener('keydown', cargar, { once: true, capture: true });

  addEventListener('click', e => {
    const el = e.target.closest('button, a, .btn');
    if (el && !el.closest('#sonido-btn')) tocar(cual(el));
  }, true);

  // Hover solo con mouse (en celular no hay hover)
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let ultimo = null;
    addEventListener('pointerover', e => {
      const el = e.target.closest('.btn, .cov, .pola, .card, nav a');
      if (el && el !== ultimo) { ultimo = el; tocar('hover'); }
      if (!el) ultimo = null;
    }, true);
  }

  // Botón de silencio
  const b = document.createElement('button');
  b.id = 'sonido-btn'; b.type = 'button';
  const pintar = () => {
    b.innerHTML = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/>' + (mudo ? '<path d="m16 9.5 5 5m0-5-5 5"/>' : '<path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>') + '</svg>';
    b.setAttribute('aria-label', mudo ? 'Activar sonidos' : 'Silenciar sonidos');
    b.setAttribute('aria-pressed', String(mudo));
  };
  const FLOTA = 'position:fixed;right:14px;bottom:14px;z-index:9999;width:44px;height:44px;border-radius:50%;color:inherit;border:1px solid rgba(255,255,255,.35);background:rgba(128,128,128,.18);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);display:grid;place-items:center;cursor:pointer';
  b.onclick = async () => {
    mudo = !mudo; pintar();
    try { localStorage.setItem('sonido', mudo ? 'off' : 'on'); } catch (e) {}
    await cargar(); tocar('clic');
  };
  pintar();
  // Va dentro del menú de arriba, junto al botón de tema; si no hay menú, queda flotando
  const poner = () => {
    const tema = document.querySelector('.nav #tema');
    if (tema) { b.className = 'btn ic tema'; tema.before(b); }
    else { b.style.cssText = FLOTA; document.body.appendChild(b); }
  };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', poner) : poner();
})();
