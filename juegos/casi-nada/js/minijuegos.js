// ============ CASI NADA 3D · los siete minijuegos ============
const DUR=RAPIDO&&!window.__JN?0.15:1,INTRO=RAPIDO&&!window.__JN?0.05:2.6;
let JUEGO=null;
function reloj12(m){m=((Math.round(m)%1440)+1440)%1440;const h=(m/60)|0,mm=m%60;return (h%12||12)+':'+String(mm).padStart(2,'0')+(h<12?' a.m.':' p.m.');}
function capi(s){s=String(s).toLowerCase();return s.charAt(0).toUpperCase()+s.slice(1);}
function listaY(a){return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' y '+a[a.length-1];}
// dónde cae el dedo, en metros, sobre una línea horizontal de la escena
function mundoX(px,y,z){const a=proyectar(-1,y,z).x,b=proyectar(1,y,z).x;return (px-a)/(b-a)*2-1;}

// ---------- medidor y datos en pantalla ----------
const mini_={};
function pon1(k,el,prop,v){if(mini_[k]!==v){mini_[k]=v;el[prop]=v;}}
function mini(o){
  const m=$('mini'),md=$('medidor');
  if(!o){pon1('on',m,'className','');for(const k in mini_)if(k!=='on')delete mini_[k];md.innerHTML='';$('datos').textContent='';$('aviso').textContent='';return;}
  pon1('on',m,'className','on');
  if(!md.firstChild)md.innerHTML='<div class="z"></div><div class="f"></div><div class="a"></div>';
  const [z,f,a]=md.children;
  pon1('md',md,'hidden',o.zona==null&&o.lleno==null&&o.aguja==null);
  pon1('z',z,'hidden',o.zona==null);if(o.zona){pon1('zl',z.style,'left',(o.zona[0]*100).toFixed(1)+'%');pon1('zw',z.style,'width',((o.zona[1]-o.zona[0])*100).toFixed(1)+'%');pon1('zc',z.style,'background',o.zonaC||'#4a3b1e');}
  pon1('f',f,'hidden',o.lleno==null);if(o.lleno!=null){pon1('fw',f.style,'width',(clamp(o.lleno,0,1)*100).toFixed(1)+'%');pon1('fc',f.style,'background',o.llenoC||'#ff5fa8');}
  pon1('a',a,'hidden',o.aguja==null);if(o.aguja!=null){pon1('al',a.style,'left',(clamp(o.aguja,0,1)*100).toFixed(1)+'%');pon1('ac',a,'className','a '+(o.agujaC||''));}
  pon1('bg',md.style,'background',o.fondo||'#141210');
  pon1('d',$('datos'),'innerHTML',(o.datos||[]).map(d=>`<span class="${d[1]||''}">${esc(d[0])}</span>`).join(''));
  pon1('av',$('aviso'),'textContent',o.aviso||'');
}

// ---------- marco común ----------
function iniciarMini(p){
  const f=JUEGOS[p.tipo];if(!f){avanzar();return;}
  clearAuto();corte(0.45);
  const j=f(p);j.p=p;j.tt=0;j.evento=null;JUEGO=j;modo='juego';inp.pulso=false;cam.snap=true;for(const k in REP)REP[k].nuevo=true;
  uiJuego();
}
function uiJuego(){
  const j=JUEGO;if(!j)return;
  S.hablando=null;ponCaja({quien:j.label,quienC:'#e7c36a',txt:j.instr,clase:'tenue'});
  ponerControles(j.accion||'',!!j.accion,!!j.lados);sr.textContent=j.label+'. '+j.instr;
}
function etiquetaAccion(t){if(modo==='juego')ponerControles(t||'',!!t,!!(JUEGO&&JUEGO.lados));}
function eventoJuego(q,t,dur){
  const j=JUEGO;if(!j)return;
  j.evento={q,t0:T_now,hasta:T_now+(dur||3.4)};
  const info=VOZ[q]||VOZ.N;S.hablando=q;
  ponCaja({quien:q==='N'?'':q,quienC:info.c,txt:t,clase:info.dig?'digital':'',cara:TIENE_CARA.has(q)});sr.textContent=(q==='N'?'':q+': ')+t;
  if(info.b)for(let i=0;i<5;i++)setTimeout(()=>blip(info.b,info.tipo),i*70);
}
function bannerJuego(j){
  const b=$('banner'),e=j&&j.t0j==null,on=!!j&&(e||j.tt-j.t0j<0.5);
  pon1('_bo',b,'className',on?'capa on':'capa');if(!on)return;
  pon1('_b1',b.firstElementChild,'textContent',j.label);pon1('_b2',b.lastElementChild,'textContent',e?(j.tt<INTRO-0.9?'¿Listo?':'Listo…'):'¡Ya!');
}
function terminarMini(){
  const j=JUEGO;JUEGO=null;
  corte(0.5);if(j&&j.guarda)j.guarda();mini(null);bannerJuego(null);cam.snap=true;for(const k in REP)REP[k].nuevo=true;
  ocultarControles();S.hablando=null;
  const r=j&&j.resultado?j.resultado():'';
  if(r)cola.unshift({q:'N',t:r});
  modo='espera';avanzar();
}

