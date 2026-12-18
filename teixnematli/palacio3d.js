/* Palacio 3D: pilota una nave espacial entre tus planetas.
   Celular: palanca izquierda para moverte, arrastra a la derecha para mirar, botones ▲▼ para subir y bajar, giroscopio opcional.
   Computadora: W A S D para moverte, Q/E para bajar/subir, arrastra para mirar, rueda para avanzar.
   Vibración (respuesta háptica) al apuntar, seleccionar, llegar a un planeta y al pasar cerca. */
(function(){
var X=function(){return window.TX;};
function tx(k){var t=X();return t?t[k]:null;}
function esc(s){return tx('esc')(s);}function toast(m){tx('toast')(m);}
function buzz(k){var f=tx('buzz');if(f)try{f(k);}catch(e){}}
function sfx(k){var f=tx('sfx');if(f)try{f(k);}catch(e){}}
var reduceMo=matchMedia('(prefers-reduced-motion: reduce)').matches;var P={open:false},ren,scene,cam,root,raf=0,items=[],lines=null,ray,ptr=new Map(),
  pos,vel,yaw=0,pitch=0,gyro=false,ori=null,gyroBase=null,scrOri=0,fov=70,picked=null,aimed=null,aimT=0,near=new Set(),
  fly=null,joy=null,keys={},up=0,t0=0,lastTap=0,lastTapId=null,hintT=0;

function css(){if(document.getElementById('p3css'))return;var s=document.createElement('style');s.id='p3css';s.textContent=
'#p3{position:fixed;inset:0;z-index:115;background:#02030a;touch-action:none;-webkit-user-select:none;user-select:none}#p3 canvas{display:block;width:100%;height:100%}'+
'#p3 .p3bar{position:absolute;top:calc(8px + env(safe-area-inset-top,0px));left:10px;right:10px;display:flex;gap:6px;align-items:center;pointer-events:none}'+
'#p3 .p3bar>*{pointer-events:auto}#p3 .p3t{flex:1;min-width:0;color:#dfe6f2;font:600 14px var(--f-body,system-ui);text-shadow:0 1px 4px #000;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'+
'#p3 button{height:36px;background:rgba(14,18,30,.66);color:#e8ecf6;border:1px solid rgba(255,255,255,.16);border-radius:12px;padding:0 12px;font:500 13px var(--f-body,system-ui);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}'+
'#p3 button.on{border-color:#9cc8ff;color:#9cc8ff;background:rgba(156,200,255,.14)}'+
'#p3 .p3card{position:absolute;left:12px;right:12px;top:calc(92px + env(safe-area-inset-top,0px));max-width:520px;margin:auto;background:rgba(10,13,22,.88);border:1px solid color-mix(in srgb,var(--nc,#9cc8ff) 50%,transparent);border-radius:16px;padding:14px 16px;color:#dfe6f2;font:14px/1.45 var(--f-body,system-ui);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 0 50px -20px var(--nc,#9cc8ff)}'+
'#p3 .p3card h3{margin:0 0 6px;font-size:17px;text-transform:none;letter-spacing:0}#p3 .p3card p{margin:0 0 10px;color:#b9c2d6;max-height:16vh;overflow:auto}#p3 .p3card .row{display:flex;gap:8px;flex-wrap:wrap}'+
'#p3 .p3card small{display:block;color:#8d97ad;font-size:11.5px;margin-top:6px}'+
'#p3 .p3nv{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid rgba(255,255,255,.1)}#p3 .p3nv:first-of-type{border-top:0}#p3 .p3nv img{width:96px;height:72px;object-fit:contain;flex:none;border-radius:10px;background:rgba(255,255,255,.04)}#p3 .p3nv>div{min-width:0}#p3 .p3nv b{font-size:15px}#p3 .p3nv small{margin:2px 0 8px}#p3 .p3uso{color:#8fe3a8;font-size:13px}#p3 .p3buy{border-color:rgba(255,213,138,.55);color:#ffd58a}#p3 .p3hang{max-height:calc(100% - 130px);overflow:auto;z-index:2}'+
'#p3 .p3hint{position:absolute;left:50%;top:24%;transform:translateX(-50%);width:min(340px,calc(100% - 40px));padding:12px 16px;border-radius:14px;background:rgba(10,13,22,.8);border:1px solid rgba(255,255,255,.14);text-align:center;color:#e6ebf5;font:13.5px/1.45 var(--f-body,system-ui);pointer-events:none;transition:opacity .6s}'+
'#p3 .p3hud{position:absolute;left:50%;top:calc(56px + env(safe-area-inset-top,0px));transform:translateX(-50%);display:flex;gap:8px;pointer-events:none;font:600 11px var(--f-mono,monospace);letter-spacing:.06em;color:#bfe0ff;text-shadow:0 0 8px rgba(120,190,255,.6)}#p3 .p3hud span{padding:4px 10px;border-radius:999px;background:rgba(10,14,24,.55);border:1px solid rgba(156,200,255,.25);max-width:60vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'+
'#p3 .p3aim{position:absolute;left:50%;top:50%;width:16px;height:16px;margin:-8px;border:1.5px solid rgba(255,255,255,.4);border-radius:50%;pointer-events:none;transition:width .15s,height .15s,margin .15s,border-color .15s}'+
'#p3 .p3aim.on{width:28px;height:28px;margin:-14px;border-color:#9cc8ff}'+
'#p3 .p3joy{position:absolute;left:calc(22px + env(safe-area-inset-left,0px));bottom:calc(26px + env(safe-area-inset-bottom,0px));width:116px;height:116px;border-radius:50%;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);touch-action:none}'+
'#p3 .p3joy i{position:absolute;left:50%;top:50%;width:50px;height:50px;margin:-25px;border-radius:50%;background:rgba(156,200,255,.3);border:1px solid rgba(156,200,255,.6);transition:transform .08s}'+
'#p3 .p3play{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(34px + env(safe-area-inset-bottom,0px));height:48px;padding:0 22px 0 18px;border-radius:24px;display:flex;align-items:center;gap:8px;font:600 15px var(--f-body,system-ui);background:#e8ecf6;color:#0a0d16;border-color:transparent;box-shadow:0 6px 24px rgba(0,0,0,.45)}#p3 .p3play[hidden]{display:none}#p3 .p3play:active{transform:translateX(-50%) scale(.96)}'+
'#p3 .p3fire{position:absolute;right:calc(18px + env(safe-area-inset-right,0px));bottom:calc(196px + env(safe-area-inset-bottom,0px));width:66px;height:66px;padding:0;border-radius:50%;background:radial-gradient(circle at 40% 35%,#ff9a8a,#d8392b);border:2px solid rgba(255,200,190,.6);color:#fff;font:700 11px var(--f-body,system-ui);box-shadow:0 0 24px rgba(255,90,70,.5);touch-action:none}#p3 .p3fire:active{transform:scale(.94)}'+
'#p3 .p3thr{position:absolute;right:calc(22px + env(safe-area-inset-right,0px));bottom:calc(30px + env(safe-area-inset-bottom,0px));width:54px;height:150px;border-radius:27px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.16);overflow:hidden;touch-action:none}#p3 .p3thr i{position:absolute;left:0;right:0;bottom:0;background:linear-gradient(0deg,rgba(156,200,255,.45),rgba(240,212,154,.55))}#p3 .p3thr b{position:absolute;left:6px;right:6px;height:28px;border-radius:14px;background:#e8ecf6;box-shadow:0 2px 10px rgba(0,0,0,.4)}#p3 .p3thr span{position:absolute;left:0;right:0;top:8px;text-align:center;font:600 9px var(--f-body,system-ui);letter-spacing:.06em;text-transform:uppercase;color:rgba(255,255,255,.7);pointer-events:none}'+

'@media (hover:hover) and (pointer:fine){#p3 .p3joy,#p3 .p3thr,#p3 .p3fire{display:none}#p3 .p3card{top:auto;bottom:24px}#p3.sel .p3play{display:none}}'+
'@media (orientation:landscape) and (pointer:coarse){#p3 .p3card{left:calc(150px + env(safe-area-inset-left,0px));right:calc(100px + env(safe-area-inset-right,0px))}}';
document.head.appendChild(s);}

function loadThree(){return new Promise(function(ok,no){if(window.THREE)return ok();var s=document.createElement('script');s.src='three.min.js';s.onload=function(){ok();};s.onerror=no;document.head.appendChild(s);});}
function hsh(str){var h=7;for(var i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))|0;return Math.abs(h)||7;}
function rnd(s){return function(){s=(s*1103515245+12345)&0x7fffffff;return s/0x7fffffff;};}
function cTex(c){var t=new THREE.CanvasTexture(c);if(THREE.SRGBColorSpace)t.colorSpace=THREE.SRGBColorSpace;return t;}

/* imagen del planeta: la ilustración si existe, si no se dibuja con el motor 2D de la app */
var texCache=new Map();
function planetTex(n){
  var sk=tx('skinOf')?tx('skinOf')(n):null;
  var key=sk?'sk:'+sk.id:'n:'+n.id;if(texCache.has(key))return texCache.get(key);
  var c=document.createElement('canvas'),S=384,g;
  if(sk&&sk.img&&sk.img.complete){var k=(S*.2)/sk.r;c.width=c.height=S;g=c.getContext('2d');g.drawImage(sk.img,S/2-sk.cx*k,S/2-sk.cy*k,sk.w*k,sk.h*k);}
  else{c.width=c.height=S;g=c.getContext('2d');var d=tx('drawBodyOn');if(d)d(g,n,S/2,S/2,S*.2);else{var gr=g.createRadialGradient(S*.4,S*.4,4,S/2,S/2,S*.3);gr.addColorStop(0,'#fff');gr.addColorStop(1,tx('colorOf')(n.color).c);g.fillStyle=gr;g.beginPath();g.arc(S/2,S/2,S*.3,0,7);g.fill();}}
  var t=cTex(c);texCache.set(key,t);return t;
}
var glowTex=null;
function glow(){if(glowTex)return glowTex;var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d'),gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(.25,'rgba(255,255,255,.35)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,128,128);glowTex=cTex(c);return glowTex;}
function label(txt){var c=document.createElement('canvas'),g=c.getContext('2d'),f='600 40px system-ui,sans-serif';g.font=f;var w=Math.min(900,Math.ceil(g.measureText(txt).width)+44);c.width=w;c.height=64;g.font=f;
  g.fillStyle='rgba(8,10,20,.6)';g.beginPath();if(g.roundRect)g.roundRect(0,4,w,56,28);else g.rect(0,4,w,56);g.fill();g.fillStyle='#eef2fb';g.textBaseline='middle';g.textAlign='center';g.fillText(txt,w/2,34);
  var s=new THREE.Sprite(new THREE.SpriteMaterial({map:cTex(c),depthTest:false,depthWrite:false,transparent:true}));s.scale.set(w/64*.9,.9,1);s.renderOrder=5;return s;}
