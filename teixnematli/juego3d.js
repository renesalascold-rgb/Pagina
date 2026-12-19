/* Teixnematli: menú de juegos de la nave y «Caza de respuestas».
   La nave viaja de planeta en planeta; en cada uno sale una pregunta de esa nota y hay que
   disparar al cristal con la respuesta correcta. Lo que contestas cuenta como repaso.
   Celular: toca un cristal, o apunta (palanca o arrastrando) y dispara. Computadora: ratón, o teclas 1 a 4.
   El motor de la nave está en palacio3d.js (Palacio3D.motor); las tarjetas y premios, en index.html (TX.juego). */
(function(){
'use strict';
var COL=[['#5ab4ff',0x5ab4ff],['#ffb454',0xffb454],['#c99bff',0xc99bff],['#7ee8a2',0x7ee8a2]],ESC=3;
var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
var M=null,T=null,G=null;
function J(){return window.TX.juego;}
function $(id){return document.getElementById(id);}
function esc(s){return window.TX.esc(s);}
function sfx(k,a){try{window.TX.sfx(k,a);}catch(e){}}
function buzz(k){try{window.TX.buzz(k);}catch(e){}}
function num(n){return Math.round(n).toLocaleString('es-MX');}
function pl(n,a,b){return n+' '+(n===1?a:b);}
function lim(v,a,b){return Math.max(a,Math.min(b,v));}
function dif(a,b){return ((a-b+Math.PI*3)%(Math.PI*2)+Math.PI*2)%(Math.PI*2)-Math.PI;}
function mult(c){return c>=6?3:(c>=3?2:1);}
function tactil(){return matchMedia('(pointer:coarse)').matches;}

/* ---------- estilo ---------- */
function css(){if($('czcss'))return;var s=document.createElement('style');s.id='czcss';s.textContent=
'#p3.jug .p3bar,#p3.jug .p3hud,#p3.jug .p3thr,#p3.jug #p3hint,#p3.jug #p3card,#p3.jug #p3hang,#p3.jug #p3play{display:none!important}'+
'#p3.jug .p3fire{bottom:calc(40px + env(safe-area-inset-bottom,0px));width:84px;height:84px;font-size:12.5px}'+
'#p3.jug.fin .p3joy,#p3.jug.fin .p3fire,#p3.jug.fin .p3aim,#p3.jug.via .p3aim{display:none}'+
'#p3.jug .p3aim{width:34px;height:34px;margin:-17px;border:2px solid rgba(255,255,255,.75);transition:border-color .12s,box-shadow .12s;z-index:1}#p3.jug .p3aim::before,#p3.jug .p3aim::after{content:"";position:absolute;background:rgba(255,255,255,.9)}#p3.jug .p3aim::before{left:50%;top:50%;width:4px;height:4px;margin:-2px;border-radius:50%}#p3.jug .p3aim::after{display:none}#p3.jug .p3aim.en{border-color:var(--gc,#fff);box-shadow:0 0 18px var(--gc,#fff)}'+
'body.p3juego .top{position:fixed!important;z-index:140!important;top:auto!important;bottom:calc(10px + env(safe-area-inset-bottom,0px))!important}'+
'#czq{position:absolute;left:10px;right:10px;top:calc(8px + env(safe-area-inset-top,0px));max-width:680px;margin:0 auto;box-sizing:border-box;background:rgba(9,12,22,.88);border:1px solid rgba(156,200,255,.2);border-radius:18px;padding:9px 12px 12px;color:#e8ecf6;font:14px/1.4 var(--f-body,system-ui);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);z-index:3}'+
'#czq .cz-r{display:flex;align-items:center;gap:12px}#p3 .cz-x{width:36px;padding:0;font-size:18px;line-height:1;flex:none}'+
'#czq .cz-s{display:flex;gap:4px}#czq .cz-s svg{width:18px;height:18px;color:#9cc8ff}#czq .cz-s svg.no{color:rgba(255,255,255,.2)}#czq .cz-s svg.ro{animation:cz-ro .5s}'+
'#czq .cz-n{font:600 12.5px var(--f-mono,monospace);color:#a9b4cc}#czq .cz-p{margin-left:auto;font:700 18px var(--f-mono,monospace);font-variant-numeric:tabular-nums}#czq .cz-m{font:700 13px var(--f-mono,monospace);padding:2px 8px;border-radius:999px;background:rgba(255,213,138,.16);color:#ffd58a;border:1px solid rgba(255,213,138,.45)}#czq .cz-m[hidden]{display:none}'+
'#czq .cz-d{margin:8px 2px 0;font-size:12.5px;color:#a9b4cc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#czq .cz-q{margin:2px 2px 10px;font-size:15.5px;line-height:1.35;font-weight:600;max-height:5.5em;overflow:auto}#czq .cz-q q{display:block;margin-top:4px;font-weight:400;font-size:13.5px;color:#c8d1e4;quotes:none}'+
'#czq .cz-o{display:grid;grid-template-columns:1fr 1fr;gap:8px}#czq .cz-o.una{grid-template-columns:1fr;gap:6px}'+
'#p3 .cz-b{height:auto;min-height:44px;display:flex;align-items:center;gap:9px;text-align:left;white-space:normal;padding:7px 10px 7px 8px;border-radius:12px;font:500 13px/1.25 var(--f-body,system-ui);border-color:rgba(255,255,255,.14);background:rgba(255,255,255,.04)}'+
'#czq .cz-b i{flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font:700 13px/1 var(--f-mono,monospace);color:#0a0d16;background:var(--c)}#czq .cz-b span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden;min-width:0}'+
'#p3 .cz-b.ap{border-color:var(--c)}#p3 .cz-b.ok{border-color:#7ee8a2;background:rgba(126,232,162,.2)}#p3 .cz-b.mal{border-color:#ff8a7a;background:rgba(255,110,90,.16)}#p3 .cz-b:disabled{color:#e8ecf6;opacity:1}#p3 .cz-b.gris{opacity:.42}'+
'#czq .cz-f{display:flex;align-items:center;gap:10px;min-height:20px;margin:9px 2px 0;font-size:13.5px;font-weight:600}#czq .cz-f.ok{color:#8ff0b0}#czq .cz-f.mal{color:#ffb0a3}#czq .cz-f span{flex:1;min-width:0}#czq .cz-f:empty{display:none}'+
'#czq .cz-t{height:5px;margin-top:10px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden}#czq .cz-t i{display:block;height:100%;border-radius:3px;background:#9cc8ff;transform-origin:left}#czq .cz-t.poco i{background:#ff8a7a}#czq .cz-t[hidden]{display:none}'+
'#p3 .cz-c{position:absolute;left:14px;right:14px;top:50%;transform:translateY(-50%);max-width:460px;max-height:calc(100% - 40px);margin:0 auto;box-sizing:border-box;overflow:auto;background:rgba(10,13,22,.94);border:1px solid rgba(156,200,255,.25);border-radius:20px;padding:20px;color:#dfe6f2;font:14.5px/1.5 var(--f-body,system-ui);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);box-shadow:0 20px 60px rgba(0,0,0,.55);z-index:4;touch-action:pan-y}'+
'#p3 .cz-c h3{margin:0 0 8px;font-size:21px;line-height:1.2;text-transform:none;letter-spacing:0;color:#fff}#p3 .cz-c p{margin:0 0 12px;color:#c3ccdf}#p3 .cz-c .cz-h{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 14px}#p3 .cz-c .cz-h span{padding:5px 11px;border-radius:999px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);font-size:13px}#p3 .cz-c .cz-h b{font-weight:700;color:#fff}'+
'#p3 .cz-c .cz-g{font:700 46px/1 var(--f-mono,monospace);color:#fff;margin:4px 0 6px;font-variant-numeric:tabular-nums}#p3 .cz-c .cz-e{color:#ffd58a;font-weight:600}'+
'#p3 .cz-c label{display:flex;align-items:center;gap:10px;margin:0 0 16px;font-size:14px;min-height:32px}#p3 .cz-c input{width:20px;height:20px;accent-color:#9cc8ff;margin:0;flex:none}'+
'#p3 .cz-c .cz-bt{display:flex;flex-wrap:wrap;gap:8px}#p3 .cz-c .cz-bt button{height:46px;flex:1 1 150px;font-size:14.5px;border-radius:14px}#p3 .cz-c button.pri{background:#e8ecf6;color:#0a0d16;border-color:transparent;font-weight:600}#p3 .cz-c button.reg{flex-basis:100%;border-color:rgba(255,213,138,.6);color:#ffd58a}'+
'#p3 .cz-c .cz-l{margin:0 0 16px;padding:0;list-style:none;border-top:1px solid rgba(255,255,255,.1)}#p3 .cz-c .cz-l li{padding:9px 0;border-bottom:1px solid rgba(255,255,255,.1);font-size:13.5px;line-height:1.4}#p3 .cz-c .cz-l b{display:block;color:#8ff0b0;font-weight:600}#p3 .cz-c h4{margin:0 0 6px;font:600 13px var(--f-body,system-ui);color:#a9b4cc}'+
'#p3 .cz-c button:focus-visible,#p3 .cz-b:focus-visible,#p3 .cz-x:focus-visible,#p3 .p3play:focus-visible{outline:2px solid #9cc8ff;outline-offset:2px}'+
'.cz-pop{position:absolute;transform:translate(-50%,-50%);font:700 22px var(--f-mono,monospace);color:#fff;text-shadow:0 2px 10px #000;pointer-events:none;animation:cz-pop 1s ease-out forwards;z-index:2}'+
'.cz-fl{position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at center,transparent 45%,rgba(255,70,50,.5));animation:cz-fl .5s ease-out forwards;z-index:2}'+
'@keyframes cz-pop{0%{opacity:0;margin-top:8px}15%{opacity:1}100%{opacity:0;margin-top:-58px}}@keyframes cz-fl{0%{opacity:1}100%{opacity:0}}@keyframes cz-ro{0%,100%{transform:none}30%{transform:scale(1.5) rotate(-12deg)}}'+
'@media (orientation:landscape) and (max-height:520px){#czq{max-width:600px;padding:6px 10px 8px}#czq .cz-q{font-size:14px;max-height:2.8em;margin-bottom:6px}#czq .cz-o,#czq .cz-o.una{grid-template-columns:1fr 1fr;gap:6px}#p3 .cz-b{min-height:38px;padding:4px 8px 4px 6px;font-size:12.5px}#czq .cz-b span{-webkit-line-clamp:2}#czq .cz-d{display:none}#czq .cz-f{margin-top:5px}#czq .cz-t{margin-top:6px}}'+
'@media (prefers-reduced-motion:reduce){.cz-pop{animation:none;opacity:0}.cz-fl,#czq .cz-s svg.ro{animation:none;opacity:0}#czq .cz-s svg.ro{opacity:1}}'+
'@media (hover:hover) and (pointer:fine){#p3.jug canvas{cursor:crosshair}}'+
/* menú de juegos de la nave */
'#p3 .cz-menu{max-width:520px}#p3 .cz-js{display:flex;flex-direction:column;gap:8px;margin:0 0 16px}'+
'#p3 .cz-j{height:auto;min-height:66px;display:flex;align-items:center;gap:12px;padding:10px 12px;text-align:left;white-space:normal;border-radius:16px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.12)}#p3 .cz-j:hover,#p3 .cz-j:focus-visible{border-color:var(--mc);outline:none}#p3 .cz-j:active{transform:scale(.985)}'+
'#p3 .cz-ji{flex:none;width:44px;height:44px;border-radius:13px;display:grid;place-items:center;color:var(--mc);background:color-mix(in srgb,var(--mc) 16%,transparent);border:1px solid color-mix(in srgb,var(--mc) 50%,transparent)}#p3 .cz-ji svg{width:24px;height:24px}'+
'#p3 .cz-jt{display:flex;flex-direction:column;gap:2px;min-width:0}#p3 .cz-jt b{font-size:15.5px;font-weight:600;color:#fff}#p3 .cz-jt small{font-size:13px;line-height:1.35;color:#b9c2d6}#p3 .cz-jt em{font-style:normal;font-size:11.5px;font-weight:600;color:#8ff0b0;margin-top:1px}'+
'@media (orientation:landscape) and (max-height:520px){#p3 .cz-menu{max-width:740px;padding:14px 16px}#p3 .cz-menu h3{font-size:18px;margin-bottom:4px}#p3 .cz-js{display:grid;grid-template-columns:1fr 1fr;margin-bottom:10px}#p3 .cz-j{min-height:54px;padding:8px 10px}#p3 .cz-menu>p{margin-bottom:8px}#p3 .cz-menu .cz-bt button{height:40px}}';
document.head.appendChild(s);}

/* ---------- menú de juegos de la nave ---------- */
function quita(id){var e=$(id);if(e)e.remove();}
var ICO_CAZA='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="7.5"/><circle cx="12" cy="12" r="2" fill="currentColor"/><path d="M12 1.8v4M12 18.2v4M1.8 12h4M18.2 12h4"/></svg>';
/* Caza vive aquí; los demás juegos (minijuegos3d.js) se apuntan en window.MiniJuegos3D */
function juegos(){var L=[{id:'caza',n:'Caza de respuestas',d:'Dispara al cristal con la respuesta correcta.',c:'#ff9a8a',ic:ICO_CAZA,repaso:true,intro:introCaza}];(window.MiniJuegos3D||[]).forEach(function(g){L.push(g);});return L;}
function menu(){
  if(!window.Palacio3D||!Palacio3D.open||G)return;M=Palacio3D.motor;T=window.THREE;css();quita('czi');quita('czfin');
  var L=juegos();if(L.length<2){introCaza();return;}
  var c=document.createElement('div');c.id='czi';c.className='cz-c cz-menu';c.setAttribute('role','dialog');c.setAttribute('aria-label','Juegos de la nave');
  c.innerHTML='<h3>Juegos de la nave</h3><p>Todos usan los apuntes de esta materia. Elige uno:</p><div class="cz-js">'+L.map(function(g){var d=J().datos(g.id),em=(g.repaso?'Cuenta como repaso':'')+(g.repaso&&d.record?' · ':'')+(d.record?'Récord '+num(d.record):'');
    return '<button type="button" class="cz-j" data-j="'+g.id+'" style="--mc:'+g.c+'"><span class="cz-ji" aria-hidden="true">'+g.ic+'</span><span class="cz-jt"><b>'+esc(g.n)+'</b><small>'+esc(g.d)+'</small>'+(em?'<em>'+em+'</em>':'')+'</span></button>';}).join('')+'</div><div class="cz-bt"><button type="button" data-g="no">Ahora no</button></div>';
  $('p3').appendChild(c);sfx('open');
  c.addEventListener('click',function(e){var b=e.target.closest('[data-j]');
    if(b){var g=L.filter(function(x){return x.id===b.dataset.j;})[0];if(g){sfx('tap');quita('czi');g.intro();}return;}
    if(e.target.closest('[data-g="no"]'))cierraMenu();});
  var f=c.querySelector('.cz-j');if(f&&!tactil())f.focus();
}
/* ---------- ventana de inicio de Caza ---------- */
function introCaza(){
  if(!window.Palacio3D||!Palacio3D.open||G)return;M=Palacio3D.motor;T=window.THREE;css();quita('czi');
  var d=J().datos('caza'),c=document.createElement('div'),otros=juegos().length>1?'<button type="button" data-g="atras">Otros juegos</button>':'';c.id='czi';c.className='cz-c';c.setAttribute('role','dialog');c.setAttribute('aria-label','Caza de respuestas');
  if(d.total<3){
    c.innerHTML='<h3>Faltan tarjetas para jugar</h3><p>El juego usa tus apuntes. Escribe al menos 3 líneas «Pregunta :: Respuesta» en las notas de esta materia, o 4 notas con texto.</p><div class="cz-bt"><button type="button" class="pri" data-g="no">Entendido</button>'+otros+'</div>';
  }else{
    c.innerHTML='<h3>Caza de respuestas</h3><p>Tu nave viaja de planeta en planeta. En cada uno, dispara al cristal con la respuesta correcta.</p>'
      +'<div class="cz-h"><span>'+pl(d.total,'pregunta','preguntas')+'</span><span>'+ESC+' escudos</span>'+(d.record?'<span>Récord <b>'+num(d.record)+'</b></span>':'')+'</div>'
      +'<p>'+(tactil()?'Toca un cristal para dispararle. Si apuntas tú y usas el botón rojo, ganas puntos extra.':'Haz clic en un cristal o usa las teclas 1 a 4. Si apuntas tú y disparas con espacio, ganas puntos extra.')+' Lo que contestes cuenta como repaso.</p>'
      +'<label><input type="checkbox" id="czcal"'+(d.calma?' checked':'')+'>Jugar sin reloj</label>'
      +'<div class="cz-bt"><button type="button" class="pri" data-g="si">Empezar</button>'+(otros||'<button type="button" data-g="no">Ahora no</button>')+'</div>';
  }
  $('p3').appendChild(c);sfx('open');
  c.addEventListener('click',function(e){var b=e.target.closest('[data-g]');if(!b)return;
    if(b.dataset.g==='si'){var k=$('czcal');J().calma(!!(k&&k.checked));quita('czi');empieza();}else if(b.dataset.g==='atras'){quita('czi');menu();}else cierraMenu();});
  var b=c.querySelector('.pri');if(b&&!tactil())b.focus();
}
function cierraMenu(){if(!$('czi'))return false;quita('czi');sfx('close');return true;}

/* ---------- partida ---------- */
function empieza(){
  var pr=J().prepara(10);if(!pr){introCaza();return;}
  quita('czfin');
  var guarda=G?G.fov0:M.fov;M.para();
  var qs=ruta(pr.cartas);if(!qs.length){G=null;return;}
  G={qs:qs,i:-1,hechas:0,puntos:0,escudos:ESC,combo:0,mejor:0,ok:0,punteria:0,mal:[],calma:pr.calma,fase:'viaje',cris:[],bolas:[],fov0:guarda,k:1,t:0,auto:null,apunta:null,raton:null,tt:0,m:null,w:0,v:new T.Vector3(0,0,1),yb:M.yaw,d:40,Ap:130,Bp:90,Rp:27};
  M.fov=70;M.entra(API);var p=$('p3');p.classList.remove('fin');p.classList.add('jug');document.body.classList.add('p3juego');
  quita('czq');var q=document.createElement('div');q.id='czq';p.appendChild(q);
  q.innerHTML='<div class="cz-r"><button type="button" class="cz-x" id="czx" aria-label="Dejar el juego" title="Dejar el juego">×</button><span class="cz-s" id="czs"></span><span class="cz-n" id="czn"></span><span class="cz-p" id="czp" aria-label="Puntos">0</span><span class="cz-m" id="czm" hidden></span></div><div id="czu"></div><div class="cz-f" id="czf" aria-live="polite"></div><div class="cz-t" id="czt" hidden><i></i></div>';
  $('czx').onclick=terminar;
  q.addEventListener('click',function(e){var b=e.target.closest('.cz-b');if(b){elige(+b.dataset.i);return;}if(e.target.closest('#czseg'))sigue();});
  marcador();sfx('victory');siguiente();
}
/* de un planeta al más cercano, sin repetir el mismo dos veces seguidas si se puede */
function ruta(cs){
  var mapa={},aqui=M.pos.clone(),ult=null,out=[];M.items.forEach(function(o){mapa[o.userData.n.id]=o;});
  var rest=cs.filter(function(c){return mapa[c.n.id];});
  while(rest.length){var bi=0,bd=1e18;rest.forEach(function(c,i){var o=mapa[c.n.id],d=o.position.distanceTo(aqui)+(o===ult?1e6:0);if(d<bd){bd=d;bi=i;}});
    var c=rest.splice(bi,1)[0];ult=mapa[c.n.id];aqui=ult.position;out.push({c:c,m:ult});}
  return out;
}
function escudo(no,ro){return '<svg class="'+(no?'no':'')+(ro?' ro':'')+'" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5 4.5 5v6.2c0 4.7 3.1 8.6 7.5 10.3 4.4-1.7 7.5-5.6 7.5-10.3V5z"/></svg>';}
function marcador(roto){
  var h='';for(var i=0;i<ESC;i++)h+=escudo(i>=G.escudos,roto&&i===G.escudos);var e=$('czs');e.innerHTML=h;e.setAttribute('role','img');e.setAttribute('aria-label',pl(G.escudos,'escudo','escudos'));
  $('czn').textContent=Math.min(G.qs.length,Math.max(1,G.i+1))+' / '+G.qs.length;$('czp').textContent=num(G.puntos);
  var x=$('czm'),m=mult(G.combo);x.hidden=m<2;x.textContent='×'+m;
}
function siguiente(){
  limpia();G.i++;
  if(G.escudos<=0||G.i>=G.qs.length){fin();return;}
  var q=G.qs[G.i],m=q.m,c=m.position,sz=m.userData.sz,chico=innerHeight<520,d=Math.max(26,sz*7.5)*(chico?.64:1),v=M.pos.clone().sub(c);
  v.y=0;if(v.lengthSq()<1)v.set(0,0,1);v.normalize();if(G.m===m)v.applyAxisAngle(new T.Vector3(0,1,0),1.15);
  G.m=m;G.d=d;G.v=v;G.ini=M.pos.clone();G.dst=c.clone().addScaledVector(v,d);G.dst.y=m.userData.base.y;G.yi=M.yaw;G.yb=Math.atan2(v.x,v.z);
  G.dur=quieto?.35:lim(G.ini.distanceTo(G.dst)/70,1.05,2.5);G.tf=0;G.fase='viaje';M.mira=d-2;$('p3').classList.add('via');
  $('czu').innerHTML='<p class="cz-d" style="margin-bottom:2px">'+(q.c.auto?'Rumbo a un planeta misterioso…':'Rumbo a «'+esc(q.c.n.t)+'»…')+'</p>';$('czf').className='cz-f';$('czf').textContent='';$('czt').hidden=true;
  marcador();medidas();if(G.i>0)sfx('salto');
}
function llega(){
  var q=G.qs[G.i],c=q.c,n=c.list.length,larga=c.list.some(function(t){return t.length>(innerWidth<480?(innerHeight<700?95:48):72);});
  G.fase='pregunta';G.auto=null;G.apunta=null;G.tic=0;G.intro=.5;G.centra=true;$('p3').classList.remove('via');
  var letras=c.q.length+(c.cita||'').length+c.list.join('').length,niv=G.i<3?1:(G.i<6?.88:.78);
  G.total=G.resta=lim(9+letras/21,12,34)*niv;
  G.w=quieto?0:[0,0,.14,.2,.26,.32,.38,.44,.5,.55][Math.min(9,G.i)]*(G.i%2?1:-1)*(G.calma?.5:1);
  $('czu').innerHTML='<p class="cz-d">'+(c.auto?'Planeta misterioso':esc(c.n.t))+'</p><div class="cz-q" tabindex="-1">'+esc(c.q)+(c.cita?'<q>'+esc(c.cita)+'</q>':'')+'</div><div class="cz-o'+(larga?' una':'')+'">'
    +c.list.map(function(t,i){return '<button type="button" class="cz-b" data-i="'+i+'" style="--c:'+COL[i][0]+'"><i>'+(i+1)+'</i><span>'+esc(t)+'</span></button>';}).join('')+'</div>';
  $('czt').hidden=G.calma;$('czt').classList.remove('poco');
  var an=n===4?[135,45,225,315]:(n===3?[150,30,270]:[180,0]);
  c.list.forEach(function(t,i){G.cris.push(cristal(i,an[i]*Math.PI/180,i===c.right));});
  M.asts.forEach(function(a){a.visible=a.position.distanceTo(G.m.position)>G.d*1.5;});
  medidas();buzz('light');
}

/* ---------- cristales ---------- */
function numero(i){var c=document.createElement('canvas');c.width=c.height=128;var x=c.getContext('2d');x.beginPath();x.arc(64,64,46,0,7);x.fillStyle='rgba(8,10,20,.86)';x.fill();x.lineWidth=7;x.strokeStyle=COL[i][0];x.stroke();x.fillStyle='#fff';x.font='700 62px system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(i+1),64,68);return M.cTex(c);}
function cristal(i,th,ok){
  var g=new T.Group(),mat=new T.MeshStandardMaterial({color:COL[i][1],emissive:COL[i][1],emissiveIntensity:.42,metalness:.2,roughness:.22,flatShading:true,transparent:true}),
    me=new T.Mesh(new T.OctahedronGeometry(1,0),mat),ha=new T.Sprite(new T.SpriteMaterial({map:M.glow(),color:COL[i][1],transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending})),
    nu=new T.Sprite(new T.SpriteMaterial({map:numero(i),transparent:true,depthTest:false,depthWrite:false}));
  me.scale.set(.9,1.25,.9);ha.scale.setScalar(4.4);nu.scale.setScalar(1.45);nu.renderOrder=6;g.add(ha,me,nu);g.scale.setScalar(.001);M.scene.add(g);
  return {i:i,th:th,ok:ok,g:g,me:me,mat:mat,ha:ha,nu:nu,s:0,vivo:true,sac:0};
}
function tira1(o){M.scene.remove(o.g);o.me.geometry.dispose();o.mat.dispose();o.ha.material.dispose();o.nu.material.map.dispose();o.nu.material.dispose();}
function limpia(){G.cris.forEach(tira1);G.cris=[];G.bolas.forEach(quitaBola);G.bolas=[];G.auto=null;pintaMira(null);}
function quitaBola(b){M.scene.remove(b);b.geometry.dispose();b.material.dispose();}

/* ---------- apuntar y disparar ---------- */
function foco(){return innerHeight/2/Math.tan(70*Math.PI/360);}
function ang(p){var x=p.x-M.pos.x,y=p.y-M.pos.y,z=p.z-M.pos.z;return {y:Math.atan2(-x,-z),p:Math.atan2(y,Math.hypot(x,z))};}
function lejos(o){var a=ang(o.g.position);return Math.hypot(dif(a.y,M.yaw)*Math.cos(M.pitch),a.p-M.pitch);}
function cerca(max){var b=null;G.cris.forEach(function(o){if(!o.vivo||o.s<.5)return;var d=lejos(o);if(d<max){max=d;b=o;}});return b;}
function elige(i){if(!G||G.fase!=='pregunta')return;var o=G.cris[i];if(o&&o.vivo&&!G.auto){G.raton=null;G.auto=o;}}
function dispara(){
  if(!G)return;if(G.fase==='respuesta'){if(G.puede)sigue();M.suelta();return;}
  if(G.fase!=='pregunta'||G.auto)return;bala(G.apunta||cerca((G.Rp+12)/foco()),true);
}
function bala(o,mano){
  var ya=performance.now();if(ya-G.tt<190)return;G.tt=ya;
  var f=M.fwd(M.yaw,M.pitch),rx=Math.cos(M.yaw),rz=-Math.sin(M.yaw),dz=M.disparo();
  [-1,1].forEach(function(s){var b=new T.Mesh(new T.CylinderGeometry(.05,.05,1.7,6),new T.MeshBasicMaterial({color:dz.color,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false}));
    b.position.copy(M.pos).addScaledVector(f,1);b.position.x+=rx*s*dz.x;b.position.z+=rz*s*dz.x;b.position.y+=dz.y;b.userData={o:o,mano:mano,v:f.clone(),vida:.9,jefe:s===1};M.scene.add(b);G.bolas.push(b);});
  sfx('zap');buzz('light');
}
var ARR=null;
function balas(dt){
  ARR=ARR||new T.Vector3(0,1,0);
  G.bolas=G.bolas.filter(function(b){var u=b.userData,paso=115*dt;u.vida-=dt;
    if(u.o&&u.o.vivo){u.v.copy(u.o.g.position).sub(b.position);var L=u.v.length();u.v.normalize();if(L<=paso+1){quitaBola(b);if(u.jefe)golpea(u.o,u.mano);return false;}}
    b.quaternion.setFromUnitVectors(ARR,u.v);b.position.addScaledVector(u.v,paso);if(u.vida<=0){quitaBola(b);return false;}return true;});
}
function golpea(o,mano){if(G&&G.fase==='pregunta'&&o.vivo)resuelve(o,mano);}
function resuelve(o,mano){
  var q=G.qs[G.i],bien=!!(o&&o.ok),buena=G.cris.filter(function(c){return c.ok;})[0],fb=$('czf'),ops=document.querySelectorAll('#czq .cz-b');
  G.fase='respuesta';G.auto=null;G.hechas++;M.suelta();pintaMira(null);$('czt').hidden=true;
  ops.forEach(function(b,i){b.disabled=true;b.classList.remove('ap');b.classList.add(i===q.c.right?'ok':(o&&i===o.i?'mal':'gris'));});
  if(bien){
    var antes=mult(G.combo);G.combo++;G.mejor=Math.max(G.mejor,G.combo);var mu=mult(G.combo),p=(100+(G.calma?0:Math.round(50*Math.max(0,G.resta/G.total)))+(mano?25:0))*mu;
    G.puntos+=p;G.ok++;if(mano)G.punteria++;
    M.boom(o.g.position.clone(),1.6,COL[o.i][1],quieto?14:54);flota(o.g.position,'+'+num(p));
    G.cris.forEach(function(c){c.vivo=false;});sfx(mu>antes?'combo':'good',mu>2?2:1);buzz('success');
    fb.className='cz-f ok';fb.innerHTML='<span>¡Correcto!'+(mano?' Puntería +25.':'')+(q.c.auto?' Era «'+esc(q.c.n.t)+'».':'')+'</span>';G.espera=q.c.auto?1.7:1.25;G.puede=true;
  }else{
    G.escudos--;G.combo=0;G.mal.push(q.c);
    G.cris.forEach(function(c){if(!c.ok){if(c===o){c.sac=.5;c.mat.color.set(0x555a66);c.mat.emissive.set(0x1a1c22);c.ha.material.opacity=.08;}else c.vivo=false;}});
    sfx('bad');buzz('heavy');if(!quieto){var f=document.createElement('div');f.className='cz-fl';$('p3').appendChild(f);setTimeout(function(){f.remove();},600);}
    fb.className='cz-f mal';fb.innerHTML='<span>'+(o?'Casi. ':'Se acabó el tiempo. ')+'La correcta es la '+(q.c.right+1)+'.</span><button type="button" id="czseg">Seguir</button>';G.espera=G.calma?1e9:4.2;G.puede=false;setTimeout(function(){if(G)G.puede=true;},900);
  }
  J().califica(q.c,bien);marcador(!bien);medidas();
}
function sigue(){if(G&&G.fase==='respuesta'){sfx('tap');siguiente();}}
function flota(v,t){var p=M.proyecta(v),e=document.createElement('div');e.className='cz-pop';e.textContent=t;e.style.left=p.x+'px';e.style.top=p.y+'px';$('p3').appendChild(e);setTimeout(function(){e.remove();},1050);}
function pintaMira(o){
  if(G.apunta===o)return;G.apunta=o;var a=document.querySelector('#p3 .p3aim');if(a){a.classList.toggle('en',!!o);if(o)a.style.setProperty('--gc',COL[o.i][0]);}
  document.querySelectorAll('#czq .cz-b').forEach(function(b,i){b.classList.toggle('ap',!!o&&i===o.i);});
}

/* ---------- cada cuadro ---------- */
function mueve(t,dt,turn,climb){
  if(G.fase==='viaje'){
    G.tf+=dt/G.dur;var e=Math.min(1,G.tf),s=e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2,L=G.ini.distanceTo(G.dst),alt=Math.min(13,L*.13),k=Math.min(1,e*2.1);k=k*k*(3-2*k);
    M.pos.lerpVectors(G.ini,G.dst,s);M.pos.y+=Math.sin(Math.PI*s)*alt;M.yaw=G.yi+dif(G.yb,G.yi)*k;
    M.pitch+=((L>6&&e<.97?Math.atan2(Math.cos(Math.PI*s)*Math.PI*alt,L)*.7:0)-M.pitch)*Math.min(1,dt*7);M.speed=Math.sin(Math.PI*e)*Math.min(58,L/G.dur*1.5);
    M.roll+=(dif(G.yb,M.yaw)*.7-M.roll)*Math.min(1,dt*4);if(e>=1)llega();return;
  }
  M.pos.set(G.dst.x,G.dst.y+(quieto?0:Math.sin(t/900)*.2),G.dst.z);M.speed+=(0-M.speed)*Math.min(1,dt*4);var gira=0;
  if(G.fase==='pregunta'){
    if(Math.abs(turn)+Math.abs(climb)>.02){G.raton=null;G.fijo=false;G.centra=false;}
    if(G.auto||G.raton)G.centra=false;
    if(G.centra){M.yaw+=dif(G.yb,M.yaw)*Math.min(1,dt*6);M.pitch-=M.pitch*Math.min(1,dt*6);}
    else if(G.auto){var a=ang(G.auto.g.position),dy=dif(a.y,M.yaw),dp=a.p-M.pitch,q=Math.min(1,dt*13);M.yaw+=dy*q;M.pitch+=dp*q;gira=-dy*4;if(Math.hypot(dy,dp)<.035){var o=G.auto;bala(o,false);G.auto=null;}}
    else if(G.raton){var r=haciaRaton(),d1=dif(r.y,M.yaw);M.yaw+=d1*Math.min(1,dt*14);M.pitch+=(r.p-M.pitch)*Math.min(1,dt*14);gira=-d1*3;}
    else{ /* palanca: respuesta suave al centro y un poco de imán sobre los cristales */
      var iman=cerca((G.Rp+10)/foco())?.55:1,vx=(G.Ap/foco())*2.5*iman,vy=(G.Bp/foco())*2.5*iman;turn=Math.sign(turn)*Math.pow(Math.abs(turn),1.5);climb=Math.sign(climb)*Math.pow(Math.abs(climb),1.5);
      M.yaw-=turn*vx*dt;M.pitch+=climb*vy*dt;gira=turn;}
    var mx=Math.atan((G.Ap+G.Rp*2)/foco()),my=Math.atan((G.Bp+G.Rp*2)/foco());M.yaw=G.yb+lim(dif(M.yaw,G.yb),-mx,mx);M.pitch=lim(M.pitch,-my,my);
  }else{M.yaw+=dif(G.yb,M.yaw)*Math.min(1,dt*2.4);M.pitch-=M.pitch*Math.min(1,dt*2.4);}
  M.roll+=(-lim(gira,-1,1)*.45-M.roll)*Math.min(1,dt*6);
}
function haciaRaton(){var v=new T.Vector3(G.raton.x/innerWidth*2-1,1-G.raton.y/innerHeight*2,.5).unproject(M.cam).sub(M.cam.position).normalize().multiplyScalar(G.d+4.6).add(M.cam.position);return ang(v);}
function camara(t,dt){
  var f0=G.fase==='viaje'?1:(G.fijo?0:.3);   /* con ratón la vista se queda quieta para que el cristal no huya del puntero */
  G.k+=(f0-G.k)*Math.min(1,dt*3.6);var f=M.fwd(G.yb+dif(M.yaw,G.yb)*G.k,M.pitch*G.k),w=M.pos.clone().addScaledVector(f,-6.6);w.y+=2.05;return [w,M.pos.clone().addScaledVector(f,G.d)];
}
function despues(t,dt){
  var q=G.qs[Math.min(G.i,G.qs.length-1)],F=foco(),D=G.d+4.6,A=G.Ap/F*D,B=G.Bp/F*D,R=G.Rp/F*D,c=G.m?G.m.position:null,cx=Math.cos(G.yb),cz=-Math.sin(G.yb);
  M.items.forEach(function(o){var u=o.userData,yo=o===G.m,fi=G.fase==='fin';o.material.opacity=fi||yo?1:.34;u.glow.material.opacity=fi||yo?.5:.1;u.label.visible=fi||(yo&&!(q.c.auto&&G.fase!=='respuesta'));});
  G.cris=G.cris.filter(function(o){
    o.s+=((o.vivo?1:0)-o.s)*Math.min(1,dt*(o.vivo?8:11));if(!o.vivo&&o.s<.03){tira1(o);return false;}
    if(G.fase==='pregunta')o.th+=G.w*dt;var sx=o.sac>0?Math.sin(t/18)*o.sac*.6:0;if(o.sac>0)o.sac-=dt;
    o.g.position.set(c.x+cx*(A*Math.cos(o.th)+sx)+G.v.x*2,c.y+B*Math.sin(o.th)+(quieto?0:Math.sin(t/620+o.i*1.7)*.18),c.z+cz*(A*Math.cos(o.th)+sx)+G.v.z*2);
    var z=o===G.apunta?1.18:1;if(G.fase==='respuesta'&&o.ok)z=1.4+(quieto?0:Math.sin(t/130)*.1);o.z=(o.z||1)+(z-(o.z||1))*Math.min(1,dt*10);o.g.scale.setScalar(Math.max(.001,R*o.s*o.z));if(!quieto)o.me.rotation.y+=dt*(o===G.apunta?2.4:.9);return true;});
  balas(dt);
  if(G.fase==='pregunta'){
    pintaMira(G.auto||cerca((G.Rp+10)/F));
    if(G.intro>0)G.intro-=dt;else if(!G.calma){G.resta-=dt;var b=$('czt');b.firstChild.style.transform='scaleX('+lim(G.resta/G.total,0,1).toFixed(4)+')';if(G.resta<5){b.classList.add('poco');var s=Math.ceil(G.resta);if(s!==G.tic&&s>0){G.tic=s;sfx('tick');}}if(G.resta<=0)resuelve(null,false);}
  }else if(G.fase==='respuesta'){G.espera-=dt;if(G.espera<=0)siguiente();}
}
/* acomoda la acción en el hueco que queda entre las preguntas y los controles */
function medidas(){
  if(!G)return;var q=$('czq'),h=innerHeight,w=innerWidth,top=q?q.getBoundingClientRect().bottom:60,jo=document.querySelector('#p3 .p3joy'),r=jo?jo.getBoundingClientRect():null,ap=w>h&&h<520;
  var bot=r&&r.height&&!ap?r.top-4:h-(ap?14:40),alto=Math.max(120,bot-top);G.Rp=lim(Math.min(w,alto*1.5)*.068,19,34);
  G.Ap=lim(w*.5-G.Rp-26,90,ap?230:270);G.Bp=lim(alto*.5-G.Rp-16,36,ap?110:124);M.desvio=G.fase==='fin'?0:h/2-(top+bot)/2;
}

/* ---------- entrada ---------- */
function toca(x,y,raton){
  if(G.fase==='respuesta'){if(G.puede)sigue();return;}if(G.fase!=='pregunta')return;
  var b=null,bd=raton?G.Rp+16:54;G.cris.forEach(function(o){if(!o.vivo)return;var p=M.proyecta(o.g.position),d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b=o;}});
  if(b)G.auto=b;else if(raton)dispara();
}
function arrastra(dx,dy){if(G.fase!=='pregunta'||G.auto)return;G.raton=null;G.centra=false;var k=1.25/foco();M.yaw-=dx*k;M.pitch-=dy*k;}
function raton(x,y){G.fijo=true;if(G.fase==='pregunta')G.raton={x:x,y:y};}
function tecla(e){
  var k=e.key;if(k==='Escape'){terminar();return true;}
  if(/^[1-4]$/.test(k)){elige(+k-1);return true;}
  if(k==='Enter'&&G.fase==='respuesta'){sigue();return true;}
  return false;
}

/* ---------- final ---------- */
function fin(dejo){
  limpia();G.fase='fin';var p=$('p3');p.classList.remove('via');p.classList.add('fin');quita('czq');medidas();
  var todo=!dejo&&G.escudos>0,r=J().termina({puntos:G.puntos,ok:G.ok,hechas:G.hechas});sfx(todo?'victory':(dejo?'close':'defeat'));
  var c=document.createElement('div'),ra=r.racha;c.id='czfin';c.className='cz-c';c.setAttribute('role','dialog');c.setAttribute('aria-label','Resultado');
  c.innerHTML='<h3>'+(todo?(G.ok===G.qs.length?'¡Cacería perfecta!':'¡Cacería completa!'):(dejo?'Partida terminada':'Te quedaste sin escudos'))+'</h3><div class="cz-g">'+num(G.puntos)+'</div><p'+(r.record?' class="cz-e">¡Nuevo récord en esta materia!':'>Tu récord en esta materia es '+num(r.mejor)+'.')+'</p>'
    +'<div class="cz-h"><span><b>'+G.ok+' de '+G.hechas+'</b> correctas</span><span>Mejor combo <b>'+G.mejor+'</b></span>'+(G.punteria?'<span>Puntería <b>'+G.punteria+'</b></span>':'')+(r.min?'<span><b>+'+r.min+'</b> minerales para tu imperio</span>':'')+'</div>'
    +(G.mal.length?'<h4>Para repasar</h4><ul class="cz-l">'+G.mal.map(function(x){return '<li>'+esc(x.auto?'¿De qué tema hablan estos apuntes? '+(x.cita||''):x.q)+'<b>'+esc(x.a)+'</b></li>';}).join('')+'</ul>':'')
    +(ra&&ra.texto?'<p>'+esc(ra.texto)+'</p>':'')
    +'<div class="cz-bt">'+(ra&&ra.pend?'<button type="button" class="reg" data-g="regalo">Elegir mi planeta de regalo</button>':'')+'<button type="button" class="pri" data-g="otra">Jugar otra vez</button>'+(juegos().length>1?'<button type="button" data-g="menu">Otros juegos</button>':'')+'<button type="button" data-g="sal">Seguir explorando</button></div>';
  p.appendChild(c);
  c.addEventListener('click',function(e){var b=e.target.closest('[data-g]');if(!b)return;var k=b.dataset.g;if(k==='otra')empieza();else{salir();if(k==='regalo'){Palacio3D.close();J().regalo();}else if(k==='menu')menu();}});
  var b=c.querySelector('.pri');if(b&&!tactil())b.focus();
}
function terminar(){if(!G)return;if(G.fase==='fin')salir();else if(!G.hechas)salir();else fin(true);}
function suelta(){
  limpia();M.items.forEach(function(o){o.material.opacity=1;o.userData.glow.material.opacity=.5;o.userData.label.visible=true;});M.asts.forEach(function(a){a.visible=true;});M.fov=G.fov0;G=null;
  ['czq','czfin'].forEach(quita);var p=$('p3');if(p)p.classList.remove('jug','fin','via');document.body.classList.remove('p3juego');
}
function salir(){if(!G)return;suelta();M.sale();M.para();}
function cierra(){if(!G)return;if(G.fase!=='fin'&&G.hechas)J().termina({puntos:G.puntos,ok:G.ok,hechas:G.hechas});suelta();}
var API={mueve:mueve,camara:camara,despues:despues,dispara:dispara,toca:toca,arrastra:arrastra,raton:raton,tecla:tecla,medidas:medidas,terminar:terminar,cierra:cierra,get fase(){return G?G.fase:'';}};
window.Juego3D={menu:menu,cierraMenu:cierraMenu,css:css,get estado(){return G;}};
})();
