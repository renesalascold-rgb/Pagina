// ============ CASI NADA 3D · motor: texto, la única decisión, caminar, capítulos, las tres vidas ============
const cajaEl=$('caja'),quien=$('quien'),texto=$('texto'),opciones=$('opciones'),card=$('card'),tituloEl=$('titulo'),pops=$('pops'),led=$('led'),inv=$('inventario'),bSon=$('b-son'),bAuto=$('b-auto'),sr=$('sr'),lapso=$('lapso'),lap1=lapso.firstElementChild,lap2=lapso.lastElementChild,bIzq=$('b-izq'),bAcc=$('b-acc'),bDer=$('b-der'),mando=$('mando'),palanca=$('palanca'),pomo=palanca.firstElementChild,hudEl=$('hud'),etq=$('etq'),notifEl=$('notif'),menuEl=$('menu'),bMenu=$('b-menu'),bolas=$('bolas'),pantallaEl=$('pantalla'),bSeguir=$('seguir');
let cola=[],modo='titulo',lineaTxt='',tipeo=null,escena={nombre:'titulo',v:null,t0:0},jugando=false,libre=false,eleccion=null,punto=null,ledMal=false,explora=null,finReal=null,vidasVistas={},E3=null;
let gen=0,ultLatido=-9,proxLatido=0,glitchHasta=0,autoT=null,rutT=null,lapsoRapido=false,rebobinando=false,trans=null,notif=null,ultPaso=0,ultBola=0;
const inp={izq:false,der:false,arr:false,aba:false,corre:false,acc:false,pulso:false,px:null,pid:null,jx:0,jy:0};
let AUTO=true;try{if(localStorage.getItem('casinada.auto')==='no')AUTO=false;}catch(e){}
const VEL=RAPIDO?40:1,ESPERA=RAPIDO?0.06:1,LENTO=!!window.__LENTO;
const DIAS_SEM=['lunes','martes','miércoles','jueves','viernes','sábado','domingo'];
const PREG={piedra:'…hubieras escogido ser de piedra',tener:'…hubieras escogido tenerlo todo',casi:'…hubieras escogido casi nada'};
const DESC={titulo:'Una calle al atardecer, con casas de colores y una jacaranda que suelta flores.',negro:'Pantalla en negro.',depa:'Tu departamento: una cama, una ventana y una planta.',metro:'Un vagón del metro lleno de gente mirando el teléfono.',oficina:'La oficina: escritorios, pantallas y un jefe sonriente en una televisión.',calle:'Una calle de noche con una tiendita y un puesto de tacos.',bosque:'Un bosque de oyameles con neblina.',cocina:'La cocina de tu mamá.',hospital:'La sala de urgencias.',espejo:'Tu reflejo en el espejo del baño.',terraza:'La azotea de la oficina, la ciudad y los volcanes.',lobby:'El lobby de la oficina, con un busto de mármol.'};
const MULT={titulo:0,negro:0,bosque:0.12,cocina:0.45,hospital:0.7,espejo:0.6};
const HECHAS={};
function escena3(n){return HECHAS[n]||(HECHAS[n]=(ESC3[n]||ESC3.negro)());}
const explorando=()=>!!explora;
function nombreAmbiente(){return escena.nombre==='oficina'&&escena.v==='noche'?'oficina-noche':escena.nombre;}
function clon(o){return JSON.parse(JSON.stringify(o));}
function guardarPunto(k,i){punto={camino:k,cap:i,S:clon(S)};}
function finalesVistos(){try{const f=JSON.parse(localStorage.getItem('casinada.finales')||'[]');return Array.isArray(f)?f.filter(k=>CAMINOS[k]):[];}catch(e){return [];}}
function registrarFinal(k){try{const f=finalesVistos();if(!f.includes(k)){f.push(k);localStorage.setItem('casinada.finales',JSON.stringify(f));}}catch(e){}}
function hud(){
  $('h-racha').textContent=S.fake.racha+(S.fake.racha===1?' día':' días');
  $('h-prod').textContent=S.fake.prod;$('h-seg').textContent=fmt(S.fake.seg);
  $('h-dia').textContent=S.diaNum?'Día '+S.diaNum:'';$('dia').hidden=!S.diaNum;$('medidas').hidden=libre;
}
function pop(txt,tipo){const el=document.createElement('div');el.className='pop '+(tipo||'');el.textContent=txt;el.style.top=(pops.childElementCount*26)+'px';pops.appendChild(el);setTimeout(()=>el.remove(),2300);}

// ---------- cambio de escena ----------
function corte(dur){if(!ren||!E3)return;fotoAnterior();trans={t0:null,dur};}
function ponerEscena(n,v,dur,rapido){
  v=v||null;
  if(escena.nombre===n&&escena.v===v&&E3)return;
  corte(dur==null?0.6:dur);
  escena={nombre:n,v:v,t0:rapido?T_now-99:T_now};E3=escena3(n);cam.snap=true;for(const k in REP)REP[k].nuevo=true;
  if(explora&&(explora.esc!==n||(explora.v||null)!==v))explora=null;
  cvGL.setAttribute('aria-label',DESC[n]||'');
  if(modo!=='lapso'&&modo!=='rutina')ambiente(nombreAmbiente());
  if(jugando&&!libre&&modo!=='lapso'&&n!=='negro'){const r=S.recorrido,u=r[r.length-1];if(!u||u[0]!==n||u[1]!==v)r.push([n,v]);}
}

// ---------- texto ----------
function ponCaja(o){
  quien.textContent=o.quien||'';quien.style.color=o.quienC||'';texto.className=o.clase||'';texto.style.setProperty('--tono',o.tono||'#333');
  texto.textContent=o.txt||'';cajaEl.classList.toggle('con-cara',!!o.cara);cajaEl.classList.remove('listo');cajaEl.classList.toggle('vacia',!o.txt&&!opciones.childElementCount&&!o.abierta);
}
function escribir(txt,info){
  clearInterval(tipeo);clearAuto();lineaTxt=txt;escribiendo=true;cajaEl.classList.remove('listo','vacia');
  const ch=[...txt],paso=reduceMotion?8:VEL;let i=0;
  texto.textContent='';const vis=document.createElement('span'),oc=document.createElement('span');oc.className='oculto';oc.textContent=txt;texto.append(vis,oc);
  tipeo=setInterval(()=>{
    if(i>=ch.length){terminarTexto();return;}
    const parte=ch.slice(i,i+paso).join('');i+=paso;
    vis.textContent+=parte;oc.textContent=ch.slice(i).join('');
    if(info&&info.b&&parte.trim()&&i%2===0)blip(info.b,info.tipo);
  },24);
}
function terminarTexto(){
  clearInterval(tipeo);tipeo=null;texto.textContent=lineaTxt;escribiendo=false;
  if(modo==='eleccion')mostrarOpciones();
  else if(modo==='texto'){cajaEl.classList.add('listo');programarAuto();}
}
function lectura(txt){return RAPIDO?40:clamp(700+txt.length*38,1700,6500);}
function clearAuto(){clearTimeout(autoT);autoT=null;}
function programarAuto(){clearAuto();if(AUTO&&modo==='texto'&&!escribiendo)autoT=setTimeout(()=>{if(modo==='texto'&&!escribiendo&&!document.hidden)seguir();},lectura(lineaTxt));}
function seguir(){clearAuto();quitarNotif();S.hablando=null;cajaEl.classList.remove('listo');avanzar();if(modo!=='texto'&&modo!=='eleccion'&&modo!=='explorar'&&modo!=='juego')cajaEl.classList.add('vacia');}
function quitarNotif(){notif=null;notifEl.classList.remove('on');}
// un tono oscuro del color de quien escribe, para la burbuja del mensaje
const tonoDe=c=>mix(c,'#141210',0.72);
function decir(p){
  modo='texto';ocultarControles();opciones.innerHTML='';
  const q=p.q,info=VOZ[q]||VOZ.N,txt=typeof p.t==='function'?p.t(S):p.t;
  S.hablando=q;
  ponCaja({quien:q==='N'?'':(p.msg?q+' te escribió':q),quienC:info.c,clase:(p.msg?'msg ':'')+(info.dig?'digital':''),tono:tonoDe(info.c),cara:TIENE_CARA.has(q),abierta:true});
  if(p.marca)S.vistos[p.marca]=true;
  if(p.msg){ping();notif=q;notifEl.children[0].style.background=info.c;notifEl.children[1].textContent=q;notifEl.classList.add('on');}
  sr.textContent=(q==='N'?'':q+': ')+txt;
  escribir(txt,info);
}
function limpiarCaja(){
  S.hablando=null;clearInterval(tipeo);tipeo=null;escribiendo=false;clearAuto();quitarNotif();
  opciones.innerHTML='';ponCaja({});ocultarControles();mini(null);bannerJuego(null);
}

