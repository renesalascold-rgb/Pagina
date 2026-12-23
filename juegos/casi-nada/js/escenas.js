// ============ CASI NADA 3D · las demás escenas ============
const NOM={mama:'Mamá',beto:'Beto',sofia:'Sofía',lupe:'Doña Lupe',doc:'Doctor'};
function pon(n,esc,x,y,z,ry,pose,e){return rep(n).poner(esc,x,y,z,ry,pose,Object.assign({habla:S.hablando===NOM[n]&&escribiendo},e));}
function ponYo(esc,s,x,y,z,ry,pose,e){e=e||{};const p=rep('yo'),v=p.vista(s),tel=e.tel==null?v.tel:e.tel;p.mano('D',tel?'tel':e.obj||null);p.brillo(tel);return p.poner(esc,x,y,z,ry,pose,Object.assign({boca:v.boca,animo:v.animo,cae:v.cae},e,{tel}));}
function yoExplora(){const e=explora;ponYo(E3.esc,S,e.x,E3.alto?E3.alto(e.x,e.z):0,e.z,e.ry,e.anda?'andar':'pie',{fluye:true,amp:clamp(0.35+e.vel*0.65,0.35,1),tel:E3.persigue?false:undefined});}
const te=()=>T_now-escena.t0;
const vm=(c,o)=>nuevoMat(c,o);

// ---------- texturas de superficie ----------
function texTablas(c1,c2,junta,rep_,n){return lienzo(512,512,(x)=>{const r=rng(11);n=n||6;const h=512/n;for(let i=0;i<n;i++){const des=r()*512;for(let k=-1;k<2;k++){x.fillStyle=mix(c1,c2,r());x.fillRect(des+k*512-256,i*h,512,h);x.fillStyle=junta;x.fillRect(des+k*512-256,i*h,2,h);}for(let k=0;k<34;k++){x.strokeStyle=r()<0.5?'rgba(0,0,0,.10)':'rgba(255,255,255,.07)';x.lineWidth=0.6+r();const y=i*h+r()*h;x.beginPath();x.moveTo(r()*512,y);x.bezierCurveTo(r()*512,y+r()*5-2,r()*512,y+r()*5-2,r()*512,y);x.stroke();}x.fillStyle=junta;x.fillRect(0,i*h,512,2.4);}},{rep:rep_});}
function texMosaico(c1,c2,junta,n,rep_){return lienzo(256,256,(x)=>{const r=rng(5),l=256/n;for(let j=0;j<n;j++)for(let i=0;i<n;i++){x.fillStyle=junta;x.fillRect(i*l,j*l,l,l);x.fillStyle=mix((i+j)%2?c2:c1,'#ffffff',r()*0.07);x.fillRect(i*l+1.5,j*l+1.5,l-3,l-3);x.fillStyle='rgba(255,255,255,.10)';x.fillRect(i*l+1.5,j*l+1.5,l-3,3);}},{rep:rep_});}
function texYeso(c,rep_){return lienzo(256,256,(x)=>{x.fillStyle=c;x.fillRect(0,0,256,256);const r=rng(8);for(let i=0;i<2600;i++){x.fillStyle=r()<0.5?`rgba(0,0,0,${r()*0.011})`:`rgba(255,255,255,${r()*0.022})`;const a=r()*256,b=r()*256,q=1+r()*4.5;x.beginPath();x.ellipse(a,b,q,q*0.6,r()*3,0,7);x.fill();}},{rep:rep_||[2,1]});}
function texCiudad(k){return lienzo(768,512,(x,w,h)=>{const n=k==='noche',r=rng(3),gr=x.createLinearGradient(0,0,0,h);
  (n?[[0,'#080b1a'],[0.6,'#1b2447'],[1,'#2b3260']]:k==='tarde'?[[0,'#2d3057'],[0.55,'#a86a8c'],[1,'#f2a27a']]:[[0,'#7f9bd6'],[0.5,'#f2b48f'],[1,'#ffd9a8']]).forEach(([a,c])=>gr.addColorStop(a,c));x.fillStyle=gr;x.fillRect(0,0,w,h);
  if(!n){const s=x.createRadialGradient(w*0.42,h*0.62,4,w*0.42,h*0.62,190);s.addColorStop(0,'rgba(255,248,220,1)');s.addColorStop(0.12,'rgba(255,236,190,.95)');s.addColorStop(1,'rgba(255,214,160,0)');x.fillStyle=s;x.fillRect(0,0,w,h);}
  for(let c=0;c<3;c++){const col=n?['#1a2242','#121935','#0b1026'][c]:['#b08aa0','#7f6f98','#57557f'][c];let px=-10;while(px<w){const bw=34+r()*54,bh=h*(0.18+r()*0.26)*(1-c*0.12)+ (2-c)*34;x.fillStyle=col;x.fillRect(px,h-bh,bw,bh);if(r()<0.3)x.fillRect(px+bw*0.4,h-bh-14,3,14);if(r()<0.35){x.fillRect(px+4,h-bh-9,12,9);}
    for(let yy=h-bh+8;yy<h;yy+=13)for(let xx=px+6;xx<px+bw-8;xx+=11)if(r()<(n?0.36:0.12)){x.fillStyle=n?(r()<0.75?'#ffcf7a':'#bcd4ff'):'#ffe6c4';x.fillRect(xx,yy,5,7);}px+=bw+1;}}
});}

// ---------- piezas comunes ----------
function pared(p,w,h,m,x,y,z,ry,hueco){ // hueco: [x,y,w,h] visto de frente, y desde el piso
  const q=grupo(p,x,y,z,ry,true),e=0.14,k={r:0};
  if(!hueco){caja(q,w,h,e,m,0,0,-e/2,k);return q;}
  const [hx,hy,hw,hh]=hueco,a=hx-hw/2+w/2,b=w/2-hx-hw/2;
  caja(q,a,h,e,m,-w/2+a/2,0,-e/2,k);caja(q,b,h,e,m,w/2-b/2,0,-e/2,k);caja(q,hw,hy,e,m,hx,0,-e/2,k);caja(q,hw,h-hy-hh,e,m,hx,hy+hh,-e/2,k);return q;
}
function ventana(p,x,y,z,w,h,c,o){
  o=o||{};const m=mat(c||'#e8e6df',{r:0.5}),q=grupo(p,x,y,z,o.ry||0,true);
  caja(q,w+0.16,0.08,0.18,m,0,h,-0.05);caja(q,w+0.3,0.06,0.3,m,0,-0.06,0.06);for(const s of [1,-1])caja(q,0.08,h,0.18,m,s*(w/2+0.02),0,-0.05);
  if(!o.sinCruz){caja(q,0.045,h,0.05,m,0,0,-0.08);caja(q,w,0.045,0.05,m,0,h*0.55,-0.08);}
  return q;
}
// planta que se recupera o se seca según cómo te cuidas
function hacerPlanta(p,x,y,z,k){
  const q=grupo(p,x,y,z),b='#a35d3e',V=[];k=k||1;q.scale.setScalar(k);
  torno(q,[[0.001,0],[0.07,0],[0.1,0.14],[0.115,0.145],[0.115,0.175],[0.095,0.175],[0.09,0.15],[0.001,0.15]],b,0,0,0);
  const hoja=(g_,a,l,cae,c,c2)=>{const m=new Malla(),k1=lin(c),k2=lin(c2);let pr=null;for(let i=0;i<=6;i++){const t=i/6,d=l*0.62*t,yy=l*(0.95*t-cae*t*t),w=0.034*Math.sin(PI*Math.min(1,t*0.86+0.14));const A=[Math.cos(a)*d-Math.sin(a)*w,yy,Math.sin(a)*d+Math.cos(a)*w],B=[Math.cos(a)*d+Math.sin(a)*w,yy,Math.sin(a)*d-Math.cos(a)*w],n=[-Math.cos(a)*0.4,0.9,-Math.sin(a)*0.4],cc=mezclaC(k1,k2,t);if(pr){m.tri(pr[0],A,pr[1],n,n,n,pr[2],cc,pr[2]);m.tri(pr[1],A,B,n,n,n,pr[2],cc,cc);}pr=[A,B,cc];}const o=new THREE.Mesh(m.geo(),vm('#ffffff',{vc:true,doble:true,viento:0.02}));o.castShadow=true;g_.add(o);};
  [[9,0.42,0.28,'#2f7a3c','#9ad36a'],[6,0.36,0.72,'#7d8a3a','#c2b25a'],[4,0.3,1.15,'#5a4a30','#8d7347']].forEach(([n,l,cae,c,c2],i)=>{const v=grupo(q,0,0.15,0);for(let j=0;j<n;j++)hoja(v,j/n*PI*2+i,l*(0.8+hash(j,i,4)*0.4),cae*(0.8+hash(j,i,5)*0.5),c,c2);fundir(v);V.push(v);});
  q.userData.pone=h=>V.forEach((v,i)=>v.visible=i===(h>55?0:h>28?1:2));return q;
}
let MCARTON=null;
function hacerCaja3(p,x,y,z,s,ry){
  MCARTON=MCARTON||[vm('#ffffff',{map:lienzo(128,128,x=>{x.fillStyle='#b5895a';x.fillRect(0,0,128,128);const r=rng(2);for(let i=0;i<70;i++){x.fillStyle=`rgba(80,50,20,${r()*0.08})`;x.fillRect(0,r()*128,128,1+r()*2);}x.fillStyle='#dcc69e';x.fillRect(54,0,20,128);x.fillStyle='#3a2a1a';x.fillRect(88,92,26,3);x.fillRect(88,99,18,3);x.strokeStyle='#ff5fa8';x.lineWidth=5;x.beginPath();x.arc(28,96,12,0.3,2.8);x.stroke();}),prot:true})];
  return caja(p,0.56*s,0.42*s,0.46*s,MCARTON[0],x,y,z,{ry:ry||0,r:0.012});
}
function sillaM(p,x,z,ry,c,c2){const q=grupo(p,x,0,z,ry,true),m=mat(c||'#8a5a36',{r:0.6});caja(q,0.42,0.045,0.42,c2?mat(c2,{r:0.7}):m,0,0.43,0);for(const a of [1,-1])for(const b of [1,-1])cil(q,0.018,0.016,0.43,m,a*0.17,0,b*0.17,{n:8});for(const a of [1,-1])cil(q,0.018,0.018,0.5,m,a*0.17,0.45,-0.19,{n:8,rx:-0.08});caja(q,0.4,0.09,0.025,m,0,0.84,-0.225,{rx:-0.08});caja(q,0.38,0.05,0.02,m,0,0.66,-0.205,{rx:-0.08});return q;}
function silla2(p,x,z,ry){const q=grupo(p,x,0,z,ry,true),m=mat('#23262f',{r:0.6}),n=mat('#3a3f4d',{r:0.4});caja(q,0.46,0.08,0.44,m,0,0.41,0,{r:0.035});caja(q,0.42,0.5,0.06,m,0,0.55,-0.23,{r:0.03,rx:-0.06});cil(q,0.025,0.025,0.32,n,0,0.09,0);for(let i=0;i<5;i++){const a=i/5*PI*2;caja(q,0.26,0.03,0.045,n,Math.cos(a)*0.13,0.05,Math.sin(a)*0.13,{ry:-a});esf(q,0.028,m,Math.cos(a)*0.26,0.028,Math.sin(a)*0.26,{n:8});}return q;}
function resplandor(p,c,x,y,z,w,h,op,o){return plano(p,1,1,vm(c,{luz:1,map:texBlanda(),op,suma:true,prot:!!(o&&o.prot),fog:false}),x,y,z,Object.assign({s:[w,h,1],sombra:false},o));}
function humito(p,x,y,z,n,c,esc_){const L=[];for(let i=0;i<n;i++){const q=plano(p,1,1,vm(c||'#f4efe6',{luz:0.8,map:texBlanda(),op:0.2,dw:false}),x,y,z,{din:true,sombra:false});L.push(q);}return t=>L.forEach((q,i)=>{const k=(t*0.28+i/n)%1;q.position.set(x+Math.sin(t*0.9+i*2.1)*0.06*(1+k*2),y+k*0.75*(esc_||1),z);q.scale.setScalar((0.1+k*0.3)*(esc_||1));q.material.opacity=0.26*Math.sin(k*PI);q.quaternion.copy(CAM.quaternion);});}
const lentoT=(ms,fn)=>{let u=-9;return(t,...a)=>{if(t-u>ms||t<u){u=t;fn(t,...a);}};};