function nebula(col,seed){var c=document.createElement('canvas');c.width=c.height=256;var g=c.getContext('2d'),r=rnd(seed);
  for(var i=0;i<14;i++){var x=70+r()*116,y=70+r()*116,rr=Math.min(30+r()*70,x-4,252-x,y-4,252-y),gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,col.replace('A','0.10'));gr.addColorStop(1,col.replace('A','0'));g.fillStyle=gr;g.fillRect(0,0,256,256);}
  var s=new THREE.Sprite(new THREE.SpriteMaterial({map:cTex(c),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));return s;}

/* ---------- escena: un espacio abierto con la forma de tu mapa ---------- */
function build(){
  scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x03040c,.0028);root=new THREE.Group();scene.add(root);
  var sv=[],r=rnd(99);for(var i=0;i<2600;i++){var u=r()*2-1,a=r()*6.283,s=Math.sqrt(1-u*u),R=1800+r()*400;sv.push(s*Math.cos(a)*R,u*R,s*Math.sin(a)*R);}
  var sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.Float32BufferAttribute(sv,3));
  var stars=new THREE.Points(sg,new THREE.PointsMaterial({color:0xcfd8ff,size:1.4,sizeAttenuation:false,fog:false}));scene.add(stars);
  [['rgba(110,90,255,A)',-900,200,-1300],['rgba(60,150,255,A)',1200,-150,-600],['rgba(255,90,170,A)',300,500,1400]].forEach(function(nb,i){var s=nebula(nb[0],i*7+3);s.position.set(nb[1],nb[2],nb[3]);s.scale.set(1500,1500,1);s.material.fog=false;scene.add(s);});
  var subj=tx('subj'),sel=tx('sel'),byId=tx('byId'),edges=tx('edges'),colorOf=tx('colorOf');var ns=subj.notes;
  var mx=1e9,Mx=-1e9,my=1e9,My=-1e9;ns.forEach(function(n){mx=Math.min(mx,n.x);Mx=Math.max(Mx,n.x);my=Math.min(my,n.y);My=Math.max(My,n.y);});
  var cx=(mx+Mx)/2,cy=(my+My)/2,span=Math.max(Mx-mx,My-my,300),K=Math.max(.4,Math.min(.75,(70+ns.length*12)/span));
  ns.forEach(function(n){
    var h=hsh(n.id),hy=((h%1000)/1000-.5)*60+((n._nb?n._nb.size:0)*3),p=new THREE.Vector3((n.x-cx)*K,hy,(n.y-cy)*K);
    var col=colorOf(n.color).c,sz=Math.max(1.6,Math.min(5.5,(n._r||12)/6.5));
    var g=new THREE.Sprite(new THREE.SpriteMaterial({map:glow(),color:new THREE.Color(col),transparent:true,opacity:.5,depthWrite:false,blending:THREE.AdditiveBlending}));g.scale.setScalar(sz*3.2);g.position.copy(p);root.add(g);
    var m=new THREE.Sprite(new THREE.SpriteMaterial({map:planetTex(n),transparent:true,depthWrite:false}));m.scale.setScalar(sz*5);m.position.copy(p);m.userData={n:n,sz:sz,glow:g,base:p.clone(),bob:(h%628)/100};root.add(m);
    var l=label(n.t.length>34?n.t.slice(0,33)+'…':n.t);l.position.copy(p).add(new THREE.Vector3(0,-sz*1.15-.6,0));root.add(l);m.userData.label=l;
    items.push(m);
  });
  var lv=[],lc=[],idx=new Map();items.forEach(function(m){idx.set(m.userData.n.id,m);});
  edges.forEach(function(e){var a=idx.get(e[0].id),b=idx.get(e[1].id);if(!a||!b)return;var A=a.position,B=b.position,ca=new THREE.Color(colorOf(e[0].color).c),cb=new THREE.Color(colorOf(e[1].color).c);
    for(var i=0;i<12;i++){var t0=i/12,t1=(i+1)/12,s0=Math.sin(t0*Math.PI)*1.6,s1=Math.sin(t1*Math.PI)*1.6;lv.push(A.x+(B.x-A.x)*t0,A.y+(B.y-A.y)*t0+s0,A.z+(B.z-A.z)*t0,A.x+(B.x-A.x)*t1,A.y+(B.y-A.y)*t1+s1,A.z+(B.z-A.z)*t1);
      var c0=ca.clone().lerp(cb,t0),c1=ca.clone().lerp(cb,t1);lc.push(c0.r,c0.g,c0.b,c1.r,c1.g,c1.b);}});
  var lg=new THREE.BufferGeometry();lg.setAttribute('position',new THREE.Float32BufferAttribute(lv,3));lg.setAttribute('color',new THREE.Float32BufferAttribute(lc,3));
  lines=new THREE.LineSegments(lg,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.42,depthWrite:false}));root.add(lines);
  scene.add(new THREE.AmbientLight(0x6070a0,1.1));var sun=new THREE.DirectionalLight(0xfff2e0,2.2);sun.position.set(-1,1.4,1);scene.add(sun);var rim=new THREE.DirectionalLight(0x7fa8ff,1.2);rim.position.set(1,-.4,-1);scene.add(rim);
  ship=null;naveSel='';ponNave(naveId());
  asts=[];bolts=[];booms=[];kills=0;var am=new THREE.MeshStandardMaterial({color:0x8a7f74,roughness:.95,metalness:.05,flatShading:true}),ar=rnd(7);
  for(var ai=0;ai<46;ai++){var ag=new THREE.IcosahedronGeometry(1,0),pa=ag.attributes.position;for(var vi=0;vi<pa.count;vi++){var k2=.75+ar()*.5;pa.setXYZ(vi,pa.getX(vi)*k2,pa.getY(vi)*k2,pa.getZ(vi)*k2);}ag.computeVertexNormals();
    var a3=new THREE.Mesh(ag,am),sc=.8+ar()*2.2;a3.scale.setScalar(sc);a3.position.set((ar()-.5)*span*K*1.4,(ar()-.5)*70,(ar()-.5)*span*K*1.4);a3.userData={r:sc*1.1,rx:(ar()-.5)*.6,ry:(ar()-.5)*.6};scene.add(a3);asts.push(a3);}

  var tg=new THREE.BufferGeometry();tg.setAttribute('position',new THREE.Float32BufferAttribute(new Array(120).fill(0),3));trail=new THREE.Line(tg,new THREE.LineBasicMaterial({color:0x9cc8ff,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(trail);trailPts=[];
  var first=(sel&&byId.get(sel))||ns.reduce(function(a,b){return ((b._nb?b._nb.size:0)>(a._nb?a._nb.size:0))?b:a;});
  var fm=idx.get(first.id),tp=fm?fm.position:new THREE.Vector3();
  pos=new THREE.Vector3(tp.x,tp.y+4,tp.z+Math.max(55,span*K*.45));vel=new THREE.Vector3();speed=0;roll=0;camOff={y:0,p:0};camPos=null;
  lookAt(tp);
}
/* ---------- nave espacial ---------- */
var J=null,camQ=null,camMix=0,vOff=0,desvio=0,miraD=70;   /* J: minijuego activo (juego3d.js) */
var throttle=0,asts=[],bolts=[],booms=[],firing=false,fireT=0,kills=0,ship=null,flame=[],trail=null,trailPts=[],roll=0,speed=0,camOff={y:0,p:0},camPos=null,bumpT=0,aimKeepT=0,aimBuzzT=0,aimBuzzM=null,thrBuzzT=0,bumped=new Set(),thrustOn=false;
/* reflejos metálicos tornasol para la nave (se crea una sola vez) */
var shipEnv=null;
function envTex(){if(shipEnv)return shipEnv;var c=document.createElement('canvas');c.width=256;c.height=128;var g=c.getContext('2d'),gr=g.createLinearGradient(0,0,0,128);
  gr.addColorStop(0,'#6f7fa8');gr.addColorStop(.3,'#3b4666');gr.addColorStop(.46,'#b88a52');gr.addColorStop(.57,'#5a3d9c');gr.addColorStop(.75,'#11465a');gr.addColorStop(1,'#03050b');g.fillStyle=gr;g.fillRect(0,0,256,128);
  [[40,26,'rgba(235,240,255,.75)',20],[150,20,'rgba(140,225,245,.5)',26],[210,66,'rgba(255,180,110,.45)',32],[90,82,'rgba(170,110,255,.5)',30]].forEach(function(b){var r=g.createRadialGradient(b[0],b[1],0,b[0],b[1],b[3]);r.addColorStop(0,b[2]);r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,256,128);});
  shipEnv=cTex(c);shipEnv.mapping=THREE.EquirectangularReflectionMapping;return shipEnv;}
/* cuchilla curva: tubo aplanado que se afila hacia la punta */
function blade(pts,w0,th0,sharp){
  var cv=new THREE.CatmullRomCurve3(pts.map(function(p){return new THREE.Vector3(p[0],p[1],p[2]);})),N=30,M=10,pos=[],idx=[],up=new THREE.Vector3(0,1,0),T=new THREE.Vector3(),sd=new THREE.Vector3(),nm=new THREE.Vector3(),P=new THREE.Vector3();
  for(var i=0;i<=N;i++){var t=i/N;cv.getPoint(t,P);cv.getTangent(t,T);sd.crossVectors(up,T);if(sd.lengthSq()<1e-4)sd.set(1,0,0);sd.normalize();nm.crossVectors(T,sd).normalize();
    var k=Math.pow(1-t,sharp||.75)*(.55+.45*Math.sin(Math.min(1,t*2.4+.25)*Math.PI/2)),w=w0*k+.004,th=th0*(.35+.65*k)*(1-t*.6)+.003;
    for(var j=0;j<M;j++){var a=j/M*Math.PI*2,cx=Math.cos(a)*w,cy=Math.sin(a)*th;pos.push(P.x+sd.x*cx+nm.x*cy,P.y+sd.y*cx+nm.y*cy,P.z+sd.z*cx+nm.z*cy);}}
  for(i=0;i<N;i++)for(j=0;j<M;j++){var a0=i*M+j,a1=i*M+(j+1)%M,b0=a0+M,b1=a1+M;idx.push(a0,b0,a1,a1,b0,b1);}
  var geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals();geo.userData.curve=cv;return geo;
}
function makeShip(accent){
  var g=new THREE.Group(),env=envTex(),
    hull=new THREE.MeshStandardMaterial({color:0x8f8aa0,metalness:.9,roughness:.36,envMap:env,envMapIntensity:1.15,side:THREE.DoubleSide}),
    bronze=new THREE.MeshStandardMaterial({color:0x9c8366,metalness:.9,roughness:.38,envMap:env,envMapIntensity:1.1,side:THREE.DoubleSide}),
    dark=new THREE.MeshStandardMaterial({color:0x23263a,metalness:.85,roughness:.45,envMap:env,envMapIntensity:.7}),
    cyan=new THREE.MeshStandardMaterial({color:0x7fe9f2,emissive:0x35d6e6,emissiveIntensity:1.6,metalness:.1,roughness:.2}),
    gem=new THREE.MeshStandardMaterial({color:0x7a4cff,emissive:0x5a2cff,emissiveIntensity:.95,metalness:.2,roughness:.1,envMap:env}),
    S=function(geo,mat,x,y,z,sx,sy,sz){var m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(sx)m.scale.set(sx,sy,sz);g.add(m);return m;},
    sph=new THREE.SphereGeometry(1,22,16),spr=function(col,x,y,z,sc,op){var s=new THREE.Sprite(new THREE.SpriteMaterial({map:glow(),color:col,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,opacity:op||1}));s.position.set(x,y,z);s.scale.setScalar(sc);g.add(s);return s;};
  /* casco orgánico y cabeza */
  var prof=[[0,-2.35],[.07,-2.1],[.2,-1.55],[.33,-.8],[.4,-.05],[.37,.65],[.27,1.2],[.16,1.5],[0,1.55]].map(function(p){return new THREE.Vector2(p[0],p[1]);});
  var body=new THREE.Mesh(new THREE.LatheGeometry(prof,30),hull);body.rotation.x=Math.PI/2;body.scale.set(1.2,1,.68);g.add(body);
  S(sph,dark,0,.13,-.15,.24,.17,1.25);                       /* lomo */
  S(sph,hull,0,.24,-1.0,.13,.1,.5);                          /* cabina */
  S(sph,dark,0,-.1,-1.75,.17,.12,.42);                       /* mandíbula */
  [-1,1].forEach(function(sd){S(sph,cyan,sd*.085,-.03,-2.02,.035,.022,.07);});   /* ojos */
  /* gema y turbina del lomo */
  S(sph,gem,0,.27,-.35,.12,.07,.2);var gr=S(new THREE.TorusGeometry(.17,.03,8,24),hull,0,.25,-.35,1,1.6,1);gr.rotation.x=Math.PI/2;
  var tb=S(new THREE.TorusGeometry(.16,.04,8,24),hull,0,.26,.4);tb.rotation.x=Math.PI/2;S(sph,cyan,0,.25,.4,.11,.03,.11);
  spr(0x8a5cff,0,.3,-.35,.75,.55);
  /* espina dorsal y colmillos */
  g.add(new THREE.Mesh(blade([[0,.2,.3],[0,.42,.7],[0,.7,1.05],[0,1.0,1.3]],.045,.09,.9),hull));
  var parts=[
    {p:[[.26,.02,-.55],[.7,.04,-1.05],[.86,.08,-1.85],[.6,.12,-2.55],[.36,.14,-2.95]],w:.2,t:.06},      /* cuernos delanteros */
    {p:[[.3,.1,-.25],[1.0,.2,-.45],[1.75,.34,-.1],[2.2,.5,.65],[2.3,.62,1.35]],w:.26,t:.06},           /* alas altas */
    {p:[[.32,-.02,.35],[1.05,-.1,.6],[1.6,-.2,1.3],[1.62,-.3,2.1],[1.3,-.38,2.75]],w:.24,t:.06},        /* guadañas traseras */
    {p:[[.25,-.12,.0],[.62,-.36,.15],[.95,-.55,.7],[1.02,-.66,1.4]],w:.13,t:.045},                      /* aletas bajas */
    {p:[[.1,-.14,-1.55],[.2,-.24,-2.05],[.17,-.28,-2.6]],w:.03,t:.03,s:1}                               /* colmillos */
  ];
  parts.forEach(function(q,qi){[-1,1].forEach(function(sd){
    var geo=blade(q.p.map(function(p){return [p[0]*sd,p[1],p[2]];}),q.w,q.t,q.s);g.add(new THREE.Mesh(geo,(qi===0||qi===3)?bronze:hull));
    if(qi===1||qi===2){var cv=geo.userData.curve,P=new THREE.Vector3(),T=new THREE.Vector3();[.3,.48].forEach(function(t){cv.getPoint(t,P);cv.getTangent(t,T);var l=S(sph,cyan,P.x,P.y+.055,P.z,.028,.014,.11);l.lookAt(P.clone().add(T).add(g.position));});}
  });});
  /* lentes laterales y anillos flotantes */
  var rings=[];
  [-1,1].forEach(function(sd){
    [[-.45,.2],[.2,.17]].forEach(function(l){var rim=S(new THREE.TorusGeometry(l[1],.035,8,22),hull,sd*.4,-.02,l[0]);rim.rotation.y=Math.PI/2;S(sph,cyan,sd*.39,-.02,l[0],.03,l[1]*.8,l[1]*.8);});
    [[.95,.3],[1.28,.24],[1.58,.17]].forEach(function(r,i){
      var o=new THREE.Group();o.position.set(sd*r[0],-.2-i*.03,-.05+i*.12);o.rotation.y=Math.PI/2;o.rotation.x=sd*.12;
      o.add(new THREE.Mesh(new THREE.TorusGeometry(r[1],r[1]*.2,10,28),hull));o.add(new THREE.Mesh(new THREE.TorusGeometry(r[1]*.72,r[1]*.05,6,24,Math.PI*1.5),cyan));
      o.userData.sp=(i%2?-1:1)*sd*(.5+i*.25);g.add(o);rings.push(o);});
    /* motores */
    var eng=S(new THREE.CylinderGeometry(.12,.17,.55,16),dark,sd*.27,-.05,1.3);S(sph,hull,sd*.27,.03,1.1,.17,.11,.42);eng.rotation.x=Math.PI/2;
    var noz=S(new THREE.TorusGeometry(.11,.025,8,20),cyan,sd*.27,-.05,1.58);
    flame.push(spr(0x8fd8ff,sd*.27,-.05,1.8,.6));
  });
  var core=spr(0x9a7bff,0,0,1.75,.8,.6);flame.push(core);
  g.userData.rings=rings;
  g.scale.setScalar(.36);return g;
}
/* ---------- hangar: naves para elegir ---------- */
var naveSel='',pruebaFin=0,golpe=false;
function naves(){var l=[{id:'alien',n:'Nave alienígena',d:'La nave con la que empiezas. Incluida.',img:'naves/alien.webp',disparo:{color:0xff7a6b,x:.45,y:0},crear:function(){flame=[];var g=makeShip();g.userData.flame=flame;return g;}}],x=window.TXNaves||{};Object.keys(x).forEach(function(k){l.push(x[k]);});return l;}
function naveDe(id){return naves().filter(function(n){return n.id===id;})[0]||naves()[0];}
function naveTuya(id){var t=tx('tienda');return id==='alien'||!!(t&&t.has(id));}
function naveId(){var S=tx('S'),id=S&&S.nave;return id&&naveTuya(id)?naveDe(id).id:'alien';}
function ponNave(id){
  var d=naveDe(id);if(naveSel===d.id&&ship)return;
  if(ship){scene.remove(ship);ship.traverse(function(o){if(o.geometry&&!o.isSprite)o.geometry.dispose();if(o.material)o.material.dispose();});}
  ship=d.crear({cTex:cTex,glow:glow});ship.userData.disparo=d.disparo;flame=ship.userData.flame||[];scene.add(ship);naveSel=d.id;if(pos)ship.position.copy(pos);
}
function usaNave(id,prueba){
  if(!prueba&&!naveTuya(id))return;var S=tx('S'),sv=tx('save');ponNave(id);pruebaFin=prueba?performance.now()+120000:0;
  if(!prueba&&S){S.nave=id;if(sv)sv();}
  if(ship&&pos)boom(pos.clone(),.7);sfx('good');buzz('success');hangar(false);
  toast(prueba?'Pruebas «'+naveDe(id).n+'» durante 2 minutos.':'Ahora vuelas en «'+naveDe(id).n+'».');
}
function hangar(on){
  var c=document.getElementById('p3hang');if(!c)return;if(on==null)on=c.hidden;c.hidden=!on;var bt=document.getElementById('p3nave');if(bt){bt.classList.toggle('on',on);bt.setAttribute('aria-expanded',String(on));}
  if(!on){marcaSel(!!picked);return;}show(null);marcaSel(true);var ht=document.getElementById('p3hint');if(ht)ht.style.opacity=0;
  var P2=window.TXPAY,can=!!(P2&&P2.ok),F=(tx('tienda')||{}).frag,ads=!!(F&&P2&&P2.ads);
  c.innerHTML='<h3>Elige tu nave</h3>'+naves().map(function(n){var mia=naveTuya(n.id),usa=naveSel===n.id&&!pruebaFin,pr=(P2&&P2.prices&&P2.prices[n.id])||'';
    return '<div class="p3nv"><img alt="" src="'+n.img+'" width="96" height="72"><div><b>'+esc(n.n)+'</b><small>'+esc(n.d)+'</small><div class="row">'+(usa?'<span class="p3uso">La estás usando</span>':(mia?'<button type="button" data-usa="'+n.id+'">Usar</button>':'<button type="button" data-prueba="'+n.id+'">Probar 2 min</button>'+(can?(P2.listo&&!pr?'<span class="p3uso">Muy pronto a la venta</span>':'<button type="button" class="p3buy" data-compra="'+n.id+'">Comprar'+(pr?' · '+esc(pr):'')+'</button>'):'')+(ads?'<button type="button" class="p3buy" data-frag="'+n.id+'"'+(F.hoy()?'':' disabled')+'>'+F.txt(n.id)+' ('+F.n(n.id)+' de '+F.meta(n.id)+')</button>':'')))+'</div></div></div>';}).join('')+(ads?'<small>Al ver un anuncio, Google recibe datos de tu dispositivo, como tu dirección IP y el ID de publicidad.</small>':(can?'':'<small>Las naves se desbloquean desde la app de Android.</small>'));
  sfx('tap');
}
function hangarClic(e){var b=e.target.closest('button');if(!b)return;
  if(b.dataset.usa)usaNave(b.dataset.usa);else if(b.dataset.prueba)usaNave(b.dataset.prueba,true);
  else if(b.dataset.frag){var fi=b.dataset.frag,F=tx('tienda').frag;b.disabled=true;b.textContent='Cargando anuncio…';F.ver(fi).then(function(r){F.aviso(fi,r);if(!P.open)return;if(r==='listo')usaNave(fi);else hangar(true);});}
  else if(b.dataset.compra){var id=b.dataset.compra,P2=window.TXPAY;if(!P2||!P2.ok)return;b.disabled=true;P2.buy(id).then(function(r){if(!P.open)return;if(r==='ok'&&naveTuya(id))usaNave(id);else{toast(r==='pendiente'?'Tu pago está pendiente. La nave se desbloquea en cuanto se confirme.':'No se completó la compra.');hangar(true);}});}}
function setThr(v){var o=throttle;throttle=Math.max(0,Math.min(1,v));var f=document.getElementById('p3thrF'),k=document.getElementById('p3thrK'),t=document.getElementById('p3thr');if(f)f.style.height=Math.round(throttle*100)+'%';if(k)k.style.bottom='calc((100% - 40px) * '+throttle.toFixed(3)+' + 6px)';if(t)t.setAttribute('aria-valuenow',String(Math.round(throttle*100)));if(Math.floor(o*4)!==Math.floor(throttle*4))buzz('light');}
function fire(){if(!ship)return;if(J){J.dispara();return;}golpe=true;var dz=ship.userData.disparo||{color:0xff7a6b,x:.45,y:0},f=fwd(yaw,pitch),rt=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));[-1,1].forEach(function(sd){var b=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,1.6,6),new THREE.MeshBasicMaterial({color:dz.color,transparent:true,opacity:.95,blending:THREE.AdditiveBlending,depthWrite:false}));b.position.copy(pos).addScaledVector(rt,sd*dz.x).addScaledVector(f,1);b.position.y+=dz.y;b.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),f);b.userData={v:f.clone().multiplyScalar(160+Math.max(0,speed)),life:1.4};scene.add(b);bolts.push(b);});sfx('laser');buzz('light');}
function boom(p,size,color,cuantas){var n=cuantas||24,pv=[],vel2=[];for(var i=0;i<n;i++){pv.push(p.x,p.y,p.z);vel2.push(new THREE.Vector3(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize().multiplyScalar(4+Math.random()*8*size));}var gm=new THREE.BufferGeometry();gm.setAttribute('position',new THREE.Float32BufferAttribute(pv,3));var pt=new THREE.Points(gm,new THREE.PointsMaterial({color:color||0xffc27a,size:color?.62:.5,transparent:true,opacity:1,blending:THREE.AdditiveBlending,depthWrite:false}));pt.userData={v:vel2,life:1};scene.add(pt);booms.push(pt);}
function proyecta(v){var q=v.clone().project(cam);return {x:(q.x+1)/2*innerWidth,y:(1-q.y)/2*innerHeight,z:q.z};}
function fwd(y,p){return new THREE.Vector3(-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p));}
function lookAt(p){var d=p.clone().sub(pos);yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))*.6;}