// ---------- la única decisión ----------
function elegir(e){
  modo='eleccion';eleccion=e;S.hablando='N';ocultarControles();opciones.innerHTML='';
  ponCaja({abierta:true});
  sr.textContent=e.prompt+' '+e.ops.map((o,i)=>(i+1)+': '+o.t+'. '+o.meta).join(' ');
  escribir(e.prompt,null);
}
function mostrarOpciones(){
  const e=eleccion;if(!e||opciones.childElementCount)return;
  opciones.innerHTML=e.ops.map((o,i)=>`<button type="button" class="op${o.fuerte?' patro':''}" data-i="${i}"><b>${esc(o.t)}</b><small>${esc(o.meta)}</small></button>`).join('');
}
function escoger(i){
  const e=eleccion;if(!e||!e.ops[i])return;const o=e.ops[i];
  modo='eligiendo';eleccion=null;
  [...opciones.children].forEach((b,j)=>{b.disabled=true;b.classList.add(j===i?'elegida':'cae');});
  clic();if(o.fuerte)setTimeout(()=>{crujido();cam.temblor=0.05;},140);
  const g0=gen;setTimeout(()=>{if(g0!==gen)return;opciones.innerHTML='';if(o.ir)o.ir();else avanzar();},(o.fuerte?1000:450)*ESPERA);
}
function decidir(k){
  const C_=CAMINOS[k];
  elegir({prompt:'¿Así quieres vivir? «'+C_.nombre+'»: '+C_.frase+'.',ops:[
    {t:'Vivir así',meta:'Es la única decisión del juego. Después ya no vas a poder cambiarla.',fuerte:true,ir:()=>{
      S.camino=k;explora=null;hud();
      cola=[{q:'N',t:'Así decidiste vivir. A partir de aquí ya no eliges nada: vives.'},{cap:[k,0]}];avanzar();}},
    {t:'Mirar lo demás',meta:'Todavía es domingo. Todavía puedes.'}]});
}