// ================= tu cuarto =================
ESC3.depa=()=>{
  const esc=new THREE.Scene(),Z=-2.3;esc.background=new THREE.Color('#0c0e16');
  const mp=vm('#ffffff',{map:texYeso('#9aa3c4',[3,1.4])}),ms=vm('#ffffff',{map:texTablas('#6b4e3d','#8a6750','#3a2a22',[2.4,1.6],7),r:0.7});
  plano(esc,12,7,ms,0,0,1.1,{rx:-PI/2});pared(esc,9.2,4.6,mp,0,0,Z,0,[1.55,1.02,2.0,1.5]);pared(esc,7,4.6,mp,-3.65,0,Z+3.5,PI/2);pared(esc,7,4.6,mp,3.65,0,Z+3.5,-PI/2);
  const zo=mat('#cfd2dd',{r:0.6});caja(esc,7.3,0.11,0.03,zo,0,0,Z+0.015);caja(esc,0.03,0.11,6,zo,-3.635,0,0.6);caja(esc,0.03,0.11,6,zo,3.635,0,0.6);
  bordeOscuro(esc,7.3,0.7,0,0.35,Z+0.02);bordeOscuro(esc,7.3,0.9,0,0.007,Z+0.45,0,PI/2);
  // ventana y ciudad
  const vd=plano(esc,5.4,3.5,vm('#ffffff',{luz:1.25,map:texCiudad('dia'),fog:false}),1.55,1.9,Z-1.5,{sombra:false,din:true}),vn=plano(esc,5.4,3.5,vm('#ffffff',{luz:1.0,map:texCiudad('noche'),fog:false}),1.55,1.9,Z-1.5,{sombra:false,din:true});
  ventana(esc,1.55,1.02,Z,2.0,1.5);
  const cor=mat('#c9735a',{r:0.9});for(const s of [1,-1])for(let i=0;i<5;i++)cap(esc,0.05,1.62,cor,1.55+s*(1.06+i*0.075),1.82,Z+0.12+(i%2)*0.03,{s:[1,1,0.7]});cil(esc,0.018,0.018,2.95,mat('#3a3035'),1.55,1.2,Z+0.12,{rz:PI/2}).position.set(1.55,2.7,Z+0.13);
  const tl=lienzo(256,256,x=>{const r=rng(9);for(let i=0;i<70;i++){x.fillStyle=`rgba(200,215,245,${0.15+r()*0.4})`;x.fillRect(r()*256,r()*256,1.4,10+r()*24);}},{rep:[2,2]});const agua=plano(esc,2,1.5,vm('#ffffff',{luz:1,map:tl,op:0.7,dw:false}),1.55,1.77,Z-0.09,{sombra:false,din:true});
  // cama
  const cama=grupo(esc,-2.45,0,Z+0.62,0,true),mm=mat('#6e4c38',{r:0.6});caja(cama,2.1,0.22,1.12,mm,0,0.12,0);for(const a of [1,-1])for(const b of [1,-1])caja(cama,0.09,0.14,0.09,mm,a*0.98,0,b*0.48);caja(cama,0.07,0.85,1.12,mm,-1.05,0.12,0);
  caja(cama,2.0,0.2,1.06,mat('#e4e1d8',{r:0.9}),0,0.32,0,{r:0.07});caja(cama,1.32,0.12,1.14,mat('#4a5a94',{r:0.95}),0.36,0.44,0.01,{r:0.055});caja(cama,0.24,0.13,1.13,mat('#8d9bcb',{r:0.95}),-0.32,0.445,0.012,{r:0.055});caja(cama,0.42,0.14,0.7,mat('#f0ede4',{r:0.95}),-0.78,0.5,0,{r:0.065,rz:0.12});
  mancha(esc,-2.45,Z+0.7,2.9,1.9,0.5);
  // buró, lámpara y teléfono
  caja(esc,0.46,0.5,0.42,'#7d5a44',-1.06,0,Z+0.26);caja(esc,0.4,0.17,0.02,'#8d6a52',-1.06,0.27,Z+0.475);esf(esc,0.018,mat('#e8c27a',{r:0.3}),-1.06,0.355,Z+0.495,{n:8});mancha(esc,-1.06,Z+0.3,0.8,0.8,0.4);
  cil(esc,0.075,0.09,0.03,'#2b2e3b',-1.17,0.5,Z+0.17);cil(esc,0.014,0.014,0.24,'#2b2e3b',-1.17,0.52,Z+0.17,{n:8});const pant=torno(esc,[[0.085,0.2],[0.15,0]],vm('#ffd9a0',{doble:true,em:'#ffb860',ei:1.3}),-1.17,0.72,Z+0.17,{din:true});
  const tf=grupo(esc,-0.96,0.505,Z+0.34,0.3);caja(tf,0.085,0.012,0.17,mat('#121318',{r:0.3}),0,0,0,{r:0.005});const tfp=plano(tf,0.074,0.15,vm('#8fe0ff',{luz:1.8,prot:true}),0,0.0135,0,{rx:-PI/2});
  // cómoda con la foto de mamá
  const cz=Z+0.27;caja(esc,0.95,0.86,0.46,'#7d5a44',-0.12,0,cz);for(let i=0;i<3;i++){caja(esc,0.86,0.23,0.02,'#8d6a52',-0.12,0.06+i*0.265,cz+0.235);for(const a of [-0.2,0.2])esf(esc,0.017,mat('#e8c27a',{r:0.3}),-0.12+a,0.175+i*0.265,cz+0.255,{n:8});}mancha(esc,-0.12,cz+0.06,1.4,1,0.45);
  const tfoto=lienzo(128,160,(x)=>{x.fillStyle='#a9c2d6';x.fillRect(0,0,128,160);x.fillStyle='#8fb27a';x.fillRect(0,110,128,50);const f=(cx,cy,s,ro,pe)=>{x.fillStyle=ro;x.beginPath();x.ellipse(cx,cy+42*s,24*s,30*s,0,0,7);x.fill();x.fillStyle=pe;x.beginPath();x.arc(cx,cy-3*s,19*s,0,7);x.fill();x.beginPath();x.arc(cx,cy-22*s,9*s,0,7);x.fill();x.fillStyle='#c98d62';x.beginPath();x.ellipse(cx,cy+3*s,15*s,17*s,0,0,7);x.fill();x.fillStyle='#17100e';x.fillRect(cx-7*s,cy,3*s,4*s);x.fillRect(cx+4*s,cy,3*s,4*s);x.strokeStyle='#6a2f26';x.lineWidth=2;x.beginPath();x.arc(cx,cy+7*s,6*s,0.3,2.8);x.stroke();};f(48,66,1,'#d77a8a','#3a2b26');f(92,92,0.72,'#4f6d9a','#2a1c16');});
  const mf=grupo(esc,-0.3,0.86,cz+0.02,0.18);mf.rotation.x=-0.13;caja(mf,0.25,0.31,0.02,mat('#c9a45a',{prot:true,r:0.4}),0,0,0,{r:0.008});plano(mf,0.2,0.255,vm('#ffffff',{map:tfoto,prot:true,r:0.4}),0,0.155,0.0115);
  caja(esc,0.16,0.05,0.12,'#2f6d6a',0.12,0.86,cz);caja(esc,0.15,0.04,0.12,'#c9a45a',0.13,0.91,cz,{ry:0.2});cil(esc,0.035,0.03,0.09,'#e8e4da',0.27,0.86,cz+0.08,{n:12});
  // reloj, calendario
  const rl=grupo(esc,-1.62,2.18,Z+0.03);cil(rl,0.2,0.2,0.05,'#2a2d3a',0,0,0,{rx:PI/2}).position.set(0,0,0);disco(rl,0.175,mat('#efece2'),0,0,0.027);for(let i=0;i<12;i++){const a=i/12*PI*2;caja(rl,0.012,i%3?0.018:0.034,0.004,'#2a2d3a',Math.sin(a)*0.148,Math.cos(a)*0.148-0.012,0.03,{rz:-a,r:0});}
  const man=(l,w,c)=>{const q=grupo(rl,0,0,0.034);caja(q,w,l,0.005,c,0,-0.015,0,{r:0});return q;},mh=man(0.1,0.016,'#111111'),mi=man(0.145,0.011,'#111111'),msg=man(0.15,0.005,'#a01818');
  const tc=lienzo(160,200,()=>{}),pintaCal=n=>{const x=tc.userData.ctx;x.fillStyle='#f4f1ea';x.fillRect(0,0,160,200);x.fillStyle='#d8432f';x.fillRect(0,0,160,44);x.fillStyle='#fff';x.font='26px "Lilita One",sans-serif';x.textAlign='center';x.fillText('NOVENTA',80,31);for(let i=0;i<28;i++){const a=22+(i%7)*19.4,b=66+((i/7)|0)*33;x.fillStyle='#b9b2a6';x.fillRect(a-5,b-5,10,10);if(i<n){x.strokeStyle='#c0392b';x.lineWidth=4;x.beginPath();x.moveTo(a-9,b-9);x.lineTo(a+9,b+9);x.moveTo(a+9,b-9);x.lineTo(a-9,b+9);x.stroke();}}tc.needsUpdate=true;};pintaCal(0);let calN=0;
  plano(esc,0.36,0.45,vm('#ffffff',{map:tc}),0.02,1.82,Z+0.012);
  // escritorio con laptop bajo la ventana
  const dx=1.75,dz=Z+0.42;caja(esc,1.3,0.045,0.62,'#a57c58',dx,0.72,dz);for(const a of [1,-1])for(const b of [1,-1])caja(esc,0.05,0.72,0.05,'#8a6446',dx+a*0.59,0,dz+b*0.25);mancha(esc,dx,dz,1.8,1.1,0.42);silla2(esc,dx+0.12,dz+0.62,PI+0.35);
  const lp=grupo(esc,dx-0.1,0.765,dz+0.02,-0.12);caja(lp,0.36,0.018,0.24,mat('#9aa0ae',{r:0.35,met:0.3}),0,0,0,{r:0.008});caja(lp,0.3,0.004,0.12,'#2b2e3b',0,0.018,-0.03,{r:0});const tapa=grupo(lp,0,0.018,-0.115);caja(tapa,0.36,0.235,0.012,mat('#9aa0ae',{r:0.35,met:0.3}),0,0,0,{r:0.006});
  const tlp=lienzo(256,160,x=>{x.fillStyle='#fff2f7';x.fillRect(0,0,256,160);x.fillStyle='#ff5fa8';x.fillRect(0,0,256,30);x.fillStyle='#fff';x.font='22px "Lilita One",sans-serif';x.fillText('CARRITO',12,23);['#3f9c94','#f4d35e','#7a4ad6','#e94f4f','#2b2b33','#7fdcff'].forEach((c,i)=>{x.fillStyle='#fff';x.fillRect(14+(i%3)*80,42+((i/3)|0)*58,68,50);x.fillStyle=c;x.fillRect(32+(i%3)*80,50+((i/3)|0)*58,32,24);x.fillStyle='#ff2d55';x.fillRect(26+(i%3)*80,80+((i/3)|0)*58,44,7);});});
  const plp=plano(tapa,0.335,0.205,vm('#ffffff',{luz:1.35,map:tlp,prot:true}),0,0.12,0.0075,{din:true});
  const maceta=hacerPlanta(esc,2.3,1.02,Z+0.07,0.95);
  // paloma
  const pal=grupo(esc,1.0,1.03,Z+0.03,0.5);esf(pal,0.07,'#8a8f9c',0,0.09,0,{s:[0.8,0.85,1.35]});caja(pal,0.05,0.015,0.1,'#6a6f7c',0,0.075,-0.12);const pc=grupo(pal,0,0.15,0.075);esf(pc,0.038,'#5f6b7a',0,0,0);caja(pc,0.014,0.012,0.035,'#d87a5a',0,-0.012,0.038);esf(pc,0.007,mat('#ff9a3a'),0.03,0.008,0.016,{n:6});esf(pc,0.007,mat('#ff9a3a'),-0.03,0.008,0.016,{n:6});fundir(pal);
  // puerta, mochila, tapete, foquito
  caja(esc,0.06,2.1,0.95,'#8d6a52',3.62,0,0.55);for(const y of [0.2,1.15])caja(esc,0.02,0.75,0.7,'#7d5a44',3.585,y,0.55);esf(esc,0.035,mat('#e8c27a',{r:0.3,met:0.4}),3.56,1.0,0.2);
  caja(esc,0.32,0.42,0.18,'#35557a',3.12,1.05,Z+0.12,{r:0.08});caja(esc,0.24,0.18,0.08,'#2a4564',3.12,1.08,Z+0.23,{r:0.035});toro(esc,0.05,0.01,'#2a4564',3.12,1.49,Z+0.1);
  const tt=lienzo(256,128,x=>{x.fillStyle='#7a4552';x.fillRect(0,0,256,128);x.strokeStyle='#d69a6a';x.lineWidth=5;x.strokeRect(9,9,238,110);x.strokeStyle='#e9c9a0';x.lineWidth=3;for(let i=0;i<7;i++){x.beginPath();const c=34+i*31;x.moveTo(c,34);x.lineTo(c+15,64);x.lineTo(c,94);x.lineTo(c-15,64);x.closePath();x.stroke();}});
  caja(esc,2.7,0.02,1.35,vm('#ffffff',{map:tt,mate:true}),-0.4,0.001,0.15,{r:0.008});
  // ropa tirada
  const trapo=(x,z,c,ry,s)=>{const q=new THREE.SphereGeometry(0.3,18,10),a=q.attributes.position;for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Zz=a.getZ(i),k=vn2(X*7+x*9,Zz*7+z*5);a.setXYZ(i,X*(0.8+k*0.6),Math.max(0,Y*0.24+k*0.07),Zz*(0.65+k*0.6));}q.computeVertexNormals();const o=new THREE.Mesh(q,mat(c,{r:0.95}));o.position.set(x,0.02,z);o.rotation.y=ry;o.scale.setScalar(s||1);o.castShadow=o.receiveShadow=true;o.userData.din=true;esc.add(o);return o;};
  const ropa=[trapo(-1.7,0.55,'#3b5a8a',0.4),trapo(0.95,0.95,'#c0473f',1.4,0.85),trapo(-2.9,0.75,'#e8e2d0',2.2,0.9)];
  // cajas que se acumulan
  const SL=[[3.05,0,-1.75,.1],[2.5,0,-0.15,-.1],[2.98,.42,-1.72,-.15],[3.1,0,-1.1,.05],[3.05,.42,-1.12,.2],[3.0,.84,-1.45,-.05],[-3.2,0,0.45,.3],[-3.15,0,1.05,-.15],[-3.2,.42,0.75,.1],[2.52,.42,-0.12,.25],[3.05,1.26,-1.4,.2],[-2.55,0,1.0,.4]];
  const cajas=SL.map(([x,y,z,r],i)=>{const q=hacerCaja3(esc,x,y,z,1+hash(i,1,6)*0.12,r);q.userData.din=true;return q;});
  const muro=grupo(esc,0,0,0);{const r=rng(4);for(let c=0;c<3;c++)for(let i=0;i<13;i++)for(let j=0;j<7;j++){const x=-3.5+i*0.585+(j%2)*0.2,z=-1.5-c*0.45;if(c===0&&j>4+r()*2)continue;if(x>-0.75&&x<0.75&&c===0&&j<4)continue;hacerCaja3(muro,x,j*0.435,z+(r()-0.5)*0.12,1+r()*0.04,(r()-0.5)*0.16);}for(let i=0;i<9;i++)for(const s of [1,-1])for(let j=0;j<4+((r()*3)|0)-(i>4?2:0);j++)hacerCaja3(muro,s*(1.15+(i%3)*0.58+r()*0.1),j*0.43,-0.95+((i/3)|0)*0.62,1+r()*0.05,(r()-0.5)*0.25);fundir(muro);}
  // luz
  const hz=cielo(esc,'#ffffff','#6a5148',0.5),rs=sol(esc,'#ffd9a0',5,[0.2,5.0,Z-5.2],[-0.7,0,0.8],5.2,{far:16,radio:3}),lam=foco(esc,'#ffc48a',5,-1.1,1.25,Z+0.75,7,1.3),lap=foco(esc,'#7fdcff',1.6,dx-0.1,1.0,dz+0.4,3,1.5),rell=foco(esc,'#8fa6e8',3.4,0.4,2.5,2.2,8,1.2);
  const hl=resplandor(esc,'#ffc27a',-1.17,0.85,Z+0.3,1.5,1.5,0.22,{din:true}),dora=grupo(esc,0,0,0);
  for(let i=0;i<4;i++){const q=plano(dora,0.42,4.6,vm('#ffe0a8',{luz:0.55,map:texRayo(),op:0.3,suma:true,doble:true}),1.0+i*0.38-1.05,1.0,Z+1.35,{sombra:false});q.rotation.set(0.86,0,-0.36,'ZXY');}
  const ob=[[-3.6,-1.3,Z,Z+1.25],[-1.32,-0.8,Z,Z+0.52],[-0.62,0.4,Z,Z+0.52],[1.05,2.45,Z,Z+1.2]];
  fundir(esc);
  const o={esc,expo:1.1,bloom:0.6,vin:0.38,obst:ob,zona:[-3.45,3.4,Z+0.2,1.35],
    entradas:{puerta:[2.9,0.55,-PI/2],ventana:[0.65,-0.75,0.4]},
    anclas:{foto:{m:[-0.3,1.42,cz],p:[-0.25,-1.5],r:0.75,mira:[-0.3,cz]},laptop:{m:[1.65,1.25,dz],p:[1.05,-0.95],r:0.85,mira:[1.7,dz]},telefono:{m:[-0.98,0.9,Z+0.35],p:[-1.05,-1.45],r:0.6,mira:[-1,Z]},caja:{m:[2.5,1.05,-0.15],p:[1.95,-0.05],r:0.75,mira:[2.6,-0.15]},cama:{m:[-2.35,1.0,Z+0.7],p:[-2.2,-0.75],r:0.9,mira:[-2.3,Z]}},
    toma:(v)=>v==='caja'?{p:[0,1.55,3.6],m:[0,1.12,-0.9],fov:34,recorte:0.55}:v==='manana'?{p:[0.9,1.75,4.6],m:[0.5,1.12,-1],fov:34,recorte:0.55}:{p:[-0.9,1.75,4.4],m:[-0.85,1.05,-1],fov:35,recorte:0.55},
    tomaEx:()=>({p:[0,2.35,5.1],m:[0,0.98,-0.9],fov:39,recorte:0.5}),
    act(t,dt,s,v){
      const n=v!=='manana',llueve=s.diaIdx===4||s.diaIdx===6,ruidoso=s.ruido>=40;
      vd.visible=!n;vn.visible=n;agua.visible=llueve;if(llueve)tl.offset.y=(t*1.7)%1;
      hz.intensity=n?0.75:llueve?1.7:2.3;hz.color.set(n?'#8fa3e6':llueve?'#c6d0e6':'#ffe9d6');hz.groundColor.set(n?'#3a2f3e':'#8a6a58');
      rs.intensity=n?1.3:llueve?0.9:8.5;rs.color.set(n?'#7f98ff':llueve?'#c3d2f0':'#ffcf94');rell.intensity=n?6.5:7;rell.color.set(n?'#9fb0f0':'#ffe6d2');
      lam.intensity=n&&v!=='caja'?3.6:0;pant.material.emissiveIntensity=n?1.6:0;hl.visible=n&&v!=='caja';lap.intensity=n?2.0:0.2;plp.visible=n;tapa.rotation.x=n?-0.28:1.52;
      if(v==='caja'){hz.intensity=0.7;hz.color.set('#d9c2b0');hz.groundColor.set('#6a4a38');rell.intensity=5;rell.color.set('#ffd9b8');lap.position.set(-0.1,1.3,-0.6);lap.intensity=0.75;}else lap.position.set(dx-0.1,1.0,dz+0.4);
      dora.visible=!n&&!ruidoso&&!llueve;pal.visible=!n&&s.ruido<45&&!llueve;pc.rotation.x=((t*2)|0)%3===0?0.5:0;pc.position.y=0.15-(((t*2)|0)%3===0?0.02:0);
      const h=n?22:6.7;mh.rotation.z=-h/12*PI*2;mi.rotation.z=-(t*0.02)%(PI*2);msg.rotation.z=-Math.floor(t)/60*PI*2;
      const c=Math.min(28,s.diaIdx*4);if(c!==calN){calN=c;pintaCal(c);}
      maceta.userData.pone(s.planta);tfp.visible=!n||((t*2)|0)%2===0||s.ruido<30;
      const d=s.ruido>=50?3:s.ruido>=35?2:1;ropa.forEach((r,i)=>r.visible=i<d);
      cajas.forEach((q,i)=>q.visible=v!=='caja'&&i<s.cajas);muro.visible=v==='caja';
      if(explorando()){yoExplora();return;}
      if(!(JUEGO&&JUEGO.sinYo)){
        if(v==='caja')ponYo(esc,s,0,0,-1.35,0,'sent',{alto:0.44,tel:true});
        else if(n)ponYo(esc,s,-2.1,0,Z+1.0,0.25,'sent',{alto:0.52});
        else ponYo(esc,s,0.6,0,-0.55,0.3,'pie');
      }
      if(s.ruido>=50&&s.diaIdx>=4&&v!=='caja'&&!JUEGO)flotan(esc,t,s,n?-2.1:0.6);
    }};
  return o;
};
// las voces que ya viven en tu cuarto
function flotan(esc,t,s,x){
  const L=[['El Estoico',0.95,2.0,-0.9,0],['El Gurú',-0.95,1.9,-0.7,2]];if(s.cajas>0)L.push(['El Carrito',1.75,0.75,-0.3,4]);
  for(const [n,dx,y,z,f] of L){if(S.hablando===n)continue;const o=voz3(n);if(o.parent!==esc)esc.add(o);o.visible=true;o.scale.setScalar(0.52);const b=reduceMotion?0:1;o.position.set(x+dx+Math.sin(t*0.7+f)*0.12*b,y-0.3+Math.sin(t*1.1+f)*0.06*b,z);o.rotation.set(0.1,-dx*0.5,0);o.userData.boca(Math.max(0,Math.sin(t*5+f))*0.6);if(o.userData.grietas)o.userData.grietas.visible=s.marmol>=3;}
}

