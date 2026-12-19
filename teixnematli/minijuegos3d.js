/* Teixnematli: más juegos de la nave (menú Explorar › Nave › Jugar).
   · «Carrera de portales»: la nave corre sola por una pista; cruza el portal con la respuesta correcta. Cuenta como repaso.
   · «Correo estelar»: lleva cada dato de tus apuntes al planeta (nota) donde vive. Entrena el palacio de la memoria.
   · «Constelaciones»: memorama de pregunta y respuesta; cada pareja une dos estrellas.
   Usan el motor de la nave (Palacio3D.motor), las tarjetas y premios de TX.juego y el estilo de juego3d.js. */
(function(){
'use strict';
var COL=[['#5ab4ff',0x5ab4ff],['#ffb454',0xffb454],['#c99bff',0xc99bff],['#7ee8a2',0x7ee8a2]],ESC=3,LETRA="'Hanken Grotesk',system-ui,sans-serif";
var quieto=matchMedia('(prefers-reduced-motion: reduce)').matches;
var M=null,T=null,G=null,ARRIBA=null;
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
function suave(e){return e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2;}
function tactil(){return matchMedia('(pointer:coarse)').matches;}
function quita(id){var e=$(id);if(e)e.remove();}
function mezcla(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function corto(t,n){t=String(t||'');return t.length>n?t.slice(0,n-1)+'…':t;}
function mmss(s){s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+('0'+s%60).slice(-2);}

/* ---------- estilo propio (el resto viene de juego3d.js) ---------- */
function css(){if($('mjcss'))return;var s=document.createElement('style');s.id='mjcss';s.textContent=
'#p3.mj.sinaim .p3aim{display:none!important}#p3.mj.sinjoy .p3joy,#p3.mj.sinfuego .p3fire{display:none!important}'+
'#czq .mj-pk{margin:2px 2px 10px;padding:8px 11px;border-radius:12px;background:rgba(255,213,138,.07);border:1px dashed rgba(255,213,138,.5);font-size:14px;line-height:1.4;max-height:7.4em;overflow:auto}'+
'#czq .mj-pk small{display:block;font:700 10.5px var(--f-body,system-ui);letter-spacing:.08em;text-transform:uppercase;color:#ffd58a;margin-bottom:2px}#czq .mj-pk b{display:block;font-weight:600;color:#fff}#czq .mj-pk span{display:block;color:#c8d1e4;margin-top:2px}'+
'#czq .mj-two{display:grid;grid-template-columns:1fr 1fr;gap:6px;height:6.6em;overflow:auto;align-content:start;margin-top:6px}#czq .mj-two .cz-d{grid-column:1/-1;margin:2px 2px 0;white-space:normal;overflow:visible}#czq #mjt{float:right;margin-left:8px;font:600 12.5px var(--f-mono,monospace);color:#9cc8ff}'+
'#czq .mj-st{font:600 13px var(--f-body,system-ui);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}#czq .mj-st.ok{color:#8ff0b0}#czq .mj-st.mal{color:#ffb0a3}'+
'#czq .mj-c{padding:6px 9px;border-radius:12px;border:1px solid var(--c);background:rgba(255,255,255,.04);font-size:12.5px;line-height:1.32;animation:mj-in .25s ease-out;overflow:auto}#czq .mj-c small{display:block;font:700 10px var(--f-body,system-ui);letter-spacing:.08em;text-transform:uppercase;color:var(--c);margin-bottom:1px}'+
'@keyframes mj-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}'+
'#p3 .mj-bz{position:absolute;left:0;top:0;transform:translate(-50%,-100%);height:auto;min-height:34px;padding:4px 11px 4px 4px;border-radius:999px;display:flex;align-items:center;gap:6px;background:rgba(10,13,22,.84);border:1.5px solid var(--c);color:#eef2fb;font:600 12.5px/1.2 var(--f-body,system-ui);white-space:nowrap;max-width:44vw;z-index:2;box-shadow:0 0 18px -5px var(--c);transition:opacity .2s,border-color .2s}'+
'#p3 .mj-bz i{width:24px;height:24px;border-radius:50%;background:var(--c);color:#0a0d16;display:grid;place-items:center;font:700 12.5px/1 var(--f-mono,monospace);font-style:normal;flex:none}#p3 .mj-bz span{overflow:hidden;text-overflow:ellipsis;min-width:0}'+
'#p3 .mj-bz b{display:none;width:0;height:0;border-left:6px solid transparent;border-right:6px solid transparent;border-bottom:9px solid var(--c);transform:rotate(var(--a,0deg));flex:none;margin-left:2px}#p3 .mj-bz.borde{transform:translate(-50%,-50%)}#p3 .mj-bz.borde b{display:block}'+
'#p3 .mj-bz.sobre{background:rgba(30,36,56,.94)}#p3 .mj-bz.ok{border-color:#7ee8a2;--c:#7ee8a2;box-shadow:0 0 26px -2px #7ee8a2}#p3 .mj-bz.mal{border-color:#ff8a7a}#p3 .mj-bz.gris{opacity:.3}#p3 .mj-bz[disabled]{color:#eef2fb}'+
'@media (orientation:landscape) and (max-height:520px){#czq .mj-two{height:4.8em}#czq .mj-pk{max-height:4.1em;margin-bottom:6px;font-size:13px}#czq .mj-pk small{display:inline;margin-right:6px}#czq .mj-pk b,#czq .mj-pk span{display:inline}#czq .mj-pk span::before{content:" — "}}'+
'@media (prefers-reduced-motion:reduce){#czq .mj-c{animation:none}}';
document.head.appendChild(s);}

/* ---------- texturas ---------- */
function tex(c){var t=M.cTex(c);t._mio=1;return t;}   /* _mio: se puede borrar al terminar; las del motor no */
function lienzo(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return [c,c.getContext('2d')];}
function caja(x,a,b,w,h,r){x.beginPath();if(x.roundRect)x.roundRect(a,b,w,h,r);else{x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}}
function numero(i,txt){var L=lienzo(128,128),x=L[1];x.beginPath();x.arc(64,64,46,0,7);x.fillStyle='rgba(8,10,20,.86)';x.fill();x.lineWidth=7;x.strokeStyle=COL[i%4][0];x.stroke();
  x.fillStyle='#fff';x.font='700 62px '+LETRA;x.textAlign='center';x.textBaseline='middle';x.fillText(txt||String(i+1),64,68);return tex(L[0]);}
function renglones(x,txt,max){var p=String(txt).split(/\s+/),out=[],l='';p.forEach(function(w){var t=l?l+' '+w:w;if(l&&x.measureText(t).width>max){out.push(l);l=w;}else l=t;});if(l)out.push(l);return out;}
/* carta del memorama: texto ajustado al tamaño, con su etiqueta de color */
function carta(txt,col,eti){
  var W=512,H=320,L=lienzo(W,H),x=L[1],alto=H-112,fs,ls;caja(x,8,8,W-16,H-16,34);x.fillStyle='rgba(10,13,24,.96)';x.fill();x.lineWidth=7;x.strokeStyle=col;x.stroke();
  x.fillStyle=col;x.font='700 25px '+LETRA;x.textAlign='center';x.textBaseline='top';x.fillText(eti.toUpperCase(),W/2,30);
  for(fs=50;fs>=24;fs-=2){x.font='600 '+fs+'px '+LETRA;ls=renglones(x,txt,W-74);if(ls.length*fs*1.16<=alto)break;}
  var mx=Math.max(1,Math.floor(alto/(fs*1.16)));if(ls.length>mx){ls=ls.slice(0,mx);ls[mx-1]=ls[mx-1].replace(/\s*\S+$/,'')+'…';}
  x.fillStyle='#eef2fb';x.textBaseline='middle';var y0=74+(alto-ls.length*fs*1.16)/2+fs*.58;ls.forEach(function(l,i){x.fillText(l,W/2,y0+i*fs*1.16);});
  return tex(L[0]);
}
var dorso=null;
function dorsoTex(){   /* reverso de las cartas: un pedazo de cielo con una estrella (uno para todas) */
  if(dorso)return dorso;var W=512,H=320,L=lienzo(W,H),x=L[1],g,i;
  caja(x,8,8,W-16,H-16,34);g=x.createLinearGradient(0,0,W,H);g.addColorStop(0,'#18204a');g.addColorStop(1,'#0a0d1c');x.fillStyle=g;x.fill();
  x.save();caja(x,8,8,W-16,H-16,34);x.clip();for(i=0;i<80;i++){x.fillStyle='rgba(220,230,255,'+(.15+Math.random()*.55).toFixed(2)+')';x.beginPath();x.arc(Math.random()*W,Math.random()*H,Math.random()*1.8+.3,0,7);x.fill();}
  g=x.createRadialGradient(W/2,H/2,0,W/2,H/2,120);g.addColorStop(0,'rgba(190,215,255,.5)');g.addColorStop(1,'rgba(190,215,255,0)');x.fillStyle=g;x.fillRect(0,0,W,H);x.restore();
  x.lineWidth=5;x.strokeStyle='rgba(156,200,255,.5)';caja(x,8,8,W-16,H-16,34);x.stroke();
  x.fillStyle='#f4f7ff';x.beginPath();for(i=0;i<8;i++){var a=i*Math.PI/4-Math.PI/2,r=i%2?12:56;x.lineTo(W/2+Math.cos(a)*r,H/2+Math.sin(a)*r);}x.closePath();x.fill();
  dorso=M.cTex(L[0]);return dorso;}
function sprite(map,op){var o={map:map,transparent:true,depthWrite:false};if(op)for(var k in op)o[k]=op[k];return new T.Sprite(new T.SpriteMaterial(o));}
function halo(col,op){return sprite(M.glow(),{color:col,opacity:op,blending:T.AdditiveBlending});}
function tira(o){if(!o)return;if(o.parent)o.parent.remove(o);o.traverse(function(x){if(x.geometry)x.geometry.dispose();if(x.material)[].concat(x.material).forEach(function(m){if(m.map&&m.map._mio)m.map.dispose();m.dispose();});});}

/* ---------- entrar y salir del juego ---------- */
function listo(){M=Palacio3D.motor;T=window.THREE;ARRIBA=ARRIBA||new T.Vector3(0,1,0);if(window.Juego3D&&Juego3D.css)Juego3D.css();css();}
function entra(api,cls){
  M.para();G.fov0=M.fov;M.fov=70;M.entra(api);G.cls=cls||'';G.fuego0=null;
  var p=$('p3');p.classList.remove('fin','via');p.classList.add('jug','mj');G.cls.split(' ').forEach(function(k){if(k)p.classList.add(k);});document.body.classList.add('p3juego');
}
function botonFuego(txt){var b=document.querySelector('#p3 .p3fire');if(!b)return;if(G.fuego0==null)G.fuego0=b.textContent;b.textContent=txt;b.setAttribute('aria-label',txt);}
function suelta(){
  if(!G)return;try{if(G.limpia)G.limpia();}catch(e){}
  M.items.forEach(function(o){o.material.opacity=1;o.userData.glow.material.opacity=.5;o.userData.label.visible=true;});
  M.asts.forEach(function(a){a.visible=true;});M.fov=G.fov0;M.desvio=0;
  var b=document.querySelector('#p3 .p3fire');if(b&&G.fuego0!=null){b.textContent=G.fuego0;b.setAttribute('aria-label','Disparar');}
  ['czq','czfin','czi'].forEach(quita);var p=$('p3');if(p){p.classList.remove('jug','fin','via','mj');G.cls.split(' ').forEach(function(k){if(k)p.classList.remove(k);});}
  document.body.classList.remove('p3juego');G=null;
}
function salir(){if(!G)return;suelta();M.sale();M.para();}
function cierra(){if(!G)return;if(G.fase!=='fin'&&G.hechas)J().termina({puntos:G.puntos,ok:G.ok,hechas:G.hechas,juego:G.juego});suelta();}
function terminar(){if(!G)return;if(G.fase==='fin'||!G.hechas)salir();else G.fin(true);}

/* ventana de inicio de cada juego */
function intro(g){
  if(!window.Palacio3D||!Palacio3D.open||G||(window.Juego3D&&Juego3D.estado))return;listo();quita('czi');quita('czfin');
  var d=J().datos(g.id),falta=g.falta(d),c=document.createElement('div');c.id='czi';c.className='cz-c';c.setAttribute('role','dialog');c.setAttribute('aria-label',g.n);
  if(falta)c.innerHTML='<h3>'+g.n+'</h3><p>'+falta+'</p><div class="cz-bt"><button type="button" class="pri" data-g="atras">Otros juegos</button></div>';
  else c.innerHTML='<h3>'+g.n+'</h3><p>'+g.como()+'</p><div class="cz-h">'+g.chips(d)+(d.record?'<span>Récord <b>'+num(d.record)+'</b></span>':'')+'</div>'
    +(g.reloj?'<label><input type="checkbox" id="czcal"'+(d.calma?' checked':'')+'>Jugar sin reloj</label>':'')
    +'<div class="cz-bt"><button type="button" class="pri" data-g="si">Empezar</button><button type="button" data-g="atras">Otros juegos</button></div>';
  $('p3').appendChild(c);sfx('open');
  c.addEventListener('click',function(e){var b=e.target.closest('[data-g]');if(!b)return;
    if(b.dataset.g==='si'){var k=$('czcal');if(k)J().calma(!!k.checked);quita('czi');g.empieza();}else{quita('czi');window.Juego3D.menu();}});
  var b=c.querySelector('.pri');if(b&&!tactil())b.focus();
}

/* ---------- marcador de arriba (mismo diseño que Caza) ---------- */
function hud(){
  quita('czq');var q=document.createElement('div');q.id='czq';$('p3').appendChild(q);
  q.innerHTML='<div class="cz-r"><button type="button" class="cz-x" id="czx" aria-label="Dejar el juego" title="Dejar el juego">×</button><span class="cz-s" id="czs"></span><span class="cz-n" id="czn"></span><span class="cz-p" id="czp" aria-label="Puntos">0</span><span class="cz-m" id="czm" hidden></span></div><div id="czu"></div><div class="cz-f" id="czf" aria-live="polite"></div><div class="cz-t" id="czt" hidden><i></i></div>';
  $('czx').onclick=terminar;q.addEventListener('click',function(e){if(G&&G.clicHud)G.clicHud(e);});return q;
}
function escudo(no,ro){return '<svg class="'+(no?'no':'')+(ro?' ro':'')+'" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5 4.5 5v6.2c0 4.7 3.1 8.6 7.5 10.3 4.4-1.7 7.5-5.6 7.5-10.3V5z"/></svg>';}
function marcador(roto){
  if(!G)return;var e=$('czs');
  if(e&&G.escudos!=null){{var h='';for(var i=0;i<ESC;i++)h+=escudo(i>=G.escudos,roto&&i===G.escudos);e.innerHTML=h;e.setAttribute('role','img');e.setAttribute('aria-label',pl(G.escudos,'escudo','escudos'));}}
  $('czn').textContent=G.cuenta();$('czp').textContent=num(G.puntos);var x=$('czm'),m=mult(G.combo);x.hidden=m<2;x.textContent='×'+m;
}
function aviso(ok,html){var f=$('czf');f.className='cz-f'+(ok==null?'':(ok?' ok':' mal'));f.innerHTML=html;}
function flota(v,t){var p=M.proyecta(v);if(p.z>1)return;var e=document.createElement('div');e.className='cz-pop';e.textContent=t;e.style.left=p.x+'px';e.style.top=p.y+'px';$('p3').appendChild(e);setTimeout(function(){e.remove();},1050);}
function destello(){if(quieto)return;var f=document.createElement('div');f.className='cz-fl';$('p3').appendChild(f);setTimeout(function(){f.remove();},600);}
function opciones(c){var larga=c.list.some(function(t){return t.length>(innerWidth<480?(innerHeight<700?95:48):72);});
  return '<div class="cz-o'+(larga?' una':'')+'">'+c.list.map(function(t,i){return '<button type="button" class="cz-b" data-i="'+i+'" style="--c:'+COL[i][0]+'"><i>'+(i+1)+'</i><span>'+esc(t)+'</span></button>';}).join('')+'</div>';}
function reloj(fr,resta){var b=$('czt');b.firstChild.style.transform='scaleX('+lim(fr,0,1).toFixed(4)+')';if(resta<4.5){b.classList.add('poco');var s=Math.ceil(resta);if(s!==G.tic&&s>0){G.tic=s;sfx('tick');}}}
/* hueco libre para la acción: entre el marcador de arriba y los controles de abajo */
function hueco(){var q=$('czq'),h=innerHeight,w=innerWidth,top=q?q.getBoundingClientRect().bottom:60,jo=document.querySelector('#p3 .p3joy'),vis=jo&&getComputedStyle(jo).display!=='none',r=vis?jo.getBoundingClientRect():null,ap=w>h&&h<520;
  var bot=r&&r.height&&!ap?r.top-4:h-(ap?14:40);return {top:top,bot:bot,h:h,w:w};}
/* resultado final, igual para todos */
function final(titulo,chips,repasar){
  var g=G,p=$('p3'),r=J().termina({puntos:g.puntos,ok:g.ok,hechas:g.hechas,juego:g.juego}),ra=r.racha,c=document.createElement('div');
  g.fase='fin';quita('czq');p.classList.add('fin');p.classList.remove('via');M.desvio=0;
  c.id='czfin';c.className='cz-c';c.setAttribute('role','dialog');c.setAttribute('aria-label','Resultado');
  c.innerHTML='<h3>'+titulo+'</h3><div class="cz-g">'+num(g.puntos)+'</div><p'+(r.record?' class="cz-e">¡Nuevo récord en esta materia!':'>Tu récord en este juego es '+num(r.mejor)+'.')+'</p>'
    +'<div class="cz-h">'+chips.join('')+(r.min?'<span><b>+'+r.min+'</b> minerales para tu imperio</span>':'')+'</div>'
    +(repasar&&repasar.length?'<h4>Para repasar</h4><ul class="cz-l">'+repasar.map(function(x){return '<li>'+esc(x.q)+'<b>'+esc(x.a)+'</b></li>';}).join('')+'</ul>':'')
    +(ra&&ra.texto?'<p>'+esc(ra.texto)+'</p>':'')
    +'<div class="cz-bt">'+(ra&&ra.pend?'<button type="button" class="reg" data-g="regalo">Elegir mi planeta de regalo</button>':'')+'<button type="button" class="pri" data-g="otra">Jugar otra vez</button><button type="button" data-g="menu">Otros juegos</button><button type="button" data-g="sal">Seguir explorando</button></div>';
  p.appendChild(c);var juego=g.juego;
  c.addEventListener('click',function(e){var b=e.target.closest('[data-g]');if(!b)return;var k=b.dataset.g;salir();
    if(k==='otra')POR_ID[juego].empieza();else if(k==='menu')window.Juego3D.menu();else if(k==='regalo'){Palacio3D.close();J().regalo();}});
  var b=c.querySelector('.pri');if(b&&!tactil())b.focus();
}
function nada(){}

/* =====================================================================
   Carrera de portales
   La nave avanza sola por una pista recta que se aleja de tus planetas. En cada portal hay 2 a 4 aros
   numerados; te colocas frente al de la respuesta correcta antes de cruzarlo.
   ===================================================================== */
var CA={id:'carrera',n:'Carrera de portales',d:'La nave corre sola: cruza el portal con la respuesta correcta.',c:'#5ab4ff',repaso:true,reloj:true,
  ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><ellipse cx="8.5" cy="12" rx="3.2" ry="7"/><ellipse cx="17" cy="12" rx="2.3" ry="5"/><path d="M1.5 12h3.6M12 12h2.6" stroke-linecap="round"/></svg>'};
CA.falta=function(d){return d.total<3?'Faltan tarjetas para jugar. Escribe al menos 3 líneas «Pregunta :: Respuesta» en las notas de esta materia, o ten 4 notas con texto.':'';};
CA.como=function(){return 'Tu nave acelera sola por una pista de portales. Lee la pregunta y colócate frente al aro con la respuesta correcta antes de cruzarlo. '
  +(tactil()?'Muévete con la palanca, arrastrando o inclinando el teléfono. Si tocas un aro, el piloto automático te lleva (sin bono de pilotaje). Mantén el botón Turbo para llegar antes y ganar puntos extra.':'Muévete con el ratón o las flechas. Las teclas 1 a 4 activan el piloto automático (sin bono de pilotaje). Mantén espacio para el turbo: llegas antes y ganas puntos extra.')
  +' Lo que contestes cuenta como repaso.';};
CA.chips=function(d){return '<span>'+pl(d.total,'portal','portales')+'</span><span>'+ESC+' escudos</span>';};
CA.intro=function(){intro(CA);};
CA.empieza=function(){
  listo();var pr=J().prepara(10);if(!pr||pr.cartas.length<3){window.Juego3D.menu();return;}
  /* la pista es un círculo grande que empieza donde está tu nave y se curva suave: la carrera nunca sale del cielo estrellado */
  var cen=new T.Vector3(),R=650;M.items.forEach(function(o){cen.add(o.userData.base);});cen.multiplyScalar(1/Math.max(1,M.items.length));
  var out=M.pos.clone().sub(cen);out.y=0;if(out.lengthSq()<9){out=M.fwd(M.yaw+Math.PI/2,0);out.y=0;}out.normalize();
  var C=M.pos.clone().addScaledVector(out,-R),th0=Math.atan2(out.z,out.x),f0=M.fwd(M.yaw,0),tg=new T.Vector3(-Math.sin(th0),0,Math.cos(th0));C.y=M.pos.y;
  G={juego:'carrera',api:CA.api,fin:caFin,qs:pr.cartas,i:-1,puntos:0,escudos:ESC,combo:0,mejor:0,ok:0,hechas:0,punteria:0,mal:[],calma:pr.calma,
    fase:'arranque',espera:1.6,C:C,R:R,th0:th0,dir:f0.dot(tg)<0?-1:1,ini:M.pos.clone(),s:0,v:0,vc:pr.calma?11:15,lx:0,ly:0,vx:0,vy:0,auto:null,raton:null,turbo:0,pu:null,ap:-1,tic:0,
    cuenta:function(){return Math.min(G.qs.length,Math.max(1,G.i+1))+' / '+G.qs.length;},limpia:caLimpia,clicHud:caClic};
  entra(CA.api,'sinaim');botonFuego('Turbo');hud();
  M.asts.forEach(function(a){var d=a.position.clone().sub(C),hy=d.y;d.y=0;if(Math.abs(d.length()-R)<38&&Math.abs(hy)<34)a.visible=false;});   /* los que estorban la pista */
  caRayasCrea();marcador();sfx('salto');buzz('light');
  $('czu').innerHTML='<p class="cz-d">Carrera de portales</p><div class="cz-q">¡Prepárate! El primer portal viene en camino…</div>';
  caMedidas();
};
/* marco de la pista en la distancia s: punto central, hacia adelante y hacia la derecha */
function caMarco(s){var th=G.th0+G.dir*s/G.R,c=Math.cos(th),sn=Math.sin(th),f=new T.Vector3(-sn*G.dir,0,c*G.dir);
  return {p:new T.Vector3(G.C.x+G.R*c,G.C.y,G.C.z+G.R*sn),f:f,rt:new T.Vector3(-f.z,0,f.x)};}
function caPunto(s,x,y){var m=caMarco(s);return m.p.addScaledVector(m.rt,x).add(new T.Vector3(0,y,0));}
function caAro(i,x,y,ok){
  var col=COL[i][1],g=new T.Group(),
    to=new T.Mesh(new T.TorusGeometry(3,.3,12,48),new T.MeshStandardMaterial({color:col,emissive:col,emissiveIntensity:.6,metalness:.25,roughness:.3,transparent:true})),
    me=new T.Mesh(new T.CircleGeometry(2.72,40),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.1,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending})),
    ha=halo(col,.4),nu=sprite(numero(i),{depthTest:false});
  ha.scale.setScalar(11);nu.scale.setScalar(2.6);nu.renderOrder=6;g.add(ha,to,me,nu);g.position.set(x,y,0);
  return {i:i,x:x,y:y,ok:ok,g:g,to:to,me:me,ha:ha,nu:nu,b:0};
}
function caPuerta(){
  caQuitaPuerta();G.i++;
  if(G.escudos<=0||G.i>=G.qs.length){caFin(false);return;}
  var q=G.qs[G.i],n=q.list.length,letras=q.q.length+(q.cita||'').length+q.list.join('').length,
    niv=G.calma?1.35:(G.i<3?1:(G.i<6?.9:.8)),Tl=lim(5.5+letras/28,7,13)*niv,dist=G.vc*Tl,
    pos=n===4?[[-6.4,3.8],[6.4,3.8],[-6.4,-3.8],[6.4,-3.8]]:(n===3?[[-8,0],[0,0],[8,0]]:[[-6,0],[6,0]]),
    gr=new T.Group(),pu={s:G.s+dist,s0:G.s,T:dist/G.vc,tt:0,q:q,aros:[],g:gr,auto:false,fin:0};
  var mk=caMarco(pu.s);gr.position.copy(mk.p);gr.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(mk.rt,ARRIBA,mk.f.clone().negate()));
  q.list.forEach(function(t,i){var a=caAro(i,pos[i][0],pos[i][1],i===q.right);pu.aros.push(a);gr.add(a.g);});
  var mg=new T.BufferGeometry();mg.setAttribute('position',new T.Float32BufferAttribute([-12.5,-8.6,0,12.5,-8.6,0,12.5,8.6,0,-12.5,8.6,0],3));
  gr.add(new T.LineLoop(mg,new T.LineBasicMaterial({color:0x9cc8ff,transparent:true,opacity:.3,depthWrite:false})));
  var mi=new T.Mesh(new T.RingGeometry(.5,.82,32),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.9,depthTest:false,depthWrite:false,side:T.DoubleSide}));mi.renderOrder=7;gr.add(mi);pu.mira=mi;
  var it=null;M.items.forEach(function(o){if(o.userData.n.id===q.n.id)it=o;});
  if(it){var sp=sprite(it.material.map,{opacity:0});sp.position.copy(caPunto(pu.s+150,(G.i%2?1:-1)*58,16));sp.scale.setScalar(Math.max(16,it.userData.sz*7));M.scene.add(sp);pu.pl=sp;}
  M.scene.add(gr);G.pu=pu;G.fase='carrera';G.auto=null;G.raton=null;G.ap=-1;G.tic=0;
  $('czu').innerHTML='<p class="cz-d">'+(q.auto?'Portal misterioso':'Portal de «'+esc(q.n.t)+'»')+'</p><div class="cz-q" tabindex="-1">'+esc(q.q)+(q.cita?'<q>'+esc(q.cita)+'</q>':'')+'</div>'+opciones(q);
  aviso(null,'');$('czt').hidden=false;$('czt').classList.remove('poco');
  marcador();caMedidas();buzz('light');if(G.i>0)sfx('salto');
}
function caQuitaPuerta(){var pu=G&&G.pu;if(!pu)return;tira(pu.g);if(pu.pl)tira(pu.pl);G.pu=null;}
function caCruza(){
  var pu=G.pu,q=pu.q,best=null,bd=1e9;pu.aros.forEach(function(a){var d=Math.hypot(a.x-G.lx,a.y-G.ly);if(d<bd){bd=d;best=a;}});
  var dentro=best&&bd<=3.5?best:null,bien=!!(dentro&&dentro.ok);
  G.hechas++;G.auto=null;G.raton=null;$('czt').hidden=true;pu.fin=.001;
  document.querySelectorAll('#czq .cz-b').forEach(function(b,i){b.disabled=true;b.classList.remove('ap');b.classList.add(i===q.right?'ok':(dentro&&i===dentro.i?'mal':'gris'));});
  if(bien){
    var antes=mult(G.combo);G.combo++;G.mejor=Math.max(G.mejor,G.combo);
    var mu=mult(G.combo),rapido=Math.round(50*lim((pu.T-pu.tt)/pu.T*2.4,0,1)),p=(100+rapido+(pu.auto?0:25))*mu;
    G.puntos+=p;G.ok++;if(!pu.auto)G.punteria++;
    var wp=dentro.g.getWorldPosition(new T.Vector3()),mk=caMarco(pu.s);M.boom(wp.clone().addScaledVector(mk.f,9),1.1,COL[dentro.i][1],quieto?12:44);flota(wp,'+'+num(p));
    sfx(mu>antes?'combo':'good',mu>2?2:1);buzz('success');
    aviso(true,'<span>¡Portal correcto!'+(rapido>=20?' Turbo +'+rapido+'.':'')+(pu.auto?'':' Pilotaje +25.')+'</span>');
    if(!G.calma)G.vc=Math.min(32,G.vc+1.6);G.fase='pasa';G.espera=quieto?.4:.9;
  }else{
    G.escudos--;G.combo=0;G.mal.push(q);sfx('bad');buzz('heavy');destello();
    aviso(false,'<span>'+(dentro?'Portal equivocado. ':'No cruzaste ningún aro. ')+'La correcta era la '+(q.right+1)+'.</span><button type="button" id="czseg">Seguir</button>');
    G.fase='respuesta';G.espera=G.calma?1e9:3.6;G.puede=false;setTimeout(function(){if(G&&G.juego==='carrera')G.puede=true;},800);
  }
  J().califica(q,bien);marcador(!bien);
}
function caMueve(t,dt,turn,climb){
  var obj=G.fase==='fin'?0:(G.fase==='respuesta'?6:(G.fase==='arranque'?G.vc*.7:G.vc));
  if(G.turbo>0){G.turbo-=dt;if(G.fase==='carrera')obj*=1.9;}
  G.v+=(obj-G.v)*Math.min(1,dt*(G.turbo>0?3.2:1.5));G.s+=G.v*dt;
  if(G.fase!=='fin'){
    if(Math.abs(turn)+Math.abs(climb)>.05){G.auto=null;G.raton=null;}
    if(G.auto){G.vx=lim((G.auto.x-G.lx)*4.5,-20,20);G.vy=lim((G.auto.y-G.ly)*4.5,-14,14);}
    else if(G.raton){G.vx=lim((G.raton.x-G.lx)*5,-22,22);G.vy=lim((G.raton.y-G.ly)*5,-15,15);}
    else{var tx=Math.sign(turn)*Math.pow(Math.abs(turn),1.3),ty=Math.sign(climb)*Math.pow(Math.abs(climb),1.3);G.vx+=(tx*17-G.vx)*Math.min(1,dt*7);G.vy+=(ty*12-G.vy)*Math.min(1,dt*7);}
  }else{G.vx*=1-Math.min(1,dt*3);G.vy*=1-Math.min(1,dt*3);}
  G.lx=lim(G.lx+G.vx*dt,-11,11);G.ly=lim(G.ly+G.vy*dt,-7.2,7.2);
  var mk=caMarco(G.s),yb=Math.atan2(-mk.f.x,-mk.f.z);M.pos.copy(mk.p).addScaledVector(mk.rt,G.lx);M.pos.y+=G.ly;if(!quieto)M.pos.y+=Math.sin(t/700)*.12;
  if(G.fase==='arranque'&&G.ini){var e=1-lim(G.espera/1.6,0,1);e=e*e*(3-2*e);M.pos.lerpVectors(G.ini,M.pos.clone(),e);}
  M.yaw=yb-lim(G.vx*.016,-.32,.32);M.pitch=lim(G.vy*.02,-.3,.3);M.roll+=(-lim(G.vx/17,-1,1)*.6-M.roll)*Math.min(1,dt*6);M.speed=G.v;
  if(G.fase==='carrera'&&G.pu){G.pu.tt+=dt;if(G.s>=G.pu.s)caCruza();}
}
/* la cámara va justo detrás de la nave: el aro que ves al frente es el que vas a cruzar */
function caCamara(){return [caPunto(G.s-7.8,G.lx,G.ly+1.35),caPunto(G.s+40,G.lx,G.ly+.25)];}
function caDespues(t,dt){
  var pu=G.pu,cerca=null;
  if(pu){
    if(G.fase==='carrera'){var bd=3.5;pu.aros.forEach(function(a){var d=Math.hypot(a.x-G.lx,a.y-G.ly);if(d<bd){bd=d;cerca=a;}});}
    var fi=pu.fin>0?Math.min(1,pu.fin):0;if(pu.fin>0)pu.fin+=dt*1.6;
    pu.aros.forEach(function(a){
      if(!quieto)a.to.rotation.z+=dt*(a===cerca?2.4:.5);a.b+=((a===cerca?1:0)-a.b)*Math.min(1,dt*9);
      if(fi){var op=a.ok?Math.max(0,1-fi*.7):Math.max(0,.55-fi);a.g.scale.setScalar(1+(a.ok?fi*.7:0));a.to.material.opacity=op;a.me.material.opacity=a.ok?.25*(1-fi):0;a.ha.material.opacity=a.ok?.65*(1-fi*.4):op*.4;a.nu.material.opacity=op;}
      else{a.to.material.emissiveIntensity=.55+a.b*.95;a.me.material.opacity=.08+a.b*.17;a.ha.material.opacity=.32+a.b*.4;var z=1+a.b*.08;a.g.scale.setScalar(z);}
    });
    pu.mira.position.set(G.lx,G.ly,.06);pu.mira.visible=G.fase==='carrera';
    var dc=pu.s-G.s+7.8,vn=pu.fin>0?0:lim((dc-10)/18,0,1);pu.aros.forEach(function(a){a.nu.material.opacity=vn;a.nu.visible=vn>.02;});   /* los números se apagan al cruzar */
    if(pu.pl){var dp=pu.pl.position.distanceTo(M.cam.position);pu.plA=Math.min(1,(pu.plA||0)+dt*.7);pu.pl.material.opacity=.95*pu.plA*lim((dp-40)/60,0,1);}
    var k=cerca?cerca.i:-1;if(G.ap!==k){G.ap=k;document.querySelectorAll('#czq .cz-b').forEach(function(b,i){b.classList.toggle('ap',i===k);});}
    if(G.fase==='carrera')reloj((pu.s-G.s)/Math.max(1,pu.s-pu.s0),(pu.s-G.s)/Math.max(1,G.v));
  }
  if(G.fase==='arranque'||G.fase==='pasa'||(G.fase==='respuesta'&&G.puede)){G.espera-=dt;if(G.espera<=0)caPuerta();}
  caRayas();
}
/* líneas de velocidad: dan la sensación de ir rápido */
function caRayasCrea(){
  var N=120,g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(N*6),3));
  var l=new T.LineSegments(g,new T.LineBasicMaterial({color:0xc4e0ff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));l.frustumCulled=false;M.scene.add(l);
  var pts=[];for(var i=0;i<N;i++){var x=(Math.random()-.5)*80,y=(Math.random()-.5)*50;if(Math.abs(x)<15&&Math.abs(y)<10)x+=x<0?-15:15;pts.push({u:Math.random()*240-20,x:x,y:y});}
  G.rayas={l:l,pts:pts};
}
function caRayas(){
  var R=G.rayas;if(!R)return;var a=R.l.geometry.attributes.position.array,len=lim(G.v*.2,.4,7);
  R.pts.forEach(function(p,i){if(p.u<G.s-12)p.u=G.s+215+Math.random()*30;var th=G.th0+G.dir*p.u/G.R,c=Math.cos(th),sn=Math.sin(th),fx=-sn*G.dir,fz=c*G.dir,
    x=G.C.x+G.R*c-fz*p.x,y=G.C.y+p.y,z=G.C.z+G.R*sn+fx*p.x,j=i*6;
    a[j]=x;a[j+1]=y;a[j+2]=z;a[j+3]=x-fx*len;a[j+4]=y;a[j+5]=z-fz*len;});
  R.l.geometry.attributes.position.needsUpdate=true;R.l.material.opacity=quieto?.15:lim((G.v-6)/28,0,.6);
}
function caClic(e){var b=e.target.closest('.cz-b');if(b){caElige(+b.dataset.i);return;}if(e.target.closest('#czseg'))caSigue();}
function caElige(i){if(!G||G.fase!=='carrera'||!G.pu)return;var a=G.pu.aros[i];if(a){G.auto=a;G.raton=null;G.pu.auto=true;sfx('tap');}}
function caSigue(){if(G&&G.fase==='respuesta'){sfx('tap');caPuerta();}}
function caToca(x,y,raton){
  if(G.fase==='respuesta'){if(G.puede)caSigue();return;}if(G.fase!=='carrera'||!G.pu)return;
  var b=null,bd=raton?60:84;G.pu.aros.forEach(function(a){var p=M.proyecta(a.g.getWorldPosition(new T.Vector3()));if(p.z>1)return;var d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b=a;}});
  if(b){G.auto=b;G.raton=null;G.pu.auto=true;sfx('tap');}
}
function caArrastra(dx,dy){if(G.fase!=='carrera')return;G.auto=null;G.raton=null;G.lx=lim(G.lx+dx*.045,-11,11);G.ly=lim(G.ly-dy*.045,-7.2,7.2);G.vx=lim(dx*.8,-17,17);G.vy=lim(-dy*.8,-12,12);}
function caRaton(x,y){
  if(G.fase!=='carrera'||G.auto)return;var cam=M.cam,v=new T.Vector3(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(cam).sub(cam.position).normalize(),
    mk=caMarco(G.s+26),I=new T.Ray(cam.position.clone(),v).intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(mk.f,mk.p),new T.Vector3());
  if(!I)return;I.sub(mk.p);G.raton={x:lim(I.dot(mk.rt),-11,11),y:lim(I.y,-7.2,7.2)};
}
function caDispara(){if(!G)return;if(G.fase==='respuesta'){if(G.puede)caSigue();M.suelta();return;}if(G.fase!=='carrera')return;if(G.turbo<=0){sfx('energy');buzz('light');}G.turbo=.3;}
function caTecla(e){var k=e.key;if(k==='Escape'){terminar();return true;}if(/^[1-4]$/.test(k)){caElige(+k-1);return true;}if(k==='Enter'&&G.fase==='respuesta'){caSigue();return true;}return false;}
function caMedidas(){if(!G)return;var m=hueco();M.desvio=G.fase==='fin'?0:m.h/2-(m.top+m.bot)/2;}
function caFin(dejo){
  caQuitaPuerta();var todo=!dejo&&G.escudos>0;sfx(todo?'victory':(dejo?'close':'defeat'));
  final(todo?(G.ok===G.qs.length?'¡Carrera perfecta!':'¡Llegaste a la meta!'):(dejo?'Carrera terminada':'Te quedaste sin escudos'),
    ['<span><b>'+G.ok+' de '+G.hechas+'</b> portales</span>','<span>Mejor combo <b>'+G.mejor+'</b></span>'].concat(G.punteria?['<span>Pilotaje <b>'+G.punteria+'</b></span>']:[]),
    G.mal.map(function(x){return {q:x.auto?'¿De qué tema hablan estos apuntes? '+(x.cita||''):x.q,a:x.a};}));
}
function caLimpia(){caQuitaPuerta();if(G.rayas){tira(G.rayas.l);G.rayas=null;}}
CA.api={mueve:caMueve,camara:caCamara,despues:caDespues,dispara:caDispara,toca:caToca,arrastra:caArrastra,raton:caRaton,tecla:caTecla,medidas:caMedidas,terminar:terminar,cierra:cierra,get fase(){return G?G.fase:'';}};