// ---------- caminar ----------
function ponerControles(tx,activo,lados){
  mando.className='on'+(modo==='explorar'?' pasear':lados?' lados':'');
  bAcc.innerHTML=esc(tx||'')+'<kbd>Espacio</kbd>';bAcc.classList.toggle('apagado',!activo);
}
function ocultarControles(){
  mando.className='';inp.izq=inp.der=inp.arr=inp.aba=inp.acc=inp.corre=false;inp.px=null;inp.pid=null;inp.jx=inp.jy=0;pomo.style.transform='';[bIzq,bAcc,bDer].forEach(b=>b.classList.remove('activo'));
}
function iniciarExplora(e){
  ponerEscena(e.esc,e.v||null);
  const a=(E3.entradas||{})[e.desde]||[0,0,0];if(E3.reinicia)E3.reinicia();
  explora={esc:e.esc,v:e.v||null,x:a[0],z:a[1],ry:a[2],vel:0,vx:0,vz:0,cy:a[2],cp:0,anda:false,obj:e.obj||'',hs:e.hs.filter(h=>E3.anclas&&E3.anclas[h.en]).map(h=>Object.assign({},h,{an:E3.anclas[h.en]})),cerca:null,dest:null,auto:null,cerrado:false,mira:null,atora:0,mano:0,t0:T_now};
  rep('yo').nuevo=true;cam.snap=true;modo='explorar';uiExplora();
}
function uiExplora(){
  const e=explora;if(!e)return;
  const obj=tactil?e.obj.replace('con las flechas','con la palanca'):e.obj;
  S.hablando=null;opciones.innerHTML='';ponCaja({txt:obj,clase:'tenue'});
  ponerControles(e.cerca?e.cerca.verbo:'',!!e.cerca);
  sr.textContent=obj+(e.cerca?' Puedes: '+e.cerca.verbo+'. Pulsa Espacio.':'');
}
function cercaDe(e){let b=null,m=1e9;for(const h of e.hs){const d=Math.hypot(e.x-h.an.p[0],e.z-h.an.p[1])/h.an.r;if(d<1&&d<m){m=d;b=h;}}return b;}
const CUERPO=0.2;
function cabe(x,z){const o=E3.zona;if(!o)return true;return typeof o==='function'?o(x,z):x>=o[0]&&x<=o[1]&&z>=o[2]&&z<=o[3];}
function mover1(e,dx,dz){
  let x=e.x+dx,z=e.z+dz;
  for(let v=0;v<2;v++)for(const o of E3.obst||[]){
    if(o.length===3){const X=x-o[0],Z=z-o[1],d=Math.hypot(X,Z),r=o[2]+CUERPO;if(d<r&&d>1e-4){x=o[0]+X/d*r;z=o[1]+Z/d*r;}}
    else{const a=x-(o[0]-CUERPO),b=o[1]+CUERPO-x,c=z-(o[2]-CUERPO),d=o[3]+CUERPO-z;if(a>0&&b>0&&c>0&&d>0){const m=Math.min(a,b,c,d);if(m===a)x-=a;else if(m===b)x+=b;else if(m===c)z-=c;else z+=d;}}
  }
  if(cabe(x,z)){e.x=x;e.z=z;return;}
  if(cabe(x,e.z)){e.x=x;return;}if(cabe(e.x,z)){e.z=z;return;}
  // en un borde curvo, resbala hacia donde sí se puede
  const L=Math.hypot(dx,dz);if(L<1e-6)return;for(const g_ of [0.6,-0.6,1.1,-1.1]){const c=Math.cos(g_),s=Math.sin(g_),X=e.x+(dx*c-dz*s)*0.7,Z=e.z+(dx*s+dz*c)*0.7;if(cabe(X,Z)){e.x=X;e.z=Z;return;}}
}
const angDif=(a,b)=>{let d=(a-b)%(PI*2);if(d>PI)d-=PI*2;if(d<-PI)d+=PI*2;return d;};
function actualizarExplora(dt){
  const e=explora;if(!e||e.cerrado)return;
  let ix=(inp.der?1:0)-(inp.izq?1:0)+inp.jx,iz=(inp.aba?1:0)-(inp.arr?1:0)+inp.jy,L=Math.hypot(ix,iz);
  const top=(E3.persigue?2.25:1.95)*(inp.corre?1.75:1)*(RAPIDO?6:1);let wx=0,wz=0,v=0;
  if(L>0.12){
    e.dest=null;e.auto=null;const k=Math.min(1,L);ix/=L;iz/=L;v=top*k;
    if(E3.persigue){const s=Math.sin(e.cy),c=Math.cos(e.cy);wx=-iz*s-ix*c;wz=-iz*c+ix*s;}else{wx=ix;wz=iz;}
  }else if(e.dest){
    const X=e.dest[0]-e.x,Z=e.dest[1]-e.z,d=Math.hypot(X,Z);
    if(d<Math.max(0.09,top*dt)){if(!e.auto||cercaDe(e)===e.auto){e.dest=null;}else{e.x=e.dest[0];e.z=e.dest[1];e.dest=null;}}
    else{wx=X/d;wz=Z/d;v=top*Math.min(1,d*1.6+0.35);
      // si algo estorba, lo rodea: primero por un lado y luego por el otro
      if(e.rodeo&&e.rodeo.t>0){e.rodeo.t-=dt;const a=e.rodeo.s*1.45,c=Math.cos(a),q=Math.sin(a),x=wx*c-wz*q;wz=wx*q+wz*c;wx=x;v=top;}}
  }
  const ac=1-Math.exp(-11*dt);e.vx+=(wx*v-e.vx)*ac;e.vz+=(wz*v-e.vz)*ac;
  const x0=e.x,z0=e.z,n=RAPIDO?4:1;if(Math.hypot(e.vx,e.vz)>0.03)for(let i=0;i<n;i++)mover1(e,e.vx*dt/n,e.vz*dt/n);
  const real=Math.hypot(e.x-x0,e.z-z0)/Math.max(dt,1e-4);e.vel=clamp(real/2.2,0,1.6);e.anda=real>0.14;
  if(e.dest){
    e.atora=real<top*0.3?e.atora+dt*(RAPIDO?6:1):0;
    if(e.atora>0.25){e.atora=0;const n=e.rodeo?e.rodeo.n+1:0;if(n>5){e.dest=null;e.auto=null;e.rodeo=null;}else e.rodeo={n,s:n%2?-1:1,t:(0.45+n*0.22)/(RAPIDO?6:1)};}
  }else e.rodeo=null;
  if(v>0){e.ry+=angDif(Math.atan2(wx,wz),e.ry)*(1-Math.exp(-10*dt));e.mira=null;}
  else if(e.mira)e.ry+=angDif(Math.atan2(e.mira[0]-e.x,e.mira[1]-e.z),e.ry)*(1-Math.exp(-6*dt));
  // la cámara del bosque se acomoda sola detrás de ti
  e.mano=Math.max(0,e.mano-dt);if(E3.persigue&&e.anda&&!e.mano){const d=angDif(Math.atan2(e.vx,e.vz),e.cy);if(Math.abs(d)<2.5)e.cy+=d*(1-Math.exp(-(e.dest?1.5:0.9)*dt));e.cp=amort(e.cp,0,0.8,dt);}
  if(e.anda&&T_now-ultPaso>0.44/Math.max(0.7,e.vel)){ultPaso=T_now;pasoSon();if(E3.persigue)soplo(0.06,0.012,'bandpass',1900);}
  const c=cercaDe(e);
  if(c!==e.cerca){e.cerca=c;uiExplora();}
  if(!e.dest&&e.auto){const h=e.auto;e.auto=null;if(c===h){usarHotspot(h);return;}}
  if(inp.pulso&&c)usarHotspot(c);
}
function puntoPiso(px,py){
  const r=rayoDe(px,py).ray,o=r.origin,d=r.direction;
  if(!E3.alto){if(d.y>-0.01)return null;const k=-o.y/d.y;return [o.x+d.x*k,o.z+d.z*k];}
  let ant=0;for(let k=0.5;k<46;k+=0.35){if(o.y+d.y*k<E3.alto(o.x+d.x*k,o.z+d.z*k)){let a=ant,b=k;for(let i=0;i<8;i++){const m=(a+b)/2;if(o.y+d.y*m<E3.alto(o.x+d.x*m,o.z+d.z*m))b=m;else a=m;}return [o.x+d.x*b,o.z+d.z*b];}ant=k;}
  return null;
}
function tocarExplora(px,py){
  const e=explora;if(!e||e.cerrado||modo!=='explorar')return;
  let h=null,m=tactil?64:48;for(const q of e.hs){const s=proyectar(q.an.m[0],q.an.m[1],q.an.m[2]);if(s.z>1)continue;const d=Math.hypot(s.x-px,s.y-py);if(d<m){m=d;h=q;}}
  if(h&&E3.persigue&&Math.hypot(e.x-h.an.p[0],e.z-h.an.p[1])>14)h=null;
  if(h){if(cercaDe(e)===h){usarHotspot(h);return;}irHotspot(h);return;}
  const p=puntoPiso(px,py);if(!p)return;let d=1e9;for(const q of e.hs){const k=Math.hypot(p[0]-q.an.p[0],p[1]-q.an.p[1]);if(!E3.persigue&&k<0.45&&k<d){d=k;h=q;}}
  if(h){irHotspot(h);return;}
  e.dest=E3.persigue||typeof E3.zona==='function'?p:[clamp(p[0],E3.zona[0]+0.02,E3.zona[1]-0.02),clamp(p[1],E3.zona[2]+0.02,E3.zona[3]-0.02)];e.auto=null;e.atora=0;e.rodeo=null;
}
function irHotspot(h){const e=explora;e.dest=h.an.p.slice();e.auto=h;e.atora=0;e.rodeo=null;}
function usarHotspot(h){
  const e=explora;if(!e||modo!=='explorar')return;
  clic();if(E3.usa)E3.usa(h.en);
  e.mira=h.an.mira||[h.an.m[0],h.an.m[2]];e.foco=h.an;
  if(h.una)e.hs=e.hs.filter(x=>x!==h);
  e.cerca=null;e.anda=false;e.vel=0;e.vx=e.vz=0;e.dest=null;e.auto=null;inp.pulso=false;
  if(h.fin){if(h.queda)e.cerrado=true;else explora=null;cola=(h.pasos||[]).concat(cola);}
  else cola=(h.pasos||[]).concat([{volverExplora:true}],cola);
  ocultarControles();cajaEl.classList.add('vacia');modo='espera';avanzar();
}
// la cámara mientras caminas
const tEx={p:[0,0,0],m:[0,0,0]};
function tomaExplora(t){
  const e=explora,o=tEx;o.par=0.08;o.fija=false;
  if(E3.persigue){
    const y=E3.alto(e.x,e.z),d=3.5-e.cp*0.9,s=Math.sin(e.cy),c=Math.cos(e.cy),h=1.95+e.cp*1.5,X=e.x-s*d,Z=e.z-c*d;
    o.p[0]=X;o.p[1]=Math.max(y+h,E3.alto(X,Z)+0.7);o.p[2]=Z;o.m[0]=e.x+s*1.6;o.m[1]=y+1.32-e.cp*0.5;o.m[2]=e.z+c*1.6;o.fov=50;o.recorte=0.8;o.k=6;o.par=0;return o;
  }
  const b=E3.tomaEx?E3.tomaEx():E3.toma(escena.v,t,S),a=V.w/Math.max(140,V.h-V.panel),sg=lerp(b.sigue==null?0.22:b.sigue,0.92,1-clamp((a-0.7)/1.0,0,1));
  let dx=(e.x-b.m[0])*sg;o.fov=b.fov;o.recorte=b.recorte;o.k=2.6;
  o.p[0]=b.p[0]+dx;o.p[1]=b.p[1];o.p[2]=b.p[2];o.m[0]=b.m[0]+dx;o.m[1]=b.m[1];o.m[2]=b.m[2];
  if(modo!=='explorar'&&e.foco){const f=e.foco,X=(e.x+f.m[0])/2,Z=(e.z+f.m[2])/2,k=0.62;o.p[0]=X+(b.p[0]-b.m[0])*k+0.3;o.p[1]=1.35+(b.p[1]-b.m[1])*k*0.75;o.p[2]=Z+(b.p[2]-b.m[2])*k;o.m[0]=X;o.m[1]=1.18;o.m[2]=Z;}
  return o;
}
// marcas doradas sobre lo que puedes usar
const MARCAS=[];
function marca3(){
  const q=new THREE.Group(),m=vm('#ffd27a',{luz:1.35,prot:true,fog:false}),n=vm('#3a2a10',{luz:1,prot:true,fog:false});poner(q,new THREE.Mesh(new THREE.ConeGeometry(0.072,0.11,4),m),0,0,0,{rx:PI,sombra:false});poner(q,new THREE.Mesh(new THREE.ConeGeometry(0.092,0.14,4),n),0,0.004,-0.0,{rx:PI,sombra:false}).material.side=THREE.BackSide;
  MARCAS.push(q);return q;
}
function marcas(t){
  const e=explora,on=e&&!e.cerrado&&modo==='explorar';let i=0,cer=null;
  if(on)for(const h of e.hs){
    const d=Math.hypot(e.x-h.an.p[0],e.z-h.an.p[1]);if(E3.persigue&&d>15)continue;
    const q=MARCAS[i]||marca3();i++;if(q.parent!==E3.esc)E3.esc.add(q);q.visible=true;const c=h===e.cerca;
    q.position.set(h.an.m[0],h.an.m[1]+0.12+(reduceMotion?0:Math.sin(t*3.2+i)*0.035),h.an.m[2]);q.rotation.y=reduceMotion?PI/4:t*1.4;q.scale.setScalar((c?1.35:1)*(E3.persigue?1.5:1));if(c)cer=h;
  }
  for(;i<MARCAS.length;i++)MARCAS[i].visible=false;
  // con el ratón encima de una marca lejana, dice qué hay ahí
  let ver=null;if(on&&!tactil&&V.raton){let m=54;for(const h of e.hs){if(h===cer||E3.persigue&&Math.hypot(e.x-h.an.p[0],e.z-h.an.p[1])>14)continue;const s=proyectar(h.an.m[0],h.an.m[1]+0.12,h.an.m[2]);if(s.z>1)continue;const d=Math.hypot(s.x-(V.px+1)*V.w/2,s.y-(V.py+1)*V.h/2);if(d<m){m=d;ver=h;}}}
  if(cvGL._c!==!!ver){cvGL._c=!!ver;cvGL.style.cursor=ver?'pointer':'';}
  if(ver){const s=proyectar(ver.an.m[0],ver.an.m[1]+0.42,ver.an.m[2]);if(etq._t!==ver.verbo)etq.textContent=etq._t=ver.verbo;const w=etq.offsetWidth;etq.style.transform=`translate(${clamp(s.x-w/2,8,V.w-w-8).toFixed(1)}px,${clamp(s.y-34,58,V.h-90).toFixed(1)}px)`;etq.classList.add('on');}
  else etq.classList.remove('on');
}

