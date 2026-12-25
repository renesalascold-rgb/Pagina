/* Enfoque: el lienzo de la portada y la vitrina.
   Dibuja las capturas y los clips de los proyectos en píxeles grandes que se van enfocando:
   - nivel: qué tan grande es cada píxel (0 = nítido, 5 = cuadros de 32 px). Lo mueve el scroll.
   - lente: la zona que se ve nítida; sigue al cursor o pasea sola.
   - al cambiar de proyecto, los cuadros viejos se apagan y los nuevos se prenden en orden de trama (Bayer).
   Sin WebGL2 deja una imagen normal, así que la página se ve bien igual.

   Uso:  const e = Enfoque(document.querySelector('canvas'));
         e.pon({img:'img/taqueria-3d.webp', clip:'clips/taqueria-3d.mp4'});  e.nivel(5);  e.lente(1);  */
window.Enfoque = (lienzo, { calma = false } = {}) => {
  const VERT = `#version 300 es
in vec2 a;void main(){gl_Position=vec4(a,0.,1.);}`;
  const FRAG = `#version 300 es
precision highp float;
uniform sampler2D A,B;uniform vec2 res,tamA,tamB,lente,foco;uniform float dpr,nivel,mezcla,fuerza,radio,zoomA,zoomB;
out vec4 o;
float bayer(vec2 p){ivec2 q=ivec2(mod(p,8.));int x=q.x^q.y,y=q.y,v=0;
 for(int i=0;i<3;i++){v|=((x>>i)&1)<<(2*(2-i)+1);v|=((y>>i)&1)<<(2*(2-i));}return (float(v)+.5)/64.;}
vec3 toma(sampler2D t,vec2 tam,vec2 p,float celda,float zoom){
 float e=max(res.x/tam.x,res.y/tam.y)*zoom;vec2 v=res/(tam*e);
 vec2 uv=(p/res-foco)*v+foco;uv=clamp(uv,.5/tam,1.-.5/tam);
 return textureLod(t,uv,max(0.,log2(max(celda,1./dpr)/e))).rgb;}
void main(){
 vec2 p=vec2(gl_FragCoord.x,res.y*dpr-gl_FragCoord.y)/dpr;
 float L=6.;vec2 id=vec2(0.),c=p;
 for(int i=0;i<7;i++){
  float s=exp2(L);id=floor(p/s);c=(id+.5)*s;
  float d=length((c-lente)/radio),w=nivel-fuerza*(1.-smoothstep(.15,1.,d))*nivel;
  if(L>0.&&w+(bayer(id)-.5)*.95<L-.5)L-=1.;else break;}
 float celda=exp2(L);vec2 q=L<.5?p:c;
 vec3 a=toma(A,tamA,q,celda,zoomA),b=toma(B,tamB,q,celda,zoomB);
 float m=step(bayer(id+vec2(3.,5.)),mezcla);
 o=vec4(mix(a,b,m),1.);}`;

  let gl = null;
  try { gl = lienzo.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' }); } catch (e) {}

  /* ---- Sin WebGL2: dos imágenes que se cruzan ---- */
  if (!gl) {
    const caja = lienzo.parentElement, capas = [0, 1].map(() => {
      const d = document.createElement('div');
      d.style.cssText = 'position:absolute;inset:0;background:center/cover no-repeat;opacity:0;transition:opacity .6s';
      caja.appendChild(d); return d;
    });
    let k = 0;
    lienzo.hidden = true;
    return {
      webgl: false, pide() {}, nivel() {}, lente() {}, mira() {}, pausa() {}, visible() {}, foco() {},
      pon(x) { k ^= 1; capas[k].style.backgroundImage = `url("${x.img}")`; capas[k].style.opacity = 1; capas[k ^ 1].style.opacity = 0; },
    };
  }

  const comp = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.warn('enfoque:', gl.getShaderInfoLog(x)); return x; };
  let U, tex;
  const arma = () => {
    const pr = gl.createProgram();
    gl.attachShader(pr, comp(gl.VERTEX_SHADER, VERT)); gl.attachShader(pr, comp(gl.FRAGMENT_SHADER, FRAG));
    gl.bindAttribLocation(pr, 0, 'a'); gl.linkProgram(pr); gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    U = {}; for (const n of ['A', 'B', 'res', 'tamA', 'tamB', 'lente', 'foco', 'dpr', 'nivel', 'mezcla', 'fuerza', 'radio', 'zoomA', 'zoomB']) U[n] = gl.getUniformLocation(pr, n);
    tex = [0, 1].map(i => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D); return t;
    });
    gl.uniform1i(U.A, 0); gl.uniform1i(U.B, 1);
  };
  arma();

  /* ran[0] es lo que se ve; ran[1], lo que viene entrando. Cada uno: {img, w, h, video, t0} */
  const nada = () => ({ w: 1, h: 1, t0: 0 });
  let ran = [nada(), nada()], cambio = 0, dur = 1100, turno = 0;
  let nivel = 5, nivelV = 5, fuerza = 0, fuerzaV = 0, foco = [.5, .5];
  let W = 1, H = 1, D = 1, visible = true, pausa = false, rafId = 0, sucio = true;
  let lx = .7, ly = .4, mx = .7, my = .4, ultimo = -1e9;

  const mide = () => {
    const r = lienzo.getBoundingClientRect(); if (!r.width) return;
    W = r.width; H = r.height; D = Math.min(devicePixelRatio || 1, W < 900 ? 1.5 : 1.25);
    const w = Math.round(W * D), h = Math.round(H * D);
    if (lienzo.width !== w || lienzo.height !== h) { lienzo.width = w; lienzo.height = h; gl.viewport(0, 0, w, h); }
    sucio = true; pide();
  };
  const sube = (i, src) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]);
    try { gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); gl.generateMipmap(gl.TEXTURE_2D); sucio = true; } catch (e) {}
  };

  const suave = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const pide = () => { if (!rafId && visible) rafId = requestAnimationFrame(cuadro); };
  let antes = 0;
  const cuadro = t => {
    rafId = 0; const dt = Math.min(.05, (t - antes) / 1000 || .016); antes = t;
    let sigue = false;
    /* Clips: solo se suben a la gráfica cuando hay cuadro nuevo */
    ran.forEach((r, i) => {
      if (!r.video) return;
      if (r.video.readyState >= 2 && r.video.currentTime !== r.vt) { r.vt = r.video.currentTime; if (!r.vivo) { r.vivo = 1; r.w = r.video.videoWidth; r.h = r.video.videoHeight; } sube(i, r.video); }
      if (!r.video.paused) sigue = true;
    });
    /* Cambio de proyecto */
    let m = 0, extra = 0;
    if (cambio) {
      const x = calma ? 1 : Math.min(1, (t - cambio) / dur); m = suave(x); extra = Math.sin(x * Math.PI) * 4.2; sigue = true;
      if (x >= 1) { termina(); m = 0; extra = 0; }
    }
    const k = calma ? 1 : 1 - Math.exp(-dt * 7);
    if (Math.abs(nivelV - nivel) > .004) { nivelV += (nivel - nivelV) * k; sigue = true; } else nivelV = nivel;
    if (Math.abs(fuerzaV - fuerza) > .004) { fuerzaV += (fuerza - fuerzaV) * k; sigue = true; } else fuerzaV = fuerza;
    /* La lente sigue al cursor; si nadie la mueve, pasea */
    if (fuerzaV > .01) {
      if (!pausa && !calma && t - ultimo > 2600) { const s = t / 1000; mx = .5 + .36 * Math.sin(s * .31); my = .46 + .26 * Math.sin(s * .47 + 1); }
      const kl = calma ? 1 : 1 - Math.exp(-dt * (t - ultimo > 2600 ? 1.2 : 9));
      if (Math.abs(mx - lx) + Math.abs(my - ly) > .0008) { lx += (mx - lx) * kl; ly += (my - ly) * kl; sigue = true; }
      if (!pausa && !calma) sigue = true;
    }
    const zoom = r => r.video || calma || pausa ? 1.001 : 1.001 + .07 * Math.min(1, (t - r.t0) / 16000);
    if (!ran[0].video && !pausa && !calma && t - ran[0].t0 < 16000) sigue = true;
    if (sucio || sigue) {
      sucio = false;
      gl.uniform2f(U.res, W, H); gl.uniform1f(U.dpr, D);
      gl.uniform2f(U.tamA, ran[0].w, ran[0].h); gl.uniform2f(U.tamB, ran[1].w, ran[1].h);
      gl.uniform2f(U.lente, lx * W, ly * H); gl.uniform2f(U.foco, foco[0], foco[1]);
      gl.uniform1f(U.nivel, Math.min(6.4, nivelV + extra)); gl.uniform1f(U.mezcla, m);
      gl.uniform1f(U.fuerza, fuerzaV); gl.uniform1f(U.radio, Math.max(170, Math.min(W, H) * .42));
      gl.uniform1f(U.zoomA, zoom(ran[0])); gl.uniform1f(U.zoomB, zoom(ran[1]));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }
    if (sigue) pide();
  };
  const termina = () => {
    cambio = 0; const v = ran[0].video; if (v && v !== ran[1].video) v.pause();
    ran = [ran[1], nada()]; tex.reverse();
    tex.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); });
    sucio = true;
  };

  /* Un <video> por clip, creado hasta que hace falta */
  const clips = new Map();
  const clip = src => {
    if (!clips.has(src)) { const v = document.createElement('video'); v.muted = v.loop = v.playsInline = true; v.preload = 'auto'; v.src = src; v.addEventListener('playing', pide); v.addEventListener('seeked', pide); clips.set(src, v); }
    return clips.get(src);
  };
  const imgs = new Map();
  const imagen = src => { if (!imgs.has(src)) imgs.set(src, new Promise((ok, no) => { const i = new Image(); i.decoding = 'async'; i.onload = () => ok(i); i.onerror = no; i.src = src; })); return imgs.get(src); };

  const juega = v => { if (v && !pausa && !calma && visible) v.play().catch(() => {}); };
  const pon = async x => {
    const yo = ++turno; let i;
    try { i = await imagen(x.img); } catch (e) { return; }
    if (yo !== turno) return;
    if (cambio) termina();
    ran[1] = { w: i.naturalWidth, h: i.naturalHeight, t0: performance.now() };
    sube(1, i);
    if (x.clip && !calma) { const v = clip(x.clip); ran[1].video = v; ran[1].vt = -1; juega(v); }
    cambio = performance.now(); pide();
  };

  lienzo.addEventListener('webglcontextlost', e => { e.preventDefault(); visible = false; });
  lienzo.addEventListener('webglcontextrestored', () => { arma(); visible = true; const a = ran[0]; ran = [nada(), nada()]; if (a.src) pon(a.src); sucio = true; pide(); });
  new ResizeObserver(mide).observe(lienzo); mide();

  return {
    webgl: true, pon: x => pon(x).then(() => { if (cambio) ran[1].src = x; }),
    /* Adelanta la descarga del que sigue */
    pide: x => { imagen(x.img).catch(() => {}); if (x.clip && !calma) clip(x.clip); },
    nivel: n => { if (n !== nivel) { nivel = n; pide(); } },
    lente: f => { if (f !== fuerza) { fuerza = f; pide(); } },
    foco: (x, y) => { foco = [x, y]; sucio = true; pide(); },
    mira: (x, y) => { const r = lienzo.getBoundingClientRect(); mx = (x - r.left) / r.width; my = (y - r.top) / r.height; ultimo = performance.now(); pide(); },
    pausa: p => { pausa = p; ran.forEach(r => r.video && (p ? r.video.pause() : juega(r.video))); pide(); },
    visible: v => { visible = v; if (v) { ran.forEach(r => juega(r.video)); sucio = true; pide(); } else { ran.forEach(r => r.video && r.video.pause()); cancelAnimationFrame(rafId); rafId = 0; } },
  };
};