/* ---------- giroscopio: inclina el teléfono para pilotar ---------- */
function onOri(e){if(e.beta==null)return;ori={a:e.alpha||0,b:e.beta,g:e.gamma||0};if(!gyroBase)gyroBase={b:ori.b,g:ori.g};}
function setGyro(on){
  if(!on){gyro=false;ori=null;gyroBase=null;window.removeEventListener('deviceorientation',onOri);btn();return;}
  gyro=true;gyroBase=null;window.addEventListener('deviceorientation',onOri);btn();buzz('light');toast('Inclina el teléfono a los lados para girar y hacia ti o hacia afuera para subir y bajar.');
  setTimeout(function(){if(gyro&&!ori){gyro=false;btn();toast('Este dispositivo no tiene giroscopio: usa la palanca.');}},1500);
}
function btn(){var b=document.getElementById('p3gyro');if(b){b.classList.toggle('on',gyro);b.setAttribute('aria-pressed',String(gyro));}}
function tilt(){if(!gyro||!ori||!gyroBase)return [0,0];var ang=(screen.orientation&&screen.orientation.angle)||window.orientation||0,db=ori.b-gyroBase.b,dg=ori.g-gyroBase.g,tx2,ty2;
  if(Math.abs(ang)===90){tx2=(ang===90?-db:db);ty2=(ang===90?dg:-dg);}else{tx2=dg;ty2=db;}
  function dz(v){var a=Math.abs(v);return a<4?0:Math.sign(v)*Math.min(1,(a-4)/26);}return [dz(tx2),dz(ty2)];}