// ================= el metro =================
ESC3.metro=()=>{
  const esc=new THREE.Scene(),vag=grupo(esc,0,0,0),Z=-1.25;esc.background=new THREE.Color('#050609');
  const W_=17,mw=mat('#dfe3df',{r:0.5}),gr=mat('#8b93a6',{r:0.4,met:0.3}),am=mat('#d9b93a',{r:0.35,met:0.2}),na=mat('#e0662c',{r:0.55});
  plano(vag,W_,4.4,vm('#ffffff',{map:lienzo(256,256,x=>{x.fillStyle='#3a4052';x.fillRect(0,0,256,256);const r=rng(6);for(let i=0;i<900;i++){x.fillStyle=r()<0.5?'#475069':'#2b3040';x.fillRect(r()*256,r()*256,2,2);}},{rep:[14,4]}),r:0.6}),0,0,0.8,{rx:-PI/2});
  caja(vag,W_,0.95,0.1,mw,0,0,Z-0.05,{r:0});caja(vag,W_,0.62,0.1,mw,0,1.98,Z-0.05,{r:0});caja(vag,W_,0.06,3.4,mat('#eef0ea',{r:0.6}),0,2.6,0.35,{r:0});
  // ventanas y puertas
  const xs=[-7.2,-4.3,-1.45,1.45,4.3,7.2];for(const x of [-8.6,-5.75,-2.9,0,2.9,5.75,8.6])caja(vag,0.3,1.05,0.1,mw,x,0.94,Z-0.05,{r:0});
  xs.forEach(x=>{caja(vag,2.6,0.05,0.13,gr,x,0.93,Z-0.03);caja(vag,2.6,0.05,0.13,gr,x,1.95,Z-0.03);caja(vag,0.05,1.0,0.13,gr,x,0.96,Z-0.03);});
  for(const x of [-5.75,0,5.75]){caja(vag,1.36,2.06,0.05,mat('#c8ccd2',{r:0.35,met:0.25}),x,0,Z+0.02,{r:0});caja(vag,0.03,2.06,0.06,'#5a6070',x,0,Z+0.025,{r:0});for(const s of [1,-1])caja(vag,0.4,0.85,0.02,mat('#0a0c12',{r:0.15}),x+s*0.33,1.0,Z+0.05,{r:0.03});}
  // túnel
  const tun=plano(esc,W_,1.5,vm('#0a0c12',{luz:1}),0,1.4,Z-0.9,{sombra:false}),lz=[];for(let i=0;i<7;i++)lz.push(plano(esc,1.3,0.05,vm('#ffe9a8',{luz:2.2}),0,1.62,Z-0.8,{din:true,sombra:false}));const cab=plano(esc,W_,0.03,vm('#2b3142',{luz:1}),0,1.2,Z-0.78,{sombra:false});
  // asientos naranjas
  for(const x of [-7.6,-3.9,-2.0,2.0,3.9,7.6]){caja(vag,1.05,0.08,0.44,na,x,0.42,Z+0.3,{r:0.035});caja(vag,1.05,0.5,0.07,na,x,0.52,Z+0.08,{r:0.035,rx:-0.1});caja(vag,0.95,0.4,0.06,'#3a4052',x,0.02,Z+0.22);}
  // línea, letrero, agarraderas y tubos
  const tl=lienzo(1024,64,x=>{x.fillStyle='#f3efe4';x.fillRect(0,0,1024,64);x.strokeStyle='#e2559b';x.lineWidth=9;x.beginPath();x.moveTo(24,24);x.lineTo(1000,24);x.stroke();x.font='15px "Lilita One",sans-serif';x.textAlign='center';['Observatorio','Tacubaya','Chapultepec','Sevilla','Insurgentes','Cuauhtémoc','Balderas','Salto del Agua','Pino Suárez','Merced','Candelaria'].forEach((n,i)=>{const X=44+i*94;x.fillStyle='#fff';x.strokeStyle='#e2559b';x.lineWidth=5;x.beginPath();x.arc(X,24,8,0,7);x.fill();x.stroke();x.fillStyle='#3a3035';x.fillText(n,X,54);});});
  plano(vag,6.4,0.34,vm('#ffffff',{map:tl,em:'#ffffff',emMap:tl,ei:0.25}),0,2.28,Z+0.012);
  const ta=rotulo([{t:'LIBERTAD',c:'#b0302a',px:86},{t:'en 21 días',c:'#1f1f1f',px:50}],{w:384,h:256,fondo:'#efe5cf',antes:(x,w,h)=>{x.fillStyle='#f2c14e';x.fillRect(0,h-26,w,26);}});
  for(const x of [-3.05,3.6])cartel(vag,ta,0.66,0.44,x,2.26,Z+0.013,{m:{prot:true}});
  for(const x of [-5,-2.55,2.55,5]){cil(vag,0.022,0.022,2.6,am,x,0,0.15);}
  for(const z of [-0.35]){cil(vag,0.018,0.018,W_,am,0,0,z,{rz:PI/2}).position.set(0,2.12,z);}
  const ag=[];for(let i=0;i<14;i++){const q=grupo(vag,-6.5+i*1.0,2.12,-0.35);caja(q,0.03,0.2,0.012,'#3a4052',0,-0.2,0);toro(q,0.055,0.012,mat('#e8ebee',{r:0.3}),0,-0.26,0);ag.push(q);}
  for(let i=0;i<4;i++)caja(vag,2.6,0.03,0.2,vm('#f6fbf2',{luz:1.7}),-6+i*4,2.565,0.15,{sombra:false});
  // gente que mira el teléfono
  const G=[[-4.9,0.0,0.5,'#5d6680','#2b2f3f'],[-3.9,Z+0.36,0.1,'#6b5d5d','#33302f','sent'],[-1.55,-0.25,-0.3,'#4d5b6b','#2a2c38'],[1.15,-0.35,0.35,'#5b5b70','#2c2836'],[1.85,Z+0.36,-0.05,'#6a6252','#3a3530','sent'],[3.0,-0.1,-0.4,'#4f5f66','#262f33'],[5.4,-0.2,-0.55,'#5d6680','#2b2f3f']];
  const pe=['#2a1c16','#1c1512','#3a2a1e','#4a3527'],ge=G.map(([x,z,ry,c,p,po],i)=>estatua(vag,{ropa:c,pant:p,pelo:pe[i%4],piel:['#c58a5c','#a97048','#d39f74','#b57f55'][i%4],estilo:i%3===1?'coleta':i%3===2?'chongo':undefined,escala:0.94+hash(i,1,1)*0.1},x,0,z,ry,po||'pie',{tel:true,f:i,alto:0.5}));
  const papa=estatua(vag,{ropa:'#7a6a4a',pant:'#38405a',pelo:'#3a2a1a',piel:'#b98058',bigote:true,sonrisa:true,prot:true},4.05,0,0.28,-0.6,'pie',{agacha:true,mira:[0.2,0.4]});
  const nino=new Persona({nino:true,ropa:'#d9643a',pelo:'#2a1a12',piel:'#c99064',sonrisa:true,prot:true});
  const pied=esf(vag,0.028,mat('#b9b4a8',{prot:true,flat:true}),3.45,1.02,0.6,{n:6,din:true}),bri=resplandor(vag,'#fff3c0',3.45,1.02,0.66,0.3,0.3,0.6,{din:true,prot:true});
  const vend=new Persona({ropa:'#7a4a3a',pelo:'#1d1410',piel:'#b07850',estilo:'gorra',gorraC:'#2f4a7a'}),boc=grupo(vend.g,-0.32,0.62,0.12);caja(boc,0.2,0.34,0.16,'#15161c',0,0,0,{r:0.02});cil(boc,0.07,0.07,0.02,'#3a3f4d',0,0,0,{rx:PI/2}).position.set(0,0.12,0.085);const led_=esf(boc,0.018,vm('#ff3b3b',{luz:2,prot:true}),0.06,0.29,0.085,{n:8,din:true});
  cielo(esc,'#eef4ff','#5a5060',1.15);sol(esc,'#f4fbff',2.0,[1.5,6,4.2],[0,0,-0.4],8,{far:16,radio:5,f:0.7});foco(esc,'#fff6e4',3,-2,2.2,1.6,7,1.3);foco(esc,'#fff6e4',3,3,2.2,1.6,7,1.3);
  for(const [x,z] of G)mancha(vag,x,z,0.75,0.6,0.4);mancha(vag,-0.15,0.45,0.8,0.6,0.4);mancha(vag,4.0,0.3,1.2,0.8,0.35);
  bordeOscuro(vag,W_,0.7,0,0.007,Z+0.35,0,PI/2);
  fundir(vag);
  return {esc,expo:1.0,bloom:0.55,vin:0.4,
    toma:()=>({p:[-0.5,1.72,4.3],m:[-0.1,1.22,-0.3],fov:36,recorte:0.5}),
    act(t,dt,s){
      lz.forEach((q,i)=>{q.position.x=((i*3.1+t*15)%21.7)-10.8;});cab.position.y=1.2+Math.sin(t*2.3)*0.03;
      const j=JUEGO&&JUEGO.p&&JUEGO.p.tipo==='metro'?JUEGO:null,sw=reduceMotion?0:1,b=j?j.b:0;
      vag.rotation.z=(Math.sin(t*2.1)*0.004+Math.sin(t*5.3)*0.0025)*sw-(j?j.fz*0.008*sw:0);vag.position.y=sw*((t*1.3)%2.2<0.09?0.018:0);
      ag.forEach((q,i)=>q.rotation.z=sw*(Math.sin(t*2.4+i*0.5)*0.12+Math.sin(t*5+i)*0.05)-(j?j.fz*0.12+b*0.2:0));
      ge.forEach((q,i)=>{q.rotation.z=sw*Math.sin(t*2.1+i*0.7)*0.012-(j?j.fz*0.02:0);});
      const calma=s.ruido<45;papa.visible=calma;pied.visible=calma;bri.visible=calma;bri.material.opacity=0.35+0.3*Math.sin(t*3);
      if(calma)nino.poner(vag,3.45,0,0.3,0.7,'pie',{manoD:true,mira:[0.5,-0.25],animo:1});else nino.g.visible=false;if(calma)nino.mover(dt,t);
      const vx=8.6-((t*0.62)%19);vend.poner(vag,vx,0,0.98,-PI/2,'andar',{prisa:0.55,amp:0.6,habla:true});vend.mover(dt,t);led_.visible=((t*4)|0)%2===0;
      if(!(j&&j.cae>0))ponYo(vag,s,-0.15+b*0.14,0,0.45,0.1,'pie',{ez:-b*0.42,copaI:false,brazo:false,ohh:j&&Math.abs(b)>0.65,mira:j?[0,0.05]:undefined});
      else ponYo(vag,s,-0.15+j.lado*0.42*Math.min(1,j.cae*2),0,0.42,j.lado*0.6,'andar',{ez:-j.lado*0.3,ohh:true,amp:0.5,tel:false});
    }};
};

// ================= la oficina =================
function escritorioM(p,x,z,ry,o){ // la persona queda en el origen mirando hacia +z
  o=o||{};const q=grupo(p,x,0,z,ry,true),ma=mat('#b59a7c',{r:0.55}),gm=mat('#4a4f60',{r:0.5});
  caja(q,1.35,0.045,0.68,ma,0,0.71,0.62);for(const a of [1,-1]){caja(q,0.05,0.7,0.6,gm,a*0.62,0,0.62);}caja(q,1.2,0.4,0.03,gm,0,0.28,0.9);
  caja(q,0.42,0.02,0.14,mat('#d5d8e0',{r:0.5}),0,0.755,0.44,{r:0.008});caja(q,0.06,0.022,0.09,mat('#d5d8e0'),0.3,0.755,0.45,{r:0.01});
  cil(q,0.11,0.13,0.015,'#22252e',0,0.755,0.78);caja(q,0.05,0.2,0.03,'#22252e',0,0.76,0.8);caja(q,0.62,0.38,0.035,mat('#22252e',{r:0.4}),0,0.9,0.77,{r:0.012});
  const pt=plano(q,0.58,0.34,vm(o.apagada?'#10131b':'#8fdcff',{luz:o.apagada?1:1.45}),0,1.09,0.748,{ry:PI,sombra:false});pt.userData.din=!!o.din;
  if(o.taza)cil(q,0.038,0.032,0.09,mat('#efeae0'),-0.42,0.755,0.55,{n:14});if(o.notas)['#f4d35e','#f4d35e','#7bd36a'].forEach((c,i)=>caja(q,0.07,0.07,0.004,mat(c),-0.27+i*0.09,1.27,0.752-0.012,{r:0,rz:(i-1)*0.1}));
  silla2(q,0,-0.04,0);mancha(q,0,0.35,2,1.7,0.5);return {q,pt};
}
ESC3.oficina=()=>{
  const esc=new THREE.Scene(),Z=-3.6;esc.background=new THREE.Color('#12141c');esc.fog=new THREE.Fog('#7d86a0',12,30);
  const al=vm('#ffffff',{map:lienzo(256,256,x=>{x.fillStyle='#5b6379';x.fillRect(0,0,256,256);const r=rng(4);for(let i=0;i<3000;i++){x.fillStyle=r()<0.5?'#667089':'#4f566b';x.fillRect(r()*256,r()*256,2,1);}x.strokeStyle='#4a5064';x.lineWidth=2;x.strokeRect(0,0,256,256);},{rep:[10,6]}),mate:true});
  plano(esc,16,11,al,0,0,1,{rx:-PI/2});const mp=vm('#ffffff',{map:texYeso('#aab1c4',[4,1])});pared(esc,16,3.2,mp,0,0,Z,0,[-4.1,0.95,2.6,1.75]);pared(esc,10,3.2,mp,-6.6,0,Z+5,PI/2);pared(esc,10,3.2,mp,6.6,0,Z+5,-PI/2);
  caja(esc,13.2,0.1,0.03,'#5b6175',0,0,Z+0.015);bordeOscuro(esc,13.2,0.9,0,0.007,Z+0.45,0,PI/2);
  const vd=plano(esc,6,3.6,vm('#ffffff',{luz:1.15,map:lienzo(16,64,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);q.addColorStop(0,'#aeb9cf');q.addColorStop(1,'#e2e5ea');x.fillStyle=q;x.fillRect(0,0,w,h);}),fog:false}),-4.1,1.8,Z-1.6,{sombra:false,din:true}),vn=plano(esc,6,3.8,vm('#ffffff',{luz:0.95,map:texCiudad('noche'),fog:false}),-4.1,1.9,Z-1.6,{sombra:false,din:true});
  ventana(esc,-4.1,0.95,Z,2.6,1.75,'#d5d8e0');const per=mat('#e6e8ee',{r:0.7});for(let i=0;i<7;i++)caja(esc,2.5,0.012,0.05,per,-4.1,2.62-i*0.055,Z+0.06,{rx:0.4,r:0});
  // el jefe en la tele
  const tj=lienzo(192,112,()=>{},{pixel:true}),tv=caja(esc,2.35,1.4,0.09,mat('#0f1116',{r:0.35}),-0.55,1.5,Z+0.07,{r:0.03}),ptv=plano(esc,2.2,1.25,vm('#ffffff',{luz:1.35,map:tj}),-0.55,2.2,Z+0.118,{din:true,sombra:false});
  const pintaJ=lentoT(0.05,(t)=>{const x=tj.userData.ctx;g=x;x.save();x.imageSmoothingEnabled=false;x.fillStyle='#1d2a20';x.fillRect(0,0,192,112);x.translate(40,0);x.scale(3.5,3.5);caraPixel('Jefe',t,S.hablando==='Jefe'&&escribiendo);x.restore();x.fillStyle='rgba(0,0,0,.18)';for(let y=0;y<112;y+=3)x.fillRect(0,y,192,1);tj.needsUpdate=true;});
  // cartel y reloj con dientes
  cartel(esc,rotulo([{t:'SOMOS',c:'#1f1f1f',px:78,y:0.68},{t:'FAMILIA',c:'#b0302a',px:86,y:0.88}],{w:384,h:384,fondo:'#e9e6de',antes:(x,w)=>{const q=x.createLinearGradient(0,16,0,190);q.addColorStop(0,'#f2a27a');q.addColorStop(1,'#6c4fb5');x.fillStyle=q;x.fillRect(16,16,w-32,190);x.fillStyle='#3a2f55';x.beginPath();x.moveTo(16,206);x.lineTo(120,110);x.lineTo(190,170);x.lineTo(270,90);x.lineTo(368,206);x.fill();}}),1.05,1.05,2.0,2.1,Z+0.012);
  const rl=grupo(esc,4.0,2.25,Z+0.05);cil(rl,0.42,0.42,0.07,'#262935',0,0,0,{rx:PI/2,n:32}).position.set(0,0,0);disco(rl,0.37,mat('#efebe2'),0,0,0.037);caja(rl,0.42,0.13,0.012,'#5a1616',0,-0.24,0.038,{r:0.006});for(let i=0;i<6;i++)caja(rl,0.055,0.055,0.014,mat('#ffffff'),-0.16+i*0.064,-0.165,0.044,{r:0.006});const di=grupo(rl,0,0,0.044);for(let i=0;i<6;i++)caja(di,0.055,0.05,0.014,mat('#ffffff'),-0.16+i*0.064,-0.24,0,{r:0.006});
  const mz=[[0.27,0.022,'#111111'],[0.17,0.03,'#7a1010']].map(([l,w,c],i)=>{const q=grupo(rl,0,0.06,0.052+i*0.006);caja(q,w,l,0.006,c,0,-0.02,0,{r:0});return q;});
  // lámparas del techo
  caja(esc,16,0.08,10,mat('#c6cbd8',{mate:true}),0,3.2,1,{r:0,sombra:false});const lu=[-4,0,4].map(x=>caja(esc,1.7,0.05,0.42,vm('#f6fbf2',{luz:1.7}),x,3.13,-0.8,{din:true,sombra:false}));
  // mampara con más gente detrás
  const mpz=-1.85;caja(esc,12.6,1.12,0.07,mat('#6f7a94',{mate:true}),0,0,mpz,{r:0.02});caja(esc,12.6,0.05,0.1,'#aab1c4',0,1.12,mpz);for(let i=0;i<8;i++)caja(esc,0.05,1.14,0.1,'#aab1c4',-6.3+i*1.8,0,mpz);mancha(esc,0,mpz+0.2,13,1.1,0.4);
  const fo=[];for(let i=0;i<6;i++){const x=-5+i*2.0;const q=estatua(esc,{ropa:['#5d6680','#6a6252','#4f5f66','#6b5d5d'][i%4],pelo:['#2a1c16','#3a2a1e','#1c1512'][i%3],piel:['#c58a5c','#a97048','#d39f74'][i%3],estilo:i%3===1?'coleta':undefined},x,0.0,-2.75,0.9,'teclea',{alto:0.62,f:i*2});q.userData.y0=0.12;fo.push(q);const gq=grupo(esc,x,0,-2.75,0.9,true);caja(gq,0.6,0.4,0.04,'#22252e',0,1.02,0.75);plano(gq,0.56,0.35,vm('#7fdcff',{luz:1.2}),0,1.22,0.728,{ry:PI,sombra:false});}
  // escritorios
  const RY=0.95,D=[[-2.3,0.25],[1.0,0.25],[3.9,0.05]],e0=escritorioM(esc,D[0][0],D[0][1],RY,{taza:true,notas:true,din:true}),e1=escritorioM(esc,D[1][0],D[1][1],RY,{taza:true,din:true}),e2=escritorioM(esc,D[2][0],D[2][1],RY,{din:true});
  const pap=[];for(let i=0;i<9;i++){const q=caja(e0.q,0.21,0.022,0.28,mat(i%2?'#f4f4f0':'#dcdcd2'),0.45,0.755+i*0.022,0.68,{ry:(hash(i,1,1)-0.5)*0.5,r:0.002,din:true});pap.push(q);}
  const maceta=hacerPlanta(esc,D[1][0]+0.35,0.755,D[1][1]+0.5,0.8);
  const otro=new Persona({ropa:'#5d6680',pelo:'#2a1c16',piel:'#bb8156'});
  // bote, garrafón
  cil(esc,0.15,0.12,0.3,mat('#3a3f4d'),-3.75,0,0.7,{n:16});caja(esc,0.34,0.95,0.34,mat('#e8ebee',{r:0.5}),5.4,0,-1.2);cil(esc,0.14,0.14,0.36,vm('#9fd8f2',{op:0.6,r:0.2}),5.4,0.97,-1.2);mancha(esc,5.4,-1.2,0.8,0.8,0.5);
  const hz=cielo(esc,'#eaf0ff','#6a6470',1.3),so=sol(esc,'#f2f6ff',2.2,[-3.5,7,5],[0,0,-0.6],7.5,{far:18,radio:5,f:0.75}),fl=foco(esc,'#ffffff',2.5,0,2.7,1.6,9,1.2),mo=foco(esc,'#7fdcff',2.5,D[0][0]+0.6,1.15,D[0][1]+0.35,3.4,1.4),lj=foco(esc,'#b9d89a',1.5,-0.55,2.1,Z+1.1,4,1.4);
  fundir(esc);
  const fr=k=>[D[k][0]-Math.sin(RY)*0.02,D[k][1]];
  return {esc,expo:1.0,bloom:0.6,vin:0.36,zona:[-5.8,5.6,-0.9,2.3],obst:[[-3.0,-1.3,-0.35,1.05],[0.3,2.0,-0.35,1.05],[3.2,4.9,-0.5,0.85]],
    entradas:{entrada:[-5.2,1.7,PI/2],escritorio:[-1.35,1.55,0.6]},
    anclas:{escritorio:{m:[D[0][0]+0.1,1.75,D[0][1]],p:[-2.2,1.4],r:1.05,mira:[-2.0,0.4]},sofia:{m:[D[1][0],1.72,D[1][1]],p:[0.65,1.4],r:1.05,mira:[1.0,0.3]}},
    toma:(v)=>v==='noche'?{p:[-1.5,1.75,4.4],m:[-1.55,1.12,0],fov:33,recorte:0.55}:{p:[-0.7,2.1,5.9],m:[-0.6,1.28,-0.4],fov:36,recorte:0.55},
    tomaEx:()=>({p:[0,2.75,7.0],m:[0,1.0,-0.4],fov:38,recorte:0.45}),
    act(t,dt,s,v){
      const n=v==='noche',ex=explorando();vd.visible=!n;vn.visible=n;ptv.visible=true;esc.fog.color.set(n?'#0d1020':'#7d86a0');
      hz.intensity=n?0.75:1.7;hz.color.set(n?'#8c9ee0':'#f4f2ff');so.intensity=n?0.35:2.2;so.color.set(n?'#8fa6ff':'#f2f6ff');fl.intensity=n?1.2:3.4;mo.intensity=n?4.2:1.4;lj.intensity=n?0:1.6;
      lu.forEach((q,i)=>{const on=n?i===1&&false:hash(i,(t*7)|0,11)>0.05;q.material.color.setScalar(on?1.7:n?0.25:0.7);});
      if(!n)pintaJ(t);else{const x=tj.userData.ctx;if(tj.userData.n!==1){x.fillStyle='#06070a';x.fillRect(0,0,192,112);tj.needsUpdate=true;tj.userData.n=1;}}if(!n)tj.userData.n=0;
      mz[0].rotation.z=-t*3;mz[1].rotation.z=-t*0.4;di.position.y=-0.02*(1+Math.sin(t*2.5));
      const hund=Math.min(0.4,Math.max(0,(s.diaIdx-1)*0.055)+(s.ruido>60?0.08:0));fo.forEach((q,i)=>{q.visible=!n;q.position.y=q.userData.y0-hund+(reduceMotion?0:Math.sin(t*1.7+i)*0.006);});
      const pa=Math.min(9,s.diaIdx+(s.ruido>50?2:0));pap.forEach((q,i)=>q.visible=i<pa);
      e0.pt.material.color.set(ex?'#1a2030':'#8fdcff').multiplyScalar(ex?1:n?1.7:1.3);
      const so2=!n&&!s.flags.sofiaSeFue;e1.pt.material.color.set(so2?'#8fdcff':'#10131b').multiplyScalar(so2?1.25:1);maceta.visible=!!s.flags.sofiaSeFue&&!n;maceta.userData.pone(20);
      const o3=!n&&s.diaIdx<4;e2.pt.material.color.set(o3?'#8fdcff':'#10131b').multiplyScalar(o3?1.25:1);
      if(so2){const a=fr(1);pon('sofia',esc,a[0],0,a[1],RY,'teclea',{alto:0.5,animo:s.lazo.sofia<30?-0.3:0.4,mira:S.hablando==='Sofía'?[-0.7,0]:undefined}).mano('D',null);}
      if(o3){const a=fr(2),cu=clamp((s.diaIdx-1)*0.16+0.06,0,0.5);otro.poner(esc,a[0],0,a[1],RY,'teclea',{alto:0.5,cuello:cu,animo:-0.2});otro.mover(dt,t);}else otro.g.visible=false;
      if(ex){yoExplora();return;}
      if(JUEGO&&JUEGO.sinYo)return;
      const a=fr(0),cu=s.ruido>60?clamp((s.ruido-60)/40*0.4,0,0.4):0;ponYo(esc,s,a[0],0,a[1],RY,'teclea',{alto:0.5,tel:false,cuello:cu,mira:S.hablando==='Sofía'?[0.55,0]:undefined});
    }};
};

