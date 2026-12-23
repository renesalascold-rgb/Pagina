/* Crea la ficha de cada proyecto en p/<nombre>/, los enlaces del pie de index.html, el peso de los APK y el sitemap.
   Lee los datos de JUEGOS y APPS del bloque «EDITA AQUÍ» de index.html, así que solo se editan ahí.
   Uso, después de cambiar un proyecto o un APK:   node herramientas/fichas.mjs
   La imagen para compartir (p/<nombre>/portada.jpg) la hace herramientas/portadas.mjs; si falta, se usa la captura. */
import {readFileSync,writeFileSync,mkdirSync,existsSync,statSync,readdirSync,rmSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';

const raiz=join(dirname(fileURLToPath(import.meta.url)),'..'),en=(...r)=>join(raiz,...r);
const SITIO='https://renesalascold-rgb.github.io/Pagina/',WA='https://wa.me/525658105056?text=';
let index=readFileSync(en('index.html'),'utf8');
const bloque=index.slice(index.indexOf('const JUEGOS='),index.indexOf('/* Tus fotos.'));
const {JUEGOS,APPS}=new Function(bloque+';return{JUEGOS,APPS}')();
const TODO=[...JUEGOS.map(x=>({...x,j:1})),...APPS.map(x=>({...x,j:0}))];
const slug=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const corta=(t,n)=>t.length<=n?t:t.slice(0,t.lastIndexOf(' ',n)).replace(/[\s,;:.]+$/,'')+'…';
/* Medidas de un .webp, para reservar su espacio y saber si la captura es de celular */
const medida=f=>{const b=readFileSync(en(f)),t=b.toString('latin1',12,16);
 return t==='VP8X'?[1+b.readUIntLE(24,3),1+b.readUIntLE(27,3)]:t==='VP8L'?[1+(b.readUInt32LE(21)&0x3fff),1+(b.readUInt32LE(21)>>14&0x3fff)]:[b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff]};
const cel=x=>{if(!x.i)return false;const [w,h]=medida(x.i);return h>w};

/* El contenido de la ventana para jugar es el mismo de index.html, así que se toma de ahí */
const ventana=index.match(/<dialog class="vis[^>]*>([\s\S]*?)<\/dialog>/)[1];
const peso=x=>x.a?`${(statSync(en(x.a)).size/1e6).toFixed(1)} MB`:'';
/* Pantallas reales de la app: img/apps/<nombre>-1.webp, -2.webp… */
const pantallas=x=>(x.t||[]).map((que,i)=>{const f=`img/apps/${slug(x.n)}-${i+1}.webp`;if(!existsSync(en(f)))throw Error(`Falta ${f}, la pantalla «${que}» de ${x.n}`);return {f,que}});

const ficha=x=>{
 const s=slug(x.n),url=`${SITIO}p/${s}/`,tipo=x.j?'Juego':'App',alto=cel(x)&&!x.g,foto=x.g||x.i,mb=peso(x),apk=x.a?.split('/').pop(),pan=pantallas(x);
 /* Al frente va un celular: la captura vertical o, si la portada es ilustración, la primera pantalla real */
 const tel=alto?x.i:x.il&&pan.length?pan[0].f:'',mas=pan.filter(p=>p.f!==tel),que=x.il?'Ilustración de':'Captura de';
 const og=existsSync(en('p',s,'portada.jpg'))?`${url}portada.jpg`:x.i?SITIO+x.i:`${SITIO}img/portada.jpg`;
 const mismos=TODO.filter(y=>y.j===x.j&&y.n!==x.n&&y.i),otros=[...mismos.filter(y=>y.k===x.k),...mismos.filter(y=>y.k!==x.k)].slice(0,4);
 const datos={'@context':'https://schema.org','@type':x.j?'VideoGame':'SoftwareApplication',name:x.n,description:x.d,url,image:og,inLanguage:'es-MX',author:{'@type':'Person',name:'René Salas',url:SITIO},...(x.j?{gamePlatform:x.p}:{operatingSystem:x.p,applicationCategory:'MobileApplication'}),...(x.a?{downloadUrl:SITIO+x.a}:{}),...(pan.length?{screenshot:pan.map(p=>SITIO+p.f)}:{})};
 return `<!DOCTYPE html>
<html lang="es">
<head>
<!-- Esta página la escribe herramientas/fichas.mjs con los datos de index.html. No la edites a mano. -->
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(x.n)} · ${tipo} de René Salas</title>
<meta name="description" content="${esc(corta(x.d,155))}">
<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_MX">
<meta property="og:site_name" content="René Salas">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(x.n)}">
<meta property="og:description" content="${esc(corta(x.d,155))}">
<meta property="og:image" content="${og}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="../../icono.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="../../icono-180.png">
<meta name="color-scheme" content="dark light">
<meta name="theme-color" content="#000000" id="tc">
<script type="application/ld+json">${JSON.stringify(datos).replace(/</g,'\\u003c')}</script>
<script>try{if(localStorage.getItem('tema')==='claro')document.documentElement.dataset.tema='claro'}catch(e){}</script>
<link rel="preload" href="../../fuentes/bricolage-grotesque.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="../ficha.css">
</head>
<body style="--c:${esc(x.c)}">
<nav class="nav" aria-label="Principal">
 <a class="casa" href="../../#${s}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12H5M11 5.5 4.5 12l6.5 6.5"/></svg>René Salas</a>
 <a class="btn" href="https://ko-fi.com/srcoldplaysp">Ko-fi</a>
 <button type="button" class="btn ic" id="tema" aria-label="Cambiar a tema claro"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="8.6" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 3.4a8.6 8.6 0 0 1 0 17.2z" fill="currentColor"/></svg></button>
</nav>
<main>
<section class="stage${tel?' cel':''}">
 <div class="med">${alto?'<canvas id="px" aria-hidden="true"></canvas>':foto?`<img src="../../${esc(foto)}" alt="${que} ${esc(x.n)}" width="${medida(foto)[0]}" height="${medida(foto)[1]}" fetchpriority="high">`:''}${x.m?`<video id="clip" data-src="../../${esc(x.m)}" muted loop playsinline preload="none" aria-hidden="true"></video>`:''}</div>
 <div class="wrap">${tel?`
  <img class="tel" id="tel" src="../../${esc(tel)}" alt="${esc(alto?`Captura de ${x.n}`:pan[0].que)}" width="${medida(tel)[0]}" height="${medida(tel)[1]}" fetchpriority="high" style="grid-area:1/2">`:''}
  <div>
   <h1>${esc(x.n)}</h1>
   <p class="meta">${tipo} · ${esc(x.p)}${x.s?`. ${esc(x.s)}`:''}</p>
   <div class="btns">${x.w?`<button type="button" class="btn k" id="jugar">${x.j?'Jugar aquí':'Usar aquí'}</button>`:''}${x.a?`<a class="btn${x.w?'':' k'}" href="../../${esc(x.a)}" data-apk>Descargar APK <small>${mb}</small></a>`:''}${!x.w&&!x.a?'<p class="pronto">Próximamente</p>':''}<button type="button" class="btn" id="compartir" hidden>Compartir</button>${x.m?'<button type="button" class="btn" id="pausa" style="width:48px;padding:0" aria-label="Pausar video"></button>':''}</div>
  </div>
 </div>
</section>
<section class="wrap que" aria-label="Qué es">
 <p>${esc(x.d)}</p>${x.a?`
 <div class="inst" id="instalar"><h2>Cómo ${x.j?'instalarlo':'instalarla'} en Android</h2>
  <ol><li>Descarga <b>${esc(apk)}</b> y ábrelo cuando termine de bajar.</li><li>Permite instalar apps de fuentes desconocidas.</li><li>Si Play Protect avisa, elige <b>Instalar de todos modos</b>.</li></ol></div>`:''}
</section>
${mas.length?`<section class="wrap caps" aria-labelledby="asi"><h2 id="asi">Así se ve</h2>
 <div class="tira" tabindex="0" role="group" aria-label="Pantallas de ${esc(x.n)}">${mas.map(({f,que})=>`<figure><img src="../../${f}" alt="" width="${medida(f)[0]}" height="${medida(f)[1]}" loading="lazy" decoding="async"><figcaption>${esc(que)}</figcaption></figure>`).join('')}</div></section>
`:''}${otros.length?`<section class="wrap otros"><div class="ot-top"><h2>${x.j?'Más juegos':'Más apps'}</h2><a href="../../#${x.j?'juegos':'apps'}">Ver ${x.j?'todos los juegos':'todas las apps'}</a></div>
 <div class="fila">${otros.map(y=>`<a href="../${slug(y.n)}/"><span style="--c:${esc(y.c)}"><img${cel(y)?' class="v"':''} src="../../${esc(y.i)}" alt="" loading="lazy" decoding="async"></span>${esc(y.n)}<small>${esc(y.p)}</small></a>`).join('')}</div></section>
`:''}</main>
<footer class="pie"><div class="wrap"><p>¿Tienes una idea o encontraste un error en ${esc(x.n)}? Cuéntame.</p><a class="btn" href="${WA}${encodeURIComponent(`Hola René, te escribo por ${x.n}. `)}">Escribir por WhatsApp</a></div></footer>
${x.w?`<dialog class="vis" id="vis" data-w="${/^https?:/.test(x.w)?'':'../../'}${esc(x.w)}" data-n="${esc(x.n)}"${x.h?' data-h="1"':''} aria-labelledby="vt">${ventana}</dialog>
`:''}<script src="../../ventana.js"></script>
<script src="../ficha.js"></script>
</body>
</html>
`};

const van=new Set();
for(const x of TODO){const s=slug(x.n);van.add(s);mkdirSync(en('p',s),{recursive:true});writeFileSync(en('p',s,'index.html'),ficha(x))}
/* Las fichas de proyectos que ya no están en la lista se quitan (404.html manda esos enlaces a la página principal) */
for(const d of readdirSync(en('p'),{withFileTypes:true}))if(d.isDirectory()&&!van.has(d.name)&&existsSync(en('p',d.name,'index.html'))&&readFileSync(en('p',d.name,'index.html'),'utf8').includes('herramientas/fichas.mjs')){rmSync(en('p',d.name),{recursive:true});console.log('Quitada:',d.name)}

const pie=lista=>lista.map(x=>`<a href="p/${slug(x.n)}/">${esc(x.n)}</a>`).join('');
const marca=/(<!-- FICHAS:inicio[^>]*-->)[\s\S]*?(<!-- FICHAS:fin -->)/;
if(!marca.test(index))throw Error('Faltan los marcadores FICHAS en index.html');
index=index.replace(marca,(_,a,b)=>`${a}<div class="indice"><div><h2>Juegos</h2>${pie(JUEGOS)}</div><div><h2>Apps</h2>${pie(APPS)}</div></div>${b}`);
const pesos=/(\/\* PESOS:inicio[^*]*\*\/)[\s\S]*?(\/\* PESOS:fin \*\/)/;
if(!pesos.test(index))throw Error('Faltan los marcadores PESOS en index.html');
index=index.replace(pesos,(_,a,b)=>`${a}const PESOS=${JSON.stringify(Object.fromEntries(TODO.filter(x=>x.a).map(x=>[x.a,peso(x)])))};${b}`);
writeFileSync(en('index.html'),index);
writeFileSync(en('sitemap.xml'),`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['',...[...van].map(s=>`p/${s}/`)].map(r=>`<url><loc>${SITIO}${r}</loc></url>`).join('\n')}\n</urlset>\n`);
console.log(`${van.size} fichas listas en p/`);