/* ---------- tocar planetas ---------- */
function pick(x,y){var r=ren.domElement.getBoundingClientRect(),v=new THREE.Vector2((x-r.left)/r.width*2-1,-(y-r.top)/r.height*2+1);ray.setFromCamera(v,cam);var h=ray.intersectObjects(items,false);return h.length?h[0].object:null;}
function marcaSel(v){var w=document.getElementById('p3');if(w)w.classList.toggle('sel',v);}   /* en computadora la ficha va abajo: ahí se esconde «Jugar» */
function summary(n){var b=String(n.body||'').split('\n').filter(function(l){return l.indexOf('::')<0;}).join(' ').replace(/\[\[([^\]|]*)(\|([^\]]*))?\]\]/g,function(m,a,c,d){return d||a;}).replace(/[#*_`]/g,'').replace(/\s+/g,' ').trim();return b.length>300?b.slice(0,299)+'…':b;}
function show(m){
  picked=m;marcaSel(!!m);items.forEach(function(o){var on=!m||o===m||(m.userData.n._nb&&m.userData.n._nb.has(o.userData.n.id));o.material.opacity=on?1:.3;o.userData.glow.material.opacity=on?.5:.12;});
  var c=document.getElementById('p3card');if(!m){c.hidden=true;return;}var hg=document.getElementById('p3hang');if(hg&&!hg.hidden)hangar(false);
  var n=m.userData.n,col=tx('colorOf')(n.color).c;c.style.setProperty('--nc',col);c.hidden=false;var ht=document.getElementById('p3hint');if(ht)ht.style.opacity=0;
  c.innerHTML='<h3>'+esc(n.t)+'</h3><p>'+esc(summary(n)||'Nota vacía.')+'</p><div class="row"><button type="button" id="p3go">Piloto automático</button><button type="button" id="p3read">Leer</button><button type="button" id="p3open">Abrir nota</button></div><small>Toca otra vez el planeta para abrir la nota</small>';
  document.getElementById('p3go').onclick=function(){flyTo(m);};
  document.getElementById('p3open').onclick=function(){var id=n.id;close();tx('selectNote')(id,true);};
  document.getElementById('p3read').onclick=function(){var sp=tx('speakNote'),st=tx('vozStop'),vz=tx('voz');if(vz&&vz.on){st&&st();return;}if(sp)sp(n,'p3');};
  buzz('light');sfx('tap');
}
function flyTo(m){fly={m:m};buzz('light');toast('Piloto automático hacia «'+m.userData.n.t+'».');}
function pDown(e){if(e.target!==ren.domElement)return;ptr.set(e.pointerId,{x:e.clientX,y:e.clientY,sx:e.clientX,sy:e.clientY,t:performance.now()});try{ren.domElement.setPointerCapture(e.pointerId);}catch(x){}}
function pMove(e){if(J&&e.pointerType==='mouse'){J.raton(e.clientX,e.clientY);}var p=ptr.get(e.pointerId);if(!p)return;
  if(J){if(e.pointerType!=='mouse')J.arrastra(e.clientX-p.x,e.clientY-p.y);p.x=e.clientX;p.y=e.clientY;return;}
  if(ptr.size===2){var a=Array.from(ptr.values()),d0=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);p.x=e.clientX;p.y=e.clientY;var d1=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);fov=Math.max(40,Math.min(95,fov*d0/Math.max(1,d1)));return;}
  var k=.006;camOff.y-=(e.clientX-p.x)*k;camOff.p=Math.max(-1.1,Math.min(1.1,camOff.p+(e.clientY-p.y)*k));p.x=e.clientX;p.y=e.clientY;}
