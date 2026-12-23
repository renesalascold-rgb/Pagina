/* Hace las imágenes que salen al compartir un enlace (1200×630): img/portada.jpg y p/<nombre>/portada.jpg,
   y los íconos en PNG a partir de icono.svg. Necesita Playwright.
   Uso, desde la carpeta de la página:
     python3 -m http.server 8123            (en otra terminal)
     node herramientas/portadas.mjs         (todas)   o   node herramientas/portadas.mjs linaje
     node herramientas/fichas.mjs           (para que las fichas usen la imagen nueva) */
import {createRequire} from 'node:module';
import {readdirSync,readFileSync} from 'node:fs';
import {dirname,join} from 'node:path';
import {fileURLToPath} from 'node:url';
const {chromium}=createRequire(import.meta.url)('playwright');
const raiz=join(dirname(fileURLToPath(import.meta.url)),'..'),BASE=process.env.BASE||'http://127.0.0.1:8123/',solo=process.argv.slice(2);
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const c=await b.newContext({viewport:{width:1200,height:630}}),q=await c.newPage();
if(!solo.length){
 await q.goto(BASE);await q.addStyleTag({content:'.nav,.hpie,.salta{display:none!important}.hero{min-height:630px!important;padding-bottom:34px!important}h1{font-size:300px!important}'});
 await q.waitForTimeout(4500);await q.screenshot({path:join(raiz,'img/portada.jpg'),type:'jpeg',quality:84});
 for(const n of [180,192,512]){await q.setViewportSize({width:n,height:n});await q.setContent(`<style>body{margin:0}svg{display:block;width:${n}px;height:${n}px}</style>${readFileSync(join(raiz,'icono.svg'),'utf8')}`);await q.screenshot({path:join(raiz,`icono-${n}.png`)})}
 await q.setViewportSize({width:1200,height:630})}
const lista=readdirSync(join(raiz,'p'),{withFileTypes:true}).filter(d=>d.isDirectory()&&(!solo.length||solo.includes(d.name))).map(d=>d.name);
await Promise.all([0,1,2,3].map(async i=>{const q=await c.newPage();await q.emulateMedia({reducedMotion:'reduce'});
 for(const s of lista.filter((_,k)=>k%4===i)){await q.goto(`${BASE}p/${s}/`);
  await q.addStyleTag({content:'.nav,.btns{display:none!important}.stage{min-height:630px!important;height:630px;padding:48px 0 44px!important}.stage h1{font-size:132px!important}.stage .meta{font-size:26px!important}.tel{height:540px!important;margin-bottom:-6px}'});
  await q.evaluate(()=>{const m=document.querySelector('.meta');m.textContent=m.textContent.replace(/\. [^.]+\.$/,'.');return document.fonts.ready});await q.waitForTimeout(250);
  await q.screenshot({path:join(raiz,'p',s,'portada.jpg'),type:'jpeg',quality:82})}}));
await b.close();console.log('Portadas listas:',lista.length);
