// ============ CASI NADA 3D · el bosque de oyameles ============
const ESC3={};
function rng(s){let a=s*7919+13;return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};}
function vn2(x,z){const i=Math.floor(x),j=Math.floor(z),f=x-i,h=z-j,u=f*f*(3-2*f),v=h*h*(3-2*h);return lerp(lerp(hash(i,j,77),hash(i+1,j,77),u),lerp(hash(i,j+1,77),hash(i+1,j+1,77),u),v);}
const lin=c=>new THREE.Color(c);

// ---------- terreno ----------
const VEREDA=[[2,28],[3.6,20],[-1,12],[-4.5,5],[-2.8,-2.5],[2.4,-9],[4.4,-15],[0.8,-20.4]];
const CLARO=[0.4,-22.6],LADO=112,CX0=-56,CZ0=-58;
const BQ={pts:[],N:BAJO?96:150};
{const cu=new THREE.CatmullRomCurve3(VEREDA.map(p=>new V3(p[0],0,p[1])));for(let i=0;i<=140;i++){const p=cu.getPoint(i/140);BQ.pts.push([p.x,p.z]);}}
function aVereda(x,z){let m=1e9;for(const p of BQ.pts){const d=(p[0]-x)**2+(p[1]-z)**2;if(d<m)m=d;}return Math.sqrt(m);}
const zArroyo=x=>-4.2+2.1*Math.sin(x*0.17+0.5)+x*0.05;
function aArroyo(x,z){return Math.abs(z-zArroyo(x))*0.96;}
function aClaro(x,z){return Math.hypot(x-CLARO[0],z-CLARO[1]);}
function alturaCruda(x,z){
  const dv=aVereda(x,z),da=aArroyo(x,z),dc=aClaro(x,z);
  let h=suave(2.4,15,dv)*(1.2+2.8*vn2(x*0.055+9,z*0.055))*suave(1.8,10,da)*suave(4.5,10,dc);
  h+=(vn2(x*0.32,z*0.32)-0.5)*0.42*suave(0.9,3.2,dv)*suave(2.5,5,dc);
  h+=(vn2(x*0.9+4,z*0.9)-0.5)*0.12;
  h-=0.05*(1-suave(0.5,1.2,dv));
  h-=0.85*(1-suave(0.55,2.3,da));
  return h;
}
BQ.h=null;
function altoSuelo(x,z){
  const N=BQ.N,u=clamp((x-CX0)/LADO*N,0,N-0.001),v=clamp((z-CZ0)/LADO*N,0,N-0.001),i=u|0,j=v|0,f=u-i,k=v-j,w=N+1,H_=BQ.h;
  return lerp(lerp(H_[j*w+i],H_[j*w+i+1],f),lerp(H_[(j+1)*w+i],H_[(j+1)*w+i+1],f),k);
}
function prepararTerreno(){
  if(BQ.h)return;const N=BQ.N,w=N+1,h=BQ.h=new Float32Array(w*w);
  for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)h[j*w+i]=alturaCruda(CX0+i/N*LADO,CZ0+j/N*LADO);
  // dónde cruza la vereda el arroyo
  let m=1e9;for(let i=0;i<BQ.pts.length;i++){const p=BQ.pts[i],d=Math.abs(p[1]-zArroyo(p[0]));if(d<m){m=d;BQ.cruce=p;const q=BQ.pts[Math.min(i+3,BQ.pts.length-1)],r=BQ.pts[Math.max(0,i-3)];BQ.dirCruce=Math.atan2(q[0]-r[0],q[1]-r[1]);}}
}
const PUENTE={l:4.6,a:1.5};
function enPuente(x,z){const c=BQ.cruce,a=BQ.dirCruce,dx=x-c[0],dz=z-c[1],u=dx*Math.sin(a)+dz*Math.cos(a),v=dx*Math.cos(a)-dz*Math.sin(a);return Math.abs(u)<PUENTE.l/2+0.15&&Math.abs(v)<PUENTE.a/2+0.1?0.16+0.12*Math.cos(clamp(u/(PUENTE.l/2),-1,1)*PI/2):-9;}
function altoBosque(x,z){return Math.max(altoSuelo(x,z),enPuente(x,z));}