// ---------- capítulos ----------
function mostrarCard(d,sub){
  modo='card';limpiarCaja();modo='card';
  ponerEscena('negro');
  card.querySelector('.d').textContent=d;card.querySelector('.s').textContent=sub||'';
  card.classList.add('on');sr.textContent=d+'. '+(sub||'');
  tono(196,0.7,'sine',0.035);tono(147,0.9,'sine',0.025,0.2);
  const g0=gen;setTimeout(()=>{if(g0!==gen)return;card.classList.remove('on');setTimeout(()=>{if(g0===gen)avanzar();},450*ESPERA);},1800*ESPERA);
}
function mezclar(a,b,f){
  const L=(x,y)=>Math.round(lerp(x||0,y||0,f));
  S.cuerpo=L(a.cuerpo,b.cuerpo);S.ruido=L(a.ruido,b.ruido);S.planta=L(a.planta,b.planta);
  S.marmol=Math.floor(lerp(a.marmol||0,b.marmol||0,f));S.cajas=Math.floor(lerp(a.cajas||0,b.cajas||0,f));
  S.lazo.mama=L(a.mama,b.mama);S.lazo.beto=L(a.beto,b.beto);S.lazo.sofia=L(a.sofia,b.sofia);
  S.fake.prod=L(a.prod,b.prod);S.fake.seg=L(a.seg,b.seg);S.fake.racha=L(a.racha,b.racha);
}
function stDe(s){return{cuerpo:s.cuerpo,ruido:s.ruido,marmol:s.marmol,cajas:s.cajas,planta:s.planta,mama:s.lazo.mama,beto:s.lazo.beto,sofia:s.lazo.sofia,prod:s.fake.prod,seg:s.fake.seg,racha:s.fake.racha};}
function rutina(k,a,b,stA,stB){
  const total=b-a+1;if(total<=0){avanzar();return;}
  limpiarCaja();modo='rutina';
  const r=CAMINOS[k].rut,n=Math.min(total,12),lista=[];
  for(let i=0;i<n;i++)lista.push(Math.round(a+(total-1)*(n===1?0:i/(n-1))));
  lapso.className='capa on montaje';sr.textContent='Los días pasan solos: del '+a+' al '+b+'.';
  let i=0;const g0=gen;
  const sig=()=>{
    if(modo!=='rutina'||g0!==gen)return;
    if(i>=lista.length){finRutina();return;}
    const d=lista[i],f=n===1?1:i/(n-1);i++;
    mezclar(stA,stB,f);
    const dw=(d-1)%7,finde=dw>=5,q=d%4,e=finde?r.finde:r.esc[q];
    ponerEscena(e[0],e[1],0.12,true);
    lap1.textContent='Día '+d;lap2.textContent=DIAS_SEM[dw]+', '+(finde?r.finde[2]:r.txt[q]);
    hud();$('dia').hidden=true;tic();
    rutT=setTimeout(sig,(LENTO?420:420*ESPERA));
  };
  sig();
}
function finRutina(){clearTimeout(rutT);rutT=null;lapso.className='capa';if(modo==='rutina'){modo='espera';avanzar();}}
function iniciarCap(k,i){
  const C_=CAMINOS[k],c=C_.caps[i];
  S.camino=k;guardarPunto(k,i);
  const antes={prod:S.fake.prod,seg:S.fake.seg,racha:S.fake.racha},p=[];
  if(i>0){const a=C_.caps[i-1];p.push({rutina:[k,a.num+1,c.num-1,a.st,c.st]});}
  p.push({card:'Día '+c.num,sub:c.sub+(i===0?'. '+C_.nombre:'')},{nuevoCap:[k,i,antes]});
  cola=p.concat(c.pasos(),i+1<C_.caps.length?[{cap:[k,i+1]}]:[]);
  avanzar();
}