// ================= la calle =================
function hacerPerro(p){
  const q=grupo(p,0,0,0),c=mat('#b08a5e',{prot:true,r:0.9}),d=mat('#7a5a3a',{prot:true,r:0.9}),cu=grupo(q,0,0.3,0);
  cap(cu,0.105,0.28,c,0,0,0,{rx:PI/2});esf(cu,0.09,d,0,0.03,-0.08,{s:[1,0.9,1.2]});const cb=grupo(cu,0,0.13,0.23);esf(cb,0.09,c,0,0.03,0);cap(cb,0.042,0.05,c,0,0.005,0.09,{rx:PI/2});esf(cb,0.02,mat('#17100e',{r:0.2}),0,0.02,0.155,{n:8});for(const s of [1,-1]){esf(cb,0.013,mat('#17100e',{r:0.1}),s*0.038,0.055,0.07,{n:8});cap(cb,0.026,0.06,d,s*0.075,0.06,-0.02,{rz:s*0.6,s:[1,1,0.5]});}
  const col=grupo(cu,0,0.05,-0.22);cap(col,0.022,0.14,c,0,0.08,-0.03,{rx:-0.4});for(const s of [1,-1])for(const z of [0.13,-0.14])cap(q,0.027,0.2,c,s*0.06,0.13,z);
  for(const a of [cu,cb,col])fundir(a);return {g:q,cb,col};
}
function hacerTaxi(p){
  const q=grupo(p,0,0,0),r=mat('#e2458f',{r:0.35}),b=mat('#f4f4f0',{r:0.35}),v=mat('#141a26',{r:0.1});
  caja(q,3.7,0.5,1.55,r,0,0.32,0,{r:0.14});caja(q,3.66,0.14,1.57,b,0,0.36,0,{r:0.05});caja(q,1.95,0.5,1.35,b,-0.15,0.78,0,{r:0.17});for(const s of [1,-1]){caja(q,0.82,0.3,0.02,v,-0.6,0.85,s*0.675,{r:0.05});caja(q,0.82,0.3,0.02,v,0.32,0.85,s*0.675,{r:0.05});for(const x of [1.15,-1.15]){cil(q,0.29,0.29,0.2,'#15161a',0,0,0,{rx:PI/2,n:20}).position.set(x,0.29,s*0.7);cil(q,0.14,0.14,0.21,'#b9bdc6',0,0,0,{rx:PI/2,n:12}).position.set(x,0.29,s*0.7);}}
  caja(q,0.03,0.32,1.1,v,0.83,0.84,0,{r:0.01,rz:0.3});caja(q,0.4,0.13,0.2,mat('#fff3c0',{luz:1.5}),-0.15,1.28,0);for(const s of [1,-1]){caja(q,0.04,0.14,0.28,mat('#fff3b0',{luz:2.4}),-1.85,0.5,s*0.52);caja(q,0.04,0.12,0.25,mat('#ff3a2a',{luz:1.6}),1.85,0.52,s*0.52);}
  fundir(q);resplandor(q,'#fff0b0',-3.0,0.3,0.78,3.0,0.9,0.3);return q;
}
ESC3.calle=()=>{
  const esc=new THREE.Scene(),Z=-2.4;esc.background=new THREE.Color('#0b1026');esc.fog=new THREE.Fog('#141a38',14,46);
  domo(esc,'#070a1a','#2b3364',{medio:'#141b40',e:0.55,r:90});
  // edificios del fondo
  {const te_=[1,2,3].map(k=>lienzo(128,256,x=>{const r=rng(k*7);x.fillStyle=['#1a2140','#201f3c','#16203a'][k-1];x.fillRect(0,0,128,256);for(let j=0;j<14;j++)for(let i=0;i<6;i++){const on=r()<0.34;x.fillStyle=on?(r()<0.8?'#f2c36b':'#a9c8ff'):'#10152c';x.fillRect(10+i*19,12+j*17,10,9);}},{}));
   for(let i=0;i<16;i++){const h=5+hash(i,3,1)*8,w=2.6+hash(i,2,1)*2.2,k=i%3,m=vm('#ffffff',{map:te_[k],em:'#ffffff',emMap:te_[k],ei:0.55,mate:true}),x=-20+i*2.75;caja(esc,w,h,3,m,x,0,-9-hash(i,5,1)*7,{r:0,sombra:false});}}
  // fachada: casa, tiendita, muro
  const f1=vm('#ffffff',{map:texYeso('#5f7fa8',[2,2])}),f2=vm('#ffffff',{map:texYeso('#c98a5a',[2,2])}),f3=vm('#ffffff',{map:texYeso('#8a5a78',[2,2])});
  pared(esc,4.6,4.4,f1,-6.1,0,Z,0);pared(esc,4.75,3.5,f2,-1.4,0,Z,0,[0,0.25,2.9,1.95]);pared(esc,8,4.8,f3,4.9,0,Z,0);pared(esc,6,3.8,f2,-11.4,0,Z,0);pared(esc,6,3.8,f1,11.9,0,Z,0);
  for(const [x,y,c] of [[-6.9,1.25,'#ffcf7a'],[-5.2,1.25,null],[-6.9,3.0,null],[-5.2,3.0,'#ffcf7a'],[3.0,3.3,'#ffcf7a'],[5.2,3.3,'#a9c8ff'],[7.2,3.3,null]]){caja(esc,0.92,1.05,0.06,'#e8e2d4',x,y,Z+0.02);plano(esc,0.76,0.88,c?vm(c,{luz:1.1}):mat('#141a2e',{r:0.15}),x,y+0.52,Z+0.056,{sombra:false});caja(esc,0.03,0.88,0.03,'#3a3f4d',x,y+0.08,Z+0.07);caja(esc,1.02,0.05,0.18,'#e8e2d4',x,y-0.04,Z+0.08);for(let i=0;i<5;i++)caja(esc,0.018,0.9,0.018,'#22252e',x-0.34+i*0.17,y+0.08,Z+0.13,{r:0});}
  caja(esc,0.95,2.1,0.06,'#3f6b5a',-8.0,0,Z+0.03);
  // interior de la tiendita
  const pi=[];caja(esc,2.9,2.0,0.06,mat('#e9f0d8',{em:'#dff0c8',ei:0.35}),-1.4,0.2,Z-1.0,{r:0});plano(esc,2.9,1.1,mat('#c9c2a8'),-1.4,0.22,Z-0.5,{rx:-PI/2});const PC=['#e94f4f','#f4d35e','#4fb3e8','#7bd36a','#f08a3a','#b06ad6','#f4f4f0'];
  for(let j=0;j<4;j++){caja(esc,2.8,0.03,0.24,'#b9b3a0',-1.4,0.5+j*0.42,Z-0.82);for(let i=0;i<17;i++){const h=0.16+hash(i,j,2)*0.16;hash(i,j,4)<0.5?caja(esc,0.12,h,0.1,mat(PC[(i*3+j*5)%7]),-2.7+i*0.163,0.53+j*0.42,Z-0.8,{r:0.01}):cil(esc,0.045,0.05,h,mat(PC[(i*2+j)%7]),-2.7+i*0.163,0.53+j*0.42,Z-0.8,{n:10});}}
  caja(esc,2.7,0.85,0.4,mat('#8fb3c9',{r:0.3}),-1.4,0,Z-0.12);caja(esc,2.8,0.05,0.5,'#e8e2d4',-1.4,0.85,Z-0.1);for(let i=0;i<3;i++){cil(esc,0.09,0.09,0.24,vm('#e8f4ff',{op:0.4,r:0.1}),-2.3+i*0.24,0.9,Z-0.05,{n:14});for(let k=0;k<7;k++)esf(esc,0.026,mat(PC[(i+k)%6]),-2.3+i*0.24+(hash(k,i,1)-0.5)*0.1,0.93+hash(k,i,2)*0.14,Z-0.05+(hash(k,i,3)-0.5)*0.08,{n:6});}
  cartel(esc,rotulo('ABARROTES',{w:768,h:128,fondo:'#2358a8',c:'#ffffff',sombra:'#0e2c5c'}),3.5,0.56,-1.4,2.62,Z+0.09,{m:{em:'#ffffff',ei:0.12}});caja(esc,3.6,0.66,0.08,'#17407c',-1.4,2.29,Z+0.03);
  // toldo de la tiendita
  const tol=(x,y,z,w,d,c1,c2,n)=>{for(let i=0;i<n;i++){const a=w/n;caja(esc,a*0.995,0.03,d,mat(i%2?c2:c1,{r:0.9}),x-w/2+a*(i+0.5),y,z+d/2,{rx:0.24,r:0.004});cil(esc,a/2,a/2,0.028,mat(i%2?c2:c1,{r:0.9}),x-w/2+a*(i+0.5),y-0.2,z+d+0.005,{rx:PI/2,s:[0.995,1,0.62],n:16});}};
  tol(-1.4,2.2,Z+0.05,3.3,0.8,'#f4f4f0','#2f8f6a',11);
  // banqueta y calle
  plano(esc,40,4.0,vm('#ffffff',{map:lienzo(256,256,x=>{x.fillStyle='#6b7088';x.fillRect(0,0,256,256);const r=rng(2);for(let i=0;i<1600;i++){x.fillStyle=`rgba(${r()<0.5?'20,24,40':'190,200,230'},${r()*0.13})`;x.fillRect(r()*256,r()*256,2+r()*3,2);}x.strokeStyle='#4a4f66';x.lineWidth=5;x.strokeRect(0,0,256,256);},{rep:[16,1.6]}),r:0.75}),0,0,Z+2.0,{rx:-PI/2});
  caja(esc,40,0.16,0.18,'#8f94a8',0,-0.16,Z+4.05,{r:0.02});
  plano(esc,40,9,vm('#ffffff',{map:lienzo(256,256,x=>{x.fillStyle='#262b3f';x.fillRect(0,0,256,256);const r=rng(3);for(let i=0;i<2600;i++){x.fillStyle=`rgba(${r()<0.6?'8,10,20':'150,160,190'},${r()*0.16})`;x.fillRect(r()*256,r()*256,2,2);}},{rep:[12,3]}),r:0.35}),0,-0.16,Z+8.6,{rx:-PI/2});for(let i=0;i<9;i++)caja(esc,1.5,0.006,0.12,mat('#c9b45a'),-14+i*3.6,-0.158,Z+6.6,{r:0});
  // luces reflejadas en el piso mojado
  resplandor(esc,'#ffb060',3.1,-0.15,Z+5.5,5,3.4,0.35,{rx:-PI/2});resplandor(esc,'#cfe8b0',-1.4,0.012,Z+1.5,4.6,2.8,0.35,{rx:-PI/2});resplandor(esc,'#ffd890',-4.9,0.012,Z+2.4,3.6,3,0.5,{rx:-PI/2});resplandor(esc,'#ffb060',3.1,0.013,Z+2.2,5,3,0.4,{rx:-PI/2});
  bordeOscuro(esc,40,0.9,0,0.008,Z+0.45,0,PI/2);
  // poste, cables
  const px=-4.9,pz=Z+3.1;cil(esc,0.055,0.085,4.3,mat('#4a5068',{r:0.5}),px,0,pz);cil(esc,0.13,0.16,0.3,mat('#4a5068'),px,0,pz);tubo(esc,[[px,4.2,pz],[px+0.25,4.42,pz],[px+0.85,4.4,pz]],0.035,'#4a5068');caja(esc,0.46,0.09,0.2,'#4a5068',px+0.95,4.34,pz);caja(esc,0.38,0.03,0.15,vm('#ffe9b0',{luz:2.6}),px+0.95,4.32,pz,{sombra:false});resplandor(esc,'#ffd890',px+0.95,4.3,pz+0.1,1.7,1.7,0.55);
  {const q=new THREE.CylinderGeometry(0.16,1.7,4.3,24,1,true);const co=poner(esc,new THREE.Mesh(q,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,uniforms:{},vertexShader:'varying float h;varying vec3 n,v;void main(){h=position.y/4.3+.5;vec4 m=modelViewMatrix*vec4(position,1.);v=-m.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*m;}',fragmentShader:'varying float h;varying vec3 n,v;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(vec3(1.,.84,.55)*f*pow(h,1.6)*.22,1.);}'})),px+0.95,2.15,pz,{sombra:false});co.renderOrder=4;}
  for(const [a,b,c,d,e] of [[-20,4.6,px,4.0,0.8],[px,4.0,12,4.7,1.0],[px,3.85,14,4.3,0.7],[-20,4.3,px,3.85,1.1]]){const p=[];for(let i=0;i<=10;i++){const u=i/10;p.push([lerp(a,c,u),lerp(b,d,u)-Math.sin(u*PI)*e,pz-u*0.4]);}tubo(esc,p,0.011,mat('#05070f'),{n:4,seg:26,sombra:false});}
  // la taquería
  const tx=3.1,tz=Z+1.5;for(const x of [-1.75,1.75]){cil(esc,0.03,0.03,2.35,mat('#c9ccd6',{r:0.3,met:0.4}),tx+x,0,tz+0.55,{n:10});cil(esc,0.03,0.03,2.35,mat('#c9ccd6',{r:0.3,met:0.4}),tx+x,0,tz-1.1,{n:10});}
  tol(tx,2.42,tz-1.25,3.9,2.05,'#d8352a','#f6eddc',13);
  caja(esc,3.3,0.92,0.62,mat('#b9402e',{r:0.6}),tx,0,tz);caja(esc,3.5,0.06,0.82,mat('#d5d8de',{r:0.25,met:0.45}),tx,0.92,tz);cartel(esc,rotulo('TACOS',{w:512,h:128,fondo:'#b9402e',c:'#ffe9b8',sombra:'#6a1a12'}),2.2,0.55,tx,0.48,tz+0.315,{m:{em:'#ffffff',ei:0.06}});
  for(let i=0;i<18;i++)caja(esc,0.1,0.1,0.01,mat(['#1f6fb0','#f4f4f0','#e8b93a'][i%3],{r:0.3}),tx-1.55+i*0.182,0.8,tz+0.313,{rz:PI/4,r:0});
  caja(esc,1.1,0.05,0.5,mat('#2a2a2e',{r:0.35}),tx-0.55,0.98,tz-0.05);for(let i=0;i<9;i++){const a=mat(i%3?'#e9c98a':'#9a5a36',{r:0.8});cil(esc,0.075,0.075,0.012,a,tx-0.95+(i%5)*0.2,1.03,tz-0.17+((i/5)|0)*0.2,{n:14});}
  // trompo de pastor
  const tr=grupo(esc,tx+0.62,0.98,tz-0.08);cil(tr,0.09,0.1,0.03,'#7b7f8a',0,0,0);torno(tr,[[0.001,0.03],[0.07,0.03],[0.12,0.16],[0.16,0.34],[0.15,0.48],[0.09,0.58],[0.001,0.6]],vm('#c8502a',{r:0.5,em:'#ff5a1a',ei:0.12}),0,0,0);for(let i=0;i<5;i++)toro(tr,0.1+0.02*i-(i>3?0.03:0),0.012,'#8f3418',0,0.12+i*0.09,0,{rx:PI/2});cil(tr,0.012,0.012,0.76,'#c9ccd6',0,0,0,{n:8});esf(tr,0.07,'#f2c14e',0,0.68,0,{s:[1,0.8,1]});for(let i=0;i<5;i++)caja(tr,0.02,0.11,0.006,'#4f8f3a',Math.sin(i*1.25)*0.03,0.72,Math.cos(i*1.25)*0.03,{rz:Math.sin(i*1.25)*-0.4});fundir(tr);
  for(const [i,c] of [[0,'#2f8f3a'],[1,'#c0392b'],[2,'#f0ead8']]){cil(esc,0.075,0.06,0.07,'#3a3a40',tx+1.0+i*0.19,0.98,tz+0.12,{n:16});disco(esc,0.068,mat(c),tx+1.0+i*0.19,1.052,tz+0.12,{rx:-PI/2});}for(let i=0;i<7;i++)esf(esc,0.032,mat('#7bb83a'),tx+1.02+(i%4)*0.07,1.0,tz+0.3-((i/4)|0)*0.05,{n:8});
  caja(esc,0.03,0.2,0.03,'#e6c86a',tx,2.13,tz);const fo=esf(esc,0.06,vm('#fff0c0',{luz:3}),tx,2.08,tz,{sombra:false,din:true}),hf=resplandor(esc,'#ffb35c',tx,2.05,tz+0.1,1.9,1.9,0.5,{din:true});
  const taq=new Persona({estilo:'taquero',ropa:'#efece5',piel:'#b98258',pelo:'#2a1a12',mandil:true,sonrisa:true,corta:true,prot:true}),hu=humito(esc,tx-0.55,1.1,tz-0.05,6,'#e9e2d6',1.4);
  for(const x of [-1.15,-0.2,0.8]){cil(esc,0.16,0.16,0.05,mat('#d8352a',{r:0.4}),tx+x,0.56,tz+0.85);cil(esc,0.02,0.02,0.56,mat('#c9ccd6',{r:0.3,met:0.4}),tx+x,0,tz+0.85,{n:8});cil(esc,0.13,0.15,0.02,mat('#c9ccd6',{r:0.3,met:0.4}),tx+x,0,tz+0.85);mancha(esc,tx+x,tz+0.85,0.55,0.55,0.4);}
  mancha(esc,tx,tz+0.1,4.4,1.6,0.55);
  // papel picado de la despedida
  const pp=grupo(esc,0,0,0),pzs=[];{const cs=['#e94f8a','#f4d35e','#4fb3e8','#7bd36a','#f08a3a','#b06ad6'],tp=lienzo(128,160,x=>{x.fillStyle='#fff';x.fillRect(0,0,128,150);for(let i=0;i<8;i++){x.beginPath();x.arc(8+i*16,150,8,0,7);x.fill();}x.globalCompositeOperation='destination-out';x.beginPath();x.arc(64,62,20,0,7);x.fill();for(let i=0;i<8;i++){const a=i/8*7;x.beginPath();x.ellipse(64+Math.cos(a)*36,62+Math.sin(a)*36,10,5,a,0,7);x.fill();}for(let i=0;i<5;i++){x.beginPath();x.moveTo(12+i*26,128);x.lineTo(22+i*26,114);x.lineTo(32+i*26,128);x.fill();}for(const [a,b] of [[14,16],[114,16],[14,108],[114,108]]){x.beginPath();x.arc(a,b,6,0,7);x.fill();}});
    for(let f=0;f<3;f++){const z=Z+0.9+f*1.15,p=[];for(let i=0;i<=26;i++){const u=i/26,x=-4.9+u*12.4,y=3.35-Math.sin(u*PI*2%PI)*0.28-f*0.08;p.push([x,y,z]);if(i<26){const q=plano(pp,0.42,0.5,vm(cs[(i+f*2)%6],{map:tp,at:0.5,doble:true,prot:true,mate:true,em:cs[(i+f*2)%6],ei:0.16}),x+0.24,y-0.27,z,{din:true,sombra:false});q.userData.f=i*0.6+f;pzs.push(q);}}tubo(pp,p,0.008,'#d9d9d9',{n:4,seg:60});}}
  const am=[['#8a5ad6','#20160f'],['#d26a4a','#2a1c16'],['#4a9ad6','#3a2417']].map(([c,h],i)=>new Persona({ropa:c,pelo:h,piel:['#b98a60','#a5713f','#d0a07a'][i],sonrisa:true,corta:i===1,estilo:i===2?'coleta':undefined,prot:true}));
  const taxi=hacerTaxi(esc),perro=hacerPerro(esc);
  cielo(esc,'#a9b6f2','#5a4c68',1.15);foco(esc,'#ffd9ae',5,1.6,2.3,2.9,7,1.1);sol(esc,'#93a8ff',0.9,[-5,9,7],[0,0,-0.5],9,{far:24,radio:4});foco(esc,'#ffd48a',13,px+0.95,4.0,pz,8,1.35);const lt=foco(esc,'#ffb060',10,tx,1.95,tz+0.35,7,1.35);foco(esc,'#e4f5cf',6,-1.4,1.7,Z+0.35,5,1.4);
  fundir(esc);
  return {esc,expo:1.12,bloom:0.75,vin:0.4,zona:[-7.6,6.6,Z+0.35,1.35],obst:[[tx-1.8,tx+1.8,tz-1.3,tz+0.55],[px,pz,0.3],[tx-1.15,tz+0.85,0.24],[tx-0.2,tz+0.85,0.24],[tx+0.8,tz+0.85,0.24]],
    entradas:{izq:[-7.0,0.2,PI/2],centro:[-0.2,0.6,0]},
    anclas:{tiendita:{m:[-1.4,2.0,Z+0.9],p:[-1.4,Z+0.75],r:1.1,mira:[-1.4,Z]},taqueria:{m:[tx-0.35,1.75,tz+0.4],p:[tx-0.68,tz+1.05],r:1.0,mira:[tx-0.3,tz]},chato:{m:[-3.0,0.95,-0.45],p:[-3.3,0.05],r:0.95,mira:[-3.0,-0.5]},poste:{m:[px,2.0,pz],p:[px+0.5,pz+0.1],r:0.8,mira:[px+2,pz+4]}},
    toma:(v)=>v==='sola'?{p:[-3.0,1.75,6.2],m:[-3.0,1.45,-0.8],fov:38,recorte:0.5}:v==='beto'?{p:[2.2,1.6,4.6],m:[2.55,1.3,-0.4],fov:35,recorte:0.55}:{p:[1.1,1.6,5.6],m:[1.25,1.55,-0.5],fov:38,recorte:0.55},
    tomaEx:()=>({p:[-0.4,2.5,7.6],m:[-0.4,1.3,-0.5],fov:38,recorte:0.42,sigue:0.72}),
    act(t,dt,s,v){
      hu(t);const f=0.9+0.1*Math.sin(t*9)*Math.sin(t*3.7);lt.intensity=10*f;hf.material.opacity=0.45*f;tr.rotation.y=t*0.5;
      taq.poner(esc,tx-0.35,0,tz-0.72,0.1,'mueve',{mira:s.ruido<50?[-0.1,0.1]:undefined,animo:1,habla:false});taq.mover(dt,t);
      pp.visible=v==='despedida';if(pp.visible&&!reduceMotion)pzs.forEach(q=>q.rotation.x=Math.sin(t*1.6+q.userData.f)*0.22);
      const ct=(t%11)/7;taxi.visible=ct<1;taxi.position.set(16-ct*34,-0.16,Z+7.6);
      const pv=v==='sola';perro.g.position.set(pv?-3.0:0.4,0,pv?-0.5:0.5);perro.g.rotation.y=pv?0.7:-0.5;if(explora&&pv){perro.g.rotation.y=amort(perro.g.rotation.y,Math.atan2(explora.x+3.0,explora.z+0.5),20,0.1);}
      const feliz=s.ruido<50;perro.col.rotation.z=feliz&&!reduceMotion?Math.sin(t*16)*0.7:0;perro.col.rotation.x=feliz?0:-1.2;perro.cb.rotation.set(feliz?-0.15:0.5,Math.sin(t*0.8)*0.25,feliz?Math.sin(t*0.6)*0.15:0);
      am.forEach(a=>a.g.visible=false);
      if(explorando()){yoExplora();return;}
      const risa=S.hablando==='Beto'&&!escribiendo&&feliz;
      if(v==='sola'){const x=Math.min(px+0.75,-8.6+te()*1.25);ponYo(esc,s,x,0,0.72,x<px+0.75?PI/2:0.25,x<px+0.75?'andar':'pie',{prisa:0.75,amp:0.75,fluye:true});}
      else if(v==='beto'){const a=tz+0.98;ponYo(esc,s,tx-1.15,0,a,0.75,'pie',{tel:false,obj:'taco',come:true,animo:0.9});pon('beto',esc,tx-0.35,0,a+0.05,-0.7,risa?'rio':'pie',{come:!risa,animo:1}).mano('D','taco');}
      else{am.forEach((a,i)=>{a.poner(esc,-1.35+i*0.85,0,-0.35-i%2*0.35,[0.8,0.5,0.35][i],i===1?'rio':'pie',{animo:1,copaI:i!==1});a.mover(dt,t);});ponYo(esc,s,1.35,0,0.0,0.5,'pie',{tel:false,animo:0.5});pon('beto',esc,2.15,0,0.05,-0.6,'pie',{animo:1}).mano('D',null);}
    }};
};