// ---------- plantas ----------
class Malla{ // arma geometría triángulo por triángulo, con color
  constructor(){this.p=[];this.n=[];this.c=[];this.u=[];}
  tri(a,b,c,na,nb,nc,ca,cb,cc){this.p.push(...a,...b,...c);this.n.push(...na,...nb,...nc);this.c.push(ca.r,ca.g,ca.b,cb.r,cb.g,cb.b,cc.r,cc.g,cc.b);this.u.push(0,0,1,0,0,1);}
  suma(q,col){q=q.index?q.toNonIndexed():q;const a=q.attributes.position,n=q.attributes.normal;for(let i=0;i<a.count;i++){this.p.push(a.getX(i),a.getY(i),a.getZ(i));this.n.push(n.getX(i),n.getY(i),n.getZ(i));const c=typeof col==='function'?col(a.getX(i),a.getY(i),a.getZ(i),n.getX(i),n.getY(i),n.getZ(i)):col;this.c.push(c.r,c.g,c.b);this.u.push(0,0);}return this;}
  geo(){const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));q.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(this.u,2));q.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));return q;}
}
const mezclaC=(a,b,t)=>a.clone().lerp(b,clamp(t,0,1));
function geoOyamel(sem,H_,base,lejos){
  const r=rng(sem),m=new Malla(),cz=lin('#5a4738'),cm=lin('#48603a'),cl=lin('#7a6552');
  const tr=new THREE.CylinderGeometry(0.05,0.3,H_,9,8,true);tr.translate(0,H_/2,0);
  {const a=tr.attributes.position;for(let i=0;i<a.count;i++){const y=a.getY(i),k=1+0.38*Math.pow(clamp(1-y/0.9,0,1),2);a.setX(i,a.getX(i)*k);a.setZ(i,a.getZ(i)*k);}}
  m.suma(tr,(x,y,z)=>mezclaC(mezclaC(cz,cl,hash((Math.atan2(x,z)*6)|0,(y*2.2)|0,5)*0.8),cm,suave(2.6,0.1,y)*(0.4+0.6*hash((Math.atan2(x,z)*2)|0,3,sem))));
  for(let i=0;i<(lejos?0:7);i++){const y=1.9+r()*(base-1.6),a=r()*PI*2,l=0.35+r()*0.8,b=new THREE.CylinderGeometry(0.008,0.022,l,4,1,true);b.translate(0,l/2,0);b.rotateZ(-PI/2-0.15-r()*0.4+0.35);b.rotateY(a);b.translate(Math.cos(a)*0.17,y,-Math.sin(a)*0.17);m.suma(b,cz);}
  const osc=lin('#173024'),med=lin('#2f5f43'),cla=lin('#6a9d63');
  const capas=lejos?8:BAJO?11:15,pt=lejos?7:BAJO?8:10,dob=lejos||BAJO?1:2;
  for(let i=0;i<capas;i++){
    const k=i/(capas-1),y=lerp(base,H_-0.5,Math.pow(k,0.92)),R_=lerp(2.75,0.32,Math.pow(k,0.8))*(0.88+r()*0.24);
    for(let d=0;d<dob;d++){
      const gi=r()*PI*2,ring=[],cy=y+R_*0.2-d*R_*0.14;
      for(let j=0;j<pt*2;j++){const an=gi+j/(pt*2)*PI*2+(r()-0.5)*0.12,fu=j%2===0,rr=R_*(fu?0.82+r()*0.32:0.5+r()*0.12)*(d?0.9:1),yy=cy-(fu?R_*(0.26+r()*0.2):R_*0.12);ring.push([Math.cos(an)*rr,yy,Math.sin(an)*rr,fu]);}
      const ct=[0,cy+R_*0.12,0],nU=[0,1,0];
      for(let j=0;j<ring.length;j++){const a=ring[j],b=ring[(j+1)%ring.length],n=q=>{const L=Math.hypot(q[0],q[2])||1;const v=new V3(q[0]/L*0.62,0.78,q[2]/L*0.62).normalize();return [v.x,v.y,v.z];};
        const col=q=>mezclaC(med,cla,(q[3]?0.55:0)*(0.5+r()*0.8)+k*0.15);m.tri(ct,[b[0],b[1],b[2]],[a[0],a[1],a[2]],nU,n(b),n(a),osc,col(b),col(a));}
    }
  }
  return m.geo();
}
function geoHelecho(sem){
  const r=rng(sem),m=new Malla(),c0=lin('#24492b'),c1=lin('#7fae58'),nf=BAJO?6:8;
  for(let i=0;i<nf;i++){const a=i/nf*PI*2+r()*0.5,L=0.42+r()*0.28,al=0.28+r()*0.16,ca=Math.cos(a),sa=Math.sin(a),sg=BAJO?4:6;let pr=null;
    for(let j=0;j<=sg;j++){const t=j/sg,d=L*t,y=al*Math.sin(t*PI*0.72)*1.15,w=0.075*Math.sin(PI*Math.min(1,t*0.9+0.13))*(j%2?1.15:0.72);
      const q={c:[ca*d,y,sa*d],i:[ca*d-sa*w,y-w*0.35,sa*d+ca*w],d:[ca*d+sa*w,y-w*0.35,sa*d-ca*w],t};
      if(pr){const n=[ca*0.2,0.96,sa*0.2],k=mezclaC(c0,c1,pr.t),k2=mezclaC(c0,c1,q.t),b=k2.clone().multiplyScalar(0.8);m.tri(pr.c,q.c,pr.i,n,n,n,k,k2,b);m.tri(pr.i,q.c,q.i,n,n,n,b,k2,b);m.tri(pr.c,pr.d,q.c,n,n,n,k,b,k2);m.tri(pr.d,q.d,q.c,n,n,n,b,b,k2);}
      pr=q;}
  }
  return m.geo();
}
function geoPasto(sem){
  const r=rng(sem),m=new Malla(),c0=lin('#2b4d2b'),c1=lin('#86ad5c'),n=[0,1,0];
  for(let i=0;i<6;i++){const a=r()*PI*2,h=0.12+r()*0.17,w=0.012+r()*0.01,x=(r()-0.5)*0.16,z=(r()-0.5)*0.16,l=(r()-0.3)*0.12;m.tri([x-Math.cos(a)*w,0,z-Math.sin(a)*w],[x+Math.cos(a)*w,0,z+Math.sin(a)*w],[x+Math.sin(a)*l,h,z+Math.cos(a)*l],n,n,n,c0,c0,c1);}
  return m.geo();
}
function geoRoca(sem){
  const q=new THREE.IcosahedronGeometry(1,BAJO?2:3),a=q.attributes.position,v=new V3();
  for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i);const k=0.72+0.5*vn2(v.x*1.3+sem*7+v.y,v.z*1.3+v.y*1.7+sem)+0.08*vn2(v.x*5+sem,v.z*5+v.y*4);v.multiplyScalar(k);v.y*=0.66;a.setXYZ(i,v.x,v.y,v.z);}
  const u=THREE.mergeVertices((q.deleteAttribute('uv'),q.deleteAttribute('normal'),q),1e-3);u.computeVertexNormals();u.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(u.attributes.position.count*2),2));
  const g1=lin('#77776e'),g2=lin('#55564f'),mu=lin('#5f8a3d'),mu2=lin('#3d6b34');
  return new Malla().suma(u,(x,y,z,nx,ny)=>mezclaC(mezclaC(g2,g1,hash((x*9)|0,(z*9)|0,sem)),mezclaC(mu2,mu,hash((x*14)|0,(z*14)|0,4)),suave(0.28,0.62,ny+(vn2(x*3+9,z*3)-0.5)*0.5))).geo();
}
function geoHongo(){
  const m=new Malla(),ro=lin('#c93a26'),bl=lin('#f3ecdc'),be=lin('#e4d6bd');
  m.suma(new THREE.CylinderGeometry(0.018,0.026,0.11,8,1,true).translate(0,0.055,0),be);
  const s=new THREE.SphereGeometry(0.062,12,7,0,PI*2,0,PI*0.5);s.scale(1,0.78,1);s.translate(0,0.1,0);m.suma(s,ro);
  m.suma(new THREE.CircleGeometry(0.061,12).rotateX(PI/2).translate(0,0.1,0),bl);
  for(let i=0;i<9;i++){const a=i*2.4,e=0.25+0.6*((i*0.37)%1),x=Math.cos(a)*Math.cos(e)*0.06,z=Math.sin(a)*Math.cos(e)*0.06,y=0.1+Math.sin(e)*0.049;m.suma(new THREE.SphereGeometry(0.0085,5,4).translate(x,y,z),bl);}
  return m.geo();
}
function geoFlor(){
  const m=new Malla(),bl=lin('#fbf8ee'),am=lin('#f4d35e'),ve=lin('#5fae5a');
  m.suma(new THREE.CylinderGeometry(0.004,0.006,0.16,4,1,true).translate(0,0.08,0),ve);
  for(let i=0;i<7;i++){const q=new THREE.SphereGeometry(0.022,6,4);q.scale(1,0.25,0.5);q.translate(0.028,0.004,0);q.rotateZ(0.25);q.rotateY(i/7*PI*2);q.translate(0,0.16,0);m.suma(q,bl);}
  m.suma(new THREE.SphereGeometry(0.014,7,5).translate(0,0.167,0),am);return m.geo();
}
function sembrar(p,q,m,lista,o){
  // por franjas, para que lo que queda detrás de la cámara no se dibuje
  if(o&&o.franja){const F=new Map();for(const a of lista){const k=Math.floor(a[2]/o.franja);if(!F.has(k))F.set(k,[]);F.get(k).push(a);}for(const l of F.values())sembrar(p,q,m,l,{sombra:o.sombra});return;}
  if(!lista.length)return;
  const I=new THREE.InstancedMesh(q,m,lista.length),d=new THREE.Object3D();
  lista.forEach((a,i)=>{d.position.set(a[0],a[1],a[2]);d.rotation.set(a[5]||0,a[3]||0,a[6]||0);const s=a[4]||1;Array.isArray(s)?d.scale.set(s[0],s[1],s[2]):d.scale.setScalar(s);d.updateMatrix();I.setMatrixAt(i,d.matrix);});
  I.castShadow=!!(o&&o.sombra);I.receiveShadow=true;I.computeBoundingSphere();p.add(I);return I;
}
function tronco(p,x,y,z,ry,L,R_){
  const q=new THREE.CylinderGeometry(R_,R_*1.08,L,18,10,true);q.rotateZ(PI/2);const a=q.attributes.position;
  for(let i=0;i<a.count;i++){const X=a.getX(i),Y=a.getY(i),Z=a.getZ(i),k=1+0.09*(vn2(X*2.2,Math.atan2(Y,Z)*2.4)-0.5);a.setY(i,Y*k);a.setZ(i,Z*k);}
  q.computeVertexNormals();
  const c1=lin('#5b4030'),c2=lin('#7c5b43'),mu=lin('#6d9440'),mu2=lin('#456f34'),m=new Malla();
  m.suma(q,(X,Y,Z,nx,ny,nz)=>mezclaC(mezclaC(c1,c2,hash((Math.atan2(Y,Z)*9)|0,(X*2)|0,6)),mezclaC(mu2,mu,hash((X*15)|0,(Z*15)|0,8)),suave(0.35,0.8,ny+(vn2(X*1.9+3,Z*3)-0.5)*0.8)));
  for(const s of [1,-1]){const t=new THREE.CircleGeometry(R_*1.03,18);t.rotateY(s*PI/2);t.translate(s*L/2,0,0);m.suma(t,(X,Y,Z)=>mezclaC(lin('#c79f72'),lin('#8d6748'),(Math.sin(Math.hypot(Y,Z)*70)*0.5+0.5)*0.6));}
  const b=new THREE.CylinderGeometry(0.05,0.08,0.5,8);b.rotateX(0.8);b.translate(L*0.3,R_*0.8,0.25);m.suma(b,c1);
  const o=new THREE.Mesh(m.geo(),nuevoMat('#ffffff',{vc:true,r:0.95}));o.position.set(x,y+R_*0.92,z);o.rotation.y=ry;o.castShadow=o.receiveShadow=true;p.add(o);return o;
}