// ================= correos: el trabajo que no se acaba =================
const XC=x=>(x-86)*0.0225,YC=y=>2.45-(y-12)*0.0275;
let MSOBRE=null;
function matSobre(){return MSOBRE||(MSOBRE=vm('#ffffff',{r:0.8,map:lienzo(128,84,x=>{x.fillStyle='#fbf9f2';x.fillRect(0,0,128,84);x.strokeStyle='#a9a08e';x.lineWidth=3;x.strokeRect(1.5,1.5,125,81);x.beginPath();x.moveTo(3,4);x.lineTo(64,48);x.lineTo(125,4);x.stroke();x.fillStyle='#e0473a';x.beginPath();x.arc(108,64,8,0,7);x.fill();})}));}
ESC3.correos=()=>{
  const esc=new THREE.Scene();esc.background=new THREE.Color('#20242f');
  const pf=mat('#6f7a94',{mate:true});plano(esc,16,14,vm('#ffffff',{map:texYeso('#8d97b0',[5,4])}),0,5,-2.2);caja(esc,12,2.1,0.08,pf,0,-0.1,-1.5,{r:0.02});caja(esc,12,0.06,0.12,'#aab1c4',0,2.0,-1.5);
  caja(esc,9,0.12,6.4,vm('#ffffff',{map:texTablas('#a9835f','#b9936d','#7d5d42',[2.8,2],5),r:0.55}),0,-0.12,2.05,{r:0.03});
  const mo=mat('#1b1d24',{r:0.4});caja(esc,4.1,2.55,0.16,mo,0,0.34,-0.82,{r:0.06});caja(esc,0.4,0.36,0.1,mo,0,0,-0.95);caja(esc,1.2,0.03,0.5,mo,0,0,-0.9,{r:0.015});
  const tp=lienzo(1024,620,()=>{}),pan=plano(esc,3.9,2.36,vm('#ffffff',{luz:1.1,map:tp}),0,1.62,-0.735,{din:true,sombra:false});
  const pinta=lentoT(0.25,(t,n,hr,nv)=>{const x=tp.userData.ctx;x.fillStyle=n?'#141c2c':'#33507a';x.fillRect(0,0,1024,620);x.fillStyle=n?'#22345a':'#1f3a63';x.fillRect(0,0,1024,78);x.fillStyle='#fff';x.font='44px "Lilita One",sans-serif';x.fillText('Bandeja de entrada',28,54);x.textAlign='right';x.font='52px VT323,monospace';x.fillText(hr,996,56);x.textAlign='left';const r=rng(3);for(let i=0;i<9;i++){const y=96+i*58;x.fillStyle=n?'#1a2438':'#3f6092';x.fillRect(22,y,980,48);x.fillStyle=n?'#2f4066':'#7593bf';x.fillRect(70,y+13,150+r()*120,9);x.fillRect(330,y+13,300+r()*300,9);x.fillRect(330,y+28,200+r()*300,7);x.fillStyle=i<3+nv?'#e0473a':(n?'#2f4066':'#5f7fae');x.beginPath();x.arc(46,y+24,8,0,7);x.fill();}tp.needsUpdate=true;});
  // cosas de tu escritorio
  caja(esc,1.15,0.03,0.36,mat('#d5d8e0',{r:0.5}),-0.1,0,1.32,{r:0.012});for(let j=0;j<4;j++)for(let i=0;i<13;i++)caja(esc,0.07,0.014,0.062,mat('#f4f5f8',{r:0.5}),-0.6+i*0.083,0.03,1.21+j*0.075,{r:0.006});
  torno(esc,[[0.001,0],[0.1,0],[0.11,0.26],[0.095,0.26],[0.09,0.03],[0.001,0.03]],mat('#efeae0',{r:0.3}),-2.3,0,0.45);toro(esc,0.07,0.016,mat('#efeae0',{r:0.3}),-2.41,0.13,0.45);disco(esc,0.094,mat('#3a2218',{r:0.2}),-2.3,0.22,0.45,{rx:-PI/2});
  {const q=grupo(esc,2.45,0,0.1,-0.35,true);q.rotation.x=-0.16;caja(q,0.42,0.52,0.03,mat('#c9a45a',{prot:true,r:0.4}),0,0,0,{r:0.01});plano(q,0.34,0.43,vm('#ffffff',{prot:true,map:lienzo(128,160,x=>{x.fillStyle='#a9c2d6';x.fillRect(0,0,128,160);x.fillStyle='#d77a8a';x.beginPath();x.ellipse(64,150,44,46,0,0,7);x.fill();x.fillStyle='#3a2b26';x.beginPath();x.arc(64,66,34,0,7);x.arc(64,30,15,0,7);x.fill();x.fillStyle='#c98d62';x.beginPath();x.ellipse(64,76,27,31,0,0,7);x.fill();x.fillStyle='#17100e';x.fillRect(52,70,6,8);x.fillRect(71,70,6,8);x.strokeStyle='#6a2f26';x.lineWidth=3;x.beginPath();x.arc(64,82,11,0.4,2.7);x.stroke();})}),0,0.26,0.017);}
  ['#f4d35e','#ff9ab8','#9adf8a'].forEach((c,i)=>caja(esc,0.26,0.26,0.006,mat(c,{mate:true}),2.32+i*0.05,1.0+i*0.34,-0.72,{r:0,rz:(i-1)*0.12}));caja(esc,0.02,0.5,0.02,mo,2.4,0.9,-0.8);
  // la bandeja
  const ban=grupo(esc,0,0,0.95),bm=mat('#3f6fb8',{r:0.35,prot:true});caja(ban,0.62,0.03,0.42,bm,0,0,0,{r:0.012});for(const s of [1,-1]){caja(ban,0.03,0.13,0.42,bm,s*0.3,0,0,{r:0.012});}caja(ban,0.62,0.13,0.03,bm,0,0,-0.2,{r:0.012});caja(ban,0.62,0.06,0.03,bm,0,0,0.2,{r:0.012});fundir(ban);
  const dentro=[];for(let i=0;i<7;i++){const q=caja(ban,0.27,0.014,0.18,matSobre(),(hash(i,1,1)-0.5)*0.2,0.03+i*0.014,(hash(i,2,1)-0.5)*0.12,{ry:(hash(i,3,1)-0.5)*0.7,r:0.003,din:true});q.visible=false;dentro.push(q);}
  const gs=new THREE.BoxGeometry(0.33,0.218,0.014),vivos=[];for(let i=0;i<46;i++){const q=new THREE.Mesh(gs,matSobre());q.castShadow=true;q.visible=false;esc.add(q);vivos.push(q);}
  const mont=new THREE.InstancedMesh(gs,matSobre(),90);mont.castShadow=mont.receiveShadow=true;mont.frustumCulled=false;mont.count=0;esc.add(mont);
  // llamadas: teléfonos rojos con nombre
  const tels=[];for(let i=0;i<6;i++){const q=grupo(esc,0,0,0),ro=mat('#e2452f',{prot:true,r:0.35}),bl=mat('#ffffff',{prot:true,r:0.3});esf(q,0.17,ro,0,0,0,{s:[1,1,0.45]});tubo(q,[[-0.075,0.06,0.085],[-0.03,-0.035,0.1],[0.075,-0.07,0.085]],0.022,bl);cap(q,0.032,0.03,bl,-0.075,0.062,0.085,{rz:0.8});cap(q,0.032,0.03,bl,0.075,-0.065,0.085,{rz:0.8});fundir(q);
    const c={};for(const n of ['MAMÁ','LUPE']){c[n]=plano(q,0.44,0.13,vm('#ffffff',{luz:1.1,prot:true,map:rotulo(n==='LUPE'?'DOÑA LUPE':n,{w:256,h:76,fondo:'#3a1410',c:'#ffd0c6'})}),0,-0.26,0.06,{sombra:false});}q.userData.c=c;q.visible=false;tels.push(q);}
  const hz=cielo(esc,'#f2f4ff','#8a7a70',1.3),so=sol(esc,'#fff6ea',2.4,[-2.4,5.5,4.5],[0,0.4,0],4,{far:14,radio:4}),pa=foco(esc,'#9fd0ff',5,0,1.7,0.5,6,1.3),s1=foco(esc,'#ff2a2a',0,-2.4,2.4,1.5,9,1),s2=foco(esc,'#2a5bff',0,2.4,2.4,1.5,9,1);
  fundir(esc);const D=new THREE.Object3D(),caidos=[];
  return {esc,expo:1.0,bloom:0.45,vin:0.36,vivos,tels,ban,dentro,
    limpia(){caidos.length=0;mont.count=0;dentro.forEach(q=>q.visible=false);},
    cae(x){let h=0;for(const c of caidos)if(Math.abs(c[0]-x)<0.24)h+=0.015;const z=0.62+Math.random()*0.75;caidos.push([x,Math.min(h,0.42),z]);const i=caidos.length-1;if(i>=90)return;D.position.set(x+(Math.random()-0.5)*0.08,0.01+Math.min(h,0.42),z);D.rotation.set(-PI/2+(Math.random()-0.5)*0.2,(Math.random()-0.5)*0.2,Math.random()*6.3);D.updateMatrix();mont.setMatrixAt(i,D.matrix);mont.instanceMatrix.needsUpdate=true;mont.count=i+1;},
    toma:()=>({p:[0,1.78,4.7],m:[0,1.2,0],fov:38,recorte:0.93,par:0.2}),
    act(t,dt){const j=JUEGO;if(!j||!j.pinta3)return;const n=!!j.p.noche;hz.intensity=n?0.4:1.35;hz.color.set(n?'#7f8fd0':'#f2f4ff');so.intensity=n?0.35:2.4;pa.intensity=n?9:3;esc.background.set(n?'#0b0e18':'#20242f');
      const e=j.sirena>=0?j.tt-j.t0j-j.sirena:9,k=e<4.4?22*(1-suave(3.4,4.4,e)):0,p=reduceMotion?0.5:0.5+0.5*Math.sin(t*9);s1.intensity=k*p;s2.intensity=k*(1-p);
      pinta(t,n,reloj12(j.hora()),j.p.nivel||1);j.pinta3(t,dt,this);}};
};
function jCorreos(p){
  const nivel=p.nivel||1,dur=(p.dur||(12+nivel*2))*DUR,noche=!!p.noche,LL=['LUPE','LUPE','MAMÁ','LUPE','LUPE','MAMÁ','LUPE'];
  const j={label:'Correos',accion:null,lados:true,esc3:'correos',instr:p.llamadas?'Atrapa los correos con la bandeja. Si cae una llamada, intenta contestarla.':'Mueve la bandeja con las flechas, o arrastrando el dedo. Atrapa los correos antes de que se te junten.',
    dur,x:76,items:[],pila:0,ok:0,llam:0,no:0,golpe:0,sirena:-1,aviso:0};
  let prox=0.35,proxL=1.6,id=0;const E=escena3('correos');E.limpia();
  j.hora=()=>{const f=clamp(((j.tt-(j.t0j==null?j.tt:j.t0j))/dur),0,1);return p.llamadas?972+226*f:noche?1270+150*f:540+540*f;};
  j.update=(dt,tt)=>{
    if(inp.izq)j.x-=125*dt;if(inp.der)j.x+=125*dt;
    if(inp.px!=null)j.x+=(mundoX(inp.px,0.2,0.95)/0.0225+86-10-j.x)*Math.min(1,dt*16);
    j.x=clamp(j.x,8,144);
    const f=clamp(tt/dur,0,1),vel=(24+nivel*7)*(1+f*0.9);
    prox-=dt;
    if(prox<=0){prox=Math.max(0.22,1-nivel*0.13-f*0.3)*(0.7+Math.random()*0.6);j.items.push({id:id++,x:10+Math.random()*144,y:12,v:vel*(0.85+Math.random()*0.3),l:false});}
    if(p.llamadas){proxL-=dt;if(proxL<=0){proxL=2.4+Math.random()*1.4;j.llam++;j.items.push({id:id++,x:16+Math.random()*128,y:12,v:vel*0.75,l:true,q:LL[(j.llam-1)%LL.length]});ping();}}
    for(let i=j.items.length-1;i>=0;i--){
      const it=j.items[i];
      if(it.reb){it.vy+=170*dt;it.x+=it.vx*dt;it.y+=it.vy*dt;if(it.y>126||it.x<-60||it.x>250)j.items.splice(i,1);continue;}
      it.y+=it.v*dt;
      const w=it.l?9:7;
      if(it.y+5>=90&&it.y<=95&&it.x+w>j.x-1&&it.x<j.x+21){
        if(!it.l){j.ok++;j.items.splice(i,1);j.golpe=1;clic();}
        else{it.reb=true;it.vy=-100;it.vx=(it.x+4<j.x+10?-1:1)*(60+Math.random()*30);j.no=0.9;rebote();}
        continue;
      }
      if(it.y>101){j.items.splice(i,1);if(!it.l){j.pila++;E.cae(XC(it.x+3.5));}else j.aviso=1.3;}
    }
    j.no=Math.max(0,j.no-dt);j.aviso=Math.max(0,j.aviso-dt);j.golpe=Math.max(0,j.golpe-dt*5);
    if(p.evento==='sofia'&&j.sirena<0&&tt>=dur*0.45){j.sirena=tt;sirena();eventoJuego('El Estoico','SIGUE. NO ES TU PROBLEMA.',4);}
    if(tt>=dur)j.fin=true;
  };
  j.pinta3=(t,dt,e)=>{
    e.ban.position.set(XC(j.x+10),0.012-j.golpe*0.02,0.95);e.ban.rotation.z=amort(e.ban.rotation.z,clamp((inp.izq?1:0)-(inp.der?1:0),-1,1)*0.06,8,dt);
    e.dentro.forEach((q,i)=>q.visible=i<Math.min(7,j.ok));
    let a=0,b=0;
    for(const it of j.items){
      const u=clamp((it.y-12)/46,0,1),z=lerp(-0.68,0.95,u*u*(3-2*u)),s=suave(12,17,it.y);
      if(!it.l){const q=e.vivos[a++];if(!q)continue;q.visible=true;q.position.set(XC(it.x+3.5),YC(it.y),z);const w=reduceMotion?0:1;q.rotation.set(-0.15-u*0.5+Math.sin(t*3+it.id)*0.25*w*u,Math.sin(t*2.2+it.id*2)*0.4*w*u,Math.sin(t*2.7+it.id*1.3)*0.3*w*u);q.scale.setScalar(0.4+0.6*s);}
      else{const q=e.tels[b++];if(!q)continue;q.visible=true;q.position.set(XC(it.x+4.5),YC(it.y)+0.12,z+(it.reb?0.5:0));q.rotation.z=it.reb?t*9:Math.sin(t*26)*0.13*(reduceMotion?0:1);q.scale.setScalar(0.5+0.5*s);for(const n in q.userData.c)q.userData.c[n].visible=n===it.q;}
    }
    for(;a<e.vivos.length;a++)e.vivos[a].visible=false;for(;b<e.tels.length;b++)e.tels[b].visible=false;
    const si=j.sirena>=0&&j.tt-j.t0j-j.sirena<3;
    mini({datos:[['Contestados '+j.ok,'v'],['Sin contestar '+j.pila,j.pila?'r':''],[reloj12(j.hora()),'']],aviso:si?'Sofía se desmayó':j.no>0?'¡NO!':j.aviso>0?'Llamada perdida':''});
    if(j.no>0||(j.evento&&j.evento.q==='El Estoico'))vozEncima('El Estoico',t);
  };
  j.guarda=()=>{E.vivos.forEach(q=>q.visible=false);E.tels.forEach(q=>q.visible=false);};
  j.resultado=()=>{
    if(p.llamadas)return j.llam?`Contestaste ${j.ok} correos. Te llamaron ${j.llam} ${j.llam===1?'vez':'veces'}. No contestaste ninguna.`:`Contestaste ${j.ok} correos. No contestaste el teléfono.`;
    let r=`Contestaste ${j.ok} ${j.ok===1?'correo':'correos'}. Quedaron ${j.pila} sin contestar.`;
    if(S.camino==='casi')r+=' A las seis apagas la computadora. Los demás pueden esperar a mañana.';
    else if(nivel>=2)r+=' Mañana habrá más.';
    return r;
  };
  return j;
}