function pUp(e){var p=ptr.get(e.pointerId);ptr.delete(e.pointerId);if(!p)return;
  if(J){if(Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<12&&performance.now()-p.t<450)J.toca(e.clientX,e.clientY,e.pointerType==='mouse');return;}
  if(Math.hypot(e.clientX-p.sx,e.clientY-p.sy)<10&&performance.now()-p.t<400){var m=pick(e.clientX,e.clientY);if(!m){show(null);return;}
    if(picked===m&&lastTapId===m&&performance.now()-lastTap<3000){var id=m.userData.n.id;buzz('heavy');close();tx('selectNote')(id,true);return;}
    lastTap=performance.now();lastTapId=m;show(m);}}
function wheel(e){e.preventDefault();if(J)return;speed=Math.max(-6,Math.min(30,speed-e.deltaY*.03));fly=null;}
function joyDown(e){e.stopPropagation();var el=e.currentTarget,r=el.getBoundingClientRect();joy={id:e.pointerId,cx:r.left+r.width/2,cy:r.top+r.height/2,dx:0,dy:0,el:el};try{el.setPointerCapture(e.pointerId);}catch(x){}joyMove(e);buzz('light');fly=null;}
function joyMove(e){if(!joy||e.pointerId!==joy.id)return;var dx=e.clientX-joy.cx,dy=e.clientY-joy.cy,l=Math.hypot(dx,dy),mx=44;if(l>mx){dx*=mx/l;dy*=mx/l;}joy.dx=dx/mx;joy.dy=dy/mx;joy.el.firstChild.style.transform='translate('+dx+'px,'+dy+'px)';}
function joyUp(e){if(!joy||e.pointerId!==joy.id)return;joy.el.firstChild.style.transform='';joy=null;}
function keyD(e){if(!P.open)return;var k=e.key.toLowerCase(),en=e.target&&e.target.closest?e.target.closest('.cz-c,.p3card'):null;
  if(en&&(k===' '||k==='enter'||k==='tab'))return;   /* dentro de una ventana, las teclas son de sus botones */
  if(J&&J.tecla(e)){e.preventDefault();e.stopPropagation();return;}
  if(k==='escape'&&window.Juego3D&&Juego3D.cierraMenu()){e.preventDefault();e.stopPropagation();return;}
  if(k==='escape'){e.preventDefault();e.stopPropagation();close();return;}
  if(k===' '||k==='f'){e.preventDefault();e.stopPropagation();firing=true;return;}if('wasdqe'.indexOf(k)>=0||k.indexOf('arrow')===0){keys[k]=true;e.preventDefault();e.stopPropagation();fly=null;}}