// ---------- animales ----------
function texAla(){return TEX.ala||(TEX.ala=lienzo(128,128,(x)=>{
  x.clearRect(0,0,128,128);const f=(d,c)=>{x.fillStyle=c;x.fill(new Path2D(d));};
  const A='M4 62 C20 20 80 -2 122 10 C126 34 104 60 74 66 C96 74 104 96 90 116 C64 126 26 108 4 70 Z';f(A,'#17110d');
  f('M10 62 C26 32 66 14 96 18 C94 36 76 52 50 60 Z','#e8791c');f('M12 68 C40 66 78 74 84 92 C76 106 40 98 12 72 Z','#ee8a26');
  x.strokeStyle='#17110d';x.lineWidth=3.2;for(const d of ['M8 64 L92 20','M8 65 L70 52','M8 66 L84 84','M8 68 L58 100','M48 60 L64 20'])x.stroke(new Path2D(d));
  x.fillStyle='#fff7e6';for(const [a,b] of [[104,16],[112,22],[108,32],[98,42],[88,52],[94,84],[92,96],[84,108],[70,112],[116,14]]){x.beginPath();x.arc(a,b,2.6,0,7);x.fill();}
}));}
function mariposas(p,n){
  const q=new THREE.BufferGeometry(),P_=[],Uv=[],L=[];
  for(const s of [1,-1]){const v=[[0,-0.5],[1,-0.5],[1,0.5],[0,-0.5],[1,0.5],[0,0.5]];for(const [a,b] of v){P_.push(s*a*0.075,0,b*0.085);Uv.push(a,0.5-b);L.push(s);}}
  q.setAttribute('position',new THREE.Float32BufferAttribute(P_,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(Uv,2));q.setAttribute('lado',new THREE.Float32BufferAttribute(L,1));
  const f=new Float32Array(n*3);for(let i=0;i<n;i++){f[i*3]=Math.random()*6;f[i*3+1]=12+Math.random()*5;f[i*3+2]=1;}
  q.setAttribute('fase',new THREE.InstancedBufferAttribute(f,3));
  const m=new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{t:{value:texAla()},uT:U.t,uF:{value:new THREE.Color('#c9dccb')},uD:{value:0.03}},vertexShader:`attribute float lado;attribute vec3 fase;varying vec2 vUv;varying float vZ;varying float vL;uniform float uT;
void main(){vUv=uv;float a=mix(1.25+.12*sin(uT*1.3+fase.x),.35+.95*sin(uT*fase.y+fase.x),fase.z);vec3 q=position;q.y=abs(position.x)*sin(a);q.x=position.x*cos(a);vL=.75+.35*cos(a);vec4 mv=modelViewMatrix*instanceMatrix*vec4(q,1.);vZ=-mv.z;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D t;uniform vec3 uF;uniform float uD;varying vec2 vUv;varying float vZ;varying float vL;void main(){vec4 c=texture2D(t,vUv);if(c.a<.5)discard;float f=1.-exp(-uD*uD*vZ*vZ);gl_FragColor=vec4(mix(c.rgb*vL*1.25,uF,f*.8),1.);}`});
  const I=new THREE.InstancedMesh(q,m,n);I.instanceMatrix.setUsage(THREE.DynamicDrawUsage);I.frustumCulled=false;p.add(I);I.fase=f;return I;
}
function hacerVenado(p){
  const q=grupo(p,0,0,0),c=nuevoMat('#a27648',{rim:0.6,r:0.85}),o=mat('#5c4230'),b=mat('#efe6d0'),cu=grupo(q,0,0.78,0);
  cap(cu,0.17,0.5,c,0,0,0,{rx:PI/2,s:[1,1,1.12]});esf(cu,0.185,c,0,0.02,-0.27,{s:[0.95,1.05,1]});esf(cu,0.16,c,0,0.03,0.27);cap(cu,0.12,0.4,b,0,-0.08,0,{rx:PI/2});
  const cola=cap(cu,0.035,0.09,b,0,0.09,-0.46,{rx:0.6,din:true});
  const nk=grupo(cu,0,0.1,0.32);cap(nk,0.075,0.3,c,0,0.17,0.05,{rx:0.28});const hd=grupo(nk,0,0.38,0.12);
  esf(hd,0.085,c,0,0.02,0.02,{s:[0.9,1,1.15]});cap(hd,0.042,0.1,c,0,-0.02,0.12,{rx:1.35});esf(hd,0.026,mat('#17100e',{r:0.2}),0,-0.03,0.205,{n:8});cap(hd,0.035,0.05,b,0,-0.045,0.12,{rx:1.35});
  for(const s of [1,-1]){esf(hd,0.016,mat('#120c0a',{r:0.1}),s*0.066,0.035,0.07,{n:8});const e=esf(hd,0.045,c,s*0.1,0.09,-0.03,{s:[0.55,1.5,0.35],rz:-s*0.85});tubo(hd,[[s*0.03,0.09,0],[s*0.09,0.22,-0.05],[s*0.07,0.34,0.02]],0.011,o);tubo(hd,[[s*0.08,0.2,-0.04],[s*0.14,0.29,0]],0.009,o);}
  const pt=[];for(const s of [1,-1])for(const z of [0.26,-0.28]){const h=grupo(cu,s*0.09,-0.06,z);cap(h,0.045,0.2,c,0,-0.13,0);const k=grupo(h,0,-0.32,0);cil(k,0.024,0.018,0.38,c,0,-0.36,0,{n:8});cil(k,0.026,0.028,0.05,o,0,-0.4,0.006,{n:8});pt.push([h,k]);}
  for(const a of [cu,nk,hd,...pt.flat()])fundir(a);
  return {g:q,nk,hd,cola,pt,cu};
}