// ================= metro: no pisar a nadie =================
function jMetro(p){
  const dur=12*DUR;
  const j={label:'El metro',accion:null,lados:true,instr:'El vagón frena y arranca. Equilíbrate con las flechas, o tocando a los lados, para no pisar a nadie.',dur,b:0,v:0,fz:0,tropiezos:0,cae:0,lado:1,aviso:0};
  let prox=0.7;
  j.update=(dt,tt)=>{
    prox-=dt;if(prox<=0){prox=0.9+Math.random()*1.2;j.fz=(Math.random()<0.5?-1:1)*(1.8+Math.random()*1.4);j.aviso=0.7;traqueteo();cam.temblor=0.035;}
    j.v+=j.fz*dt*2;j.fz*=Math.pow(0.08,dt);
    let c=0;if(inp.izq)c-=1;if(inp.der)c+=1;if(!c&&inp.px!=null)c=inp.px<V.w/2?-1:1;
    j.v+=c*3.2*dt;j.v*=Math.pow(0.3,dt);j.b+=j.v*dt+j.b*0.5*dt;
    if(Math.abs(j.b)>=1){j.tropiezos++;j.cae=1.1;j.lado=Math.sign(j.b);j.b=0;j.v=0;tropezon();cam.temblor=0.06;}
    j.cae=Math.max(0,j.cae-dt);j.aviso=Math.max(0,j.aviso-dt);
    if(tt>=dur)j.fin=true;
  };
  j.toma=()=>({p:[-0.15,1.62,3.1],m:[-0.12,1.24,-0.1],fov:38,recorte:0.5,k:4,ladeo:clamp(-j.b*0.03-j.fz*0.012,-0.06,0.06)});
  j.mundo=()=>{const m=Math.abs(j.b);mini({zona:[0.33,0.67],zonaC:'#2f4a36',aguja:0.5+j.b*0.48,agujaC:m>0.7?'mal':m<0.34?'bien':'',datos:[[j.tropiezos?'Pisotones '+j.tropiezos:'Nadie pisado',j.tropiezos?'r':'v']],aviso:j.cae>0?'¡Perdón!':j.aviso>0?(j.fz<0?'Frena':'Arranca'):''});};
  j.resultado=()=>j.tropiezos===0?'Llegas sin pisar a nadie. Nadie lo nota.':`Llegas. Pisaste a ${j.tropiezos} ${j.tropiezos===1?'persona':'personas'}. Nadie levantó la vista del teléfono.`;
  return j;
}

// ================= lagartijas en vivo =================
let TRIPIE=null;
function tripie(){
  if(TRIPIE)return TRIPIE;const q=new THREE.Group(),m=mat('#2b2e3b',{r:0.4});for(let i=0;i<3;i++){const a=i/3*PI*2+0.5;const p=cil(q,0.011,0.013,0.68,m,0,0,0,{n:7});p.position.set(Math.cos(a)*0.13,0.31,Math.sin(a)*0.13);p.rotation.set(Math.sin(a)*0.38*-1,0,Math.cos(a)*0.38);}
  caja(q,0.19,0.36,0.02,mat('#121318',{r:0.3}),0,0.62,0,{r:0.018});plano(q,0.165,0.32,vm('#8fe0ff',{luz:1.7,prot:true}),0,0.8,0.0112);toro(q,0.17,0.016,mat('#fff4e0',{luz:2.2,prot:true}),0,0.8,-0.03);fundir(q);
  q.userData.rec=esf(q,0.014,vm('#ff2d2d',{luz:2,prot:true}),0.06,0.94,0.014,{n:8,din:true});q.userData.luz=foco(q,'#dff2ff',3.4,0,0.85,0.3,3.5,1.3);
  const sh_=new THREE.Shape();sh_.moveTo(0,-0.05);sh_.bezierCurveTo(-0.07,0,-0.05,0.055,-0.022,0.045);sh_.bezierCurveTo(-0.008,0.04,0,0.028,0,0.022);sh_.bezierCurveTo(0,0.028,0.008,0.04,0.022,0.045);sh_.bezierCurveTo(0.05,0.055,0.07,0,0,-0.05);
  const gh=new THREE.ExtrudeGeometry(sh_,{depth:0.016,bevelEnabled:true,bevelSize:0.008,bevelThickness:0.008,bevelSegments:2,curveSegments:8});q.userData.cor=Array.from({length:26},()=>{const h=new THREE.Mesh(gh,mat('#ff3f63',{luz:1.15,prot:true}));h.visible=false;q.add(h);return h;});
  return TRIPIE=q;
}
function jLagartijas(p){
  const nivel=p.nivel||1,dur=(nivel>1?14:11)*DUR,per=nivel>1?1.1:1.5,TT=tripie(),esc_=E3.esc;
  esc_.add(TT);TT.visible=true;TT.position.set(1.02,0,0.42);TT.rotation.y=-1.25;
  const j={label:nivel>1?'Retiro de disciplina':'El club de las cinco',accion:'Bajar',instr:'Presiona la acción cuando la marca cruce el centro. Cada lagartija suma likes. Las que fallas también se ven en vivo.',dur,n:0,likes:0,abajo:0,cor:[],fallo:0,sinYo:true};
  const pos=tt=>Math.sin(tt/per*Math.PI*2);let ab=0;
  j.update=(dt,tt)=>{
    if(inp.pulso){
      if(Math.abs(pos(tt))<0.42){j.n++;j.likes+=nivel>1?40+((Math.random()*70)|0):6+((Math.random()*15)|0);j.abajo=1;for(let i=0;i<4;i++)j.cor.push({x:(Math.random()-0.5)*0.2,vy:0.42+Math.random()*0.3,t:-Math.random()*0.2,f:Math.random()*7});ding();}
      else{j.fallo=0.9;j.abajo=0.5;crujido();}
    }
    j.abajo=Math.max(0,j.abajo-dt*2.4);j.fallo=Math.max(0,j.fallo-dt);
    if(Math.random()<dt*1.2)j.cor.push({x:(Math.random()-0.5)*0.2,vy:0.4,t:0,f:Math.random()*7});
    for(let i=j.cor.length-1;i>=0;i--){j.cor[i].t+=dt;if(j.cor[i].t>1.7)j.cor.splice(i,1);}
    if(tt>=dur)j.fin=true;
  };
  j.toma=()=>({p:[0.45,0.95,3.35],m:[0.02,0.55,0.1],fov:35,recorte:0.72,k:4});
  j.mundo=(t,tt,dt)=>{
    ab=amort(ab,j.abajo,18,dt);ponYo(E3.esc,S,-0.95,0,0.2,PI/2,'lagartija',{baja:ab,tel:false,ohh:j.fallo>0.3});
    TT.userData.rec.visible=((t*2)|0)%2===0;
    TT.userData.cor.forEach((h,i)=>{const c=j.cor[i];h.visible=!!c&&c.t>0;if(!h.visible)return;h.position.set(c.x+Math.sin(c.t*5+c.f)*0.06,0.95+c.t*c.vy,0.06);h.rotation.set(0,Math.sin(c.t*3+c.f)*0.5+0.6,0);h.scale.setScalar(Math.min(1,c.t*6)*(1-suave(1.2,1.7,c.t)));});
    const pp=pos(tt),b=Math.abs(pp)<0.42;mini({zona:[0.5-0.42*0.46,0.5+0.42*0.46],aguja:0.5+pp*0.46,agujaC:b?'bien':'',datos:[['En vivo','r'],[j.n+(j.n===1?' lagartija':' lagartijas'),''],[j.likes+' likes','']],aviso:j.fallo>0?'DÉBIL':''});
    if(j.fallo>0)vozEncima('El Estoico',t);
  };
  j.guarda=()=>{TT.visible=false;TT.parent&&TT.parent.remove(TT);};
  j.resultado=()=>nivel>1?`${j.n} lagartijas en ayunas, después del agua helada. ${fmt(j.likes)} likes. Te tiemblan las manos hasta la noche.`:`${j.n} lagartijas a las cinco de la mañana. ${j.likes} likes. Nadie te preguntó cómo dormiste.`;
  return j;
}