// ---------- avance general ----------
function avanzar(){
  while(cola.length){
    const p=cola.shift();
    if(p.si){cola=(p.si(S)?p.pasos:(p.sino||[])).concat(cola);continue;}
    if(p.esc){explora=null;ponerEscena(typeof p.esc==='function'?p.esc(S):p.esc,p.v);continue;}
    if(p.fx){p.fx(S);hud();continue;}
    if(p.son){if(SON[p.son])SON[p.son]();continue;}
    if(p.nuevoCap){nuevoCap(p.nuevoCap[0],p.nuevoCap[1],p.nuevoCap[2]);continue;}
    if(p.rutina){const r=p.rutina;rutina(r[0],r[1],r[2],r[3],r[4]);return;}
    if(p.card){mostrarCard(p.card,p.sub);return;}
    if(p.q){decir(p);return;}
    if(p.explorar){iniciarExplora(p.explorar);return;}
    if(p.volverExplora){if(explora&&!explora.cerrado){explora.foco=null;modo='explorar';uiExplora();return;}continue;}
    if(p.juego){if(explora){explora=null;}iniciarMini(p.juego);return;}
    if(p.decidir){decidir(p.decidir);return;}
    if(p.cap){iniciarCap(p.cap[0],p.cap[1]);return;}
    if(p.finalCamino){finalCamino(p.finalCamino);return;}
    if(p.otraVuelta){caminarBosque(true);return;}
  }
}
function tocar(){
  if(!A.ctx)audioInit();
  if(modo==='texto'){if(escribiendo)terminarTexto();else seguir();}
  else if(modo==='eleccion'&&escribiendo)terminarTexto();
  else if(modo==='rutina')finRutina();
  else if(modo==='lapso')lapsoRapido=true;
}

// ---------- el final: rebobinar, las otras vidas ----------
function espera(ms){return new Promise(r=>setTimeout(r,ms*(lapsoRapido?0.25:1)*(LENTO?1:ESPERA)));}
async function finalCamino(k){
  const g0=gen;
  modo='lapso';explora=null;limpiarCaja();lapsoRapido=false;registrarFinal(k);
  const C_=CAMINOS[k];finReal=clon(S);
  lapso.className='capa on cierre';lap1.textContent='Así terminó';lap2.textContent=C_.fin;
  sr.textContent='Así terminó: '+C_.fin+'.';
  await espera(3400);if(g0!==gen)return;
  ambiente('negro');rebobinando=true;lapso.className='capa on cinta';lap1.textContent='Rebobinando';lap2.textContent='hasta el domingo en la noche';sr.textContent='Rebobinando hasta el domingo en la noche.';
  sonRebobinar();
  const rec=finReal.recorrido.slice().reverse(),n=Math.min(rec.length,30),st0=C_.caps[0].st,stF=stDe(finReal);
  for(let i=0;i<n;i++){
    const e=rec[Math.floor(i*rec.length/n)],f=n<2?1:i/(n-1);
    mezclar(stF,st0,f);ponerEscena(e[0],e[1],0.05,true);
    $('dia').hidden=false;$('h-dia').textContent='Día '+Math.max(0,Math.round(90-90*f));await espera(110);if(g0!==gen){rebobinando=false;return;}
  }
  rebobinando=false;
  S=Object.assign(S0(),{camino:k,vistos:finReal.vistos,recorrido:finReal.recorrido});hud();
  mostrarMenuFinal();
}
function mostrarMenuFinal(){
  const k=S.camino;
  modo='menuFinal';limpiarCaja();lapso.className='capa';inv.hidden=true;
  ponerEscena('depa','noche',0.6);ambiente('depa');
  const bt=(key,tx,meta)=>`<button type="button" class="op" data-vida="${key}"><b>${esc(tx)}</b><small>${esc(meta)}</small></button>`;
  opciones.innerHTML=Object.keys(CAMINOS).filter(x=>x!==k).map(x=>bt(x,PREG[x],CAMINOS[x].frase+(vidasVistas[x]?' (ya la viste)':''))).join('')+bt('fin','Terminar','Ver lo que te quedó de tu vida');
  ponCaja({txt:'Domingo en la noche, otra vez. Ya sabes cómo terminó. ¿Qué hubiera pasado si…'});sr.textContent=texto.textContent;
}
async function verVida(k,volver){
  const g0=gen;
  modo='lapso';limpiarCaja();lapsoRapido=false;inv.hidden=true;
  const real=S,C_=CAMINOS[k];
  ambiente('negro');ponerEscena('negro',null,0.3,true);
  lapso.className='capa on montaje';lap1.textContent='Otra vida';lap2.textContent=C_.nombre;
  sr.textContent='Otra vida: «'+C_.nombre+'», '+C_.frase+'.';
  await espera(2000);if(g0!==gen)return;
  lapso.className='capa on cinta';
  for(let i=0;i<C_.caps.length;i++){
    const c=C_.caps[i];S=estadoCap(k,i);hud();ponerEscena(c.res.esc,c.res.v,0.2,true);
    lap1.textContent='Día '+c.num;lap2.textContent=c.res.cap;sr.textContent='Día '+c.num+'. '+c.res.cap;
    tic();avanceRapido();await espera(2300);if(g0!==gen)return;
  }
  S=estadoFinal(k);hud();ponerEscena(C_.final.esc,C_.final.v,0.4,true);
  lapso.className='capa on cierre';lap1.textContent='Así hubiera terminado';lap2.textContent=C_.fin;
  sr.textContent='Así hubiera terminado: '+C_.fin+'. '+C_.final.frase;ponCaja({txt:C_.final.frase,clase:'tenue'});
  await espera(4200);if(g0!==gen)return;
  S=real;hud();lapso.className='capa';vidasVistas[k]=true;
  volver();
}
function mostrarInventario(){
  const k=S.camino,C_=CAMINOS[k],f=finReal||S,vividas=finalesVistos();
  modo='inventario';limpiarCaja();lapso.className='capa';
  musica(k==='casi'?'calida':'triste');
  inv.innerHTML=`<div class="in">
<p class="fin">Tu vida</p><h2>${esc(C_.fin)}</h2>
<p class="decid">Decidiste «${esc(C_.nombre)}»: ${esc(C_.frase)}. Lo decidiste una vez, un domingo en la noche.</p>
<h3>Esto sí lo medían</h3>
<p class="fake">Racha de ${f.fake.racha} ${f.fake.racha===1?'día':'días'}. Productividad ${f.fake.prod}%. ${esc(fmt(f.fake.seg))} seguidores.</p>
<h3>Esto no lo midió nadie</h3>
<ul>${C_.cuentas.map(c=>`<li>${esc(c)}</li>`).join('')}</ul>
<h3>Estuvo ahí todo el tiempo</h3>
<ul class="vistos">${VISTOS.map(([x,t])=>`<li class="${f.vistos[x]?'si':'no'}">${esc(t)}<span class="sr">${f.vistos[x]?' (lo viste)':' (no lo viste)'}</span></li>`).join('')}</ul>
<p>Nadie te los cobró.</p>
<h3>Las tres vidas</h3>
<ul class="vidas">${Object.keys(CAMINOS).map(x=>`<li><b>${esc(CAMINOS[x].fin)}</b>, ${esc(CAMINOS[x].nombre)}${x===k?' (la tuya)':''}<br><button type="button" class="boton2" data-ver="${x}">Verla en cámara rápida</button></li>`).join('')}</ul>
<p class="otra-fin">La otra vida no existe. Existe mañana, y en mañana todavía cabe una hora.</p>
<p class="cierre">No necesitas demasiado.<br>Ni nada, como dice la piedra. Ni todo, como dice el carrito.<br>Casi nada: dormir, caminar entre árboles, comer con alguien.<br>Un cuerpo que cuidar. Alguien a quien querer.<br>Lo demás es ruido.</p>
<p class="cierre2">Ninguna vida te salva de perder a alguien. Una te deja estar ahí cuando pasa.</p>
<p class="apaga">Apaga esto un rato. Háblale a alguien.</p>
<p class="cuenta">Vidas que ya viviste: ${vividas.length} de 3.</p>
<button id="b-otra" class="boton" type="button">Vivir otra vida</button>
<p class="notas">Shinrin-yoku, «baño de bosque»: la Agencia Forestal de Japón creó el término en 1982. En experimentos de campo en 24 bosques japoneses, caminar y mirar el bosque bajó el cortisol, el pulso y la presión arterial, comparado con la ciudad (Park, Miyazaki y otros, 2010). Karoshi: en japonés, morir por exceso de trabajo.</p>
</div>`;
  inv.hidden=false;inv.scrollTop=0;
  $('b-otra').addEventListener('click',()=>{inv.hidden=true;iniciarJuego();});
  inv.querySelectorAll('[data-ver]').forEach(b=>b.addEventListener('click',()=>verVida(b.dataset.ver,mostrarInventario)));
  const h=inv.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}
}