// planos blandos que siempre miran a la cámara: rayos de sol y neblina
function velos(p,lista,tex,o){
  const q=new THREE.PlaneGeometry(1,1),n=lista.length,a=new Float32Array(n*4),b=new Float32Array(n*4);
  lista.forEach((l,i)=>{a.set([l.x,l.y,l.z,Math.random()*9],i*4);b.set([l.w,l.h,l.a,l.v||0],i*4);});
  q.setAttribute('ca',new THREE.InstancedBufferAttribute(a,4));q.setAttribute('cb',new THREE.InstancedBufferAttribute(b,4));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:o.suma?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{t:{value:tex},uT:U.t,c:{value:new THREE.Color(o.c)},k:{value:1},eje:{value:o.eje?new V3(...o.eje).normalize():new V3(0,1,0)},rec:{value:o.rec||0}},defines:o.eje?{EJE:1}:{},
  vertexShader:`attribute vec4 ca;attribute vec4 cb;uniform float uT;uniform vec3 eje;uniform float rec;varying vec2 vUv;varying float vA;
void main(){vUv=uv;vec3 c=ca.xyz;c.x+=sin(uT*.05+ca.w)*cb.w+cb.w*uT*.12;if(rec>0.)c.x=mod(c.x+rec,2.*rec)-rec;vec3 d=cameraPosition-c;float L=length(d);
#ifdef EJE
 vec3 s=normalize(cross(eje,d));vec3 q=c+s*position.x*cb.x+eje*position.y*cb.y;
 vec3 e=q-cameraPosition;vA=cb.z*smoothstep(1.2,5.,length(e))*(.6+.4*sin(uT*.35+ca.w*3.));
#else
 vec3 s=normalize(vec3(d.z,0.,-d.x));vec3 q=c+s*position.x*cb.x+vec3(0.,1.,0.)*position.y*cb.y;vA=cb.z*smoothstep(1.5,8.,L)*(.75+.25*sin(uT*.2+ca.w));
#endif
 gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
  fragmentShader:`uniform sampler2D t;uniform vec3 c;uniform float k;varying vec2 vUv;varying float vA;void main(){float a=texture2D(t,vUv).a*vA*k;if(a<.003)discard;gl_FragColor=vec4(c,a);}`});
  const I=new THREE.InstancedMesh(q,m,n);const id=new THREE.Matrix4();for(let i=0;i<n;i++)I.setMatrixAt(i,id);I.frustumCulled=false;I.renderOrder=5;p.add(I);return I;
}
function polvo(p,n,c,tam,caja_){
  const q=new THREE.BufferGeometry(),a=new Float32Array(n*3),f=new Float32Array(n);for(let i=0;i<n;i++){a.set([Math.random()*caja_[0],Math.random()*caja_[1],Math.random()*caja_[2]],i*3);f[i]=Math.random()*10;}
  q.setAttribute('position',new THREE.BufferAttribute(a,3));q.setAttribute('f',new THREE.BufferAttribute(f,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uT:U.t,c:{value:new THREE.Color(c)},B:{value:new V3(...caja_)},o:{value:new V3()},z:{value:tam},k:{value:1},pr:{value:1}},
  vertexShader:`attribute float f;uniform float uT,z,pr;uniform vec3 B,o;varying float vA;void main(){vec3 q=position;q.y-=uT*(.05+fract(f)*.06);q.x+=sin(uT*.3+f)*.5+uT*.04;q.z+=cos(uT*.23+f*2.)*.5;q=mod(q-o,B)+o-vec3(B.x*.5,0.,B.z*.5);vec4 mv=viewMatrix*vec4(q,1.);float L=-mv.z;vA=smoothstep(.4,2.,L)*(.35+.65*pow(.5+.5*sin(uT*1.1+f*5.),3.));gl_PointSize=clamp(z*pr/L,1.,14.*pr);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 c;uniform float k;varying float vA;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(c,smoothstep(.5,.1,d)*vA*k);}`});
  const P_=new THREE.Points(q,m);P_.frustumCulled=false;P_.renderOrder=6;p.add(P_);return P_;
}
function domo(p,arriba,abajo,o){
  o=o||{};const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:{a:{value:new THREE.Color(arriba)},b:{value:new THREE.Color(abajo)},m:{value:new THREE.Color(o.medio||abajo)},e:{value:o.e||0.6},uDesat:U.desat},vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 a,b,m;uniform float e,uDesat;varying vec3 vP;void main(){float h=clamp(vP.y,0.,1.);float k=pow(h,e);vec3 c=k<.4?mix(b,m,k/.4):mix(m,a,(k-.4)/.6);float l=dot(c,vec3(.3,.59,.11));gl_FragColor=vec4(mix(c,vec3(l)*vec3(.96,.99,1.07),uDesat),1.);}'});
  const d=new THREE.Mesh(new THREE.SphereGeometry(o.r||180,24,16),m);d.frustumCulled=false;d.renderOrder=-10;p.add(d);return d;
}

// ---------- el bosque ----------
const SOLB=new V3(-0.42,0.78,-0.62).normalize();
ESC3.bosque=()=>{
  prepararTerreno();
  const esc=new THREE.Scene(),r=rng(5),NIEBLA='#c6dcc0';
  esc.fog=new THREE.FogExp2(NIEBLA,0.031);domo(esc,'#eef6ea',NIEBLA,{medio:'#dcebd9',e:0.7});
  cielo(esc,'#e6f3e2','#66744c',2.5);
  const luz=sol(esc,'#ffe2a6',6.2,[0,0,0],[0,0,0],BAJO?11:15,{far:60,near:1,radio:2.5});
  // suelo
  {const N=BQ.N,w=N+1,q=new THREE.PlaneGeometry(LADO,LADO,N,N);q.rotateX(-PI/2);const a=q.attributes.position,c=new Float32Array(a.count*3),cv=lin('#8a6a48'),cv2=lin('#6d5138'),v1=lin('#3c6135'),v2=lin('#6f8f45'),v3=lin('#5a4a33'),ba=lin('#4c4537');
    for(let i=0;i<a.count;i++){const x=a.getX(i)+CX0+LADO/2,z=a.getZ(i)+CZ0+LADO/2,h=BQ.h[i];a.setXYZ(i,x,h,z);const dv=Math.min(aVereda(x,z),aClaro(x,z)*0.55),da=aArroyo(x,z);
      let k=mezclaC(mezclaC(v1,v2,vn2(x*0.4,z*0.4)*1.1-0.1),v3,suave(0.45,0.8,vn2(x*0.23+30,z*0.23))*0.75);k=mezclaC(k,mezclaC(cv2,cv,hash(i,2,3)),1-suave(0.75,1.75,dv+(vn2(x*1.3,z*1.3)-0.5)*0.9));k=mezclaC(k,ba,1-suave(0.7,1.9,da));c.set([k.r,k.g,k.b],i*3);}
    q.setAttribute('color',new THREE.BufferAttribute(c,3));q.computeVertexNormals();const uv=q.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*46,uv.getY(i)*46);
    const te=lienzo(256,256,(x)=>{x.fillStyle='#c4c4c4';x.fillRect(0,0,256,256);const f=rng(3);for(let i=0;i<2600;i++){const v=150+f()*105|0;x.strokeStyle=`rgba(${v},${v-6},${v-18},.55)`;x.lineWidth=0.8+f()*1.3;const a=f()*256,b=f()*256,an=f()*7,l=3+f()*8;x.beginPath();x.moveTo(a,b);x.lineTo(a+Math.cos(an)*l,b+Math.sin(an)*l);x.stroke();}for(let i=0;i<500;i++){x.fillStyle=`rgba(40,34,22,${f()*0.35})`;x.beginPath();x.arc(f()*256,f()*256,1+f()*3,0,7);x.fill();}},{rep:[1,1]});
    const s=new THREE.Mesh(q,nuevoMat('#ffffff',{vc:true,map:te,mate:true}));s.receiveShadow=true;esc.add(s);}
  // árboles
  const varT=[geoOyamel(1,17,4.6),geoOyamel(2,20,5.8),geoOyamel(3,14,3.4)],varL=[geoOyamel(1,17,4.6,true),geoOyamel(2,20,5.8,true),geoOyamel(3,14,3.4,true)],lis=[[],[],[]],lej=[[],[],[]],obst=[],MA=[8.1,-11.6];
  const pasoA=BAJO?3.7:3.15;
  for(let z=-50;z<46;z+=pasoA)for(let x=-44;x<44;x+=pasoA){const X=x+(r()-0.5)*2.5,Z=z+(r()-0.5)*2.5,dv=aVereda(X,Z);if(dv<2.1+r()*0.9||aArroyo(X,Z)<1.9||aClaro(X,Z)<4.6||Math.hypot(X-MA[0],Z-MA[1])<2.6||r()<0.16)continue;if(Math.hypot(X+6.5,Z+14.5)<2.6)continue;
    const s=0.72+r()*0.62;(dv<11.5?lis:lej)[(r()*3)|0].push([X,altoSuelo(X,Z)-0.12,Z,r()*7,[s,s*(0.9+r()*0.25),s]]);if(dv<13)obst.push([X,Z,0.34*s+0.2]);}
  const mA=nuevoMat('#ffffff',{vc:true,viento:0.0075,cerca:true,doble:true,mate:true});
  varT.forEach((q,i)=>sembrar(esc,q,mA,lis[i],{sombra:true,franja:20}));varL.forEach((q,i)=>sembrar(esc,q,mA,lej[i],{franja:34}));
  // árbol de las mariposas
  {const s=1.45;sembrar(esc,varT[1],mA,[[MA[0],altoSuelo(MA[0],MA[1])-0.15,MA[1],0.4,s]],{sombra:true});obst.push([MA[0],MA[1],0.75]);}
  // sotobosque
  const L1=[],L2=[],L3=[],L4=[],L5=[],n1=BAJO?260:620,n2=BAJO?1100:3600;
  for(let i=0;i<n1;i++){const p=BQ.pts[(r()*BQ.pts.length)|0],a=r()*7,d=1.2+Math.pow(r(),1.4)*11,X=p[0]+Math.cos(a)*d,Z=p[1]+Math.sin(a)*d;if(aVereda(X,Z)<1.05||aArroyo(X,Z)<1||aClaro(X,Z)<2.7)continue;L1.push([X,altoSuelo(X,Z)-0.02,Z,r()*7,0.7+r()*1.0]);}
  for(let i=0;i<(BAJO?40:110);i++){const a=r()*7,d=3+r()*10,X=CLARO[0]+Math.cos(a)*d,Z=CLARO[1]-Math.abs(Math.sin(a))*d-0.6;if(aVereda(X,Z)<1.2)continue;L1.push([X,altoSuelo(X,Z)-0.02,Z,r()*7,0.7+r()]);for(let k=0;k<5;k++){const x=X+(r()-0.5)*2.4,z=Z+(r()-0.5)*2.4;if(aClaro(x,z)>1.2)L2.push([x,altoSuelo(x,z)-0.015,z,r()*7,0.8+r()*0.9]);}}
  for(let i=0;i<n2;i++){const p=BQ.pts[(r()*BQ.pts.length)|0],a=r()*7,d=0.7+r()*7.5,X=p[0]+Math.cos(a)*d,Z=p[1]+Math.sin(a)*d,dv=aVereda(X,Z);if(dv<0.62+r()*0.4||aArroyo(X,Z)<0.9)continue;L2.push([X,altoSuelo(X,Z)-0.015,Z,r()*7,0.7+r()*0.9]);}
  for(let i=0;i<26;i++){const p=BQ.pts[(r()*BQ.pts.length)|0],a=r()*7,d=1.3+r()*2.6,X=p[0]+Math.cos(a)*d,Z=p[1]+Math.sin(a)*d;if(aVereda(X,Z)<1||aArroyo(X,Z)<1.2)continue;const n=1+(r()*4|0);for(let k=0;k<n;k++){const x=X+(r()-0.5)*0.4,z=Z+(r()-0.5)*0.4;L3.push([x,altoSuelo(x,z)-0.01,z,r()*7,0.7+r()*1.1,(r()-0.5)*0.3]);}}
  for(let i=0;i<150;i++){const p=BQ.pts[(r()*BQ.pts.length)|0],a=r()*7,d=0.9+r()*3.5,X=p[0]+Math.cos(a)*d,Z=p[1]+Math.sin(a)*d;if(aVereda(X,Z)<0.85||aArroyo(X,Z)<1)continue;L4.push([X,altoSuelo(X,Z)-0.01,Z,r()*7,0.8+r()*0.6]);}
  for(let i=0;i<60;i++){const p=BQ.pts[(r()*BQ.pts.length)|0],a=r()*7,d=1.9+r()*9,X=p[0]+Math.cos(a)*d,Z=p[1]+Math.sin(a)*d;if(aVereda(X,Z)<1.6||aClaro(X,Z)<3)continue;const s=0.2+r()*r()*0.9;L5.push([X,altoSuelo(X,Z)+s*0.12,Z,r()*7,s]);if(s>0.35)obst.push([X,Z,s*0.8+0.15]);}
  for(let x=-14;x<12;x+=0.9){const s=0.14+r()*0.3,z=zArroyo(x)+(r()<0.5?-1:1)*(0.6+r()*0.9);if(aVereda(x,z)<1.3)continue;L5.push([x,altoSuelo(x,z)+s*0.2,z,r()*7,s]);}
  sembrar(esc,geoHelecho(4),nuevoMat('#ffffff',{vc:true,viento:0.09,doble:true,mate:true}),L1,{sombra:!BAJO,franja:14});
  sembrar(esc,geoPasto(4),nuevoMat('#ffffff',{vc:true,viento:0.12,doble:true,mate:true}),L2,{franja:14});
  sembrar(esc,geoHongo(),nuevoMat('#ffffff',{vc:true,r:0.5,doble:true}),L3,{sombra:true});sembrar(esc,geoFlor(),nuevoMat('#ffffff',{vc:true,viento:0.1,doble:true,mate:true}),L4);
  {const a=L5.filter((_,i)=>i%2),b=L5.filter((_,i)=>!(i%2)),m=nuevoMat('#ffffff',{vc:true,r:0.95});sembrar(esc,geoRoca(1),m,a,{sombra:true});sembrar(esc,geoRoca(2),m,b,{sombra:true});
    // la roca del musgo
    const mx=5.9,mz=18.4;sembrar(esc,geoRoca(3),m,[[mx,altoSuelo(mx,mz)+0.25,mz,0.6,[1.35,1.25,1.1]]],{sombra:true});obst.push([mx,mz,1.35]);}
  // arroyo
  {const n=90,p=[],uv=[],ix=[];for(let i=0;i<=n;i++){const x=-46+92*i/n,z=zArroyo(x);p.push(x,-0.46,z-1.7,x,-0.46,z+1.7);uv.push(i/n*40,0,i/n*40,1);if(i<n){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}
    const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));q.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));q.setIndex(ix);
    const m=new THREE.ShaderMaterial({transparent:true,uniforms:{uT:U.t,uF:{value:new THREE.Color(NIEBLA)}},vertexShader:'varying vec2 vUv;varying vec3 vW;varying float vZ;void main(){vUv=uv;vW=position;vec4 mv=modelViewMatrix*vec4(position,1.);vZ=-mv.z;gl_Position=projectionMatrix*mv;}',
      fragmentShader:`uniform float uT;uniform vec3 uF;varying vec2 vUv;varying vec3 vW;varying float vZ;${GLSL_RUIDO}
void main(){vec2 q=vUv*vec2(1.,3.);float a=vn(vec3(q.x*1.6-uT*1.1,q.y*2.,uT*.3)),b=vn(vec3(q.x*4.-uT*2.2,q.y*4.,uT*.6+7.));float n=a*.6+b*.4;vec3 V=normalize(cameraPosition-vW);float fr=pow(1.-max(0.,V.y),3.);
vec3 c=mix(vec3(.05,.12,.10),vec3(.42,.60,.52),fr*.8+n*.22);c+=smoothstep(.66,.8,n)*vec3(.7,.78,.7);float o=smoothstep(0.,.16,vUv.y)*smoothstep(1.,.84,vUv.y);float f=1.-exp(-.031*.031*vZ*vZ);gl_FragColor=vec4(mix(c,uF,f),(.72+fr*.2)*o);}`});
    const s=new THREE.Mesh(q,m);s.renderOrder=2;esc.add(s);}
  // puente
  {const c=BQ.cruce,g1=grupo(esc,c[0],0,c[1],BQ.dirCruce,true),ma=[mat('#8b6a4a',{r:0.95}),mat('#7a5a3e',{r:0.95}),mat('#9a7858',{r:0.95})],n=15;
    for(let i=0;i<n;i++){const u=(i/(n-1)-0.5)*PUENTE.l,y=0.16+0.12*Math.cos(u/(PUENTE.l/2)*PI/2);caja(g1,PUENTE.a*(0.95+hash(i,1,2)*0.1),0.055,PUENTE.l/n*0.9,ma[i%3],(hash(i,2,2)-0.5)*0.06,y-0.055,u,{r:0.012,ry:(hash(i,3,2)-0.5)*0.05});}
    for(const s of [1,-1]){tubo(g1,[[s*0.62,-0.05,-2.4],[s*0.62,0.17,0],[s*0.62,-0.05,2.4]],0.075,ma[1]);for(const u of [-2.1,0,2.1])cil(g1,0.045,0.055,0.95,ma[0],s*0.78,-0.05,u,{n:8});tubo(g1,[[s*0.78,0.82,-2.25],[s*0.78,0.9,0],[s*0.78,0.82,2.25]],0.032,ma[2]);}
    fundir(g1);}
  // el tronco para sentarse
  const ty=altoSuelo(CLARO[0],CLARO[1]);tronco(esc,CLARO[0],ty-0.1,CLARO[1],0.12,4.3,0.36);obst.push([CLARO[0]-1.4,CLARO[1],0.5],[CLARO[0]-0.5,CLARO[1],0.5],[CLARO[0]+0.5,CLARO[1],0.5],[CLARO[0]+1.4,CLARO[1],0.5]);
  tronco(esc,-7.6,altoSuelo(-7.6,8.5)-0.05,8.5,1.1,5,0.42);obst.push([-7.6,8.5,1.4]);
  const claro=foco(esc,'#ffe3b0',9,CLARO[0]+1.4,ty+3.1,CLARO[1]+2.6,9,1.3);
  const flor=new THREE.Mesh(geoFlor(),nuevoMat('#ffffff',{vc:true,prot:true,doble:true}));flor.scale.setScalar(2.3);flor.position.set(CLARO[0]+0.52,ty+0.56,CLARO[1]+0.02);esc.add(flor);
  // luz entre los árboles, neblina, polen
  const lr=[];for(let i=0;i<(BAJO?16:38);i++){const p=BQ.pts[(r()*BQ.pts.length)|0],X=p[0]+(r()-0.5)*16,Z=p[1]+(r()-0.5)*13-2;lr.push({x:X,y:4.6+r()*1.5,z:Z,w:0.7+r()*1.9,h:13,a:0.10+r()*0.13});}
  const rayos=velos(esc,lr,texRayo(),{c:'#fff0c2',suma:true,eje:[SOLB.x,SOLB.y,SOLB.z]});
  const ln=[];for(let i=0;i<(BAJO?14:34);i++){const X=(r()-0.5)*56,Z=-42+r()*70;ln.push({x:X,y:altoSuelo(X,Z)+0.7+r()*1.6,z:Z,w:13+r()*12,h:2.6+r()*2.6,a:0.24+r()*0.16,v:0.6+r()*0.9});}
  const neb=velos(esc,ln,texBlanda(),{c:'#dfeadd',rec:36});
  const pol=polvo(esc,BAJO?120:300,'#fff3c9',26,[20,7,20]);
  // mariposas
  const nV=BAJO?36:74,nQ=BAJO?70:170,mar=mariposas(esc,nV+nQ),MB=[],o3=new THREE.Object3D(),my=altoSuelo(MA[0],MA[1]);
  for(let i=0;i<nV+nQ;i++){
    if(i<nV)MB.push({a:r()*7,b:0.35+r()*0.6,c:r()*7,rx:1+r()*3,ry:0.6+r()*2.2,h:1+r()*3.4});
    else{const an=r()*PI*2,h=0.7+Math.pow(r(),0.8)*4.6,rr=0.46-h*0.028;o3.position.set(MA[0]+Math.cos(an)*rr,my+h,MA[1]+Math.sin(an)*rr);o3.rotation.set(0,0,0);o3.up.set(0,1,0);o3.lookAt(MA[0]+Math.cos(an)*9,my+h,MA[1]+Math.sin(an)*9);o3.rotateX(PI/2);o3.rotateY(r()*7);o3.scale.setScalar(0.95+r()*0.4);o3.updateMatrix();mar.setMatrixAt(i,o3.matrix);mar.fase[i*3+2]=0;}
  }
  mar.geometry.attributes.fase.needsUpdate=true;
  // venado
  const ve=hacerVenado(esc),VE={x:-6.4,z:-15.2,ry:1.25,est:0,k:0};ve.g.scale.setScalar(1.12);
  let revuelo=0;
  const asiento={x:CLARO[0]-0.12,z:CLARO[1]+0.05,y:ty},toma0={};
  const o={esc,expo:1.3,bloom:0.7,vin:0.34,obst,alto:altoBosque,persigue:true,
    zona:(x,z)=>aVereda(x,z)<7.5&&z<29.5&&z>-25&&(aArroyo(x,z)>1.35||enPuente(x,z)>-1),
    entradas:{vereda:[2.1,26.5,PI]},
    anclas:{musgo:{m:[5.5,altoSuelo(5.9,18.4)+1.5,18.4],p:[4.05,18.9],r:1.5},arroyo:{m:[BQ.cruce[0],1.75,BQ.cruce[1]],p:BQ.cruce,r:1.5},mariposas:{m:[MA[0]-0.5,my+2.5,MA[1]+0.2],p:[5.4,-11.6],r:2.4},venado:{m:[VE.x,altoSuelo(VE.x,VE.z)+2,VE.z],p:[0.6,-15.4],r:3.8},tronco:{m:[CLARO[0],ty+1.35,CLARO[1]],p:[CLARO[0]+0.05,CLARO[1]+1.05],r:1.35}},
    reinicia(){VE.est=0;VE.x=-6.4;VE.z=-15.2;VE.ry=1.25;VE.k=0;revuelo=0;ve.g.visible=true;},
    usa(n){if(n==='mariposas'){revuelo=1;aleteo();}if(n==='venado')VE.ira=T_now+4.5;},
    toma(v,t){
      const c=toma0;c.fija=false;c.par=0.1;c.k=1.6;
      if(v==='final'){c.p=[CLARO[0]+0.5+Math.sin(t*0.06)*0.5,ty+1.35,CLARO[1]+4.5];c.m=[CLARO[0]+0.1,ty+1.12,CLARO[1]];c.fov=42;c.recorte=0.86;}
      else{c.p=[CLARO[0]+1.7,ty+1.25,CLARO[1]+3.5];c.m=[CLARO[0]-0.15,ty+1.22,CLARO[1]-0.2];c.fov=40;c.recorte=0.6;}
      return c;
    },
    act(t,dt,s,v){
      const ex=explorando(),fx=ex?explora.x:asiento.x,fz=ex?explora.z:asiento.z;
      luz.target.position.set(Math.round(fx)-SOLB.x*0,0,Math.round(fz)-(ex?3:0));luz.position.copy(luz.target.position).addScaledVector(SOLB,30);
      pol.material.uniforms.o.value.set(fx,altoSuelo(fx,fz),fz);pol.material.uniforms.pr.value=ren.getPixelRatio();
      // la neblina se abre cuando el pulso baja
      const calma=JUEGO&&JUEGO.calma!=null?JUEGO.calma:(v==='final'?0.8:0.25);
      esc.fog.density=amort(esc.fog.density,lerp(0.036,0.02,calma),0.8,dt);rayos.material.uniforms.k.value=0.75+calma*0.7+U.pecho.value*0.35;neb.material.uniforms.k.value=1.15-calma*0.6;U.viento.value=1+U.pecho.value*1.3;
      // mariposas: descansan, y se alborotan si te acercas
      revuelo=Math.max(0.12,revuelo-dt*0.09);
      const cerca=calma>0.6||v==='final';
      for(let i=0;i<nV;i++){const m=MB[i],w=m.b,al=cerca&&i%2===0,cx=al?CLARO[0]:MA[0]-0.4,cz=al?CLARO[1]+0.4:MA[1]+0.5,cy=al?ty+0.4:my,R1=m.rx*(1+revuelo*1.6),a=t*w+m.a;
        const x=cx+Math.cos(a)*R1+Math.sin(a*2.3+m.c)*0.5,z=cz+Math.sin(a*0.9+m.c)*R1*0.8,y=cy+m.h*(1+revuelo*0.7)+Math.sin(a*3.1)*0.35+Math.sin(t*9+m.c)*0.03;
        o3.position.set(x,y,z);o3.rotation.set(-0.3,-a-(Math.sin(a*2)*0.6),0,'YXZ');o3.scale.setScalar(0.9);o3.updateMatrix();mar.setMatrixAt(i,o3.matrix);}
      mar.instanceMatrix.needsUpdate=true;
      // venado: pasta, te mira, se va
      if(ve.g.visible){
        const d=ex?Math.hypot(explora.x-VE.x,explora.z-VE.z):20,mira=d<11||VE.ira;VE.k=amort(VE.k,mira?1:0,2.2,dt);
        if(VE.ira&&t>VE.ira){VE.est=1;}
        let paso=0;if(VE.est){VE.ry=amort(VE.ry,-2.2,1.5,dt);VE.x+=Math.sin(VE.ry)*1.5*dt;VE.z+=Math.cos(VE.ry)*1.5*dt;paso=1;if(VE.x<-26){ve.g.visible=false;}}
        ve.g.position.set(VE.x,altoSuelo(VE.x,VE.z),VE.z);ve.g.rotation.y=VE.ry;
        ve.nk.rotation.x=lerp(1.75+Math.sin(t*0.8)*0.06,paso?0.25:-0.05,VE.k);ve.hd.rotation.x=lerp(-0.5+Math.sin(t*5)*0.04,0.05,VE.k);ve.nk.rotation.y=VE.k*(ex&&!paso?clamp(Math.atan2(explora.x-VE.x,explora.z-VE.z)-VE.ry,-1.2,1.2):0);
        ve.cola.rotation.z=Math.sin(t*6)*(Math.sin(t*0.7)>0.6?0.5:0.05);
        ve.pt.forEach(([h,k],i)=>{const f=t*7+(i===0||i===3?0:PI);h.rotation.x=paso*Math.sin(f)*0.45;k.rotation.x=paso*Math.max(0,Math.sin(f+2))*0.6;});
      }
      claro.intensity=v==='final'?15:8;
      // la gente
      flor.visible=v==='final'&&!!s.flags.mamaMurio;
      if(ex){yoExplora();return;}
      if(v==='final'){
        ponYo(esc,s,asiento.x+0.1,ty-0.02,asiento.z,0.12,'sent',{alto:0.6,tel:false,animo:0.45,cae:0.1});
        if(s.flags.despedida||s.lazo.beto>=40){pon('beto',esc,asiento.x-0.72,ty-0.02,asiento.z+0.03,0.32,'sent',{alto:0.6,bebe:true,animo:0.5}).mano('D','cafe');}
        if(!s.flags.sofiaSeFue||s.camino==='casi'){pon('sofia',esc,asiento.x+1.22,ty-0.02,asiento.z-0.06,-0.22,'sent',{alto:0.6,bebe:true,animo:0.5}).mano('D','cafe');}
        if(!s.flags.mamaMurio)pon('mama',esc,asiento.x+0.66,ty-0.02,asiento.z,0,'sent',{alto:0.6}).mano('D',null);
      }else ponYo(esc,s,asiento.x,ty-0.02,asiento.z,0.2,'sent',{alto:0.6,tel:false,animo:0.5,cae:0,mira:[0.1,-0.12-U.pecho.value*0.14]});
    }};
  return o;
};