/* =====================================================================
   Correo estelar
   Cada paquete es un dato de tus apuntes. Se encienden faros sobre 2 a 4 planetas y eliges a cuál va.
   La nave lo lleva; si te equivocas, te enseña dónde vive para que lo recuerdes la próxima vez.
   ===================================================================== */
var CO={id:'correo',n:'Correo estelar',d:'Lleva cada dato al planeta donde vive. Entrena tu palacio de la memoria.',c:'#ffb454',repaso:false,reloj:true,
  ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6.5L20.5 7"/></svg>'};
CO.falta=function(d){if(M&&M.items.length<3)return 'Este juego necesita al menos 3 notas (planetas) en la materia.';return d.total<3?'Faltan apuntes para repartir. Escribe al menos 3 líneas «Pregunta :: Respuesta» o ten 4 notas con texto.':'';};
CO.como=function(){return 'Recibes paquetes con datos de tus apuntes. Cada uno pertenece a un planeta (una nota): elige el faro correcto y la nave lo entrega. '
  +(tactil()?'Toca el planeta o su número; arrastra para mirar alrededor.':'Haz clic en el planeta o usa las teclas 1 a 4; las flechas giran la vista.')
  +' Si fallas, la nave te lleva al planeta correcto para que recuerdes dónde vive.';};
CO.chips=function(d){return '<span>'+pl(Math.min(8,d.total),'paquete','paquetes')+'</span><span>'+ESC+' escudos</span>';};
CO.intro=function(){intro(CO);};
CO.empieza=function(){
  listo();var pr=J().prepara(8);if(!pr||M.items.length<3){window.Juego3D.menu();return;}
  var mapa={};M.items.forEach(function(o){mapa[o.userData.n.id]=o;});
  var qs=[];pr.cartas.forEach(function(c){var ok=mapa[c.n.id];if(!ok)return;var t0=ok.userData.n.t.toLowerCase(),
    otros=M.items.filter(function(o){return o!==ok&&o.userData.n.t.toLowerCase()!==t0;}).sort(function(a,b){return a.userData.base.distanceTo(ok.userData.base)-b.userData.base.distanceTo(ok.userData.base);});
    otros=mezcla(otros.slice(0,6)).slice(0,3);if(otros.length<1)return;qs.push({c:c,ok:ok,cand:mezcla(otros.concat([ok]))});});   /* señuelos: vecinos del planeta correcto */
  if(qs.length<3){window.Juego3D.menu();return;}
  G={juego:'correo',api:CO.api,fin:coFin,qs:qs,i:-1,puntos:0,escudos:ESC,combo:0,mejor:0,ok:0,hechas:0,mal:[],calma:pr.calma,fase:'viaje',faros:[],elegido:null,hover:null,tic:0,
    cuenta:function(){return Math.min(G.qs.length,Math.max(1,G.i+1))+' / '+G.qs.length;},limpia:coLimpia,clicHud:coClic};
  entra(CO.api,'');botonFuego('Enviar');hud();marcador();
  M.asts.forEach(function(a){a.visible=false;});   /* aquí los asteroides solo taparían los planetas */
  coSiguiente();
};
function coPaquete(c){
  if(c.auto)return '<div class="mj-pk"><small>Fragmento de tus apuntes</small>«'+esc(c.cita||'')+'»</div>';
  return '<div class="mj-pk"><small>Pregunta y respuesta</small><b>'+esc(c.q)+'</b><span>'+esc(c.a)+'</span></div>';
}
function coFaro(o,k){
  var col=COL[k][1],g=new T.Group(),alto=60,
    be=new T.Mesh(new T.CylinderGeometry(.5,1.6,alto,18,1,true),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide})),
    ha=halo(col,.45),bz=document.createElement('button');
  be.position.y=alto/2;g.add(be,ha);M.scene.add(g);
  bz.type='button';bz.className='mj-bz';bz.dataset.k=k;bz.style.setProperty('--c',COL[k][0]);bz.innerHTML='<i>'+(k+1)+'</i><span>'+esc(corto(o.userData.n.t,34))+'</span><b></b>';
  bz.addEventListener('click',function(e){e.stopPropagation();if(G&&(G.fase==='entregado'||G.fase==='rebote'))coSigue();else coElige(k);});$('p3').appendChild(bz);
  return {o:o,k:k,g:g,be:be,ha:ha,bz:bz};
}
/* balizas en pantalla sobre cada planeta candidato; si uno queda fuera de la vista, su baliza se pega al borde con una flecha */
function coBalizas(){
  var m=hueco(),w=m.w,top=m.top+6,bot=Math.min(m.h-8,m.bot+40),cx=w/2,cy=(top+bot)/2,v=new T.Vector3(),cajas=[];
  G.faros.forEach(function(f){var u=f.o.userData,p,b=f.bz,ww=b.offsetWidth||120,hh=b.offsetHeight||34;v.copy(f.o.position);v.y+=u.sz*2.7;p=M.proyecta(v);
    var x=p.x,y=p.y,detras=p.z>1,fuera=detras||x<ww/2+6||x>w-ww/2-6||y<top+hh||y>bot;
    if(detras){x=w-x;y=m.h-y;}
    if(fuera){var dx=x-cx,dy=y-cy,k=Math.min((w/2-ww/2-8)/Math.max(1e-3,Math.abs(dx)),((bot-top)/2-hh/2-4)/Math.max(1e-3,Math.abs(dy)));x=cx+dx*k;y=cy+dy*k;b.style.setProperty('--a',(Math.atan2(dy,dx)*180/Math.PI+90).toFixed(0)+'deg');}
    b.classList.toggle('borde',fuera);var y0=fuera?y-hh/2:y-hh;
    cajas.forEach(function(c){if(Math.abs(c.x-x)<(c.w+ww)/2+4&&Math.abs(c.y-y0)<hh+4)y0=c.y-hh-6;});   /* que no se encimen */
    if(y0<top){y0=top;cajas.forEach(function(c){if(Math.abs(c.x-x)<(c.w+ww)/2+4&&Math.abs(c.y-y0)<hh+4)y0=c.y+hh+6;});}   /* ni se metan bajo el marcador */
    cajas.push({x:x,y:y0,w:ww});b.style.left=x.toFixed(1)+'px';b.style.top=(fuera?y0+hh/2:y0+hh).toFixed(1)+'px';});
}
function coSiguiente(){
  coLimpia();G.i++;G.elegido=null;G.hover=null;
  if(G.escudos<=0||G.i>=G.qs.length){coFin(false);return;}
  var q=G.qs[G.i];q.cand.forEach(function(o,k){var f=coFaro(o,k);f.bz.disabled=true;G.faros.push(f);});
  /* punto de vista desde el que se ven todos los faros: prueba 8 direcciones y se queda con la más cercana en la que caben todos en el hueco libre */
  var C=new T.Vector3();q.cand.forEach(function(o){C.add(o.position);});C.multiplyScalar(1/q.cand.length);
  var dst=coVista(q.cand,C),to=C.clone().sub(dst);
  G.C=C;G.ini=M.pos.clone();G.dst=dst;G.yi=M.yaw;G.pi=M.pitch;G.yb=Math.atan2(-to.x,-to.z);G.pb=Math.atan2(to.y,Math.hypot(to.x,to.z));
  G.dur=quieto?.35:lim(G.ini.distanceTo(dst)/80,1,2.4);G.tf=0;G.fase='viaje';
  $('czu').innerHTML='<p class="cz-d">Paquete '+(G.i+1)+' de '+G.qs.length+': ¿a qué planeta va?</p>'+coPaquete(q.c);
  aviso(null,'');$('czt').hidden=true;$('czt').classList.remove('poco');G.tic=0;marcador();coMedidas();if(G.i>0)sfx('salto');
}
function coVista(cand,C){
  /* busca, entre 8 direcciones y 3 alturas, el punto más cercano desde el que todos los faros caben en el hueco libre de la pantalla;
     en un celular vertical suele ganar una vista desde arriba, porque así los planetas se reparten a lo alto */
  var m=hueco(),w=m.w,h=m.h,fh=Math.max(140,m.bot-m.top),cam=new T.PerspectiveCamera(70,w/h,.1,5000),best=null,peor=null,ahora=M.pos.clone().sub(C),a0=Math.atan2(ahora.x,ahora.z),v=new T.Vector3(),mx=Math.min(90,w*.2);
  function fuera(sh){
    var fp=C.clone().sub(sh).normalize(),n=0;
    cam.position.copy(sh).addScaledVector(fp,-7.4);cam.position.y+=2.3;cam.lookAt(sh.clone().addScaledVector(fp,30));cam.updateMatrixWorld();
    cand.forEach(function(o){var u=o.userData;v.copy(o.position).project(cam);var x=(v.x+1)/2*w,y=(1-v.y)/2*h;
      if(v.z>1||x<mx||x>w-mx||Math.abs(y-h/2)>fh/2-16)n++;else{v.copy(o.position);v.y+=u.sz*2.7;v.project(cam);if(h/2-(1-v.y)/2*h>fh/2-42)n++;}});
    return n;
  }
  [.36,.9,1.8].forEach(function(el,j){for(var i=0;i<8;i++){
    var th=a0+i*Math.PI/4,dir=new T.Vector3(Math.sin(th),el,Math.cos(th)).normalize();
    for(var D=24;D<=230;D+=8){var sh=C.clone().addScaledVector(dir,D),n=fuera(sh),p=D+i*1.5+j*6;
      if(!n){if(!best||p<best.p)best={p:p,d:sh};break;}
      if(D===152&&(!peor||n<peor.n))peor={n:n,d:sh};}
  }});
  return best?best.d:(peor?peor.d:C.clone().add(new T.Vector3(0,60,90)));
}
function coVuela(o,fase){
  var dir=M.pos.clone().sub(o.position);dir.y*=.4;if(dir.lengthSq()<1)dir.set(0,0,1);dir.normalize();
  var dst=o.position.clone().addScaledVector(dir,o.userData.sz*3+4.5),to;dst.y+=1.2;to=o.position.clone().sub(dst);
  G.ini=M.pos.clone();G.dst=dst;G.yi=M.yaw;G.pi=M.pitch;G.yb=Math.atan2(-to.x,-to.z);G.pb=lim(Math.atan2(to.y,Math.hypot(to.x,to.z)),-1,1);
  G.dur=quieto?.35:lim(G.ini.distanceTo(dst)/70,.9,2.2);G.tf=0;G.fase=fase;sfx('salto');buzz('light');
}
function coChips(fn){G.faros.forEach(function(f,k){fn(f.bz,k);});}
function coElige(k){
  if(!G||G.fase!=='elige')return;var f=G.faros[k];if(!f)return;G.elegido=f;
  coChips(function(b,i){b.disabled=true;b.classList.toggle('gris',i!==k);});aviso(null,'');$('czt').hidden=true;coVuela(f.o,'vuelo');
}
function coLlega(){
  var q=G.qs[G.i];
  if(G.fase==='viaje'){G.fase='elige';G.total=G.resta=lim(16+(q.c.q.length+q.c.a.length+(q.c.cita||'').length)/16,18,34);G.tic=0;$('czt').hidden=G.calma;$('czt').classList.remove('poco');coChips(function(b){b.disabled=false;});aviso(null,'<span>'+(tactil()?'Toca el planeta o su etiqueta. Arrastra para mirar alrededor.':'Haz clic en el planeta o su etiqueta, o usa las teclas 1 a '+q.cand.length+'.')+'</span>');buzz('light');return;}
  if(G.fase==='vuelo'){
    var f=G.elegido,bien=f.o===q.ok;G.hechas++;
    if(bien){
      var antes=mult(G.combo);G.combo++;G.mejor=Math.max(G.mejor,G.combo);var mu=mult(G.combo),p=(100+(G.calma?0:Math.round(50*lim(G.resta/G.total,0,1))))*mu;G.puntos+=p;G.ok++;
      M.boom(q.ok.position.clone(),2,0xffd58a,quieto?14:64);flota(q.ok.position.clone().add(new T.Vector3(0,q.ok.userData.sz*1.6,0)),'+'+num(p));sfx('coin');setTimeout(function(){sfx(mu>antes?'combo':'good',mu>2?2:1);},120);buzz('success');
      coChips(function(b,i){if(G.faros[i]&&G.faros[i].o===q.ok){b.classList.remove('gris');b.classList.add('ok');}});
      aviso(true,'<span>¡Entregado en «'+esc(corto(q.ok.userData.n.t,40))+'»!</span>');G.fase='entregado';G.espera=quieto?.8:1.5;
    }else coFalla('«'+esc(corto(f.o.userData.n.t,34))+'» no lo esperaba.');
    marcador(!bien);return;
  }
  if(G.fase==='corrige'){G.fase='entregado';G.espera=G.calma?1e9:2.8;G.puede=false;setTimeout(function(){if(G&&G.juego==='correo')G.puede=true;},700);M.boom(q.ok.position.clone(),1.4,0x7ee8a2,quieto?10:30);sfx('link');}
}
function coFalla(txt){
  var q=G.qs[G.i];G.escudos--;G.combo=0;G.mal.push(q);sfx('bad');buzz('heavy');destello();
  coChips(function(b,i){b.disabled=true;var o=G.faros[i]&&G.faros[i].o;b.classList.remove('gris');if(o===q.ok)b.classList.add('ok');else if(G.elegido&&o===G.elegido.o)b.classList.add('mal');else b.classList.add('gris');});
  aviso(false,'<span>'+txt+' Iba a «'+esc(corto(q.ok.userData.n.t,40))+'»: la nave te lleva para que lo recuerdes.</span><button type="button" id="czseg">Seguir</button>');
  G.fase='rebote';G.espera=quieto?.5:1.1;
}
function coTiempo(){G.hechas++;G.elegido=null;$('czt').hidden=true;coFalla('Se acabó el tiempo.');marcador(true);}
function coSigue(){if(!G)return;if(G.fase==='entregado'&&(G.puede||G.espera<1e8)){sfx('tap');coSiguiente();}else if(G.fase==='rebote'){coVuela(G.qs[G.i].ok,'corrige');}}
function coMueve(t,dt,turn,climb){
  if(G.fase==='viaje'||G.fase==='vuelo'||G.fase==='corrige'){
    G.tf+=dt/G.dur;var e=Math.min(1,G.tf),s=suave(e),L=G.ini.distanceTo(G.dst),alt=Math.min(10,L*.12),k=Math.min(1,e*2.2);k=k*k*(3-2*k);
    M.pos.lerpVectors(G.ini,G.dst,s);M.pos.y+=Math.sin(Math.PI*s)*alt;M.yaw=G.yi+dif(G.yb,G.yi)*k;M.pitch=G.pi+(G.pb-G.pi)*k;
    M.speed=Math.sin(Math.PI*e)*Math.min(55,L/G.dur*1.4);M.roll+=(dif(G.yb,M.yaw)*.6-M.roll)*Math.min(1,dt*4);
    if(e>=1)coLlega();return;
  }
  M.speed+=(0-M.speed)*Math.min(1,dt*4);if(G.dst)M.pos.set(G.dst.x,G.dst.y+(quieto?0:Math.sin(t/900)*.2),G.dst.z);
  if(G.fase==='elige'){var rr=Math.sign(turn)*Math.pow(Math.abs(turn),1.4),cc=Math.sign(climb)*Math.pow(Math.abs(climb),1.4);M.yaw-=rr*1.3*dt;M.pitch=lim(M.pitch+cc*.9*dt,-1.1,1.1);M.roll+=(-rr*.4-M.roll)*Math.min(1,dt*5);}
  else M.roll*=1-Math.min(1,dt*4);
}
function coCamara(){var f=M.fwd(M.yaw,M.pitch),w=M.pos.clone().addScaledVector(f,-7.4);w.y+=2.3;return [w,M.pos.clone().addScaledVector(f,30)];}
function coDespues(t,dt){
  var q=G.qs[Math.min(Math.max(0,G.i),G.qs.length-1)],cand=q&&G.fase!=='fin'?q.cand:null,muestra=G.fase==='rebote'||G.fase==='corrige'||G.fase==='entregado';
  M.items.forEach(function(o){var u=o.userData,es=!cand||cand.indexOf(o)>=0;o.material.opacity=es?1:.26;u.glow.material.opacity=es?.5:.06;u.label.visible=es;});
  G.faros.forEach(function(f){var u=f.o.userData,pul=quieto?.5:Math.sin(t/300+f.k)*.5+.5,bueno=muestra&&f.o===q.ok,el=G.elegido===f,hov=G.hover===f;
    f.g.position.copy(f.o.position);f.bz.classList.toggle('sobre',hov);
    f.ha.scale.setScalar(u.sz*(6.4+pul*.9)*(bueno||el||hov?1.25:1));f.ha.material.opacity=(bueno?.8:.42)+pul*.1;
    var cerca=lim(f.o.position.distanceTo(M.pos)/70,.22,1);f.be.material.opacity=(bueno?.45:(el||hov?.32:(muestra?.08:.2)))*cerca;});
  coBalizas();
  if(G.fase==='elige'&&!G.calma){G.resta-=dt;reloj(G.resta/G.total,G.resta);if(G.resta<=0)coTiempo();}
  if(G.fase==='rebote'){G.espera-=dt;if(G.espera<=0)coVuela(q.ok,'corrige');}
  else if(G.fase==='entregado'&&G.espera<1e8){G.espera-=dt;if(G.espera<=0)coSiguiente();}
  M.mira=G.C?lim(M.pos.distanceTo(G.C),10,90):40;
}
function coClic(e){if(e.target.closest('#czseg'))coSigue();}
function coBajo(x,y,max){var b=null,bd=max;G.faros.forEach(function(f){var p=M.proyecta(f.o.position);if(p.z>1)return;var d=Math.hypot(p.x-x,p.y-y);if(d<bd){bd=d;b=f;}});return b;}
function coToca(x,y,raton){
  if(G.fase==='entregado'||G.fase==='rebote'){coSigue();return;}if(G.fase!=='elige')return;
  var f=coBajo(x,y,raton?64:84);if(f)coElige(f.k);
}
function coRaton(x,y){if(G.fase==='elige')G.hover=coBajo(x,y,64);else G.hover=null;}
function coArrastra(dx,dy){if(G.fase!=='elige')return;M.yaw+=dx*.005;M.pitch=lim(M.pitch+dy*.004,-1.1,1.1);}
function coDispara(){
  if(!G)return;if(G.fase==='entregado'||G.fase==='rebote'){coSigue();M.suelta();return;}if(G.fase!=='elige')return;M.suelta();
  var f0=M.fwd(M.yaw,M.pitch),b=null,bd=.35;G.faros.forEach(function(f){var d=f.o.position.clone().sub(M.pos).normalize(),a=Math.acos(lim(d.dot(f0),-1,1));if(a<bd){bd=a;b=f;}});
  if(b)coElige(b.k);else aviso(null,'<span>Apunta a un faro con la mira y envía, o toca uno.</span>');
}
function coTecla(e){var k=e.key;if(k==='Escape'){terminar();return true;}if(/^[1-4]$/.test(k)){coElige(+k-1);return true;}if(k==='Enter'&&(G.fase==='entregado'||G.fase==='rebote')){coSigue();return true;}return false;}
function coMedidas(){if(!G)return;var m=hueco();M.desvio=G.fase==='fin'?0:m.h/2-(m.top+m.bot)/2;}
function coFin(dejo){
  coLimpia();var todo=!dejo&&G.escudos>0;sfx(todo?'victory':(dejo?'close':'defeat'));
  final(todo?(G.ok===G.qs.length?'¡Correo perfecto!':'¡Ruta de reparto completa!'):(dejo?'Reparto terminado':'Te quedaste sin escudos'),
    ['<span><b>'+G.ok+' de '+G.hechas+'</b> entregados</span>','<span>Mejor combo <b>'+G.mejor+'</b></span>'],
    G.mal.map(function(x){var c=x.c;return {q:c.auto?'«'+corto(c.cita||'',120)+'»':c.q+' — '+c.a,a:'Vive en «'+x.ok.userData.n.t+'»'};}));
}
function coLimpia(){if(!G)return;G.faros.forEach(function(f){tira(f.g);f.bz.remove();});G.faros=[];}
CO.api={mueve:coMueve,camara:coCamara,despues:coDespues,dispara:coDispara,toca:coToca,arrastra:coArrastra,raton:coRaton,tecla:coTecla,medidas:coMedidas,terminar:terminar,cierra:cierra,get fase(){return G?G.fase:'';}};