// ---------- título y arranque de partida ----------
function limpiarTodo(){
  gen++;clearTimeout(rutT);cola=[];eleccion=null;explora=null;if(JUEGO&&JUEGO.guarda)JUEGO.guarda();JUEGO=null;rebobinando=false;lapso.className='capa';card.classList.remove('on');inv.hidden=true;cerrarMenu();limpiarCaja();
}
function pantallaTitulo(){
  limpiarTodo();modo='titulo';jugando=false;libre=false;S=S0();hud();hudEl.hidden=true;ponerEscena('titulo');tituloEl.classList.add('on');
  const fin=finalesVistos();
  $('pie').textContent=(fin.length?'Vidas que ya viviste: '+fin.map(x=>CAMINOS[x].fin).join(', ')+'. ':'')+'Unos 20 minutos por vida. Mejor con sonido.';
}
function iniciarJuego(){
  limpiarTodo();S=S0();jugando=true;libre=false;punto={prologo:true};finReal=null;vidasVistas={};musica(null);hud();
  tituloEl.classList.remove('on');hudEl.hidden=false;
  cola=PROLOGO();avanzar();
}
// solo caminar: sin historia, sin medidas
function caminarBosque(otra){
  if(!otra)limpiarTodo();S=Object.assign(S0(),{ruido:12,cuerpo:85});S.flags.libre=true;jugando=true;libre=true;punto=null;musica(null);hud();tituloEl.classList.remove('on');hudEl.hidden=false;
  cola=[{esc:'bosque',v:'solo'},{explorar:{esc:'bosque',v:'solo',desde:'vereda',obj:tactil?'Camina con la palanca y arrastra para mirar. No tienes que llegar a ningún lado.':'Camina con las flechas y arrastra para mirar. No tienes que llegar a ningún lado.',hs:HS_BOSQUE()}},
    {juego:{tipo:'respirar'}},{q:'N',t:'Puedes volver a caminar cuando quieras. El bosque sigue aquí.'},{otraVuelta:true}];avanzar();
}
function restaurar(p){
  if(p.prologo||!CAMINOS[p.camino]||!CAMINOS[p.camino].caps[p.cap]){iniciarJuego();return;}
  limpiarTodo();jugando=true;libre=false;musica(null);tituloEl.classList.remove('on');hudEl.hidden=false;
  S=Object.assign(S0(),p.S);hud();iniciarCap(p.camino,p.cap);
}

// ---------- efectos ----------
function desatDe(n){if(!jugando)return 0;const b=clamp((S.ruido-30)/70,0,1)*0.85;return b*(MULT[n]==null?1:MULT[n]);}
function efectos(t,dt){
  const u=mFinal.uniforms,real=escena.nombre!=='negro',vive=jugando&&real&&modo!=='inventario';
  U.desat.value=trans||cam.snap?desatDe(escena.nombre):amort(U.desat.value,desatDe(escena.nombre),3,dt);
  u.uGrano.value=0.018+(vive?S.ruido*0.0005:0);u.uT.value=t%1000;
  let gl_=0;if(vive&&S.ruido>=65&&!reduceMotion){if(t>glitchHasta+0.3&&Math.random()<dt*(0.6+(S.ruido-65)/12))glitchHasta=t+0.13;if(t<glitchHasta)gl_=0.7;}
  u.uGli.value=gl_;u.uReb.value=rebobinando&&!reduceMotion?1:0;
  if(vive&&S.ruido>=60&&escena.nombre!=='bosque'&&bolas.childElementCount<9&&Math.random()<dt*(S.ruido-55)/22){
    const b=document.createElement('span');b.className='bola';b.textContent=1+((Math.random()*9)|0);b.style.left=(4+Math.random()*88)+'%';b.style.top=(12+Math.random()*Math.max(10,(1-V.panel/V.h)*80-10))+'%';bolas.appendChild(b);setTimeout(()=>b.remove(),reduceMotion?500:740);
  }
  const k=vive&&S.cuerpo<40?Math.exp(-(t-ultLatido)*4.2)*(1-S.cuerpo/40):0;u.uRojo.value=k*0.95;
  u.uExpo.value=E3.expo||1;u.uVin.value=E3.vin==null?0.35:E3.vin;u.uBloom.value=E3.bloom==null?0.6:E3.bloom;
  const mal=jugando&&!libre&&S.cuerpo<40&&modo!=='inventario';
  if(mal!==ledMal){ledMal=mal;led.classList.toggle('mal',mal);}
  if(mal&&t>=proxLatido){ultLatido=t;latidoSon();led.classList.add('pulso');setTimeout(()=>led.classList.remove('pulso'),160);proxLatido=t+0.55+S.cuerpo/40*0.5;}
}