// ================= la cocina de tu mamá =================
ESC3.cocina=()=>{
  const esc=new THREE.Scene(),Z=-2.2;esc.background=new THREE.Color('#1a1210');
  const mp=vm('#ffffff',{map:texYeso('#f3d9a4',[3,1.4])}),pi=vm('#ffffff',{map:texMosaico('#cd8560','#bf7450','#94583c',4,[4.5,2.6]),r:0.45});
  plano(esc,12,7,pi,0,0,1.2,{rx:-PI/2});pared(esc,9.4,4.4,mp,0,0,Z,0,[-2.15,1.1,1.5,1.25]);pared(esc,7,4.4,mp,-3.7,0,Z+3.5,PI/2);pared(esc,7,4.4,mp,3.7,0,Z+3.5,-PI/2);
  caja(esc,7.4,0.12,0.03,mat('#8a3f2a',{r:0.5}),0,0,Z+0.015);bordeOscuro(esc,7.4,0.9,0,0.007,Z+0.45,0,PI/2);bordeOscuro(esc,7.4,0.7,0,0.35,Z+0.018);
  // ventana con luz de mediodía
  const paz=(k)=>lienzo(256,256,(x,w,h)=>{const q=x.createLinearGradient(0,0,0,h);(k?[[0,'#0a0f26'],[1,'#27305c']]:[[0,'#8fc6ee'],[1,'#fff2cf']]).forEach(([a,c])=>q.addColorStop(a,c));x.fillStyle=q;x.fillRect(0,0,w,h);const r=rng(4);x.fillStyle=k?'#141a36':'#c98a6a';x.fillRect(0,150,120,106);x.fillStyle=k?'#10152c':'#a9c2a0';x.fillRect(120,176,140,80);x.fillStyle=k?'#ffcf7a':'#7a4a3a';x.fillRect(28,176,26,32);if(!k)for(let i=0;i<46;i++){x.fillStyle=['#e94f8a','#c63a78','#4f8f4a'][i%3];x.beginPath();x.arc(150+r()*100,150+r()*52,5+r()*7,0,7);x.fill();}else for(let i=0;i<26;i++){x.fillStyle='#fff';x.fillRect(r()*256,r()*130,1.6,1.6);}});
  const vd=plano(esc,4.2,3.2,vm('#ffffff',{luz:1.3,map:paz(0),fog:false}),-2.15,1.75,Z-1.1,{sombra:false,din:true}),vn=plano(esc,4.2,3.2,vm('#ffffff',{luz:1,map:paz(1),fog:false}),-2.15,1.75,Z-1.1,{sombra:false,din:true});
  ventana(esc,-2.15,1.1,Z,1.5,1.25,'#3f8f7a');const cor=mat('#fdf3e0',{doble:true,r:0.9});for(let i=0;i<13;i++)cap(esc,0.06,0.2,cor,-2.9+i*0.125,2.27,Z+0.1+(i%2)*0.02,{s:[1,1,0.5]});cil(esc,0.014,0.014,1.8,mat('#8a5a36'),0,0,0,{rz:PI/2,n:8}).position.set(-2.15,2.42,Z+0.1);
  for(const [x,c] of [[-2.65,'#e94f8a'],[-1.75,'#f4d35e']]){torno(esc,[[0.001,0],[0.06,0],[0.085,0.12],[0.09,0.13]],'#b86a45',x,1.13,Z+0.06);for(let i=0;i<9;i++)esf(esc,0.032,mat(i%3?'#4f9a4a':c),x+Math.sin(i*2.4)*0.07,1.3+(i%4)*0.035,Z+0.06+Math.cos(i*2.4)*0.05,{n:8});}
  // estufa con azulejos
  const tz=Z+0.36,az=lienzo(256,256,x=>{x.fillStyle='#f7f0dd';x.fillRect(0,0,256,256);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const a=i*64+32,b=j*64+32;x.strokeStyle='#d6cbb0';x.lineWidth=2;x.strokeRect(i*64,j*64,64,64);if((i+j)%2){x.fillStyle='#2a63b0';for(let k=0;k<4;k++){x.save();x.translate(a,b);x.rotate(k*PI/2);x.beginPath();x.ellipse(0,-14,6,12,0,0,7);x.fill();x.restore();}x.fillStyle='#e8a93a';x.beginPath();x.arc(a,b,6,0,7);x.fill();}else{x.strokeStyle='#2a63b0';x.lineWidth=3;x.beginPath();x.arc(a,b,20,0,7);x.stroke();x.fillStyle='#d9633a';x.beginPath();x.arc(a,b,7,0,7);x.fill();}}},{rep:[5.4,1.8]});
  plano(esc,3.2,1.05,vm('#ffffff',{map:az,r:0.25}),1.95,1.42,Z+0.012);
  caja(esc,0.86,0.86,0.62,mat('#f0eee8',{r:0.3}),1.55,0.02,tz);caja(esc,0.88,0.04,0.64,mat('#3a3a40',{r:0.3}),1.55,0.88,tz);caja(esc,0.66,0.42,0.02,mat('#22242a',{r:0.15}),1.55,0.2,tz+0.315,{r:0.03});caja(esc,0.6,0.03,0.05,mat('#c9ccd6',{r:0.2,met:0.5}),1.55,0.68,tz+0.335);for(let i=0;i<4;i++)cil(esc,0.026,0.026,0.03,'#22242a',0,0,0,{rx:PI/2,n:12}).position.set(1.27+i*0.19,0.81,tz+0.325);
  const llama=[];for(const x of [1.35,1.75]){toro(esc,0.11,0.012,'#15161a',x,0.93,tz+0.05,{rx:PI/2});}
  {const q=grupo(esc,1.35,0.92,tz+0.05);for(let i=0;i<10;i++){const a=i/10*PI*2;llama.push(caja(q,0.02,0.045,0.02,vm('#5fa8ff',{luz:2,prot:true}),Math.cos(a)*0.09,0,Math.sin(a)*0.09,{din:true}));}}
  const olla=(x,y,z,k,c)=>{const q=grupo(esc,x,y,z,0,true);q.scale.setScalar(k);const b=mat(c||'#a0522d',{r:0.35});torno(q,[[0.001,0],[0.13,0],[0.2,0.06],[0.215,0.14],[0.19,0.2],[0.2,0.215],[0.185,0.215],[0.175,0.19],[0.001,0.17]],b,0,0,0);for(const s of [1,-1])toro(q,0.035,0.011,b,s*0.215,0.17,0,{ry:s*0.2});toro(q,0.205,0.006,'#e8c27a',0,0.12,0,{rx:PI/2});return q;};
  olla(1.35,0.955,tz+0.05,1.05);disco(esc,0.18,mat('#4a1e10',{r:0.25}),1.35,1.15,tz+0.05,{rx:-PI/2});olla(1.78,0.94,tz-0.05,0.72,'#2f6d8a');const cuch=grupo(esc,1.35,1.12,tz+0.05);cil(cuch,0.012,0.014,0.42,'#b5884a',0,0,0,{n:8});
  // barra con ingredientes
  caja(esc,1.5,0.86,0.62,mat('#3f8f7a',{r:0.6}),2.78,0.02,tz);caja(esc,1.6,0.05,0.68,mat('#e8dcc4',{r:0.35}),2.78,0.88,tz);for(const x of [2.42,3.12]){caja(esc,0.6,0.66,0.02,mat('#48a08a',{r:0.6}),x,0.1,tz+0.315);esf(esc,0.018,'#e8c27a',x+0.2,0.5,tz+0.34,{n:8});}
  for(let i=0;i<6;i++)esf(esc,0.055,mat(['#d8352a','#d8352a','#e06a2a','#7bb83a','#d8352a','#f0ead8'][i],{r:0.4}),2.35+(i%3)*0.1,0.985,tz+0.05+((i/3)|0)*0.1,{n:12});for(let i=0;i<5;i++)cap(esc,0.018,0.1,mat('#5a1410',{r:0.4}),2.75+i*0.05,0.945,tz+0.12,{rz:PI/2,ry:0.5+i*0.2});caja(esc,0.4,0.022,0.26,'#c9945a',2.78,0.93,tz+0.12,{r:0.01});
  for(const [x,h,c] of [[3.05,0.24,'#e8c27a'],[3.2,0.2,'#8a3f2a'],[3.34,0.27,'#6d8f3a']]){cil(esc,0.055,0.055,h,vm(c,{r:0.25}),x,0.93,tz-0.12,{n:14});cil(esc,0.058,0.058,0.03,'#d8352a',x,0.93+h,tz-0.12,{n:14});}
  // cazuelas colgadas y repisa con la tele
  cil(esc,0.018,0.018,1.55,mat('#5a3a22'),0,0,0,{rz:PI/2,n:8}).position.set(0.1,2.42,Z+0.09);for(const [x,k] of [[-0.5,0.62],[-0.08,0.82],[0.42,1.0]]){const q=grupo(esc,x,2.35-k*0.3,Z+0.12,0,true);q.rotation.x=PI/2;q.scale.setScalar(k);torno(q,[[0.001,0],[0.14,0],[0.22,0.05],[0.24,0.09],[0.22,0.09],[0.13,0.035],[0.001,0.035]],mat('#b0592e',{r:0.35}),0,-0.05,0);toro(q,0.17,0.007,'#f0d9a0',0,0.025,0,{rx:PI/2});cil(esc,0.005,0.005,0.12,'#3a2a1a',x,2.33,Z+0.1,{n:5});}
  caja(esc,1.2,0.045,0.36,'#8a5a36',2.75,2.02,Z+0.18);for(const x of [2.3,3.2])caja(esc,0.04,0.16,0.26,'#8a5a36',x,1.87,Z+0.14);
  const ttv=lienzo(128,80,()=>{},{pixel:true}),ptv=[caja(esc,0.72,0.5,0.32,mat('#2a2a2e',{r:0.4}),2.72,2.065,Z+0.2,{r:0.035})];const pant=plano(esc,0.6,0.38,vm('#ffffff',{luz:1.3,map:ttv}),2.72,2.32,Z+0.365,{din:true,sombra:false});for(const s of [1,-1])cil(esc,0.005,0.005,0.35,'#c9ccd6',2.72+s*0.07,2.56,Z+0.18,{rz:-s*0.45,n:5});
  const pinTV=lentoT(0.1,(t,n)=>{const x=ttv.userData.ctx;if(n){x.fillStyle='#0a0b10';x.fillRect(0,0,128,80);}else{x.fillStyle='#2f7a3c';x.fillRect(0,0,128,80);for(let i=0;i<4;i++){x.fillStyle='#37874a';x.fillRect(i*32,0,16,80);}x.fillStyle='#e8f0e8';x.fillRect(63,0,2,80);x.strokeStyle='#e8f0e8';x.lineWidth=2;x.beginPath();x.arc(64,40,14,0,7);x.stroke();for(let i=0;i<9;i++){x.fillStyle=i%2?'#f4f4f0':'#d8432f';x.fillRect((20+i*12+Math.sin(t*0.9+i*2)*13)|0,(10+(i*23)%60+Math.cos(t*0.7+i)*8)|0,4,7);}x.fillStyle='#fff';x.fillRect((64+Math.sin(t*1.3)*48)|0,(40+Math.cos(t*1.9)*28)|0,3,3);}ttv.needsUpdate=true;});
  // calendario y foto
  cartel(esc,lienzo(160,210,x=>{x.fillStyle='#f8f5ee';x.fillRect(0,0,160,210);x.fillStyle='#d8432f';x.fillRect(0,0,160,86);x.fillStyle='#f4d35e';x.beginPath();x.arc(80,44,26,0,7);x.fill();x.fillStyle='#2f6d3a';x.fillRect(0,68,160,18);x.fillStyle='#9a948a';for(let i=0;i<28;i++)x.fillRect(14+(i%7)*20,102+((i/7)|0)*25,9,9);}),0.4,0.52,-0.95,1.85,Z+0.012);
  // mesa con mantel
  const M=[-0.75,0.35],tm=lienzo(256,256,x=>{x.fillStyle='#f6f2ea';x.fillRect(0,0,256,256);for(let j=0;j<4;j++)for(let i=0;i<4;i++){const a=i*64+(j%2)*32+16,b=j*64+32;x.fillStyle=(i+j)%2?'#e0607e':'#4fa0cc';for(let k=0;k<5;k++){const q=k/5*PI*2;x.beginPath();x.arc(a+Math.cos(q)*9,b+Math.sin(q)*9,6,0,7);x.fill();}x.fillStyle='#f4c542';x.beginPath();x.arc(a,b,5,0,7);x.fill();x.fillStyle='#5fae5a';x.fillRect(a+14,b+6,10,4);}},{rep:[2.4,1.5]});
  const mm=vm('#ffffff',{map:tm,r:0.35});caja(esc,1.9,0.03,1.0,mm,M[0],0.735,M[1],{r:0.012});for(const [w,x,z,ry] of [[1.9,0,0.502,0],[1.9,0,-0.502,PI],[1.0,0.952,0,PI/2],[1.0,-0.952,0,-PI/2]])plano(esc,w,0.22,mm,M[0]+x,0.64,M[1]+z,{ry});caja(esc,1.8,0.06,0.9,'#8a5a36',M[0],0.67,M[1]);for(const a of [1,-1])for(const b of [1,-1])caja(esc,0.07,0.7,0.07,'#8a5a36',M[0]+a*0.83,0,M[1]+b*0.4);mancha(esc,M[0],M[1],2.7,1.8,0.5);
  const S1=[M[0]-0.62,M[1]-0.72],S2=[M[0]+0.45,M[1]-0.72];sillaM(esc,S1[0],S1[1],0,'#c9953a','#d8b46a');sillaM(esc,S2[0],S2[1],0,'#c9953a','#d8b46a');sillaM(esc,M[0]+1.45,M[1]+0.1,-PI/2,'#c9953a','#d8b46a');
  // servicio de mesa según el día
  const plato=(p,x,z,lleno)=>{const q=grupo(p,x,0.765,z,0,true);torno(q,[[0.001,0],[0.07,0],[0.135,0.02],[0.13,0.024],[0.001,0.01]],mat('#fbfaf6',{prot:true,r:0.25}),0,0,0);toro(q,0.115,0.004,mat('#2a63b0',{prot:true}),0,0.02,0,{rx:PI/2});if(lleno){esf(q,0.075,mat('#5a2413',{r:0.25,prot:true}),0,0.012,0,{s:[1.1,0.35,0.9]});cap(q,0.03,0.06,mat('#7a3a1e',{r:0.3,prot:true}),0.01,0.035,0,{rz:1.3});for(let i=0;i<10;i++)esf(q,0.005,mat('#f2e4c0',{prot:true}),(hash(i,1,1)-0.5)*0.11,0.045,(hash(i,2,1)-0.5)*0.08,{n:5});esf(q,0.04,mat('#fbf6ea',{prot:true}),0.075,0.018,0.05,{s:[1,0.5,1]});}return q;};
  const gV=grupo(esc,0,0,0),gL=grupo(esc,0,0,0),gN=grupo(esc,0,0,0);
  plato(gV,S1[0],M[1]-0.2,true);plato(gV,S2[0],M[1]-0.2,true);{const q=grupo(gV,M[0]+0.75,0.765,M[1]+0.1,0,true);torno(q,[[0.001,0],[0.09,0],[0.13,0.05],[0.12,0.06],[0.001,0.02]],mat('#c99a5a',{r:0.9}),0,0,0);for(let i=0;i<4;i++)cil(q,0.085,0.085,0.008,mat('#efdcae',{prot:true}),0.004*i,0.05+i*0.009,0,{n:18});}
  for(const x of [S1[0]+0.24,S2[0]+0.24]){cil(gV,0.034,0.028,0.11,vm('#c8385a',{op:0.75,r:0.1,prot:true}),x,0.765,M[1]-0.05,{n:14});}
  {const q=grupo(gL,M[0]-0.1,0.765,M[1]-0.05,0,true);torno(q,[[0.001,0],[0.08,0],[0.17,0.07],[0.16,0.075],[0.001,0.02]],mat('#e8e2d0',{r:0.3}),0,0,0);['#f08a3a','#e0473a','#f4d35e','#7bd36a','#f08a3a'].forEach((c,i)=>esf(q,0.055,mat(c,{r:0.4}),Math.sin(i*1.3)*0.075,0.09,Math.cos(i*1.3)*0.075,{n:12}));}plato(gL,S2[0],M[1]-0.2,false);
  // velorio: foto con listón, velas, alcatraces
  const vel=[],gF=grupo(gN,M[0]+0.02,0.765,M[1]-0.05,0,true);gF.rotation.x=-0.12;caja(gF,0.46,0.57,0.03,mat('#c9a45a',{r:0.35,prot:true}),0,0,0,{r:0.01});
  {const tf=lienzo(160,200,x=>{const q=x.createLinearGradient(0,0,0,200);q.addColorStop(0,'#7a4a40');q.addColorStop(1,'#4a2a28');x.fillStyle=q;x.fillRect(0,0,160,200);x.fillStyle='#d77a8a';x.beginPath();x.ellipse(80,190,56,56,0,0,7);x.fill();x.fillStyle='#3a2b26';x.beginPath();x.arc(80,86,42,0,7);x.fill();x.beginPath();x.arc(80,42,18,0,7);x.fill();x.fillStyle='#c98d62';x.beginPath();x.ellipse(80,100,33,38,0,0,7);x.fill();x.fillStyle='#17100e';x.beginPath();x.ellipse(67,97,4,6,0,0,7);x.ellipse(94,97,4,6,0,0,7);x.fill();x.strokeStyle='#6a2f26';x.lineWidth=4;x.beginPath();x.arc(80,107,14,0.4,2.7);x.stroke();x.fillStyle='#d98a6a';x.beginPath();x.arc(57,110,6,0,7);x.arc(103,110,6,0,7);x.fill();x.strokeStyle='#b9b4ad';x.lineWidth=3;x.beginPath();x.arc(80,86,40,3.7,4.3);x.stroke();x.fillStyle='#0c0c0e';x.beginPath();x.moveTo(110,0);x.lineTo(140,0);x.lineTo(160,30);x.lineTo(160,58);x.fill();});
   plano(gF,0.39,0.49,vm('#ffffff',{map:tf,prot:true,em:'#ffffff',emMap:tf,ei:0.12}),0,0.285,0.017,{sombra:false});}
  for(const [x,h,z] of [[-0.62,0.26,0.05],[0.42,0.3,0.05],[-0.45,0.16,0.28],[0.26,0.18,0.28]]){cil(gN,0.028,0.03,h,mat('#f6f1e6',{em:'#ffcf8a',ei:0.12}),M[0]+x,0.765,M[1]+z,{n:12});cil(gN,0.05,0.045,0.015,'#c9a45a',M[0]+x,0.765,M[1]+z,{n:14});const f=esf(gN,0.014,vm('#ffd58a',{luz:3,prot:true}),M[0]+x,0.8+h,M[1]+z,{s:[1,2.2,1],n:8,din:true});const hl=resplandor(gN,'#ffb35c',M[0]+x,0.82+h,M[1]+z,0.7,0.7,0.35,{din:true,prot:true});vel.push([f,hl]);}
  {const q=grupo(gN,M[0]+0.68,0.765,M[1]-0.1,0,true);torno(q,[[0.001,0],[0.06,0],[0.085,0.1],[0.05,0.2],[0.065,0.22]],mat('#9fb4c4',{r:0.2}),0,0,0);for(let i=0;i<8;i++){const a=i*2.4,d=0.05+(i%3)*0.05,x=Math.cos(a)*d,z=Math.sin(a)*d,h=0.34+(i%4)*0.05;tubo(q,[[x*0.3,0.2,z*0.3],[x*0.7,0.2+h*0.6,z*0.7],[x*1.4,0.2+h,z*1.4]],0.006,'#5fae5a',{n:5});torno(q,[[0.004,0],[0.02,0.03],[0.05,0.1],[0.052,0.1]],mat('#fdfbf4',{doble:true,prot:true}),x*1.4,0.2+h,z*1.4,{rz:-x*3,rx:z*3,n:12});cil(q,0.005,0.005,0.06,'#f2c14e',x*1.4,0.23+h,z*1.4,{n:5});}}
  fundir(gV);fundir(gL);fundir(gN);
  // el gato
  const gato=grupo(esc,0.75,0,1.0,-0.5);{const c=mat('#d9884a',{prot:true,r:0.95}),d=mat('#b86a35',{prot:true,r:0.95});esf(gato,0.13,c,0,0.1,0,{s:[1.45,0.75,0.95]});for(let i=0;i<3;i++)toro(gato,0.095,0.014,d,-0.08+i*0.07,0.115,0,{ry:PI/2,s:[1,1,1]});const cb=grupo(gato,0.17,0.13,0.05,0.5);esf(cb,0.075,c,0,0,0);for(const s of [1,-1]){poner(cb,new THREE.Mesh(new THREE.ConeGeometry(0.026,0.045,4),d),s*0.042,0.068,0);caja(cb,0.024,0.004,0.006,'#3a2a1a',s*0.028,0.008,0.069);}esf(cb,0.009,'#d87a7a',0,-0.012,0.074,{n:6});fundir(cb);}
  const cola=grupo(gato,-0.18,0.07,0.02);tubo(cola,[[0,0,0],[-0.07,-0.02,0.08],[-0.02,-0.03,0.17],[0.08,-0.03,0.2]],0.022,mat('#d9884a',{prot:true,r:0.95}));mancha(gato,0,0,0.6,0.45,0.5);
  const hz=cielo(esc,'#fff6e8','#b08a70',1.9),so=sol(esc,'#ffe2ac',6,[-4.6,5.2,Z-4],[-0.6,0,0.7],5,{far:15,radio:3}),re=foco(esc,'#ffe0b8',5,0.6,2.5,2.4,8,1.1),lv=foco(esc,'#ff9f4a',0,M[0],1.35,M[1]+0.35,5,1.3),le=foco(esc,'#ffb870',1.5,1.5,1.7,tz+0.6,3,1.4),dora=grupo(esc,0,0,0);
  for(let i=0;i<4;i++){const q=plano(dora,0.4,4.4,vm('#ffe9b8',{luz:0.5,map:texRayo(),op:0.3,suma:true,doble:true}),-1.9+i*0.36,1.05,Z+1.15,{sombra:false});q.rotation.set(0.8,0,0.42,'ZXY');}
  const hu=humito(esc,1.35,1.2,tz+0.05,6,'#fff2e0',1.2);
  fundir(esc);
  return {esc,expo:1.0,bloom:0.55,vin:0.34,
    toma:v=>v==='llamada'?{p:[-0.15,1.55,3.7],m:[-0.25,1.12,-0.5],fov:33,recorte:0.5}:v==='velorio'?{p:[-0.35,1.65,4.0],m:[-0.2,1.15,-0.3],fov:35,recorte:0.55}:{p:[0.1,1.75,4.7],m:[0.15,1.18,-0.6],fov:36,recorte:0.6},
    act(t,dt,s,v){
      const n=v==='velorio'||v==='noche';esc.background.set(n?'#1c1218':'#c79d68');vd.visible=!n;vn.visible=n;pinTV(t,n);
      hz.intensity=n?0.42:1.9;hz.color.set(n?'#8a90c8':'#fff6e8');hz.groundColor.set(n?'#4a3038':'#b08a70');so.intensity=n?0.5:6;so.color.set(n?'#8fa3ff':'#ffe2ac');re.intensity=n?1.4:5;re.color.set(n?'#a9a4e0':'#fff0dc');le.intensity=n?0:1.5;dora.visible=!n&&s.ruido<55;
      const pa=reduceMotion?1:0.88+0.12*Math.sin(t*11)*Math.sin(t*4.3);lv.intensity=n?6.5*pa:0;vel.forEach(([f,h],i)=>{const k=0.9+0.16*Math.sin(t*(9+i)+i*2);f.scale.set(1,2.2*k,1);h.material.opacity=0.35*k;});
      gV.visible=v==='visita'||v==='final';gL.visible=!n&&!gV.visible;gN.visible=v==='velorio';
      llama.forEach((q,i)=>{q.visible=!n;q.scale.y=0.7+0.5*Math.abs(Math.sin(t*13+i*1.7));});if(!n)hu(t);cuch.visible=!n;const mv=v==='visita';cuch.position.set(1.35+(mv?Math.cos(t*3)*0.07:0.06),1.12,tz+0.05+(mv?Math.sin(t*3)*0.05:0));cuch.rotation.z=mv?-Math.cos(t*3)*0.2:-0.35;
      cola.rotation.y=Math.sin(t*1.4)*0.35;gato.scale.y=1+Math.sin(t*1.7)*0.02;
      if(v==='velorio'){pon('lupe',esc,S1[0]-0.12,0,S1[1]+0.08,0.35,'sent',{alto:0.46,animo:-0.4});ponYo(esc,s,S2[0]+0.62,0,S2[1]+0.35,-0.5,'pie',{tel:true,animo:-0.6});}
      else if(v==='llamada')pon('mama',esc,S2[0],0,S2[1]+0.06,-0.1,'sent',{alto:0.46,telOreja:true}).mano('D','tel');
      else{pon('mama',esc,1.02,0,tz+0.72,S.hablando==='Mamá'?0.2:2.75,'mueve',{mira:S.hablando==='Mamá'?[-0.3,0.05]:undefined}).mano('D',null);ponYo(esc,s,S1[0],0,S1[1]+0.06,0.15,'mesa',{alto:0.46,tel:false,mira:S.hablando==='Mamá'?[0.75,-0.1]:undefined});}
    }};
};