// ================= el carrito =================
const PRODUCTOS=[['Audífonos',899,'audif','#2b2b33','#ff5fa8'],['Termo',349,'botella','#3f9c94','#d9f2ee'],['Tenis',1299,'zapato','#f4f4f0','#e94f4f'],['Lámpara LED',259,'lampara','#f4d35e','#2b2b33'],['Freidora',1599,'caja','#2b2b33','#9aa3ad'],['Taza motivacional',189,'taza','#f4f4f0','#f2c14e'],['Reloj',2199,'reloj','#2b2b33','#7fdcff'],['Suplemento',699,'botella','#e94f4f','#f4f4f0'],['Funda',149,'caja','#7a4ad6','#f4d35e'],['Silla gamer',3499,'silla','#e94f4f','#2b2b33']];
const MOLE_APP=[['Mole poblano',189,'cazuela','#4a2014','#a0522d'],['Mole negro',239,'cazuela','#1e120e','#7d4126'],['Mole exprés',149,'caja','#7a3a2a','#f4d35e']];
const SALA=[['Flores',459,'flores','#e94f8a','#5fae5a','unas flores'],['Oso de peluche',399,'oso','#b08a5e','#7a5a3e','un oso de peluche'],['Globo «Mejórate»',129,'globo','#e94f4f','#f4f4f0','un globo que dice «Mejórate»'],['Bocina',899,'caja','#2b2b33','#7fdcff','una bocina'],['Pijama',599,'caja','#9fc3d9','#f4f4f0','una pijama']];
function producto3(tp,c1,c2){
  const q=new THREE.Group(),a=mat(c1,{prot:true,r:0.35}),b=mat(c2,{prot:true,r:0.35}),N=mat('#1a1210',{prot:true,r:0.2});
  switch(tp){
    case 'caja':caja(q,0.5,0.4,0.4,a,0,-0.2,0,{r:0.04});caja(q,0.52,0.08,0.42,b,0,0.12,0,{r:0.02});caja(q,0.07,0.33,0.42,b,0,-0.205,0,{r:0.01});break;
    case 'botella':cil(q,0.13,0.13,0.42,a,0,-0.28,0);esf(q,0.13,a,0,0.14,0,{s:[1,0.5,1]});cil(q,0.07,0.07,0.13,b,0,0.17,0);cil(q,0.133,0.133,0.16,b,0,-0.16,0);break;
    case 'zapato':cap(q,0.12,0.32,a,0.02,-0.06,0,{rz:PI/2,s:[0.9,1,0.85]});esf(q,0.14,a,-0.15,0.04,0,{s:[0.9,1.1,0.8]});caja(q,0.6,0.07,0.23,b,0,-0.2,0,{r:0.034});for(let i=0;i<3;i++)caja(q,0.03,0.014,0.13,b,0.0+i*0.06,0.045-i*0.02,0,{rz:-0.3});cil(q,0.085,0.085,0.02,N,-0.15,0.165,0);break;
    case 'audif':toro(q,0.22,0.028,a,0,0,0,{arco:PI});for(const s of [1,-1]){cil(q,0.1,0.1,0.09,b,0,0,0,{rz:PI/2}).position.set(s*0.22,-0.06,0);cil(q,0.085,0.085,0.05,N,0,0,0,{rz:PI/2}).position.set(s*0.16,-0.06,0);}break;
    case 'lampara':torno(q,[[0.09,0.22],[0.2,0]],mat(c1,{prot:true,doble:true,em:c1,ei:0.7}),0,0.06,0);cil(q,0.018,0.018,0.36,b,0,-0.24,0);cil(q,0.13,0.14,0.035,b,0,-0.27,0);break;
    case 'taza':cil(q,0.17,0.15,0.32,a,0,-0.16,0);toro(q,0.09,0.024,a,0.2,0,0);cil(q,0.173,0.165,0.12,b,0,-0.08,0);disco(q,0.155,mat('#3a2218',{prot:true}),0,0.162,0,{rx:-PI/2});break;
    case 'reloj':caja(q,0.14,0.66,0.05,a,0,-0.33,-0.03,{r:0.024});caja(q,0.3,0.3,0.1,a,0,-0.15,0,{r:0.05});plano(q,0.23,0.23,vm(c2,{luz:1.5,prot:true}),0,0,0.052);break;
    case 'silla':caja(q,0.32,0.42,0.08,a,0,-0.02,-0.14,{r:0.035,rx:-0.1});caja(q,0.2,0.36,0.09,b,0,0.01,-0.13,{r:0.03,rx:-0.1});caja(q,0.36,0.08,0.32,a,0,-0.1,0.02,{r:0.035});cil(q,0.024,0.024,0.14,b,0,-0.24,0);for(let i=0;i<5;i++){const k=i/5*PI*2;caja(q,0.17,0.025,0.03,b,Math.cos(k)*0.085,-0.265,Math.sin(k)*0.085,{ry:-k});}for(const s of [1,-1])caja(q,0.045,0.03,0.2,b,s*0.2,0.03,0.0,{r:0.013});break;
    case 'cazuela':torno(q,[[0.001,0],[0.16,0],[0.26,0.09],[0.27,0.18],[0.24,0.18],[0.22,0.1],[0.001,0.1]],b,0,-0.12,0);disco(q,0.24,mat(c1,{prot:true,r:0.2}),0,0.03,0,{rx:-PI/2});for(const s of [1,-1])toro(q,0.045,0.016,b,s*0.285,0.03,0);for(let i=0;i<14;i++)esf(q,0.009,mat('#f2e4c0',{prot:true}),(hash(i,1,1)-0.5)*0.36,0.036,(hash(i,2,1)-0.5)*0.32,{n:5});break;
    case 'flores':for(let i=0;i<7;i++){const k=i*2.4,d=0.03+i*0.02,x=Math.cos(k)*d*1.3,z=Math.sin(k)*d;cil(q,0.008,0.008,0.3,b,x*0.7,-0.26,z*0.7,{rz:-x,rx:z,n:6});for(let j=0;j<5;j++)esf(q,0.036,a,x*1.5+Math.cos(j*1.257)*0.04,0.1+(i%3)*0.05,z*1.5+Math.sin(j*1.257)*0.04,{n:8,s:[1,0.6,1]});esf(q,0.026,'#f4d35e',x*1.5,0.115+(i%3)*0.05,z*1.5,{n:8});}torno(q,[[0.05,-0.3],[0.16,-0.02]],mat('#f4efe6',{prot:true,doble:true}),0,0,0);break;
    case 'oso':esf(q,0.17,a,0,-0.12,0,{s:[1,1.05,0.9]});esf(q,0.13,a,0,0.13,0);esf(q,0.055,b,0,0.105,0.1,{s:[1.1,0.8,0.8]});esf(q,0.018,N,0,0.125,0.142,{n:8});for(const s of [1,-1]){esf(q,0.048,a,s*0.095,0.23,0);esf(q,0.028,b,s*0.095,0.23,0.032);esf(q,0.014,N,s*0.045,0.165,0.112,{n:8});cap(q,0.05,0.09,a,s*0.18,-0.06,0.05,{rz:s*0.9});cap(q,0.06,0.08,a,s*0.1,-0.26,0.1,{rx:1.2});esf(q,0.038,b,s*0.1,-0.262,0.185,{s:[1,1,0.4]});}break;
    case 'globo':esf(q,0.21,a,0,0.08,0,{s:[1,1.12,1]});cil(q,0.02,0.008,0.03,a,0,-0.18,0,{n:8});tubo(q,[[0,-0.17,0],[0.03,-0.25,0],[-0.02,-0.33,0]],0.005,'#8a8f9c');esf(q,0.04,b,-0.09,0.17,0.15,{s:[0.7,1.2,0.3]});break;
  }
  fundir(q);return q;
}
let CEL=null;
function celular3(){
  if(CEL)return CEL;
  const q=new THREE.Group();caja(q,0.62,1.2,0.05,mat('#17181e',{prot:true,r:0.3}),0,-0.6,0,{r:0.05});for(const y of [0.2,0.34])caja(q,0.012,0.09,0.02,'#0c0d11',0.315,y,0,{r:0.004});
  const tx=lienzo(576,1152,()=>{}),pan=plano(q,0.57,1.14,vm('#ffffff',{luz:1,map:tx,prot:true}),0,0,0.0265,{din:true,sombra:false});fundir(q);
  const som=plano(ENC.esc,60,40,new THREE.MeshBasicMaterial({color:'#0b0a10',transparent:true,opacity:0.6,depthWrite:false}),0,0,-3,{sombra:false,din:true});som.renderOrder=-1;
  return CEL={q,tx,pan,som,prod:{},x:tx.userData.ctx};
}
function jCarrito(p){
  const tipoC=p.items==='mole'?'mole':p.sala?'sala':'normal',nivel=p.nivel||1;
  const lista=tipoC==='mole'?MOLE_APP:tipoC==='sala'?SALA:PRODUCTOS;
  const dur=(tipoC==='mole'?10:tipoC==='sala'?11:11+nivel)*DUR;
  const j={label:tipoC==='mole'?'Mole a domicilio':tipoC==='sala'?'En la sala':nivel===2?'Buen Fin':nivel===3?'Día de ofertas':'El carrito',accion:tipoC==='mole'?'Pedir':'Comprar',
    instr:tipoC==='mole'?'Los moles pasan por la pantalla. Presiona la acción para pedir uno.':'Los productos pasan. Presiona la acción para comprar. Comprar llena la barra; la barra se vacía cada vez más rápido.',
    dur,off:0,vel:tipoC==='mole'?40:nivel>1?78:58,fel:0.45,compras:0,total:0,comprados:[],ya:new Set(),vuela:[],perdidas:0,notif:0,vacio:0,dijo:false};
  let proxN=dur/13;const K=celular3();ENC.esc.add(K.q);K.q.visible=K.som.visible=false;
  const xDe=k=>168+k*72-j.off,itDe=k=>lista[k%lista.length];
  const enZona=()=>{const k0=Math.round((j.off-72)/72);for(let k=Math.max(0,k0-1);k<=k0+1;k++)if(!j.ya.has(k)&&Math.abs(xDe(k)-96)<16)return k;return -1;};
  function comprar(k){const it=itDe(k);j.ya.add(k);j.compras++;j.total+=it[1];j.comprados.push(it);j.vuela.push({it,x:xDe(k),t:0});j.fel=Math.min(1,j.fel+0.32);kaching();if(tipoC==='mole')j.fin=true;}
  j.update=(dt,tt)=>{
    j.off+=j.vel*dt;
    if(inp.pulso){const k=enZona();if(k>=0){comprar(k);if(j.fin)return;}}
    j.fel=Math.max(0,j.fel-(0.07+j.compras*0.025)*dt);
    j.vacio=j.fel<=0?j.vacio+dt:0;
    if(j.vacio>1.2&&!j.dijo){j.dijo=true;eventoJuego('El Carrito','¿VACÍO? TENEMOS ALGO PARA ESO.',3);}
    for(let k=j.vuela.length-1;k>=0;k--){j.vuela[k].t+=dt*2;if(j.vuela[k].t>=1)j.vuela.splice(k,1);}
    if(nivel===3){proxN-=dt;if(proxN<=0){proxN=dur/13;j.perdidas++;j.notif=1.2;}}
    j.notif=Math.max(0,j.notif-dt);
    if(tt>=dur){
      if(tipoC==='mole'&&!j.compras){let mk=0,md=1e9;for(let k=Math.max(0,Math.round((j.off-72)/72)-1),n=k+3;k<n;k++){const d=Math.abs(xDe(k)-96);if(d<md){md=d;mk=k;}}j.comprados.push(itDe(mk));j.compras=1;j.solo=true;}
      j.fin=true;
    }
  };
  const F='"Lilita One","Trebuchet MS",sans-serif';
  function pantalla(){
    const x=K.x;x.fillStyle='#fff2f7';x.fillRect(0,0,576,1152);
    x.fillStyle='#ff5fa8';x.fillRect(0,0,576,150);x.fillStyle='#fff';x.textBaseline='middle';x.textAlign='left';x.font='30px '+F;x.fillText(nivel===3?'No molestar':'',34,34);x.font='58px '+F;x.fillText('Carrito',34,98);x.beginPath();x.roundRect(440,64,104,64,32);x.fill();x.fillStyle='#e0245e';x.textAlign='center';x.font='44px '+F;x.fillText(j.compras,492,98);
    x.textAlign='left';x.fillStyle='#96355a';x.font='34px '+F;x.fillText('Felicidad',34,186);x.fillStyle='#f3cfe0';x.beginPath();x.roundRect(34,212,508,30,15);x.fill();const w=508*j.fel;if(w>6){x.fillStyle=j.fel<0.2?'#ff2d55':'#ff5fa8';x.beginPath();x.roundRect(34,212,w,30,15);x.fill();}
    const k0=Math.max(0,Math.floor((j.off-228)/72)),z=enZona();x.textAlign='center';
    for(let k=k0;k<k0+5;k++){const cx=288+(xDe(k)-96)*7.78;if(cx<-260||cx>840)continue;const it=itDe(k),sel=k===z;
      x.fillStyle='#fff';x.beginPath();x.roundRect(cx-235,276,470,640,36);x.fill();x.strokeStyle=sel?'#ff2d55':'#f0c6d8';x.lineWidth=sel?10:4;x.stroke();
      if(j.ya.has(k)){x.fillStyle='#c26a8e';x.font='58px '+F;x.fillText('Agotado',cx,600);continue;}
      x.fillStyle='#ffe3ee';x.beginPath();x.ellipse(cx,640,150,34,0,0,7);x.fill();
      x.fillStyle='#3a0d24';let px=50;x.font=px+'px '+F;const m=x.measureText(it[0]).width;if(m>420)x.font=(px*420/m)+'px '+F;x.fillText(it[0],cx,760);x.fillStyle='#e0245e';x.font='66px '+F;x.fillText('$'+it[1].toLocaleString('es-MX'),cx,840);
      if(nivel===2){x.fillStyle='#e0473a';x.beginPath();x.roundRect(cx+70,300,140,62,16);x.fill();x.fillStyle='#fff';x.font='42px '+F;x.fillText('-40%',cx+140,332);}}
    x.fillStyle=z>=0?'#e0245e':'#f3a9c6';x.beginPath();x.roundRect(70,960,436,120,60);x.fill();x.fillStyle='#fff';x.font='58px '+F;x.fillText(tipoC==='mole'?'Pedir':'Comprar',288,1021);
    if(j.notif>0){x.fillStyle='#2c2c36';x.beginPath();x.roundRect(24,18,528,100,28);x.fill();x.fillStyle='#fff';x.font='40px '+F;x.fillText('Llamada perdida ('+j.perdidas+')',288,69);}
    K.tx.needsUpdate=true;
  }
  j.mundo=(t,tt,dt)=>{
    ENC.usa=true;K.q.visible=K.som.visible=true;pantalla();
    const libre=V.h-V.panel-V.tope,tam=Math.min(libre*0.9,V.w*0.82/0.62*1.2*0.94),alto=tam/1.2,cx=V.w*(V.w/V.h>1?0.5:0.5),cy=V.tope+libre*0.5;
    enPantalla(K.q,cx,cy,alto);K.q.rotation.set(0,reduceMotion?0:Math.sin(t*0.7)*0.05,0);
    for(const k in K.prod)K.prod[k].visible=false;
    const da=(i,it,x,y,z,s,ry)=>{const n=it[0]+i;let o=K.prod[n];if(!o){o=K.prod[n]=producto3(it[2],it[3],it[4]);K.q.add(o);}o.visible=true;o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.set(0.22,ry,0);};
    const k0=Math.max(0,Math.floor((j.off-228)/72));
    for(let k=k0;k<k0+5;k++){if(j.ya.has(k))continue;const u=(xDe(k)-96)/72,x=u*0.555,s=0.42*(1-suave(0.34,0.62,Math.abs(u)));if(s>0.01)da(k%2,itDe(k),clamp(x,-0.24,0.24),0.1,0.14,s,t*1.4+k);}
    j.vuela.forEach(v=>{const u=v.t;da('v',v.it,lerp(0,0.2,u),lerp(0.1,0.48,u)+Math.sin(u*PI)*0.1,0.25,0.42*(1-u*0.85),u*9);});
    if(V.w/V.h>1.1)vozEncima('El Carrito',t);
  };
  j.guarda=()=>{K.q.visible=K.som.visible=false;};
  j.resultado=()=>{
    if(tipoC==='mole'){const it=j.comprados[0];return (j.solo?'Se acabó el tiempo y el dedo pidió solo: ':'Pides ')+'«'+capi(it[0])+'», $'+it[1]+'. Llega en cuarenta minutos.';}
    if(tipoC==='sala')return j.compras?'Le compras '+listaY([...new Set(j.comprados.map(x=>x[5]))])+'. Ella mira el techo.':'No le compras nada. Tampoco le hablas.';
    const n=j.compras,cs=n===1?'cosa':'cosas';
    if(nivel===3)return `Compraste ${n} ${cs}. No oíste el teléfono.`;
    if(nivel===2)return `Compraste ${n} ${cs} en el Buen Fin: $${j.total.toLocaleString('es-MX')} que no tienes.`;
    return n?`Compraste ${n} ${cs} antes del desayuno. Ya no te acuerdas de la primera.`:'No compraste nada. La barra se vació igual.';
  };
  return j;
}