// ---------- ciclo ----------
let tPrev=performance.now(),T_acum=0,panelMeta=0,listo3=false,sinPintar=false;
const obsCaja=new ResizeObserver(()=>{alto_=cajaEl.offsetHeight;});let alto_=0;obsCaja.observe(cajaEl);
function paso(dt){
  T_acum+=dt;const t=T_now=T_acum;U.t.value=t%2000;
  if(modo==='explorar')actualizarExplora(dt);
  let j=modo==='juego'?JUEGO:null;
  if(j){
    j.tt+=dt;
    if(j.t0j==null&&(j.tt>=INTRO||(j.tt>=0.6&&(inp.pulso||inp.izq||inp.der)))){j.t0j=j.tt;inp.pulso=false;}
    if(j.t0j!=null&&!j.fin)j.update(dt,j.tt-j.t0j);
    if(j.evento&&T_now>j.evento.hasta){j.evento=null;uiJuego();}
    if(j.fin){terminarMini();j=modo==='juego'?JUEGO:null;}
  }
  inp.pulso=false;
  E3=escena3(j&&j.esc3?j.esc3:escena.nombre);
  // la caja de texto le quita espacio a la escena: la cámara lo compensa
  // en un celular acostado no cabe todo: al empezar el minijuego se quitan las instrucciones
  const corto=V.h<480&&!!j;if(corto)cajaEl.classList.toggle('vacia',j.t0j!=null&&!j.evento);
  if(paso.j!==!!j)document.body.classList.toggle('juego',paso.j=!!j);
  const vac=cajaEl.classList.contains('vacia');panelMeta=modo==='titulo'?0:Math.min((vac?0:alto_+18)+(corto?(vac?26:0):j?mando.offsetHeight+8:0),V.h*0.62);V.panel=cam.snap?panelMeta:amort(V.panel,panelMeta,5,dt);V.tope=j?(corto?58:96):0;
  if(lapso._a!==(alto_|0)){lapso._a=alto_|0;lapso.style.setProperty('--alto',(vac?0:alto_)+'px');}
  esconderReparto();for(const k in VOZ3)VOZ3[k].visible=false;ENC.usa=false;
  if(!(j&&j.p.tipo==='respirar'))U.pecho.value=amort(U.pecho.value,0.4+0.3*Math.sin(t*0.9),2,dt);
  E3.act(t,dt,S,escena.v);
  let toma=j&&j.toma?j.toma(t):explora&&!(j&&j.esc3)?tomaExplora(t):E3.toma(escena.v,t,S);
  // en pantallas altas, la cámara se recorre hacia ti para que no quedes fuera de cuadro
  if(!explora&&!j){const y=REP.yo,k=0.6*(1-clamp((V.w/Math.max(140,V.h-V.panel)-0.6)/0.6,0,1));if(k>0.01&&y&&y.g.visible&&y.g.parent===E3.esc){const d=clamp(y.g.position.x-toma.m[0],-2.2,2.2)*k;toma=Object.assign({},toma,{p:[toma.p[0]+d,toma.p[1],toma.p[2]],m:[toma.m[0]+d,toma.m[1],toma.m[2]]});}}
  cam.temblor=Math.max(0,cam.temblor-dt*0.12);moverCam(dt,toma);
  ENC.cam.aspect=V.w/V.h;ENC.cam.position.set(0,0,10);ENC.cam.updateProjectionMatrix();
  if(j&&j.mundo)j.mundo(t,j.t0j!=null?j.tt-j.t0j:0,dt);
  const q=S.hablando;if(!j&&VOCES.has(q)&&escena.nombre!=='negro')vozEncima(q,t);
  moverReparto(dt,t);marcas(t);bannerJuego(j);efectos(t,dt);
  const u=mFinal.uniforms;if(trans){if(trans.t0==null)trans.t0=t;const p=(t-trans.t0)/trans.dur;u.uMix.value=p>=1?1:p;if(p>=1)trans=null;}else u.uMix.value=1;
  // el retrato se dibuja primero: usa el mismo lienzo y la escena lo tapa después
  if(!sinPintar&&cajaEl.classList.contains('con-cara')&&S.hablando&&TIENE_CARA.has(S.hablando)){const ev=JUEGO&&JUEGO.evento;pintarRetrato(S.hablando,t,dt,escribiendo||!!(ev&&T_now<ev.t0+1.4));}
  if(sinPintar);
  else if(escena.nombre==='negro'&&!trans&&!(j&&j.esc3)){ren.setRenderTarget(POST.rt);ren.setClearColor(0,1);ren.clear();ren.setRenderTarget(null);ren.clear();}
  else{if(Q.sinSombra)ren.shadowMap.needsUpdate=((t*8)|0)!==((t-dt)*8|0);pintar(E3.esc,ENC.usa?ENC:null);}
  sonidosEscena(t,dt);
}
let errores=0;
function loop(now){
  const ms=now-tPrev,dt=Math.min(0.05,Math.max(0,ms/1000));tPrev=now;
  if(V.w!==cvGL.clientWidth||V.h!==cvGL.clientHeight)medidas();
  if(inv.hidden||RAPIDO){try{paso(dt);cuidarRitmo(ms);}catch(err){inp.pulso=false;if(errores++<3)console.error(err);if(RAPIDO)throw err;}}
  requestAnimationFrame(loop);
}

// ============ eventos ============
opciones.addEventListener('click',ev=>{
  const b=ev.target.closest('.op');if(!b)return;ev.stopPropagation();
  if(b.dataset.i!=null){if(modo==='eleccion'&&!escribiendo)escoger(+b.dataset.i);return;}
  if(b.dataset.vida&&modo==='menuFinal'){clic();if(b.dataset.vida==='fin')mostrarInventario();else verVida(b.dataset.vida,mostrarMenuFinal);}
});
cajaEl.addEventListener('click',tocar);
bSeguir.addEventListener('click',e=>{e.stopPropagation();tocar();});
function abrirMenu(){menuEl.hidden=false;bMenu.setAttribute('aria-expanded','true');}
function cerrarMenu(){menuEl.hidden=true;bMenu.setAttribute('aria-expanded','false');}
bMenu.addEventListener('click',()=>{if(menuEl.hidden)abrirMenu();else cerrarMenu();});
addEventListener('pointerdown',e=>{if(!menuEl.hidden&&!e.target.closest('#menu,#b-menu'))cerrarMenu();},true);

const TECLA={ArrowLeft:'izq',a:'izq',A:'izq',ArrowRight:'der',d:'der',D:'der',ArrowUp:'arr',w:'arr',W:'arr',ArrowDown:'aba',s:'aba',S:'aba',' ':'acc',Enter:'acc',e:'acc',E:'acc',Shift:'corre'};
addEventListener('keydown',e=>{
  const k=e.key,enMenu=e.target&&e.target.closest&&e.target.closest('#menu,#hud');
  if(k==='Escape'){if(!menuEl.hidden){cerrarMenu();bMenu.focus();}else if(!hudEl.hidden){abrirMenu();menuEl.firstElementChild.focus();}return;}
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(modo==='explorar'||modo==='juego'){
    const q=TECLA[k];if(!q||(enMenu&&q==='acc'))return;if(k!=='Shift')e.preventDefault();
    if(q==='acc'){if(!e.repeat){inp.acc=true;inp.pulso=true;}}else inp[q]=true;
    return;
  }
  if(modo==='titulo'||modo==='inventario'||modo==='menuFinal'||enMenu)return;
  if(e.target&&e.target.tagName==='BUTTON'&&e.target!==bSeguir&&(k===' '||k==='Enter'))return;
  if(k===' '||k==='Enter'){e.preventDefault();if(!e.repeat)tocar();}
  else if(modo==='eleccion'&&!escribiendo&&eleccion&&/^[1-9]$/.test(k)&&+k<=eleccion.ops.length)escoger(+k-1);
});
addEventListener('keyup',e=>{const q=TECLA[e.key];if(q)inp[q]=false;});
addEventListener('blur',()=>{inp.izq=inp.der=inp.arr=inp.aba=inp.acc=inp.corre=false;});
function mantener(el,k){
  const on=e=>{e.preventDefault();e.stopPropagation();if(!A.ctx)audioInit();inp[k]=true;if(k==='acc')inp.pulso=true;el.classList.add('activo');try{el.setPointerCapture(e.pointerId);}catch(_){}};
  const off=()=>{inp[k]=false;el.classList.remove('activo');};
  el.addEventListener('pointerdown',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('lostpointercapture',off);
  el.addEventListener('click',e=>e.stopPropagation());el.addEventListener('contextmenu',e=>e.preventDefault());
}
mantener(bIzq,'izq');mantener(bAcc,'acc');mantener(bDer,'der');
// palanca para el dedo
{let id=null;const mv=e=>{const r=palanca.getBoundingClientRect(),R_=r.width/2;let x=(e.clientX-r.left-R_)/(R_*0.72),y=(e.clientY-r.top-R_)/(R_*0.72);const L=Math.hypot(x,y);if(L>1){x/=L;y/=L;}inp.jx=x;inp.jy=y;pomo.style.transform=`translate(${(x*R_*0.6).toFixed(1)}px,${(y*R_*0.6).toFixed(1)}px)`;},fin=e=>{if(e.pointerId!==id)return;id=null;inp.jx=inp.jy=0;pomo.style.transform='';};
 palanca.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();id=e.pointerId;if(!A.ctx)audioInit();try{palanca.setPointerCapture(id);}catch(_){}mv(e);});palanca.addEventListener('pointermove',e=>{if(e.pointerId===id)mv(e);});palanca.addEventListener('pointerup',fin);palanca.addEventListener('pointercancel',fin);palanca.addEventListener('lostpointercapture',fin);}