// ================= urgencias =================
ESC3.hospital=()=>{
  const esc=new THREE.Scene(),Z=-2.5;esc.background=new THREE.Color('#1a2422');
  const mp=vm('#ffffff',{map:texYeso('#d5e4dc',[4,1.3])}),mv=mat('#86b3a4',{r:0.6});plano(esc,15,8,vm('#ffffff',{map:texMosaico('#e6ebe6','#d3ddd8','#aebbb6',4,[6,3.2]),r:0.3}),0,0,1.3,{rx:-PI/2});
  pared(esc,13,4,mp,0,0,Z,0,[4.25,1.0,1.7,1.35]);pared(esc,8,4,mp,-5.6,0,Z+4,PI/2);pared(esc,8,4,mp,5.6,0,Z+4,-PI/2);caja(esc,8.95,0.95,0.025,mv,-1.12,0,Z+0.012,{r:0});caja(esc,8.95,0.06,0.05,'#5f8f80',-1.12,0.95,Z+0.02);caja(esc,2.2,0.95,0.025,mv,4.45,0,Z+0.012,{r:0});caja(esc,11.2,0.1,0.035,'#4a7568',0,0,Z+0.03);bordeOscuro(esc,11.2,0.9,0,0.007,Z+0.45,0,PI/2);
  // ventana: el cielo cambia mientras te quedas
  const ucie=vm('#0a1024',{luz:1.2,fog:false}),cie=plano(esc,4,3,ucie,4.25,1.8,Z-1.4,{sombra:false,din:true}),sil=grupo(esc,0,0,0,0,true);for(let i=0;i<9;i++)caja(sil,0.42,0.45+hash(i,1,9)*0.75,0.05,vm('#070b18',{luz:1,fog:false}),2.7+i*0.4,0.75,Z-1.25,{r:0,sombra:false});for(let i=0;i<16;i++)caja(sil,0.045,0.06,0.01,vm('#ffcf7a',{luz:1.3,fog:false}),2.75+hash(i,2,9)*3.1,0.85+hash(i,3,9)*0.4,Z-1.2,{r:0,sombra:false});ventana(esc,4.25,1.0,Z,1.7,1.35,'#e8eeeb');
  // letreros
  cartel(esc,rotulo('URGENCIAS',{w:512,h:112,fondo:'#ffffff',c:'#c0392b'}),1.75,0.38,-3.75,2.45,Z+0.03,{m:{em:'#ffffff',ei:0.35}});caja(esc,1.85,0.48,0.05,'#c0392b',-3.75,2.21,Z);cartel(esc,rotulo([{t:'LÁVATE',c:'#2f6fbf',px:74},{t:'LAS MANOS',c:'#2f6fbf',px:58}],{w:384,h:224,fondo:'#ffffff'}),0.78,0.455,-1.95,1.75,Z+0.03);caja(esc,0.2,0.3,0.12,mat('#ffffff',{r:0.4}),-1.28,1.35,Z+0.07);
  // sillas azules
  for(let i=0;i<4;i++){const x=-4.85+i*0.62;caja(esc,0.52,0.06,0.46,mat('#3f7fbf',{r:0.4}),x,0.42,Z+0.42,{r:0.028});caja(esc,0.52,0.46,0.05,mat('#3f7fbf',{r:0.4}),x,0.52,Z+0.19,{r:0.024,rx:-0.12});}caja(esc,2.45,0.05,0.07,mat('#8a939a',{r:0.3,met:0.4}),-3.92,0.36,Z+0.4);for(const x of [-4.8,-3.05]){caja(esc,0.05,0.38,0.05,mat('#8a939a'),x,0,Z+0.4);caja(esc,0.05,0.03,0.5,mat('#8a939a'),x,0,Z+0.4);}mancha(esc,-3.92,Z+0.45,3.1,1.1,0.45);
  const dor=estatua(esc,{ropa:'#6a6252',pelo:'#2a1c16',piel:'#b07850',barba:true},-4.23,0,Z+0.42,0.15,'sent',{duerme:true,cae:0.75,alto:0.46,f:3}),reb=grupo(esc,-3.62,0.49,Z+0.42);{const q=new THREE.SphereGeometry(0.17,14,9);q.scale(1.2,0.42,0.95);poner(reb,new THREE.Mesh(q,mat('#6b4a7a')),0,0.03,0);toro(reb,0.12,0.02,'#8d6aa0',0,0.07,0,{rx:PI/2});}
  // máquina de comida
  caja(esc,0.95,1.85,0.72,mat('#c23b3b',{r:0.35}),2.62,0,Z+0.38,{r:0.03});plano(esc,0.6,1.2,vm('#e8f6ff',{luz:0.75}),2.5,1.12,Z+0.742,{sombra:false});for(let j=0;j<5;j++){caja(esc,0.6,0.012,0.04,'#5a6a72',2.5,0.6+j*0.23,Z+0.76);for(let i=0;i<5;i++)caja(esc,0.085,0.13,0.03,mat(['#f4d35e','#e94f8a','#7bd36a','#4fb3e8','#f08a3a'][(i*2+j)%5],{r:0.4}),2.28+i*0.112,0.62+j*0.23,Z+0.765,{r:0.01});}caja(esc,0.14,0.34,0.02,'#22262b',2.95,1.1,Z+0.75);caja(esc,0.6,0.16,0.02,'#22262b',2.5,0.28,Z+0.75);mancha(esc,2.62,Z+0.42,1.4,1.2,0.5);
  // cama
  const cx=0.6,cz=-0.95,me=mat('#cfd6da',{r:0.3,met:0.3});const cama=grupo(esc,cx,0,cz,0,true);caja(cama,2.1,0.07,0.95,me,0,0.5,0);caja(cama,2.0,0.15,0.92,mat('#fbfcfa',{r:0.9}),0,0.56,0,{r:0.06});for(const a of [1,-1])for(const b of [1,-1]){cil(cama,0.02,0.02,0.48,me,a*0.92,0.05,b*0.4,{n:8});cil(cama,0.05,0.05,0.03,'#2a2e33',0,0,0,{rx:PI/2,n:12}).position.set(a*0.92,0.05,b*0.4);}caja(cama,0.05,0.6,0.95,me,-1.05,0.5,0,{r:0.02});caja(cama,0.05,0.4,0.95,me,1.05,0.5,0,{r:0.02});for(let i=0;i<5;i++)cil(cama,0.01,0.01,0.22,me,0.0+i*0.2,0.6,-0.47,{n:6});cil(cama,0.013,0.013,0.95,me,0,0,0,{rz:PI/2,n:6}).position.set(0.4,0.82,-0.47);
  caja(cama,0.42,0.13,0.68,mat('#ffffff',{r:0.95}),-0.77,0.7,0,{r:0.06,rz:0.22});mancha(esc,cx,cz,2.9,1.7,0.5);
  const cob=grupo(esc,cx,0,cz);{const q=new THREE.BoxGeometry(1.42,0.1,0.98,22,2,14),a=q.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i);if(y>0){const b=0.15*Math.exp(-((z/0.24)**2))*(x<0.55?1:0.72)+(vn2(x*6+4,z*6)-0.5)*0.03;a.setY(i,y+b);}else if(Math.abs(z)>0.45)a.setY(i,y-0.14);}q.computeVertexNormals();poner(cob,new THREE.Mesh(q,mat('#9fc3d9',{r:0.95})),0.32,0.74,0);caja(cob,0.2,0.05,1.0,mat('#d5e6f0',{r:0.95}),-0.36,0.83,0,{r:0.025});}
  // suero y monitor
  const pal=grupo(esc,cx-1.42,0,cz-0.45,0,true);cil(pal,0.014,0.014,1.95,me,0,0.05,0,{n:8});for(let i=0;i<5;i++){const a=i/5*PI*2;caja(pal,0.26,0.02,0.03,me,Math.cos(a)*0.13,0.04,Math.sin(a)*0.13,{ry:-a});}caja(pal,0.3,0.015,0.015,me,0,1.98,0);caja(pal,0.12,0.2,0.05,vm('#e6f6ff',{op:0.75,r:0.1}),0.13,1.74,0,{r:0.03});tubo(pal,[[0.13,1.74,0],[0.16,1.3,0.12],[0.35,0.95,0.35],[0.62,0.92,0.5]],0.006,vm('#dff0f8',{op:0.7}),{n:5});
  const tm=lienzo(256,160,()=>{}),mo=grupo(esc,cx-0.55,0,Z+0.3,0,true);caja(mo,0.5,0.06,0.36,me,0,0.95,0);cil(mo,0.03,0.03,0.95,me,0,0,0,{n:8});caja(mo,0.3,0.05,0.3,me,0,0,0);caja(mo,0.62,0.44,0.16,mat('#dfe5e3',{r:0.4}),0,1.01,0,{r:0.03});const pmo=plano(esc,0.54,0.34,vm('#ffffff',{luz:1.5,map:tm}),cx-0.55,1.24,Z+0.385,{din:true,sombra:false});
  const pinM=lentoT(0.045,(t,vivo,fin)=>{const x=tm.userData.ctx;x.fillStyle='#08110e';x.fillRect(0,0,256,160);x.strokeStyle='rgba(80,160,130,.18)';x.lineWidth=1;for(let i=0;i<256;i+=20){x.beginPath();x.moveTo(i,0);x.lineTo(i,160);x.stroke();}for(let i=0;i<160;i+=20){x.beginPath();x.moveTo(0,i);x.lineTo(256,i);x.stroke();}const c=fin?'#ff5a4a':'#5df27a';x.strokeStyle=c;x.lineWidth=3.4;x.beginPath();for(let i=0;i<=190;i+=2){const ph=((i+t*88)%88)/88;let y=78;if(vivo){if(ph>0.42&&ph<0.46)y+=9;else if(ph>=0.46&&ph<0.51)y-=52;else if(ph>=0.51&&ph<0.55)y+=20;else if(ph>0.66&&ph<0.78)y-=9*Math.sin((ph-0.66)/0.12*PI);}i?x.lineTo(i,y):x.moveTo(i,y);}x.stroke();x.fillStyle=c;x.font='46px VT323,monospace';x.fillText(vivo?'72':fin?'0':'--',200,72);x.fillStyle='#7fdcff';x.font='30px VT323,monospace';x.fillText(vivo?'94':'--',204,118);tm.needsUpdate=true;});
  sillaM(esc,cx-0.42,cz+0.95,PI,'#5f8f80','#86b3a4').userData.din=true;const sil2=esc.children[esc.children.length-1];
  caja(esc,1.6,0.05,0.35,vm('#f4fbf6',{luz:1.7}),-2.6,3.2,-0.4,{sombra:false});const lam=caja(esc,1.6,0.05,0.35,vm('#f4fbf6',{luz:1.7}),1.1,3.2,-0.4,{sombra:false,din:true});caja(esc,14,0.08,7,mat('#d9e4de',{mate:true}),0,3.26,1,{r:0,sombra:false});
  const hz=cielo(esc,'#eefaf4','#8a9a94',1.5),so=sol(esc,'#f6fff8',2.0,[-1.5,6.5,4.8],[0.2,0,-0.8],6.5,{far:16,radio:5,f:0.8}),re=foco(esc,'#ffffff',2.5,1,2.6,1.4,8,1.2),alba=sol(esc,'#ffb878',0,[7.6,3.6,Z-3.4],[0.8,0.4,-0.3],4,{far:16,radio:3}),mon=foco(esc,'#7dffb0',0.8,cx-0.55,1.3,Z+0.9,2.6,1.4);
  fundir(esc);
  const enCama=(s,e)=>pon('mama',esc,cx-0.12,0.7,cz,PI/2,'mamaCama',Object.assign({duerme:!!s.flags.mamaMurio},e)).mano('D',null);
  return {esc,expo:0.98,bloom:0.5,vin:0.34,zona:[-5.3,5.2,-0.25,1.7],obst:[[cx-0.95,cx-0.1,cz+0.6,cz+1.25]],
    entradas:{entrada:[-4.9,0.75,PI/2]},anclas:{mano:{m:[cx-0.35,1.55,cz],p:[cx+0.3,cz+0.85],r:0.95,mira:[cx-0.4,cz]}},
    toma:v=>v==='quedate'?{p:[-1.75,1.55,1.75],m:[0.35,0.98,-0.7],fov:36,recorte:0.55}:v==='consulta'?{p:[-0.9,1.7,4.3],m:[-0.9,1.25,-0.4],fov:34,recorte:0.5}:v==='vacio'?{p:[-0.8,1.9,4.9],m:[-0.8,1.0,-0.8],fov:36,recorte:0.55}:{p:[-0.1,1.75,4.2],m:[0.05,1.08,-0.7],fov:35,recorte:0.5},
    tomaEx:()=>({p:[-0.2,2.4,6.0],m:[-0.2,1.0,-0.6],fov:38,recorte:0.45,sigue:0.6}),
    act(t,dt,s,v){
      const oc=(v==='mama'||v==='quedate')&&!s.flags.mamaMurio,j=JUEGO&&JUEGO.p&&JUEGO.p.tipo==='quedate'?JUEGO:null,a=j?clamp((j.m-430)/150,0,1):(s.flags.mamaMurio&&v==='quedate'?1:0),nq=v==='quedate';
      pinM(t,oc,s.flags.mamaMurio&&nq);ucie.color.set(mix('#0a1026','#f2b48a',a)).multiplyScalar(1+a*0.4);if(v==='consulta')ucie.color.set('#bfe0f2').multiplyScalar(1.2);
      const o=nq?0.42:1;hz.intensity=1.5*(nq?0.52:1)+a*0.5;hz.color.set(nq?mix('#a9c4e6','#ffe6cc',a):'#eefaf4');so.intensity=2.0*o;re.intensity=2.5*o;alba.intensity=nq?a*7:0;alba.castShadow=nq&&a>0;mon.intensity=nq?1.4:0.6;
      const pa=nq?0.12:hash(1,(t*6)|0,4)>0.04?1:0.5;lam.material.color.setScalar(1.7*pa);
      dor.visible=v!=='consulta';reb.visible=v==='vacio';cob.visible=oc||nq;cob.scale.y=1;cob.position.y=oc?Math.sin(t*(j?lerp(1.6,0.9,clamp(j.m/580,0,1)):1.5))*0.006:0;sil2.visible=true;
      if(explorando()){enCama(s,{mira:[clamp((explora.x-cx)*-0.1,-0.4,0.4),0]});yoExplora();return;}
      if(v==='mama'){enCama(s);const x=Math.min(cx+0.28,-5.4+te()*1.5),l=x<cx+0.28;ponYo(esc,s,x,0,cz+0.98,l?PI/2:PI-0.75,l?'andar':'pie',{fluye:true,manoD:!l&&s.ruido<45,mira:l?undefined:[0.2,0.35]});}
      else if(nq){const to=j?!!inp.acc:true;enCama(s,{manoI:to,mira:[to?-0.55:-0.25,0.1]});ponYo(esc,s,cx+0.12,0,cz+0.92,PI+0.42,'sent',{alto:0.46,tel:false,manoD:to,mira:[0.25,0.3]});}
      else if(v==='consulta'){pon('doc',esc,0.05,0,0.15,-1.0,'pie',{});pon('mama',esc,-1.75,0,-0.1,0.75,'pie',{mira:S.hablando==='Doctor'?[0.2,0]:undefined}).mano('D',null);ponYo(esc,s,-1.0,0,-0.28,0.55,'pie',{tel:false,mira:S.hablando==='Mamá'?[-0.7,0.1]:[0.3,0]});}
      else if(v==='vacio'){ponYo(esc,s,cx-0.75,0,cz+1.15,PI-0.35,'pie',{tel:false,cae:0.4,animo:-0.8});}
    }};
};