/* =====================================================================
   Constelaciones (memorama)
   Las cartas flotan frente a la nave, boca abajo. Volteas dos: si son la pregunta y la respuesta de la
   misma tarjeta, quedan unidas por una línea de luz. Al terminar, todas las parejas forman una constelación.
   ===================================================================== */
var ME={id:'memorama',n:'Constelaciones',d:'Memorama: une cada pregunta con su respuesta y forma una constelación.',c:'#c99bff',repaso:false,reloj:false,
  ic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 18.5 9.5 9l5.5 5 4.5-9.5"/><circle cx="4.5" cy="18.5" r="1.7" fill="currentColor"/><circle cx="9.5" cy="9" r="1.7" fill="currentColor"/><circle cx="15" cy="14" r="1.7" fill="currentColor"/><circle cx="19.5" cy="4.5" r="1.7" fill="currentColor"/></svg>'};
function mePares(max){
  var pr=J().prepara(16),va={},vq={},P=[];if(!pr)return P;
  pr.cartas.forEach(function(c){var q=c.auto?c.cita:c.q,a=c.a;if(!q||!a||(c.auto&&q.replace(/[_\s.…]/g,'').length<12))return;var ka=a.toLowerCase(),kq=q.toLowerCase();if(va[ka]||vq[kq]||ka===kq)return;va[ka]=vq[kq]=1;P.push({q:q,a:a,auto:!!c.auto});});
  return P.slice(0,max||6);
}
ME.falta=function(){return mePares(6).length<3?'Faltan parejas. Escribe al menos 3 líneas «Pregunta :: Respuesta» en las notas de esta materia (o ten 3 notas con texto).':'';};
ME.como=function(){return 'Las cartas flotan boca abajo frente a tu nave. Voltea dos: si son la pregunta y la respuesta de la misma tarjeta, quedan unidas por una línea de luz; si no, se vuelven a voltear. '
  +(tactil()?'Toca una carta para voltearla.':'Haz clic en una carta, o muévete con las flechas y voltea con Enter.')+' Termina rápido y con pocos errores para ganar un bono.';};
ME.chips=function(){var n=mePares(6).length;return '<span>'+pl(n,'pareja','parejas')+'</span><span>'+(n*2)+' cartas</span>';};
ME.intro=function(){intro(ME);};
ME.empieza=function(){
  listo();var P=mePares(6);if(P.length<3){window.Juego3D.menu();return;}
  var f=M.fwd(M.yaw,0);f.y=0;f.normalize();
  G={juego:'memorama',api:ME.api,fin:meFin,P:P,N:P.length,cartas:[],sel:[],par:false,bloq:0,hechas:0,ok:0,errores:0,puntos:0,combo:0,mejor:0,escudos:null,seg:0,fase:'juega',lineas:[],orden:[],cur:-1,hover:null,bono:0,
    f:f,yb:Math.atan2(-f.x,-f.z),base:M.pos.clone(),cuenta:function(){return 'Parejas '+G.ok+'/'+G.N;},limpia:meLimpia,clicHud:nada};
  var L=[];P.forEach(function(p,i){L.push({par:i,tipo:'p',txt:p.q,auto:p.auto});L.push({par:i,tipo:'r',txt:p.a,auto:p.auto});});mezcla(L);
  L.forEach(function(d,k){var col=d.tipo==='p'?'#5ab4ff':'#ffb454';d.k=k;d.estado='oculta';d.v=0;d.obj=0;d.g=new T.Group();d.back=sprite(dorsoTex());d.front=sprite(carta(d.txt,col,meEti(d)));d.front.visible=false;
    d.ha=halo(0x9cc8ff,0);d.g.add(d.ha,d.back,d.front);M.scene.add(d.g);G.cartas.push(d);});
  entra(ME.api,'sinaim sinjoy sinfuego');hud();$('czs').className='cz-s mj-st';$('czs').setAttribute('aria-live','polite');marcador();
  M.asts.forEach(function(a){a.visible=false;});M.items.forEach(function(o){o.material.opacity=.14;o.userData.glow.material.opacity=.04;o.userData.label.visible=false;});   /* el fondo no compite con las cartas */
  $('czu').innerHTML='<div class="mj-two" id="mjtwo"></div>';meTextos();meMedidas(true);sfx('reveal');
};
function meEti(d){return d.tipo==='p'?(d.auto?'Fragmento':'Pregunta'):(d.auto?'Tema':'Respuesta');}
function meCam(){return G.base.clone().addScaledVector(G.f,3).add(new T.Vector3(0,.8,0));}
function meMira(){return G.base.clone().addScaledVector(G.f,40).add(new T.Vector3(0,.8,0));}
/* reparte las cartas en el hueco libre de la pantalla, con la forma de rejilla que las deja más grandes */
function meMedidas(primera){
  if(!G||G.juego!=='memorama')return;
  var w=innerWidth,h=innerHeight,q=$('czq'),top=(q?q.getBoundingClientRect().bottom:70)+10,bot=h-14,n=G.cartas.length,best=null;
  [2,3,4,5,6].forEach(function(cols){var rows=Math.ceil(n/cols),cw=(w-20)/cols,ch=(bot-top)/rows,s=Math.min(cw/1.6,ch);if(!best||s>best.s+.5)best={cols:cols,rows:rows,s:s,cw:cw,ch:ch};});
  var cam=new T.PerspectiveCamera(70,w/h,.1,5000),cp=meCam(),D=26;cam.position.copy(cp);cam.lookAt(meMira());cam.updateMatrixWorld();
  var fw=meMira().sub(cp).normalize(),plano=new T.Plane().setFromNormalAndCoplanarPoint(fw,cp.clone().addScaledVector(fw,D)),k=2*D*Math.tan(35*Math.PI/180)/h,ph=best.s*.86;
  G.cartas.forEach(function(d,i){var r=Math.floor(i/best.cols),c=i%best.cols,enFila=Math.min(best.cols,n-r*best.cols),x0=(w-enFila*best.cw)/2,sx=x0+(c+.5)*best.cw,sy=top+(r+.5)*best.ch,
      v=new T.Vector3(sx/w*2-1,1-sy/h*2,.5).unproject(cam).sub(cp).normalize(),I=new T.Ray(cp.clone(),v).intersectPlane(plano,new T.Vector3())||cp.clone().addScaledVector(v,D);
    d.dst=I;if(primera||!d.p)d.p=quieto?I.clone():cp.clone().addScaledVector(fw,D*2.6).add(new T.Vector3((Math.random()-.5)*8,(Math.random()-.5)*6,0));
    d.h=ph*k;d.w=d.h*1.6;d.px={w:ph*1.6,h:ph};});
  G.lay=best;M.desvio=0;
}
function meMueve(t,dt){M.pos.copy(G.base);M.yaw=G.yb;M.pitch=0;M.roll=0;M.speed=0;}
function meCamara(){return [meCam(),meMira()];}
function meDespues(t,dt){
  if(G.fase==='juega'){G.seg+=dt;var e=$('mjt');if(e)e.textContent=mmss(G.seg);}
  var vel=dt/.26;
  G.cartas.forEach(function(d){
    d.p.lerp(d.dst,Math.min(1,dt*5));d.g.position.copy(d.p);
    d.v=d.obj>d.v?Math.min(d.obj,d.v+vel):Math.max(d.obj,d.v-vel);
    var fx=d.v<.5?1-2*d.v:2*d.v-1,frente=d.v>=.5,ok=d.estado==='hecha',sobre=(G.hover===d||G.cur===d.k)&&d.estado==='oculta'&&G.fase==='juega',
      z=(sobre?1.06:1)*(ok&&!quieto?1+Math.sin(t/480+d.k)*.012:1),s=Math.max(.02,fx);
    d.back.visible=!frente;d.front.visible=frente;(frente?d.front:d.back).scale.set(d.w*s*z,d.h*z,1);
    d.ha.scale.set(d.w*1.55,d.h*2,1);d.ha.material.opacity=ok?.3:(d.estado==='vista'?.24:(sobre?.16:0));
    d.ha.material.color.setHex(ok?0x7ee8a2:(d.estado==='vista'?(d.tipo==='p'?0x5ab4ff:0xffb454):0x9cc8ff));if(ok)d.front.material.color.setHex(0xd6ffe4);
  });
  G.lineas.forEach(function(L){var a=L.a.p,b=L.b.p,arr=L.l.geometry.attributes.position.array;arr[0]=a.x;arr[1]=a.y;arr[2]=a.z;arr[3]=b.x;arr[4]=b.y;arr[5]=b.z;L.l.geometry.attributes.position.needsUpdate=true;
    L.t=Math.min(1,L.t+dt*1.8);L.l.material.opacity=L.op*L.t*(G.fase==='final'||G.fase==='fin'?1.25:1);});
  if(G.bloq>0){G.bloq-=dt;if(G.bloq<=0)meResuelve();}
  if(G.fase==='final'){G.espera-=dt;if(G.espera<=0)meFin(false);}
}
function meLinea(a,b,op,col){
  var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([a.p.x,a.p.y,a.p.z,b.p.x,b.p.y,b.p.z],3));
  var l=new T.Line(g,new T.LineBasicMaterial({color:col||0xbfe6ff,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));l.renderOrder=-1;M.scene.add(l);G.lineas.push({a:a,b:b,l:l,t:0,op:op||.8});
}
function meTextos(){
  var e=$('mjtwo');if(!e)return;
  if(!G.sel.length){e.innerHTML='<p class="cz-d"><span id="mjt">'+mmss(G.seg)+'</span>'+(G.ok?'Quedan '+pl(G.N-G.ok,'pareja','parejas')+'. ':'')+'Voltea dos cartas: una pregunta y su respuesta.'+(G.errores?' Errores: '+G.errores+'.':'')+'</p>';return;}
  e.innerHTML=G.sel.map(function(d){return '<div class="mj-c" style="--c:'+(d.tipo==='p'?'#5ab4ff':'#ffb454')+'"><small>'+meEti(d)+'</small>'+esc(d.txt)+'</div>';}).join('');
}
function meAviso(ok,txt){var e=$('czs');if(!e)return;e.className='cz-s mj-st'+(ok==null?'':(ok?' ok':' mal'));e.textContent=txt||'';}
function meVoltea(d){
  if(G.fase!=='juega'||!d||d.estado!=='oculta')return;
  if(G.sel.length===2){if(G.bloq>0&&!G.par){G.bloq=0;meResuelve();}else return;}   /* si no eran pareja, tocar otra las voltea ya */
  d.estado='vista';d.obj=1;G.sel.push(d);sfx('flip');buzz('light');meTextos();meAviso(null,'');
  if(G.sel.length===2){G.hechas++;G.par=G.sel[0].par===G.sel[1].par;G.bloq=G.par?.45:1.6;
    if(G.par)meAviso(true,'¡Pareja!');else meAviso(false,'No son pareja');}
}
function meResuelve(){
  var a=G.sel[0],b=G.sel[1];G.bloq=0;if(!a||!b){G.sel=[];return;}
  if(G.par){
    a.estado=b.estado='hecha';G.ok++;var antes=mult(G.combo);G.combo++;G.mejor=Math.max(G.mejor,G.combo);var mu=mult(G.combo),p=100*mu;G.puntos+=p;
    meLinea(a,b);flota(a.p.clone().add(b.p).multiplyScalar(.5),'+'+num(p));sfx(mu>antes?'combo':'link',mu>2?2:1);buzz('success');
    M.boom(a.p.clone(),1,0x7ee8a2,quieto?8:24);M.boom(b.p.clone(),1,0x7ee8a2,quieto?8:24);
    G.orden.push([a,b]);
    if(G.ok===G.N){
      G.fase='final';G.espera=quieto?.8:2;G.bono=Math.max(0,Math.round(G.N*70-G.errores*25-G.seg*1.2));G.puntos+=G.bono;
      for(var i=1;i<G.orden.length;i++)meLinea(G.orden[i-1][1],G.orden[i][0],.35,0xd9c8ff);   /* une las parejas: la constelación completa */
      setTimeout(function(){sfx('reveal');},250);meAviso(true,'¡Constelación completa!');
    }
  }else{a.estado=b.estado='oculta';a.obj=b.obj=0;G.errores++;if(G.combo>=3)sfx('comboLost');G.combo=0;}
  G.sel=[];G.par=false;marcador();meTextos();
}
function meBajo(x,y){var hit=null;G.cartas.forEach(function(d){var p=M.proyecta(d.p);if(p.z>1)return;if(Math.abs(p.x-x)<=d.px.w/2+4&&Math.abs(p.y-y)<=d.px.h/2+4)hit=d;});return hit;}
function meToca(x,y){if(G.fase!=='juega')return;var d=meBajo(x,y);if(d){G.cur=-1;meVoltea(d);}}
function meRaton(x,y){G.hover=G.fase==='juega'?meBajo(x,y):null;}
function meTecla(e){
  var k=e.key,L=G.lay;if(k==='Escape'){terminar();return true;}if(!L||G.fase!=='juega')return false;
  if(k.indexOf('Arrow')===0){if(G.cur<0)G.cur=0;else{var c=G.cur%L.cols,r=Math.floor(G.cur/L.cols);if(k==='ArrowRight')c++;if(k==='ArrowLeft')c--;if(k==='ArrowDown')r++;if(k==='ArrowUp')r--;G.cur=Math.min(G.cartas.length-1,lim(r,0,L.rows-1)*L.cols+lim(c,0,L.cols-1));}sfx('tap');return true;}
  if(k==='Enter'||k===' '){if(G.cur>=0)meVoltea(G.cartas[G.cur]);return true;}return false;
}
function meFin(dejo){
  var todo=!dejo&&G.ok===G.N;G.cartas.forEach(function(d){d.obj=1;});sfx(todo?'victory':'close');
  final(todo?(G.errores===0?'¡Memoria perfecta!':'¡Constelación completa!'):'Juego terminado',
    ['<span><b>'+G.ok+' de '+G.N+'</b> parejas</span>','<span><b>'+G.errores+'</b> '+(G.errores===1?'error':'errores')+'</span>','<span>Tiempo <b>'+mmss(G.seg)+'</b></span>'].concat(G.bono?['<span>Bono <b>+'+num(G.bono)+'</b></span>']:[]),
    todo?[]:G.P.filter(function(p,i){return !G.cartas.some(function(d){return d.par===i&&d.estado==='hecha';});}).map(function(p){return {q:p.q,a:p.a};}));
}
function meLimpia(){if(!G)return;G.cartas.forEach(function(d){tira(d.g);});G.lineas.forEach(function(L){tira(L.l);});G.cartas=[];G.lineas=[];}
ME.api={mueve:meMueve,camara:meCamara,despues:meDespues,dispara:nada,toca:meToca,arrastra:nada,raton:meRaton,tecla:meTecla,medidas:function(){meMedidas(false);},terminar:terminar,cierra:cierra,get fase(){return G?G.fase:'';}};

/* ---------- registro en el menú de juegos (juego3d.js) ---------- */
var POR_ID={carrera:CA,correo:CO,memorama:ME};
window.MiniJuegos3D=[CA,CO,ME].map(function(g){return {id:g.id,n:g.n,d:g.d,c:g.c,ic:g.ic,repaso:g.repaso,intro:g.intro};});
window.MiniJuegos3D.estado=function(){return G;};
})();