function keyU(e){var k=e.key.toLowerCase();if(k===' '||k==='f')firing=false;keys[k]=false;}

/* ---------- vuelo ---------- */
var euler,tmp;
function loop(t){raf=requestAnimationFrame(loop);var dt=Math.min(.05,(t-(t0||t))/1000);t0=t;
  if(keys.w)setThr(throttle+dt*.8);if(keys.s)setThr(throttle-dt*.8);var tl=tilt(),thr=throttle,turn=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0),climb=(keys.e||keys.arrowup?1:0)-(keys.q||keys.arrowdown?1:0);
  if(joy){turn+=joy.dx;climb+=-joy.dy;}
  turn+=tl[0];climb+=-tl[1];
  if(J){fly=null;thr=0;turn=Math.max(-1,Math.min(1,turn));climb=Math.max(-1,Math.min(1,climb));J.mueve(t,dt,turn,climb);}
  else{
  if(fly){var m=fly.m,to=m.position.clone().sub(pos),L=to.length(),stopAt=m.userData.sz*3+5;
    var ty=Math.atan2(-to.x,-to.z),tp=Math.atan2(to.y,Math.hypot(to.x,to.z)),dy2=((ty-yaw+Math.PI*3)%(Math.PI*2))-Math.PI;
    turn=Math.max(-1,Math.min(1,-dy2*2.5));climb=Math.max(-1,Math.min(1,(tp-pitch)*3));thr=L>stopAt?Math.min(1,(L-stopAt)/12+.15):0;
    if(L<=stopAt+.6&&Math.abs(speed)<1.5){fly=null;buzz('success');sfx('good');show(m);}}
  thr=Math.max(-.4,Math.min(1,thr));turn=Math.max(-1,Math.min(1,turn));climb=Math.max(-1,Math.min(1,climb));
  yaw-=turn*1.7*dt;pitch+=climb*1.1*dt;if(!climb)pitch*=1-Math.min(1,dt*.8);pitch=Math.max(-1.2,Math.min(1.2,pitch));
  speed+=(thr*60-speed)*Math.min(1,dt*(thr?1.4:1.1));
  if(thr>.15&&!thrustOn){thrustOn=true;if(!fly&&t-thrBuzzT>1500){thrBuzzT=t;buzz('light');}}else if(thr<.05)thrustOn=false;
  roll+=(-turn*.65-roll)*Math.min(1,dt*4);
  var f=fwd(yaw,pitch);pos.addScaledVector(f,speed*dt);pos.clampScalar(-900,900);
  /* choques suaves contra planetas */
  items.forEach(function(m){var d=pos.clone().sub(m.position),r=m.userData.sz*1.25+1;var dl=d.length();if(dl<r){d.setLength(r);pos.copy(m.position).add(d);speed*=.3;if(!bumped.has(m)&&t-bumpT>600){bumpT=t;buzz('heavy');sfx('bad');}bumped.add(m);}else if(dl>r+2.5)bumped.delete(m);});
  }
  f=fwd(yaw,pitch);ship.position.copy(pos);ship.rotation.set(0,0,0);ship.rotateY(yaw);ship.rotateX(pitch);ship.rotateZ(roll);
  if(!reduceMo&&ship.userData.rings)ship.userData.rings.forEach(function(o){o.rotation.z+=o.userData.sp*dt;});
  if(ship.userData.tick){ship.userData.tick(t,dt,{speed:speed,turn:turn,climb:climb,fire:golpe,quieto:reduceMo});}golpe=false;
  if(pruebaFin&&t>pruebaFin){pruebaFin=0;var pn=naveDe(naveSel).n;ponNave(naveId());toast('Terminó la prueba de «'+pn+'». Puedes repetirla o desbloquearla en Nave.');}
  var pw=.5+Math.max(0,speed)/60;flame.forEach(function(fl,i){var s=(i<2?.55:.8)+pw*(i<2?.9:.6)+(reduceMo?0:Math.sin(t/40+i)*.06);fl.scale.setScalar(s);fl.material.opacity=Math.min(1,.35+pw*.6);});
  /* disparos */
  if(firing&&t-fireT>180){fireT=t;fire();}
  bolts=bolts.filter(function(b){b.userData.life-=dt;b.position.addScaledVector(b.userData.v,dt);var hit=null;for(var i=0;i<asts.length;i++){if(asts[i].position.distanceTo(b.position)<asts[i].userData.r+.6){hit=asts[i];break;}}
    if(hit){scene.remove(hit);asts.splice(asts.indexOf(hit),1);boom(hit.position,hit.scale.x/2);kills++;buzz('heavy');sfx('boom');var rw=tx('reward');if(rw)rw('min',Math.round(3+hit.scale.x*3));var kc=document.getElementById('p3kills');if(kc){kc.hidden=false;kc.textContent='Asteroides: '+kills;}}
    if(hit||b.userData.life<=0){scene.remove(b);b.geometry.dispose();b.material.dispose();return false;}return true;});
  booms=booms.filter(function(pt){pt.userData.life-=dt;var a=pt.geometry.attributes.position;for(var i=0;i<a.count;i++){var v=pt.userData.v[i];a.setXYZ(i,a.getX(i)+v.x*dt,a.getY(i)+v.y*dt,a.getZ(i)+v.z*dt);}a.needsUpdate=true;pt.material.opacity=Math.max(0,pt.userData.life);if(pt.userData.life<=0){scene.remove(pt);pt.geometry.dispose();pt.material.dispose();return false;}return true;});
  asts.forEach(function(a3){a3.rotation.x+=a3.userData.rx*dt;a3.rotation.y+=a3.userData.ry*dt;});
  /* estela */
  if(trail){var back=pos.clone().addScaledVector(f,-1.6);trailPts.unshift(back);if(trailPts.length>40)trailPts.pop();var arr=trail.geometry.attributes.position.array;for(var i=0;i<40;i++){var q=trailPts[Math.min(i,trailPts.length-1)];arr[i*3]=q.x;arr[i*3+1]=q.y;arr[i*3+2]=q.z;}trail.geometry.attributes.position.needsUpdate=true;trail.material.opacity=Math.min(.55,Math.max(0,speed)/40);}
  /* cámara de persecución */
  if(!ptr.size){camOff.y*=1-Math.min(1,dt*1.5);camOff.p*=1-Math.min(1,dt*1.5);}
  var cy=yaw+camOff.y,cp=Math.max(-1.2,Math.min(1.2,pitch*.6+camOff.p+.22)),dist=6.4+Math.max(0,speed)*.03;
  var want=pos.clone().addScaledVector(fwd(cy,cp),-dist),ve=pos.clone().addScaledVector(f,3.5).add(new THREE.Vector3(0,.6,0));
  if(J){var jc=J.camara(t,dt);want=jc[0];ve=jc[1];}
  if(!camPos)camPos=want.clone();camPos.lerp(want,Math.min(1,dt*(J?15:8)));cam.position.copy(camPos);
  cam.up.set(0,1,0);cam.lookAt(ve);cam.rotateZ(roll*(J?.12:.25));
  /* al entrar o salir del juego la vista gira suave en vez de brincar */
  if(camMix>0&&camQ){camMix-=dt;camQ.slerp(cam.quaternion,Math.min(1,dt*7));cam.quaternion.copy(camQ);}else camQ=(camQ||new THREE.Quaternion()).copy(cam.quaternion);
  vOff+=((J?desvio:0)-vOff)*Math.min(1,dt*5);if(Math.abs(vOff)>.5)cam.setViewOffset(innerWidth,innerHeight,0,vOff,innerWidth,innerHeight);else if(cam.view&&cam.view.enabled){vOff=0;cam.clearViewOffset();}
  if(Math.abs(cam.fov-(fov+Math.max(0,speed)*.2))>.05){cam.fov+=(fov+Math.max(0,speed)*.2-cam.fov)*.15;cam.updateProjectionMatrix();}
  /* mira: lo que tienes delante de la nave */
  ray.set(pos,f);ray.camera=cam;ray.far=180;var hit=ray.intersectObjects(items,false),a=hit.length?hit[0].object:null;ray.far=Infinity;
  /* la mira no parpadea: aguanta un instante antes de soltar el planeta */
  if(a)aimKeepT=t;else if(aimed&&t-aimKeepT<300)a=aimed;
  items.forEach(function(m){var u=m.userData,b=Math.sin(t/1400+u.bob)*.35;m.position.y=u.base.y+b;u.glow.position.y=m.position.y;u.label.position.y=m.position.y-u.sz*1.15-.6;
    var dist2=m.position.distanceTo(pos),isNear=dist2<u.sz*3.2+3;
    if(isNear&&!near.has(m)){near.add(m);if(!fly&&t-(u.nearT||-1e9)>8000){u.nearT=t;buzz('light');}}else if(!isNear&&dist2>u.sz*3.2+6)near.delete(m);
    var sc=u.sz*5*(m===picked?1+.05*Math.sin(t/220):1)*(m===a?1.06:1);m.scale.setScalar(sc);
    u.label.material.opacity=Math.max(.2,Math.min(1,(160-dist2)/60))*(picked&&m!==picked&&!(picked.userData.n._nb&&picked.userData.n._nb.has(u.n.id))?.35:1);});
  if(J)a=null;if(a!==aimed){aimed=a;if(a&&(a!==aimBuzzM||t-aimBuzzT>5000)){aimBuzzM=a;aimBuzzT=t;buzz('light');}var el=document.querySelector('#p3 .p3aim');el.classList.toggle('on',!!a);el.textContent=a?'':'';var tg=document.getElementById('p3tgt');if(tg){tg.hidden=!a;if(a)tg.textContent='▸ '+a.userData.n.t;}}
  if(J)J.despues(t,dt);
  cam.updateMatrixWorld();var me=document.querySelector('#p3 .p3aim'),mp=proyecta(pos.clone().addScaledVector(f,J?miraD:(aimed?aimed.position.distanceTo(pos):70)));me.style.left=mp.x.toFixed(1)+'px';me.style.top=mp.y.toFixed(1)+'px';
  var sp=document.getElementById('p3spd');if(sp)sp.textContent=Math.round(Math.max(0,speed)*12)+' km/s';
  ren.render(scene,cam);
  if(hintT&&t-hintT>7000){hintT=0;var h=document.getElementById('p3hint');if(h)h.style.opacity=0;}
}