// ================= el espejo del baño =================
ESC3.espejo=()=>{
  const esc=new THREE.Scene();esc.background=new THREE.Color('#8fa2ac');
  const az=vm('#ffffff',{map:texMosaico('#e3eef0','#d6e6ea','#a9bcc4',6,[4,2.6]),r:0.2}),az2=vm('#ffffff',{map:texMosaico('#b7cbd3','#acc2cb','#8299a4',6,[4,2.6]),r:0.25});
  // el muro real, con el hueco donde está el espejo
  pared(esc,9,5,az,0,0,0,0,[0,0.98,1.5,1.35]);
  const ma=mat('#c9a878',{r:0.45});for(const s of [1,-1])caja(esc,0.09,1.53,0.07,ma,s*0.795,0.89,0.02,{r:0.02});for(const y of [0.89,2.33])caja(esc,1.68,0.09,0.07,ma,0,y,0.02,{r:0.02});
  // del otro lado: el cuarto reflejado
  plano(esc,5,4,az2,0,1.6,-2.7);for(const s of [1,-1])plano(esc,3,4,az2,s*1.7,1.6,-1.4,{ry:-s*PI/2});plano(esc,4,3,mat('#8fa2ac'),0,0,-1.4,{rx:-PI/2});plano(esc,4,3,mat('#cfdde2',{mate:true}),0,2.95,-1.4,{rx:PI/2});
  caja(esc,0.8,2.0,0.05,'#7d6a58',-0.95,0,-2.66);esf(esc,0.03,'#d9c08a',-0.65,1.0,-2.6,{n:10});caja(esc,0.5,0.02,0.02,mat('#c9ccd6',{r:0.2,met:0.5}),0.95,1.55,-2.6);caja(esc,0.4,0.62,0.04,mat('#d9745a',{r:0.95}),0.95,0.93,-2.58,{r:0.018});
  const cj=[];for(const [x,y,z,r] of [[0.85,0,-1.75,.1],[0.95,.44,-1.8,-.1],[0.75,.88,-1.7,.2],[0.9,1.32,-1.78,-.05],[-0.9,0,-1.9,.1],[-0.85,.44,-1.85,-.2],[-0.95,.88,-1.9,.1],[0.8,1.76,-1.75,.15]]){const q=hacerCaja3(esc,x,y,z,1.05,r);q.userData.din=true;cj.push(q);}
  plano(esc,1.5,1.35,vm('#bfe0ea',{luz:1,op:0.05,dw:false}),0,1.655,-0.02,{sombra:false});for(const [x,w,o] of [[-0.35,0.16,0.09],[-0.12,0.05,0.07]]){const q=plano(esc,w,1.9,vm('#ffffff',{luz:1,op:o,dw:false}),x,1.66,-0.015,{sombra:false,rz:-0.5});q.scale.y=0.72;}
  // lavabo
  const lo=mat('#f8fafa',{r:0.15});caja(esc,2.6,0.09,0.62,mat('#d8c2a0',{r:0.4}),0,0.66,0.33);torno(esc,[[0.001,0.02],[0.15,0.03],[0.27,0.1],[0.32,0.17],[0.335,0.17],[0.3,0.06],[0.17,-0.01],[0.001,-0.02]],lo,0,0.74,0.34,{s:[1.15,1,0.82]});const cr=mat('#d5dbe0',{r:0.15,met:0.6});cil(esc,0.02,0.024,0.2,cr,0,0.74,0.07,{n:12});tubo(esc,[[0,0.93,0.07],[0,0.985,0.12],[0,0.96,0.21]],0.015,cr);for(const s of [1,-1]){cil(esc,0.018,0.02,0.07,cr,s*0.13,0.74,0.08,{n:10});caja(esc,0.07,0.015,0.02,cr,s*0.13,0.81,0.08);}
  cil(esc,0.05,0.045,0.12,vm('#7fb2e5',{r:0.2}),0.78,0.75,0.22,{n:16});for(const [c,rz] of [['#f4f4f0',0.22],['#e94f8a',-0.18]]){cap(esc,0.008,0.15,c,0.78-rz*0.12,0.9,0.22,{rz});caja(esc,0.018,0.035,0.02,'#ffffff',0.78-rz*0.42,0.97,0.22,{rz});}caja(esc,0.13,0.05,0.09,mat('#f0c9d8',{r:0.3}),-0.78,0.75,0.3,{r:0.022});
  const go=esf(esc,0.012,vm('#cfeaff',{luz:1.2}),0,0.95,0.21,{n:8,din:true});
  caja(esc,0.9,0.07,0.09,vm('#fff6e6',{luz:2.2}),0,2.48,0.06,{sombra:false,r:0.03});
  cielo(esc,'#eef8ff','#8a9298',1.25);sol(esc,'#fff4e4',2.2,[0.8,3.4,2.2],[0,1.3,-0.9],2.2,{far:8,radio:5});foco(esc,'#fff2de',3.4,0,2.3,-0.25,4,1.3);foco(esc,'#bfe0ff',1.5,-1.1,1.8,-1.7,3,1.3);
  fundir(esc);
  return {esc,expo:1.0,bloom:0.45,vin:0.4,
    toma:()=>({p:[0.18,1.62,2.55],m:[0,1.5,-0.5],fov:32,recorte:0.62,par:0.2}),
    act(t,dt,s){
      cj.forEach((q,i)=>q.visible=s.cajas>=3&&i<s.cajas-1);const k=(t*0.55)%1;go.position.y=0.95-k*k*0.2;go.visible=k<0.95;
      ponYo(esc,s,0,-0.02,-0.72,Math.sin(t*0.3)*0.05,'pie',{mira:[Math.sin(t*0.4)*0.06,0.02],copaI:false});
      if(s.marmol>=2&&S.hablando!=='El Estoico'){const o=voz3('El Estoico');if(o.parent!==esc)esc.add(o);o.visible=true;o.scale.setScalar(0.42);o.position.set(-0.52,1.52+Math.sin(t*1.1)*0.03,-1.1);o.rotation.set(0,0.35,0);o.userData.boca(Math.max(0,Math.sin(t*5))*0.5);o.userData.grietas.visible=s.marmol>=3;}
    }};
};

// ================= la azotea =================
ESC3.terraza=()=>{
  const esc=new THREE.Scene();esc.fog=new THREE.Fog('#cfe3f2',26,95);domo(esc,'#4f9ade','#e6f2f7',{medio:'#a9d2f0',e:0.7});
  // volcanes
  const vol=(pts,z,c,nieve,x0)=>{const m=new Malla(),a=lin(c),b=lin('#f6f9fd'),n=[0,0.2,1];for(let i=0;i<pts.length-1;i++){const [x,h]=pts[i],[X,H]=pts[i+1];for(let k=0;k<6;k++){const y0=k/6,y1=(k+1)/6,co=(hh)=>hh>nieve*(0.93+0.14*vn2(x*0.9,hh*0.7))?b:mezclaC(a,lin('#dceaf5'),0.42*(1-hh/nieve));const A=[x+x0,h*y0,z],B=[X+x0,H*y0,z],C_=[X+x0,H*y1,z],D=[x+x0,h*y1,z];m.tri(A,B,C_,n,n,n,co(h*y0),co(H*y0),co(H*y1));m.tri(A,C_,D,n,n,n,co(h*y0),co(H*y1),co(h*y1));}}const o=new THREE.Mesh(m.geo(),new THREE.MeshBasicMaterial({vertexColors:true,fog:false}));esc.add(parcharBasico(o));return o;};
  const pop=[],izt=[];for(let i=0;i<=60;i++){const u=i/60;pop.push([lerp(-17,17,u),Math.max(0.1,15.5*Math.pow(1-Math.abs(u-0.5)*2,1.12)-(Math.abs(u-0.5)<0.03?0.9:0)+(hash(i,1,8)-0.5)*0.35)]);izt.push([lerp(-21,21,u),Math.max(0.1,suave(0,0.28,u)*suave(1,0.72,u)*(8.6+1.9*Math.sin(u*13)+1.1*Math.sin(u*27+1))+(hash(i,2,8)-0.5)*0.3)]);}
  vol(pop,-80,'#7f98ba',11.4,-22);vol(izt,-79,'#8ba2c1',8.6,15);
  // ciudad
  {const te_=[1,2,3].map(k=>lienzo(64,128,x=>{const r=rng(k*5);x.fillStyle=['#c9b8a8','#b4bccb','#d4c3ae'][k-1];x.fillRect(0,0,64,128);for(let j=0;j<12;j++)for(let i=0;i<5;i++){x.fillStyle=r()<0.7?'#7f8ea6':'#e8eef4';x.fillRect(5+i*12,5+j*10,7,6);}})),L=[[],[],[]];
   for(let i=0;i<150;i++){const z=-14-Math.pow(hash(i,1,4),0.7)*52,x=(hash(i,2,4)-0.5)*(44-z*1.1);const h=2+hash(i,3,4)*6*(hash(i,4,4)<0.12?2:1);L[i%3].push([x,-9+h/2+ (z+66)*0.0,z,0,[2+hash(i,5,4)*3,h,2.5]]);}
   L.forEach((l,i)=>sembrar(esc,geo('cubo1',()=>new THREE.BoxGeometry(1,1,1)),vm('#ffffff',{map:te_[i],mate:true}),l));plano(esc,300,160,mat('#a9b3b0',{mate:true}),0,-9,-70,{rx:-PI/2});for(let i=0;i<40;i++)esf(esc,1.2+hash(i,1,2),mat(i%4?'#6f9a62':'#a98ac9',{mate:true}),(hash(i,2,2)-0.5)*70,-8.4,-14-hash(i,3,2)*40,{n:8,sombra:false,s:[1.3,0.8,1.3]});}
  // piso y pretil
  const pi=vm('#ffffff',{map:texYeso('#c9907a',[5,3]),r:0.85});plano(esc,20,9,pi,0,0,1.5,{rx:-PI/2});const pr=vm('#ffffff',{map:texYeso('#efe4d2',[5,0.4])});caja(esc,20,0.62,0.26,pr,0,0,-1.95);caja(esc,20,0.05,0.34,'#d9cbb4',0,0.62,-1.95);bordeOscuro(esc,20,0.7,0,0.007,-1.5,0,PI/2);
  // tinacos, tubos, gas
  const ne=mat('#26282d',{r:0.5});for(const [x,z,k] of [[-4.6,-0.9,1],[-3.35,-1.15,0.82]]){const q=grupo(esc,x,0,z,0,true);q.scale.setScalar(k);caja(q,1.3,0.5,1.2,pr,0,0,0);torno(q,[[0.001,0],[0.5,0],[0.54,0.06],[0.54,0.95],[0.5,1.05],[0.22,1.2],[0.22,1.27],[0.001,1.29]],ne,0,0.5,0);for(let i=0;i<4;i++)toro(q,0.54,0.018,ne,0,0.68+i*0.2,0,{rx:PI/2});tubo(q,[[0.55,0.6,0.2],[0.75,0.6,0.2],[0.75,0.03,0.2],[1.6,0.03,0.3]],0.022,'#b56a3a');mancha(q,0,0,2,1.9,0.5);}
  for(const x of [4.9,5.35]){cil(esc,0.17,0.17,0.75,mat('#8f9aa6',{r:0.4}),x,0,-1.35);esf(esc,0.17,mat('#8f9aa6',{r:0.4}),x,0.75,-1.35,{s:[1,0.5,1]});}
  // tendedero
  for(const x of [2.5,5.3]){cil(esc,0.03,0.035,2.1,'#8a939f',x,0,-0.7,{n:10});caja(esc,0.05,0.04,0.7,'#8a939f',x,2.05,-0.7);}
  const cu=[];for(const z of [-0.95,-0.45]){const p=[];for(let i=0;i<=10;i++)p.push([2.5+2.8*i/10,2.06-Math.sin(i/10*PI)*0.13,z]);tubo(esc,p,0.006,'#5a5f6b',{n:4,seg:20});}
  [[2.85,0.5,0.62,'#e94f8a'],[3.45,0.46,0.7,'#f4d35e'],[4.0,0.52,0.55,'#4fb3e8'],[4.6,0.62,0.72,'#f8f8f4']].forEach(([x,w,h,c],i)=>{const q=new THREE.PlaneGeometry(w,h,6,6);q.translate(0,-h/2,0);const o=poner(esc,new THREE.Mesh(q,vm(c,{doble:true,r:0.9})),x,1.96,i%2?-0.95:-0.45,{din:true});o.userData.b=q.attributes.position.array.slice();o.userData.h=h;cu.push(o);for(const s of [1,-1])caja(esc,0.018,0.06,0.02,'#c9945a',x+s*w*0.42,1.93,i%2?-0.95:-0.45);});
  // macetas
  for(const [x,z,c] of [[-1.95,-1.55,'#e94f8a'],[1.75,-1.6,'#f08a3a'],[2.05,-1.35,'#f4d35e']]){torno(esc,[[0.001,0],[0.12,0],[0.16,0.24],[0.18,0.25],[0.18,0.29],[0.001,0.27]],'#b86a45',x,0,z);for(let i=0;i<16;i++){const a=i*2.4,d=0.05+hash(i,1,1)*0.13;esf(esc,0.055,mat(i%3?'#4f9a4a':c),x+Math.cos(a)*d,0.34+hash(i,2,1)*0.22,z+Math.sin(a)*d,{n:8});}mancha(esc,x,z,0.55,0.55,0.5);}
  // banca
  caja(esc,1.9,0.07,0.46,'#b5794a',-0.15,0.4,-0.55);for(const x of [-0.95,0.65])caja(esc,0.1,0.4,0.4,'#8f939c',x,0,-0.55);mancha(esc,-0.15,-0.5,2.6,1.2,0.5);
  const pal=grupo(esc,0,0,0);esf(pal,0.075,'#7f8694',0,0.11,0,{s:[0.8,0.85,1.35]});caja(pal,0.05,0.015,0.1,'#5f6673',0,0.09,-0.13);for(const s of [1,-1])cil(pal,0.004,0.004,0.06,'#d87a5a',s*0.02,0,0,{n:5});const pc=grupo(pal,0,0.17,0.08);esf(pc,0.04,'#556273',0,0,0);caja(pc,0.014,0.012,0.035,'#d9a05a',0,-0.01,0.04);fundir(pal);
  const nub=velos(esc,[[-30,26,-85,34,7,0.75,1.2],[12,30,-86,46,9,0.65,0.8],[40,23,-84,30,6,0.7,1],[-6,34,-88,40,7,0.5,0.6]].map(([x,y,z,w,h,a,v])=>({x,y,z,w,h,a,v})),texBlanda(),{c:'#ffffff',rec:70}),hum=velos(esc,Array.from({length:6},(_,i)=>({x:-21+i*2.4,y:16.5+i*1.5,z:-79,w:5+i*1.7,h:2.6+i*0.8,a:0.55-i*0.07,v:0.05})),texBlanda(),{c:'#eef1f5'});
  cielo(esc,'#dcefff','#c99a80',1.9);sol(esc,'#fff0cf',5.2,[-5,7.5,4.5],[0,0,-0.5],6.5,{far:20,radio:2.5});
  fundir(esc);
  return {esc,expo:1.0,bloom:0.45,vin:0.24,
    toma:()=>({p:[0.45,1.55,3.6],m:[0.0,1.42,-0.8],fov:37,recorte:0.5}),
    act(t,dt,s){
      cu.forEach((o,i)=>{const a=o.geometry.attributes.position,b=o.userData.b;for(let k=0;k<a.count;k++){const x=b[k*3],y=b[k*3+1],f=-y/o.userData.h;a.setZ(k,reduceMotion?0:f*f*(0.12+0.1*Math.sin(t*1.9+x*5+i*1.3)+0.05*Math.sin(t*3.7+y*6)));}a.needsUpdate=true;o.geometry.computeVertexNormals();});
      const px=1.35+Math.sin(t*0.4)*0.45;pal.position.set(px,0,0.35);pal.rotation.y=Math.cos(t*0.4)>0?PI/2:-PI/2;pc.position.z=0.08+Math.max(0,Math.sin(t*8))*0.018;
      ponYo(esc,s,-0.52,0,-0.55,0.32,'sent',{alto:0.46,tel:false,obj:'cafe',bebe:true,animo:0.7,mira:S.hablando==='Sofía'?[0.55,0]:undefined});pon('sofia',esc,0.25,0,-0.55,-0.32,'sent',{alto:0.46,bebe:true,animo:0.8,mira:S.hablando==='Sofía'?[-0.35,0]:undefined}).mano('D','cafe');
    }};
};
function parcharBasico(o){parchar(o.material,{});return o;}