// ================= el mole con tu mamá =================
ESC3.mole=()=>{
  const esc=new THREE.Scene(),Z=-0.75;esc.background=new THREE.Color('#2a1c14');
  const az=lienzo(256,256,x=>{x.fillStyle='#f7f0dd';x.fillRect(0,0,256,256);for(let j=0;j<2;j++)for(let i=0;i<2;i++){const a=i*128+64,b=j*128+64;x.strokeStyle='#d6cbb0';x.lineWidth=3;x.strokeRect(i*128,j*128,128,128);if((i+j)%2){x.fillStyle='#2a63b0';for(let k=0;k<4;k++){x.save();x.translate(a,b);x.rotate(k*PI/2);x.beginPath();x.ellipse(0,-28,12,25,0,0,7);x.fill();x.restore();}x.fillStyle='#e8a93a';x.beginPath();x.arc(a,b,12,0,7);x.fill();}else{x.strokeStyle='#2a63b0';x.lineWidth=6;x.beginPath();x.arc(a,b,40,0,7);x.stroke();x.fillStyle='#d9633a';x.beginPath();x.arc(a,b,14,0,7);x.fill();}}},{rep:[9,2.4]});
  pared(esc,9,4,vm('#ffffff',{map:texYeso('#f3d9a4',[3,1.4])}),0,0,Z);plano(esc,6,1.3,vm('#ffffff',{map:az,r:0.25}),0,1.55,Z+0.012);plano(esc,9,6,mat('#bf7450'),0,0,1.5,{rx:-PI/2});
  caja(esc,3.9,0.86,0.86,vm('#ffffff',{map:texYeso('#d98a5a',[2,1])}),-0.35,0,-0.25);caja(esc,4.0,0.06,0.96,mat('#e8dcc4',{r:0.35}),-0.35,0.86,-0.25,{r:0.02});
  // olores en la barra
  for(const [x,h,c] of [[-1.95,0.26,'#e8c27a'],[-1.78,0.21,'#8a3f2a'],[-1.6,0.29,'#6d8f3a']]){cil(esc,0.06,0.06,h,vm(c,{r:0.25}),x,0.92,-0.52,{n:16});cil(esc,0.064,0.064,0.035,'#d8352a',x,0.92+h,-0.52,{n:16});}
  {const q=grupo(esc,-1.55,0.92,-0.1,0.2,true);torno(q,[[0.001,0],[0.12,0],[0.18,0.07],[0.17,0.08],[0.001,0.03]],mat('#c99a5a',{r:0.9}),0,0,0);for(let i=0;i<9;i++)cap(q,0.02,0.11,mat(i%2?'#6a1c12':'#4a120c',{prot:true,r:0.35}),(hash(i,1,1)-0.5)*0.18,0.07+i*0.006,(hash(i,2,1)-0.5)*0.16,{rz:PI/2,ry:i*1.1});}
  for(let i=0;i<3;i++)esf(esc,0.055,mat('#f4ead0',{r:0.6}),-1.2+i*0.09,0.965,-0.48+(i%2)*0.06,{s:[1,0.9,1]});caja(esc,0.2,0.05,0.12,mat('#3a1a10',{prot:true}),-1.12,0.92,-0.1,{ry:0.4});for(let i=0;i<3;i++)cap(esc,0.012,0.16,'#8a4a26',-1.1+i*0.02,0.99,-0.12+i*0.03,{rz:PI/2,ry:0.7});
  // 1. comal
  const ye=0.92,g1=grupo(esc,0,0,0);{caja(g1,0.95,0.05,0.62,mat('#2a2a2e',{r:0.35}),0,ye,-0.2,{r:0.02});for(let i=0;i<8;i++)caja(g1,0.025,0.09,0.56,mat('#17181c'),-0.4+i*0.114,ye+0.04,-0.2,{r:0.006});torno(g1,[[0.001,0],[0.36,0.01],[0.41,0.035],[0.405,0.045],[0.35,0.022],[0.001,0.016]],mat('#33302f',{r:0.45}),0,ye+0.13,-0.2,{s:[1,1,0.72]});fundir(g1);}
  const lla=[];for(let i=0;i<16;i++){const a=i/16*PI*2,q=caja(g1,0.035,0.09,0.03,vm(i%3?'#5fa8ff':'#ffb35c',{luz:2.2,prot:true}),Math.cos(a)*0.24,ye+0.03,-0.2+Math.sin(a)*0.15,{din:true,r:0.012});lla.push(q);}
  const ch=grupo(g1,0,ye+0.18,-0.2),mch=vm('#c0392b',{prot:true,r:0.3});{const q=new THREE.SphereGeometry(0.1,20,12),a=q.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i)*2.6,k=1-Math.pow(clamp((x+0.26)/0.52,0,1),1.6)*0.78;const w=1+0.14*Math.sin(x*42+a.getY(i)*20);a.setXYZ(i,x,a.getY(i)*0.42*k*w,a.getZ(i)*k*w+Math.sin(x*5)*0.03);}q.computeVertexNormals();poner(ch,new THREE.Mesh(q,mch),0,0,0);tubo(ch,[[-0.25,0,0],[-0.31,0.015,0.02],[-0.36,0.05,0.03]],0.013,mat('#5a7a2a',{prot:true}));}
  const pl=grupo(g1,0.72,ye,-0.05);torno(pl,[[0.001,0],[0.1,0],[0.19,0.025],[0.185,0.03],[0.001,0.012]],mat('#fbfaf6',{r:0.25}),0,0,0);const lis=[0,1,2].map(i=>cap(pl,0.03,0.17,vm('#4a120c',{prot:true,r:0.35}),-0.02+i*0.05,0.035+i*0.012,(i-1)*0.05,{rz:PI/2,ry:0.3*i,din:true}));
  // 2. molcajete
  const g2=grupo(esc,0,0,0),pie=vm('#6a6a70',{flat:true,r:0.95});{const q=grupo(g2,0,ye,-0.15);torno(q,[[0.001,0.12],[0.17,0.13],[0.29,0.24],[0.33,0.36],[0.29,0.36],[0.21,0.25],[0.001,0.2]],pie,0,0,0,{n:18});for(let i=0;i<3;i++){const a=i/3*PI*2+0.5;cil(q,0.075,0.05,0.17,pie,Math.cos(a)*0.17,0,Math.sin(a)*0.17,{n:9});}fundir(q);}
  const pas=disco(g2,0.24,vm('#8a3a20',{prot:true,r:0.6}),0,ye+0.262,-0.15,{rx:-PI/2,n:26,din:true}),ped=[];for(let i=0;i<16;i++){const a=hash(i,1,7)*7,d=hash(i,2,7)*0.17;ped.push(esf(g2,0.03+hash(i,3,7)*0.02,mat(['#7a2416','#4a120c','#e8c890','#8a4a26'][i%4],{prot:true}),Math.cos(a)*d,ye+0.28,-0.15+Math.sin(a)*d,{n:8,din:true,s:[1.3,0.7,1]}));}
  const tej=grupo(g2,0.03,ye+0.3,-0.15);torno(tej,[[0.001,0],[0.075,0.01],[0.09,0.07],[0.06,0.2],[0.065,0.27],[0.001,0.31]],pie,0,0,0,{n:12});
  // 3. cazuela
  const g3=grupo(esc,0,0,0);{const q=grupo(g3,0,ye,-0.2);const b=mat('#b0562c',{r:0.3});torno(q,[[0.001,0],[0.3,0],[0.47,0.12],[0.5,0.27],[0.46,0.36],[0.485,0.385],[0.45,0.385],[0.42,0.34],[0.001,0.29]],b,0,0,0,{s:[1,1,0.72],n:40});for(const s of [1,-1])toro(q,0.08,0.024,b,s*0.53,0.27,0);for(let i=0;i<22;i++){const a=i/22*PI*2;esf(q,0.014,'#f0d9a0',Math.cos(a)*0.492,0.22,Math.sin(a)*0.355,{n:6});}fundir(q);}
  const uMo={uT:U.t,uP:{value:0},uX:{value:0}},sal=new THREE.Mesh(new THREE.CircleGeometry(0.43,40),new THREE.ShaderMaterial({uniforms:uMo,vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform float uT,uP,uX;varying vec2 p;${GLSL_RUIDO}
void main(){vec2 q=p;float d=length(q-vec2(uX,0.));float a=atan(q.y,q.x-uX);q+=vec2(cos(a+1.57),sin(a+1.57))*.08*exp(-d*5.)*sin(uT*2.);float n=vn(vec3(q*9.,uT*.35)),o=sin((length(q-vec2(uX,0.))*44.-uT*3.)+n*5.);vec3 c=mix(vec3(.13,.035,.014),vec3(.30,.10,.045),n*.7+o*.14);c=mix(c,vec3(.03,.012,.008),uP*.65*smoothstep(.15,.42,length(p)));float s=pow(max(0.,vn(vec3(q*16.,uT*.5))-.55)*2.2,3.);c+=s*vec3(.9,.6,.4)*.5;gl_FragColor=vec4(c,1.);}`}));sal.rotation.x=-PI/2;sal.scale.y=0.72;sal.position.set(0,ye+0.335,-0.2);g3.add(sal);
  const cu=grupo(g3,0,ye+0.3,-0.2);cil(cu,0.017,0.02,0.72,mat('#c99a5a',{r:0.8}),0,0,0,{n:10});esf(cu,0.055,mat('#b5884a',{r:0.8}),0,0.0,0,{s:[1,0.8,0.5]});cu.rotation.x=0.45;const bur=[0,1,2,3,4,5].map(i=>esf(g3,0.026,mat('#5a2413',{prot:true,r:0.25}),0,0,0,{n:10,din:true,s:[1,0.6,1]}));
  const hu=humito(esc,0,1.2,-0.2,9,'#fff4e6',1.5),hz=cielo(esc,'#fff6e8','#b08a70',1.6),so=sol(esc,'#ffe6b8',4.6,[-3.6,5,3.4],[0,0.8,-0.2],2.6,{far:12,radio:3}),fu=foco(esc,'#ff9a4a',1,0,1.12,-0.2,2.2,1.4);
  fundir(esc);
  return {esc,expo:1.0,bloom:0.55,vin:0.32,
    toma:()=>{const a=V.w/V.h<1,e=JUEGO?Math.max(0,JUEGO.et):0;return {p:[a?0.1:0.25,e===1?1.95:2.35,e===1?1.75:1.5],m:[a?0.1:0.3,e===1?1.14:1.1,-0.22],fov:e===2?40:38,recorte:0.6,par:0.12,k:2.2};},
    act(t,dt){const j=JUEGO;if(!j||j.et==null)return;const e=Math.max(0,j.et);g1.visible=e===0;g2.visible=e===1;g3.visible=e===2;fu.intensity=e===1?0:0.9+Math.sin(t*17)*0.12;
      pon('mama',esc,1.38,0,-0.12,-0.95,e===2?'pie':'mueve',{mira:S.hablando==='Mamá'?[0.55,0.05]:[-0.25,0.42],animo:1}).mano('D',null);
      if(e===0){lla.forEach((q,i)=>q.scale.y=0.6+0.7*Math.abs(Math.sin(t*14+i*1.7)));const k=clamp(j.tu,0,1),col=k<0.66?mix('#d8402c','#5a1410',k/0.66):mix('#5a1410','#141010',(k-0.66)/0.34);mch.color.set(col);ch.visible=j.listos<3;const s=Math.max(0,1-(T_now-(j.tSalto||-9))/0.35);ch.position.y=ye+0.18+Math.sin(s*PI)*0.22;ch.rotation.x=s*PI*2;ch.rotation.z=Math.sin(t*31)*0.012*k;lis.forEach((q,i)=>{q.visible=i<j.listos;q.material.color.set(j.hechos[i]?'#4a120c':'#0f0c0c');});}
      else if(e===1){const m=j.muele;tej.position.set(0.03+Math.sin(t*7)*0.03*j.golpe,ye+0.27+0.15*(1-j.golpe),-0.15);tej.rotation.set(0.12,0,-0.16+j.golpe*0.12);pas.scale.setScalar(0.35+m*0.65);pas.material.color.set(mix('#a04a28','#3a1409',m));ped.forEach((q,i)=>{q.visible=i>m*16;q.scale.set(1.3,0.7,1).multiplyScalar(1-m*0.4);});}
      else{const x=(j.cur-0.5)*0.72;uMo.uX.value=x;uMo.uP.value=j.pegado;cu.position.set(x,ye+0.32,-0.2+Math.sin(t*4)*0.02);cu.rotation.z=-(j.vel||0)*0.35-x*0.3;bur.forEach((q,i)=>{const k=(t*0.8+i*0.37)%1,a=i*2.4+Math.floor(t*0.8+i*0.37)*1.7;q.position.set(Math.cos(a)*0.3,ye+0.325+k*0.02,-0.2+Math.sin(a)*0.2);q.scale.setScalar(k<0.85?k:0.01);});}
      if(e!==1)hu(t);
    }};
};
function jMole(p){
  const ET=[
    {n:'Tostar los chiles',acc:'Voltear',instr:'Tuesta los chiles. Presiona la acción cuando se pongan oscuros, antes de que se quemen.',max:13,dice:'Primero los chiles. Ni crudos ni quemados, mijo. Como todo.'},
    {n:'Moler',acc:'Moler',instr:'Muele en el molcajete. Presiona la acción muchas veces, rápido.',max:8,dice:'Ahora a moler. Con ganas, como tu abuela.'},
    {n:'Mover la cazuela',acc:null,instr:'Mueve el mole con las flechas, o arrastrando el dedo. Sigue la zona clara para que no se pegue.',max:9,dice:'Y ahora a mover. Que no se pegue. El mole es paciencia.'}];
  const j={label:'El mole',accion:ET[0].acc,instr:ET[0].instr,esc3:'mole',dur:99,et:-1,tEt:0,tu:0,listos:0,hechos:[],ok:0,quem:0,muele:0,golpe:0,pegado:0,zona:0.5,cur:0.5,vel:0,dijo:{}};
  function etapa(n){j.et=n;j.tEt=0;j.accion=ET[n].acc;j.lados=n===2;j.instr=ET[n].instr;uiJuego();eventoJuego('Mamá',ET[n].dice,3.2);}
  function sigChile(b){j.hechos[j.listos]=b;j.listos++;j.tu=0;j.tSalto=T_now;if(j.listos>=3)etapa(1);}
  j.update=(dt)=>{
    if(j.et<0){etapa(0);return;}
    j.tEt+=dt;const lim=ET[j.et].max*DUR;
    if(j.et===0){
      j.tu+=dt/(2.6*DUR);
      if(inp.pulso){
        if(j.tu<0.5){j.tSalto=T_now;if(!j.dijo.pronto){j.dijo.pronto=1;eventoJuego('Mamá','Todavía no, mijo. Espérale tantito.',2.4);}}
        else if(j.tu<=0.84){j.ok++;ding();if(!j.dijo.bien){j.dijo.bien=1;eventoJuego('Mamá','¡Eso! Así huele bien.',2.2);}sigChile(true);}
        else{j.quem++;crujido();sigChile(false);}
      }
      if(j.et===0&&j.tu>=1){j.quem++;crujido();if(!j.dijo.quema){j.dijo.quema=1;eventoJuego('Mamá','Se quemó. No pasa nada, se tira. Así se amarga todo si lo dejas.',3);}sigChile(false);}
      if(j.et===0&&j.tEt>lim)etapa(1);
    }else if(j.et===1){
      if(inp.pulso){j.muele=Math.min(1,j.muele+(RAPIDO?0.3:0.075));j.golpe=1;soplo(0.05,0.05,'lowpass',260);cam.temblor=0.012;}
      j.muele=Math.max(0,j.muele-0.05*dt);j.golpe=Math.max(0,j.golpe-dt*6);
      if(j.muele>=1||j.tEt>lim)etapa(2);
    }else{
      j.zona=clamp(0.5+0.3*Math.sin(j.tEt*0.9)+0.12*Math.sin(j.tEt*2.3+1),0.14,0.86);
      let c=0;if(inp.izq)c-=1;if(inp.der)c+=1;
      if(!c&&inp.px!=null){const r=$('medidor').getBoundingClientRect(),d=clamp((inp.px-r.left)/Math.max(1,r.width),0,1)-j.cur;c=Math.abs(d)>0.02?Math.sign(d):0;}
      j.vel=amort(j.vel,c,10,dt);j.cur=clamp(j.cur+c*0.85*dt,0,1);
      const dentro=Math.abs(j.cur-j.zona)<0.13;
      j.pegado=clamp(j.pegado+(dentro?-0.15:0.2)*dt,0,1);
      if(!dentro&&j.pegado>0.45&&!j.dijo.pega){j.dijo.pega=1;eventoJuego('Mamá','¡Que se pega! Muévele, mijo.',2.4);}
      if(j.tEt>lim)j.fin=true;
    }
  };
  j.mundo=()=>{
    const e=Math.max(0,j.et),paso=[(e+1)+' de 3 · '+ET[e].n,'a'];
    if(e===0)mini({zona:[0.5,0.84],zonaC:'#ffe27a55',aguja:j.tu,agujaC:j.tu>=0.5&&j.tu<=0.84?'bien':j.tu>0.84?'mal':'',fondo:'linear-gradient(90deg,#c0392b,#5a1410 66%,#0e0b0b)',datos:[paso,['Chile '+Math.min(3,j.listos+1)+' de 3','']]});
    else if(e===1)mini({lleno:j.muele,llenoC:'#c9703a',datos:[paso]});
    else mini({zona:[j.zona-0.13,j.zona+0.13],zonaC:'#f4e3bd',aguja:j.cur,agujaC:Math.abs(j.cur-j.zona)<0.13?'bien':'mal',datos:[paso,[j.pegado>0.5?'Se está pegando':'No se pega',j.pegado>0.5?'r':'v']]});
  };
  j.resultado=()=>'La cocina huele a chile tostado, a chocolate y a domingo.'+(j.quem?' Se te '+(j.quem===1?'quemó un chile':'quemaron '+j.quem+' chiles')+'. Ella se ríe y lo tira a la basura.':'');
  return j;
}

// ================= respirar en el bosque =================
let ARO=null;
function aroPolen(){
  if(ARO)return ARO;const q=new THREE.Group(),n=54,m=new THREE.InstancedMesh(new THREE.SphereGeometry(0.02,8,6),mat('#fff3c4',{luz:1.7,prot:true}),n);m.frustumCulled=false;q.add(m);
  const l=plano(q,1,1,new THREE.MeshBasicMaterial({map:texBlanda(),color:'#eafbe6',transparent:true,opacity:0.2,depthWrite:false,blending:THREE.AdditiveBlending}),0,0,-0.02,{sombra:false});
  return ARO={q,m,l,n,D:new THREE.Object3D()};
}
function jRespirar(p){
  const dur=26*DUR,ci=8*DUR,K=aroPolen();ENC.esc.add(K.q);
  const j={label:'Respira',accion:'Inhalar',instr:'Mantén presionada la acción mientras el círculo crece. Suéltala cuando se encoja.',dur,pulso:96,sync:0.3,f:0,inh:true,calma:0.05,agarre:0};
  j.update=(dt,tt)=>{
    j.f=(tt%ci)/ci;const inh=j.f<0.5;
    if(inh!==j.inh){j.inh=inh;j.accion=inh?'Inhalar':'Exhalar';etiquetaAccion(j.accion);soplo(2.4,0.018,'lowpass',inh?700:420);}
    const ok=!!inp.acc===inh;
    j.sync=clamp(j.sync+(ok?0.35:-0.45)*dt/DUR,0,1);
    j.pulso=Math.max(62,j.pulso-(ok?1.5:0.35)*dt/DUR);
    j.calma=clamp(tt/dur,0,1);
    if(tt>=dur)j.fin=true;
  };
  j.toma=(t)=>{const e=E3.toma('solo',t),k=j.calma||0;return {p:[e.p[0]-k*0.5,e.p[1]+k*0.5,e.p[2]+k*1.5],m:[e.m[0],e.m[1]+0.2+k*0.35,e.m[2]],fov:e.fov+k*5,recorte:0.62,k:1.2};};
  j.mundo=(t,tt,dt)=>{
    const ph=j.t0j==null?0.15:0.5-0.5*Math.cos(j.f*Math.PI*2);U.pecho.value=amort(U.pecho.value,ph,6,dt);j.agarre=amort(j.agarre,inp.acc?1:0,8,dt);
    ENC.usa=true;K.q.visible=true;const libre=V.h-V.panel-V.tope,tam=Math.min(libre*0.52,V.w*0.6),ho=V.w/V.h>1.05;
    enPantalla(K.q,ho?V.w*0.27:V.w*0.5,V.tope+libre*(ho?0.5:0.3),tam);
    const r=0.16+0.32*ph;for(let i=0;i<K.n;i++){const a=i/K.n*PI*2+(reduceMotion?0:t*0.12),w=reduceMotion?0:Math.sin(t*1.7+i*1.9)*0.012;K.D.position.set(Math.cos(a)*(r+w),Math.sin(a)*(r+w),Math.sin(t+i)*0.02);K.D.scale.setScalar(0.55+0.5*Math.abs(Math.sin(i*2.1))+j.agarre*0.35);K.D.updateMatrix();K.m.setMatrixAt(i,K.D.matrix);}K.m.instanceMatrix.needsUpdate=true;
    K.l.scale.setScalar(r*2.5);K.l.material.opacity=0.10+0.24*j.agarre;
    mini({datos:[['Pulso '+Math.round(j.pulso),'v']],aviso:j.t0j==null?'':j.inh?'Inhala':'Exhala'});
  };
  j.guarda=()=>{K.q.visible=false;};
  j.resultado=()=>`El pulso bajó de 96 a ${Math.round(j.pulso)}. No tuviste que lograr nada.`;
  return j;
}

// ================= quedarte la última noche =================
function jQuedate(p){
  const FR=[[40,'Mamá','¿Te acuerdas cuando te perdiste en el mercado? Te encontré llorando junto a los chiles.'],
    [140,'Mamá','Ya no te preocupes por mí. Nomás come bien. Y duerme.'],
    [250,'Mamá','Me gustaba mucho que vinieras los domingos. Aunque nomás vinieras a comer.'],
    [360,'Mamá','El pipián lleva pepita. No se te olvide.'],
    [460,'N','Su respiración se hace lenta. Entra y sale, como el mar en las fotos.'],
    [540,'Mamá','Mijo… ¿ya amaneció?']];
  const j={label:'Quédate',accion:'Tomarle la mano',instr:'Mantén presionada la acción para tomarle la mano. La noche pasa mientras te quedas.',dur:99,m:0,idle:0,agarro:false,dijo:{}};
  j.update=dt=>{
    if(inp.acc){j.idle=0;j.agarro=true;}else j.idle+=dt;
    const sp=inp.acc?26:(j.idle>3*DUR?7:0);
    j.m=Math.min(580,j.m+sp*dt/DUR);
    if(j.agarro&&!inp.acc&&j.idle>1.4*DUR&&!j.dijo.s&&j.m<500){j.dijo.s=1;eventoJuego('Mamá','¿Mijo? ¿Sigues ahí?',2.6);}
    for(const [m,q,tx] of FR)if(j.m>=m&&!j.dijo[m]){j.dijo[m]=1;eventoJuego(q,tx,4.4);}
    if(j.m>=580){j.fin=true;pitidoPlano();}
  };
  j.toma=()=>{const k=suave(0,580,j.m);return {p:[lerp(-1.75,-1.5,k),lerp(1.6,1.45,k),lerp(1.8,1.35,k)],m:[lerp(0.3,0.2,k),lerp(0.98,1.0,k),-0.7],fov:36,recorte:0.55,k:1};};
  j.mundo=()=>mini({datos:[[reloj12(21*60+j.m),j.m>=580?'r':'v']]});
  j.resultado=()=>'';
  return j;
}

const JUEGOS={correos:jCorreos,metro:jMetro,lagartijas:jLagartijas,carrito:jCarrito,mole:jMole,respirar:jRespirar,quedate:jQuedate};