function size(){if(!ren)return;var w=innerWidth,h=innerHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();if(J)J.medidas();}

function open(){
  if(P.open)return;var subj=tx('subj');if(!subj||!subj.notes.length){toast('Esta materia no tiene notas todavía.');return;}
  css();
  loadThree().then(function(){
    P.open=true;euler=new THREE.Euler();tmp=new THREE.Vector2();items=[];near=new Set();picked=null;aimed=null;fly=null;keys={};up=0;bumped.clear();aimBuzzM=null;
    var touch=matchMedia('(pointer:coarse)').matches;
    var w=document.createElement('div');w.id='p3';w.setAttribute('role','dialog');w.setAttribute('aria-label','Nave espacial entre tus planetas');
    w.innerHTML='<div class="p3bar"><button type="button" id="p3back">‹ Salir</button><span class="p3t"></span><button type="button" id="p3nave" aria-expanded="false" aria-controls="p3hang" title="Elegir nave">Nave</button><button type="button" id="p3gyro" aria-pressed="false" title="Inclinar el teléfono para pilotar">Inclinar</button><button type="button" id="p3home" title="Volver al inicio del recorrido">⌖</button></div>'
      +'<div class="p3aim"></div><div class="p3hud"><span id="p3spd">0 km/s</span><span id="p3tgt" hidden></span><span id="p3kills" hidden></span></div><div class="p3hint" id="p3hint">'+(touch?'Palanca: dirige la nave · barra: acelerar · botón rojo: disparar a los asteroides (dan minerales) · toca un planeta para el piloto automático':'W acelera, S frena · A y D giran · flechas para subir y bajar · espacio o F dispara · clic en un planeta')+'</div>'
      +'<button type="button" class="p3play" id="p3play" hidden><svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2z"/></svg>Jugar</button><div class="p3card" id="p3card" hidden></div><div class="p3card p3hang" id="p3hang" hidden></div><div class="p3joy" id="p3joy" aria-label="Palanca para volar"><i></i></div><button type="button" class="p3fire" id="p3fire" aria-label="Disparar">Disparar</button><div class="p3thr" id="p3thr" role="slider" aria-label="Acelerador" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i id="p3thrF"></i><b id="p3thrK"></b><span>Acelerar</span></div>';
    document.body.appendChild(w);w.querySelector('.p3t').textContent=subj.name;
    ren=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});ren.setPixelRatio(Math.min(devicePixelRatio,1.75));w.insertBefore(ren.domElement,w.firstChild);
    cam=new THREE.PerspectiveCamera(fov,1,.1,5000);ray=new THREE.Raycaster();build();size();
    var cv3=ren.domElement;cv3.addEventListener('pointerdown',pDown);cv3.addEventListener('pointermove',pMove);cv3.addEventListener('pointerup',pUp);cv3.addEventListener('pointercancel',function(e){ptr.delete(e.pointerId);});cv3.addEventListener('wheel',wheel,{passive:false});
    var j=document.getElementById('p3joy');j.addEventListener('pointerdown',joyDown);j.addEventListener('pointermove',joyMove);j.addEventListener('pointerup',joyUp);j.addEventListener('pointercancel',joyUp);
    var fb=document.getElementById('p3fire');fb.addEventListener('pointerdown',function(e){e.stopPropagation();e.preventDefault();firing=true;fireT=0;});['pointerup','pointercancel','pointerleave'].forEach(function(ev){fb.addEventListener(ev,function(){firing=false;});});
    var th=document.getElementById('p3thr');function thSet(e){var r=th.getBoundingClientRect();setThr(1-(e.clientY-r.top)/r.height);}
    th.addEventListener('pointerdown',function(e){e.stopPropagation();try{th.setPointerCapture(e.pointerId);}catch(x){}th._d=true;thSet(e);fly=null;});th.addEventListener('pointermove',function(e){if(th._d)thSet(e);});['pointerup','pointercancel'].forEach(function(ev){th.addEventListener(ev,function(){th._d=false;});});setThr(0);
    window.addEventListener('resize',size);document.getElementById('p3back').onclick=close;document.getElementById('p3gyro').onclick=function(){setGyro(!gyro);};document.getElementById('p3nave').onclick=function(){hangar();};document.getElementById('p3hang').addEventListener('click',hangarClic);
    J=null;camQ=null;camMix=0;vOff=0;desvio=0;var bj=document.getElementById('p3play');if(window.Juego3D){bj.hidden=false;bj.onclick=function(){hangar(false);show(null);Juego3D.menu();};}
    document.getElementById('p3home').onclick=function(){var s=tx('subj'),b=items[0];items.forEach(function(m){if((m.userData.n._nb?m.userData.n._nb.size:0)>(b.userData.n._nb?b.userData.n._nb.size:0))b=m;});flyTo(b);};
    document.addEventListener('keydown',keyD,true);document.addEventListener('keyup',keyU,true);
    pruebaFin=0;if(P.alAbrir){var pz=P.alAbrir;P.alAbrir=null;usaNave(pz,!naveTuya(pz));}hintT=performance.now();t0=0;raf=requestAnimationFrame(loop);sfx('open');buzz('light');
  },function(){toast('No pude cargar el motor 3D.');});
}
function close(){if(!P.open)return;if(J){J.cierra();J=null;}P.open=false;cancelAnimationFrame(raf);setGyro(false);var st=tx('vozStop');if(st)try{st();}catch(e){}
  window.removeEventListener('resize',size);document.removeEventListener('keydown',keyD,true);document.removeEventListener('keyup',keyU,true);
  scene.traverse(function(o){if(o.geometry)o.geometry.dispose();if(o.material){if(o.material.map&&!Array.from(texCache.values()).includes(o.material.map)&&o.material.map!==glowTex)o.material.map.dispose();o.material.dispose();}});
  ren.dispose();try{ren.forceContextLoss();}catch(e){}var w=document.getElementById('p3');if(w)w.remove();
  ren=scene=cam=root=null;items=[];picked=null;ptr.clear();joy=null;sfx('close');}