// tocar la escena: caminar, girar la cámara, jugar o seguir leyendo
let arr=null;
cvGL.addEventListener('pointerdown',e=>{
  if(e.button)return;arr={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,mov:false,modo};try{cvGL.setPointerCapture(e.pointerId);}catch(_){}
  if(modo==='juego'){e.preventDefault();inp.px=e.clientX;inp.acc=true;inp.pulso=true;inp.pid=e.pointerId;}
});
cvGL.addEventListener('pointermove',e=>{
  if(e.pointerType!=='touch'){V.raton=true;V.px=e.clientX/V.w*2-1;V.py=e.clientY/V.h*2-1;}
  if(modo==='juego'&&inp.pid===e.pointerId){inp.px=e.clientX;return;}
  if(!arr||arr.id!==e.pointerId)return;const dx=e.clientX-arr.x,dy=e.clientY-arr.y;if(Math.hypot(e.clientX-arr.x0,e.clientY-arr.y0)>9)arr.mov=true;arr.x=e.clientX;arr.y=e.clientY;
  if(arr.mov&&explora&&E3.persigue&&modo==='explorar'){explora.cy-=dx*0.0062;explora.cp=clamp(explora.cp+dy*0.005,-0.75,1);explora.mano=2.6;}
});
const soltar=e=>{
  if(inp.pid===e.pointerId){inp.acc=false;inp.px=null;inp.pid=null;}
  if(!arr||arr.id!==e.pointerId)return;const a=arr;arr=null;if(e.type==='pointercancel'||a.mov||a.modo!==modo)return;
  if(modo==='explorar')tocarExplora(e.clientX,e.clientY);else if(modo!=='juego')tocar();
};
cvGL.addEventListener('pointerup',soltar);cvGL.addEventListener('pointercancel',soltar);cvGL.addEventListener('contextmenu',e=>e.preventDefault());

addEventListener('pointerdown',()=>{if(!A.ctx){audioInit();if(modo==='titulo')musica('titulo');}},{passive:true});
function etiquetaSon(){bSon.textContent='Sonido: '+(A.on?'sí':'no');bSon.setAttribute('aria-pressed',A.on?'true':'false');}
function etiquetaAuto(){bAuto.textContent='Texto: '+(AUTO?'avanza solo':'lo avanzas tú');bAuto.setAttribute('aria-pressed',AUTO?'true':'false');}
bSon.addEventListener('click',()=>{audioInit();sonido(!A.on);etiquetaSon();});
bAuto.addEventListener('click',()=>{AUTO=!AUTO;try{localStorage.setItem('casinada.auto',AUTO?'si':'no');}catch(e){}etiquetaAuto();if(!AUTO)clearAuto();else if(modo==='texto'&&!escribiendo)programarAuto();});
etiquetaSon();etiquetaAuto();
$('b-reset').addEventListener('click',()=>{musica(null);pantallaTitulo();});
$('b-empezar').addEventListener('click',()=>{audioInit();iniciarJuego();});
$('b-bosque').addEventListener('click',()=>{audioInit();caminarBosque();});
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tPrev=performance.now();if(modo==='texto'&&!escribiendo)programarAuto();}});
cvGL.addEventListener('webglcontextlost',e=>e.preventDefault());

// ============ arranque ============
const cuadro=()=>new Promise(r=>requestAnimationFrame(()=>setTimeout(r,0)));
async function preparar(n){ // compila y sube a la tarjeta una escena antes de que haga falta
  const o=escena3(n);ren.setRenderTarget(POST.rt);try{await ren.compileAsync(o.esc,CAM);}catch(e){}
}
async function arrancar(){
  const carga=$('cargando');
  if(!ren){$('carga-txt').innerHTML='Este navegador no puede mostrar 3D. Puedes jugar la <a href="version-2d.html">versión original en pixel art</a>.';return;}
  if(document.fonts&&document.fonts.load&&!RAPIDO)await Promise.race([Promise.all(['40px "Lilita One"','24px VT323','20px Literata'].map(f=>document.fonts.load(f).catch(()=>{}))),new Promise(r=>setTimeout(r,1800))]);
  medidas();
  const orden=['titulo','depa','bosque','metro','oficina','calle','cocina','espejo','hospital','terraza','lobby','correos','mole'];
  if(!RAPIDO)for(let i=0;i<orden.length;i++){escena3(orden[i]);$('avance').style.width=Math.round((i+1)/orden.length*80+8)+'%';await cuadro();}
  if(!RAPIDO)await Promise.race([preparar('titulo'),new Promise(r=>setTimeout(r,4000))]);
  $('avance').style.width='100%';
  tPrev=performance.now();requestAnimationFrame(loop);
  const hot=window.claude&&window.claude.hot;
  if(hot&&typeof hot.snapshot==='function')hot.snapshot(()=>({v:2,punto:jugando?punto:null}));
  pantallaTitulo();
  if(hot&&typeof hot.ready==='function')hot.ready(d=>{if(d&&d.v===2&&d.punto)restaurar(d.punto);});
  await cuadro();await cuadro();carga.classList.add('fuera');setTimeout(()=>{carga.hidden=true;},800);listo3=true;
  if(!RAPIDO)for(const n of orden.slice(1)){await preparar(n);await new Promise(r=>setTimeout(r,120));}
  Q.listo=true;
}
if(RAPIDO)window.__casinada={estado:()=>({escena:escena.nombre,v:escena.v,modo,escribiendo,camino:S.camino,dia:S.diaNum,listo:listo3,errores,
  explora:explora?{x:+explora.x.toFixed(2),z:+explora.z.toFixed(2),cerrado:!!explora.cerrado,dest:explora.dest,cerca:explora.cerca?explora.cerca.verbo:null,hs:explora.hs.map(h=>({en:h.en,verbo:h.verbo,fin:!!h.fin,p:h.an.p}))}:null,
  juego:JUEGO?JUEGO.p.tipo:null,opciones:[...opciones.querySelectorAll('.op')].map(b=>b.textContent),vistos:Object.keys(S.vistos),flags:Object.assign({},S.flags),inventario:!inv.hidden,llamadas:ren.info.render.calls,tri:ren.info.render.triangles}),
  irA:en=>{const h=explora&&explora.hs.find(x=>x.en===en);if(h)irHotspot(h);return !!h;},
  pon:(x,z,ry)=>{if(explora){explora.x=x;explora.z=z;if(ry!=null){explora.ry=explora.cy=ry;}cam.snap=true;}},
  a:(x,z)=>{if(explora){explora.dest=[x,z];explora.auto=null;}},JUEGO:()=>JUEGO,BQ:()=>BQ,V,inp,
  avanza:(seg,cada)=>{sinPintar=true;try{for(let k=0;k<seg;k+=1/30){if(cada)cada(k);paso(1/30);}}finally{sinPintar=false;}},
  ver:(n,v,k,i,fin)=>{limpiarTodo();tituloEl.classList.remove('on');hudEl.hidden=false;jugando=true;libre=false;modo='lapso';S=k?(fin?estadoFinal(k):estadoCap(k,i)):S0();hud();ponerEscena(n,v,0.01,true);},
  jugar:(p,n,v,k,i)=>{limpiarTodo();tituloEl.classList.remove('on');hudEl.hidden=false;jugando=true;libre=false;S=k?estadoCap(k,i):S0();hud();ponerEscena(n,v,0.01,true);iniciarMini(p);},
  decir:(p,n,v,k,i)=>{limpiarTodo();tituloEl.classList.remove('on');hudEl.hidden=false;jugando=true;S=k?estadoCap(k,i):S0();hud();ponerEscena(n,v,0.01,true);cola=[p];avanzar();},
  explorar:(e,k,i)=>{limpiarTodo();tituloEl.classList.remove('on');hudEl.hidden=false;jugando=true;S=k?estadoCap(k,i):S0();hud();iniciarExplora(e);}};
arrancar();