// ================= el lobby con tu busto =================
ESC3.lobby=()=>{
  const esc=new THREE.Scene(),Z=-3.2;esc.background=new THREE.Color('#d9d6cf');
  const tm=lienzo(512,512,x=>{x.fillStyle='#efece4';x.fillRect(0,0,512,512);const r=rng(6);for(let k=0;k<26;k++){x.strokeStyle=`rgba(120,112,104,${0.05+r()*0.16})`;x.lineWidth=0.6+r()*2.4;let a=r()*512,b=r()*512,an=r()*7;x.beginPath();x.moveTo(a,b);for(let i=0;i<16;i++){an+=(r()-0.5)*0.9;a+=Math.cos(an)*26;b+=Math.sin(an)*26;x.lineTo(a,b);}x.stroke();}x.strokeStyle='#cfc9bd';x.lineWidth=3;x.strokeRect(0,0,512,512);},{rep:[7,4]});
  plano(esc,16,9,vm('#ffffff',{map:tm,r:0.12}),0,0,1.3,{rx:-PI/2});pared(esc,16,5,mat('#e4dfd5',{r:0.7}),0,0,Z,0);for(let i=0;i<9;i++)caja(esc,0.05,5,0.03,'#c9c2b4',-6.4+i*1.6,0,Z+0.012,{r:0});
  for(const x of [-3.4,3.4]){cil(esc,0.32,0.34,4.6,mat('#f4f1ea',{r:0.25}),x,0,Z+1.0,{n:28});cil(esc,0.42,0.45,0.16,'#cfc8ba',x,0,Z+1.0,{n:28});mancha(esc,x,Z+1.0,1.5,1.4,0.45);}
  caja(esc,3.5,0.56,0.09,mat('#23232a',{r:0.4}),0,3.0,Z+0.06,{r:0.02});cartel(esc,rotulo('EMPLEADO DEL MES',{w:896,h:128,fondo:'#23232a',c:'#f2c14e'}),3.35,0.48,0,3.28,Z+0.112,{m:{prot:true,em:'#ffffff',ei:0.5}});
  // ventanal y recepción
  caja(esc,2.6,3.6,0.05,mat('#7d8c99',{r:0.4}),5.7,0,Z+0.03);for(let i=0;i<2;i++)plano(esc,1.16,3.4,vm('#cfe4f2',{luz:1.15}),5.1+i*1.22,1.8,Z+0.062,{sombra:false});
  caja(esc,2.1,1.05,0.7,mat('#5a4a3e',{r:0.5}),-5.4,0,Z+1.2);caja(esc,2.25,0.06,0.82,mat('#d9d2c4',{r:0.2}),-5.4,1.05,Z+1.2);
  // pedestal
  const pb=mat('#d6cfc1',{r:0.35});caja(esc,0.92,0.12,0.92,pb,0,0,-1.15);caja(esc,0.72,0.95,0.72,pb,0,0.12,-1.15,{r:0.02});caja(esc,0.88,0.08,0.88,pb,0,1.07,-1.15);caja(esc,0.44,0.16,0.02,mat('#e8c04a',{r:0.25,met:0.4,prot:true}),0,0.62,-0.785);caja(esc,0.3,0.012,0.006,'#7a5f1a',0,0.72,-0.773,{r:0});caja(esc,0.22,0.012,0.006,'#7a5f1a',0,0.68,-0.773,{r:0});mancha(esc,0,-1.1,1.8,1.7,0.55);
  // tu busto
  const b=new Persona({yo:true});b.uMar.value=1;const mb=nuevoMat('#ffffff',{mar:{value:1},r:0.4,rim:0.4});b.g.traverse(o=>{if(o.isMesh)o.material=mb;});b.notif.forEach(o=>o.visible=false);b.ojeras.forEach(o=>o.visible=false);b.parp=1e9;for(const o of [b.pI.h,b.pD.h,b.bI.c,b.bD.c])o.visible=false;b.e={animo:0,mira:[0,-0.04]};b.mover(0,1);b.ojos.forEach(o=>{o.scale.y=1;});b.sonrisa.visible=false;b.abierta.visible=false;caja(b.boca,0.045,0.005,0.012,mat('#57524c'),0,0,0);b.g.position.set(0,0.62,-1.15);b.g.scale.setScalar(1.12);esc.add(b.g);b.cad.children[0].visible=false;cil(esc,0.13,0.2,0.12,pb,0,1.14,-1.15);
  const pol=polvo(esc,BAJO?40:90,'#fff6df',16,[7,4,5]);pol.position.set(0,0,0);
  const an=[['#5d6680','#2a1c16'],['#6a6252','#3a2a1e'],['#4f5f66','#1c1512']].map(([c,h],i)=>{const a=new Persona({ropa:c,pelo:h,piel:['#c58a5c','#a97048','#d39f74'][i],estilo:i===1?'coleta':undefined});a.mano('D','tel');a.brillo(true);return a;});
  cielo(esc,'#ffffff','#b9b0a2',1.25);sol(esc,'#fff4de',3.2,[4.5,6.5,4],[0,0.6,-1],5.5,{far:18,radio:4});const fo=new THREE.SpotLight('#fff0d0',26,8,0.32,0.6,1.4);fo.position.set(0,4.4,1.2);fo.target.position.set(0,1.5,-1.15);esc.add(fo,fo.target);
  fundir(esc);
  return {esc,expo:0.92,bloom:0.45,vin:0.34,toma:()=>({p:[0.35,1.6,4.6],m:[0,1.66,-1],fov:37,recorte:0.55}),
    act(t,dt){pol.material.uniforms.pr.value=ren.getPixelRatio();an.forEach((a,i)=>{const d=i%2?-1:1,k=((t*0.045+i*0.37)%1),x=(-6.4+k*12.8)*d;a.poner(esc,x,0,0.35+i*0.52,d*PI/2,'andar',{prisa:0.7,amp:0.7,tel:true});a.mover(dt,t);});}};
};

// ================= el título =================
ESC3.titulo=()=>{
  const esc=new THREE.Scene();esc.fog=new THREE.Fog('#d98f86',18,90);domo(esc,'#3a3d78','#ffc08a',{medio:'#d07f98',e:0.5});
  const so=resplandor(esc,'#ffb26a',9,5.5,-88,64,46,0.65),so2=disco(esc,4.6,vm('#ffe2b0',{luz:1.9,fog:false}),9,6.2,-86,{sombra:false});
  // ciudad en capas
  {const te_=[1,2,3].map(k=>lienzo(64,128,x=>{const r=rng(k*9);x.fillStyle=['#5f4a72','#4c3d66','#6d5278'][k-1];x.fillRect(0,0,64,128);for(let j=0;j<12;j++)for(let i=0;i<5;i++){x.fillStyle=r()<0.22?'#ffd27a':'#3c3157';x.fillRect(5+i*12,5+j*10,6,6);}})),L=[[],[],[]];
   for(let i=0;i<170;i++){const z=-20-Math.pow(hash(i,1,14),0.8)*56,x=(hash(i,2,14)-0.5)*(40-z*1.3),h=(3+hash(i,3,14)*7)*(hash(i,4,14)<0.1?1.9:1);L[i%3].push([x,h/2-2.2,z,0,[2.4+hash(i,5,14)*3.4,h,3]]);}
   L.forEach((l,i)=>sembrar(esc,geo('cubo1',()=>new THREE.BoxGeometry(1,1,1)),vm('#ffffff',{map:te_[i],em:'#ffffff',emMap:te_[i],ei:0.35,mate:true}),l));}
  // calle y casas
  plano(esc,60,9,vm('#ffffff',{map:texYeso('#b59aa6',[14,2]),r:0.8}),0,0,0.4,{rx:-PI/2});plano(esc,60,20,mat('#3b3048',{mate:true}),0,-0.16,14,{rx:-PI/2});caja(esc,60,0.18,0.2,'#a08a96',0,-0.16,4.9,{r:0.03});
  const casas=[['#c96a5a',-9.5,4.4,5],['#6a7fb8',-4.6,3.5,4.6],['#e0a45a',0.4,4.0,5],['#8a5a8a',5.5,3.3,4.9],['#5f9a8a',10.6,4.6,5]];
  casas.forEach(([c,x,h,w],i)=>{caja(esc,w,h,3,vm('#ffffff',{map:texYeso(c,[2,1.6])}),x,0,-5.2,{r:0.02});caja(esc,w+0.08,0.14,3.1,mix(c,'#ffffff',0.35),x,h,-5.2);for(const s of [-1,1]){const on=hash(i,s+3,5)<0.6;caja(esc,1.0,1.2,0.08,'#f0e4d4',x+s*w*0.25,1.2,-3.68);plano(esc,0.82,1.02,on?vm('#ffcf7a',{luz:1.3}):mat('#3a3352',{r:0.2}),x+s*w*0.25,1.8,-3.63,{sombra:false});for(let k=0;k<5;k++)caja(esc,0.02,1.04,0.02,'#2a2338',x+s*w*0.25-0.34+k*0.17,1.28,-3.58,{r:0});}caja(esc,0.9,1.9,0.07,mix(c,'#1a1420',0.55),x,0,-3.67);if(i%2)for(let k=0;k<2;k++){cil(esc,0.42,0.42,0.9,'#24202e',x-0.9+k*1.7,h+0.1,-5.4,{n:14});}else{for(let k=0;k<4;k++)cil(esc,0.012,0.012,0.7,'#3a3048',x-w*0.35+k*w*0.23,h+0.1,-4.2,{n:5});}});
  bordeOscuro(esc,40,0.9,0,0.008,-3.25,0,PI/2);
  // postes y cables
  for(const x of [-8.5,8.3]){cil(esc,0.1,0.13,6.4,'#4a3c50',x,0,2.9,{n:10});caja(esc,1.5,0.1,0.1,'#4a3c50',x,5.6,2.9);caja(esc,1.1,0.1,0.1,'#4a3c50',x,5.1,2.9);}
  for(let k=0;k<4;k++){const p=[];for(let i=0;i<=14;i++){const u=i/14;p.push([-8.5+16.8*u,(k<2?5.68:5.18)-Math.sin(u*PI)*(0.9+k*0.12),2.9+(k%2?0.12:-0.12)]);}tubo(esc,p,0.013,'#2a2233',{n:4,seg:40,sombra:false});for(const s of [-1,1]){const q=[];for(let i=0;i<=8;i++){const u=i/8;q.push([s*8.4+s*14*u,(k<2?5.68:5.18)-Math.sin(u*PI)*0.7,2.9+(k%2?0.12:-0.12)]);}tubo(esc,q,0.013,'#2a2233',{n:4,seg:20,sombra:false});}}
  {const u=0.33,x=-8.5+16.8*u,y=5.68-Math.sin(u*PI)*0.9;const p=grupo(esc,x,y+0.06,2.78,0.5);esf(p,0.075,'#2a2233',0,0.05,0,{s:[0.85,0.9,1.4],n:10});esf(p,0.045,'#2a2233',0,0.13,0.08,{n:8});fundir(p);}
  // la jacaranda
  const JX=3.7,JZ=0.7,ja=grupo(esc,JX,0,JZ,0,true),co=mat('#5a4650',{r:0.95}),ram=[];
  const rama=(a,b,r1,r2,cu)=>{const m=[(a[0]+b[0])/2+cu[0],(a[1]+b[1])/2+cu[1],(a[2]+b[2])/2+cu[2]],c=new THREE.CatmullRomCurve3([new V3(...a),new V3(...m),new V3(...b)]),q=new THREE.TubeGeometry(c,8,1,8,false),p=q.attributes.position,cc=new V3();for(let i=0;i<p.count;i++){const k=Math.floor(i/9)/8;c.getPoint(k,cc);const R_=lerp(r1,r2,k);p.setXYZ(i,cc.x+(p.getX(i)-cc.x)*R_,cc.y+(p.getY(i)-cc.y)*R_,cc.z+(p.getZ(i)-cc.z)*R_);}q.computeVertexNormals();poner(ja,new THREE.Mesh(q,co),0,0,0);ram.push(b);};
  rama([0,-0.1,0],[0.15,1.7,0],0.27,0.18,[0.1,0,0.05]);const b0=[0.15,1.65,0];[[-1.9,3.6,0.2],[-0.8,4.3,-0.6],[0.7,4.5,0.3],[1.9,3.8,-0.2],[0.3,3.7,1.3],[-1.1,3.3,1.1],[1.5,3.2,1.0]].forEach((p,i)=>{rama(b0,p,0.13,0.045,[p[0]*0.05,-0.18,p[2]*0.05]);for(let k=0;k<2;k++)rama(p,[p[0]*(1.25+k*0.12)+(hash(i,k,1)-0.5)*0.9,p[1]+0.45+hash(i,k,2)*0.5,p[2]*1.3+(hash(i,k,3)-0.5)*0.9],0.045,0.015,[0,-0.05,0]);});
  {const m=new Malla(),a=lin('#7a4fd0'),b=lin('#c3a2ff');for(let i=0;i<6;i++){const an=i/6*PI*2,ca=Math.cos(an),sa=Math.sin(an),n=[ca*0.4,0.85,sa*0.4];m.tri([0,-0.04,0],[ca*0.11-sa*0.055,0.055,sa*0.11+ca*0.055],[ca*0.11+sa*0.055,0.055,sa*0.11-ca*0.055],n,n,n,a,b,b);}
   const L=[],N=BAJO?1300:3600,r=rng(12),lob=[[-1.9,4.05,0.2,1.35],[-0.6,4.75,-0.4,1.4],[0.9,4.85,0.3,1.45],[2.15,4.15,-0.2,1.35],[0.2,4.2,1.35,1.2],[-1.3,3.7,1.15,1.05],[1.7,3.6,1.1,1.05]];
   for(let i=0;i<N;i++){const l=lob[(r()*lob.length)|0],an=r()*PI*2,e=Math.acos(2*r()-1),d=l[3]*(0.62+0.42*Math.pow(r(),0.6));const y=Math.cos(e)*d*0.62;L.push([JX+l[0]+Math.sin(e)*Math.cos(an)*d,l[1]+y,JZ+l[2]+Math.sin(e)*Math.sin(an)*d*0.9,r()*7,1+r()*0.9,(r()-0.5)*1.4,(r()-0.5)*1.4]);}
   sembrar(esc,m.geo(),vm('#ffffff',{vc:true,doble:true,mate:true,em:'#6a3fc0',ei:0.28}),L,{sombra:true});
   const P2=[];for(let i=0;i<(BAJO?160:420);i++){const an=r()*7,d=Math.pow(r(),0.7)*4.2;P2.push([JX+Math.cos(an)*d,0.012+r()*0.01,clamp(JZ+Math.sin(an)*d*0.8,-3.2,4.6),r()*7,0.55+r()*0.4,(r()-0.5)*0.5,(r()-0.5)*0.5]);}sembrar(esc,m.geo(),vm('#ffffff',{vc:true,doble:true,mate:true,em:'#6a3fc0',ei:0.2}),P2);
   var petalos=new THREE.InstancedMesh(m.geo(),vm('#ffffff',{vc:true,doble:true,mate:true,em:'#8a5fe0',ei:0.4}),BAJO?26:60);petalos.frustumCulled=false;esc.add(petalos);}
  torno(esc,[[0.001,0],[1.05,0],[1.05,0.22],[0.92,0.22],[0.9,0.12],[0.001,0.12]],mat('#b58a80'),JX,0,JZ,{n:32});mancha(esc,JX,JZ,8,6,0.4);
  const an=new Persona({ropa:'#4f6d9a',pelo:'#2a1c16'}),D=new THREE.Object3D(),PD=Array.from({length:petalos.count},(_,i)=>[hash(i,1,3),hash(i,2,3),hash(i,3,3),hash(i,4,3)]);
  const perro=hacerPerro(esc);perro.g.position.set(1.45,0,1.9);perro.g.rotation.y=-0.9;mancha(esc,1.45,1.9,0.8,0.5,0.5);
  cielo(esc,'#ffe2dc','#c98a94',2.1);sol(esc,'#ffc48a',4.4,[-9,8.5,9],[1.2,0,-0.5],10,{far:34,radio:3});foco(esc,'#ffd0a8',14,-0.5,3.6,7,16,1);
  fundir(esc);
  return {esc,expo:1.05,bloom:0.7,vin:0.32,
    toma:(v,t)=>{const a=V.w/V.h,x=a<1?2.4:a<1.5?1.4:0.1;return {p:[x+Math.sin(t*0.07)*0.35,1.75,10.2],m:[x+0.35,2.7,0],fov:35,recorte:0.42,par:0.35};},
    act(t,dt){
      for(let i=0;i<petalos.count;i++){const p=PD[i],k=(t*(0.045+p[3]*0.03)+p[0])%1,a=t*(0.8+p[1])+p[2]*7;D.position.set(JX-3.2+p[1]*6.4+Math.sin(a)*0.4-k*1.4,4.6*(1-k)+0.02,JZ-1.4+p[2]*4+Math.cos(a*0.8)*0.3);D.rotation.set(a,a*0.7,a*0.4);D.scale.setScalar(0.7+p[3]*0.4);D.updateMatrix();petalos.setMatrixAt(i,D.matrix);}petalos.instanceMatrix.needsUpdate=true;
      const k=(t*0.72)%26,x=-13+k;an.poner(esc,x,0,3.1,PI/2,'andar',{prisa:0.7,amp:0.7,cae:0.15});an.mover(dt,t);
      const c=Math.abs(x-1.45)<2.6;perro.col.rotation.z=c?Math.sin(t*16)*0.6:Math.sin(t*2)*0.1;perro.cb.rotation.y=amort(perro.cb.rotation.y,clamp(Math.atan2(x-1.45,1.2)+0.9,-1.1,1.1)*(c?1:0.2),4,dt);
    }};
};
ESC3.negro=()=>{const esc=new THREE.Scene();esc.background=new THREE.Color('#000000');return {esc,expo:1,bloom:0,vin:0,toma:()=>({p:[0,1,5],m:[0,1,0],fov:35}),act(){}};};