/* lo que usa el minijuego para mover la nave y dibujar en la escena */
P.motor={get scene(){return scene;},get cam(){return cam;},get pos(){return pos;},get items(){return items;},get asts(){return asts;},
  get yaw(){return yaw;},set yaw(v){yaw=v;},get pitch(){return pitch;},set pitch(v){pitch=v;},get roll(){return roll;},set roll(v){roll=v;},get speed(){return speed;},set speed(v){speed=v;},get fov(){return fov;},set fov(v){fov=v;},
  set desvio(v){desvio=v;},set mira(v){miraD=v;},fwd:fwd,glow:glow,cTex:cTex,boom:boom,proyecta:proyecta,show:show,
  disparo:function(){golpe=true;return ship.userData.disparo||{color:0xff7a6b,x:.45,y:0};},
  suelta:function(){firing=false;},para:function(){fly=null;joy=null;firing=false;keys={};setThr(0);speed=0;show(null);},
  entra:function(j){J=j;camMix=1;},sale:function(){J=null;camMix=1;desvio=0;}};
P.atras=function(){if(J)J.terminar();else if(window.Juego3D&&Juego3D.cierraMenu()){}else close();};
P.openPalace=open;P.close=close;P.naves=naves;P.probar=function(id){P.alAbrir=id;open();if(!P.open)setTimeout(function(){if(!P.open)P.alAbrir=null;},8000);};Object.defineProperty(P,'isOpen',{get:function(){return P.open;}});window.Palacio3D=P;
})();
