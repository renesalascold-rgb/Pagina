// ============ CASI NADA 3D · la gente, las voces de internet y sus retratos ============


function geoCabeza(){return geo('cabeza',()=>{const q=new THREE.SphereGeometry(0.158,BAJO?18:28,BAJO?14:22),a=q.attributes.position;
  for(let i=0;i<a.count;i++){let x=a.getX(i)*0.93,y=a.getY(i)*1.09,z=a.getZ(i)*0.98;if(y<0){const k=1-0.24*Math.pow(-y/0.172,1.4);x*=k;z*=1-0.12*(-y/0.172);}if(z>0.09&&y>-0.02&&y<0.06)z-=0.006;a.setXYZ(i,x,y,z);}
  q.computeVertexNormals();return q;});}
function geoTorso(){return geo('torso',()=>{const q=new THREE.LatheGeometry([[0.001,-0.01],[0.138,-0.01],[0.148,0.05],[0.145,0.14],[0.155,0.26],[0.176,0.35],[0.18,0.395],[0.158,0.442],[0.075,0.496],[0.056,0.515],[0.001,0.518]].map(p=>new THREE.Vector2(p[0],p[1])),BAJO?14:22);q.scale(1.04,1,0.72);q.computeVertexNormals();return q;});}
function geoPelo(){return geo('pelo',()=>{const q=new THREE.SphereGeometry(0.169,BAJO?18:28,BAJO?10:16,0,PI*2,0,PI*0.53);q.scale(0.96,1.06,1.02);return q;});}

class Persona{
  constructor(o){
    this.o=o;const prot=!!o.prot,rim=0.5,P_=(c,x)=>nuevoMat(c,Object.assign({prot,rim,r:0.78},x||{}));
    this.uMar={value:0};
    const m=this.m={piel:P_(o.piel||C.piel,{mar:o.yo?this.uMar:null,r:0.62}),pelo:P_(o.pelo||C.pelo,{r:0.6}),ropa:P_(o.ropa||'#4f6d9a',{mar:o.yo?this.uMar:null}),pant:P_(o.pant||'#2c3146'),zap:P_(o.zap||'#18181f',{r:0.45}),oscuro:P_('#17100e',{r:0.25}),blanco:P_('#f4efe6'),boca:P_('#6a2f26',{r:0.5}),ojera:P_('#5d4866'),ceja:P_(o.canas&&o.estilo==='canoso'?'#8f8a84':(o.pelo||C.pelo))};
    if(o.manga)m.manga=P_(o.manga);
    const manga=m.manga||m.ropa,ante=o.corta?m.piel:manga;
    this.g=new THREE.Group();this.g.userData.din=true;
    const cad=this.cad=grupo(this.g,0,0.82,0);
    esf(cad,0.15,m.pant,0,-0.015,0,{s:[1,0.66,0.75]});
    const esp=this.esp=grupo(cad,0,0.02,0);
    poner(esp,new THREE.Mesh(geoTorso(),m.ropa),0,0,0);
    // cuello de la camisa
    if(!o.rebozo&&!o.bata)toro(esp,0.062,0.014,m.ropa,0,0.505,0.004,{rx:PI/2,s:[1,0.9,1]});
    this.cuello=cil(esp,0.047,0.052,0.12,m.piel,0,0.48,0,{din:true});
    const cab=this.cab=grupo(esp,0,0.565,0.006);
    this.hacerCabeza(cab,o,m);
    const brazo=(sx)=>{const h=grupo(esp,sx*0.166,0.402,0);esf(h,0.052,manga,0,-0.002,0,{s:[1,1.05,1]});cap(h,0.049,0.17,manga,0,-0.115,0);
      const c=grupo(h,0,-0.235,0);esf(c,0.043,ante,0,0,0);cap(c,0.038,0.15,ante,0,-0.095,0);if(!o.corta)toro(c,0.036,0.009,manga,0,-0.18,0,{rx:PI/2});
      const ma=grupo(c,0,-0.215,0);esf(ma,0.042,m.piel,0,0,0,{s:[0.72,1.15,1]});cap(ma,0.013,0.03,m.piel,-sx*0.022,0.0,0.03,{rx:0.5});return {h,c,ma};};
    this.bI=brazo(1);this.bD=brazo(-1);
    const pierna=(sx)=>{const h=grupo(cad,sx*0.078,-0.02,0);cap(h,0.071,0.25,m.pant,0,-0.18,0);const k=grupo(h,0,-0.385,0);cap(k,0.055,0.27,m.pant,0,-0.175,0,{s:[1,1,1.02]});
      const z=grupo(k,0,-0.365,0);caja(z,0.098,0.072,0.235,m.zap,0,-0.055,0.045,{r:0.034});return {h,k,z};};
    this.pI=pierna(1);this.pD=pierna(-1);
    this.ropaje(o,m,esp,cad);
    for(const a of [cad,esp,cab,this.bI.h,this.bI.c,this.bI.ma,this.bD.h,this.bD.c,this.bD.ma,this.pI.h,this.pI.k,this.pI.z,this.pD.h,this.pD.k,this.pD.z])fundir(a);
    if(o.nino){this.g.scale.setScalar(0.66);cab.scale.setScalar(1.22);}
    if(o.escala)this.g.scale.setScalar(o.escala);
    this.k={};this.obj={};this.fase=Math.random()*6;this.parp=1+Math.random()*3;this.pose='pie';this.manos={};this.nuevo=true;this.x=0;this.z=0;this.y=0;this.ry=0;this.vel=0;
  }
  hacerCabeza(cab,o,m){
    const cy=0.158;
    poner(cab,new THREE.Mesh(geoCabeza(),m.piel),0,cy,0.008);
    for(const s of [1,-1])esf(cab,0.032,m.piel,s*0.146,cy-0.008,-0.002,{s:[0.5,1,0.72],n:10});
    if(!o.sinCara){
      esf(cab,0.021,m.piel,0,cy-0.018,0.166,{s:[0.85,1.1,1.15],n:10});
      this.ojos=[1,-1].map(s=>{const q=grupo(cab,s*0.055,cy+0.014,0.146,s*0.3);esf(q,0.0185,m.oscuro,0,0,0,{s:[0.92,1.28,0.5],n:10});esf(q,0.0052,mat('#ffffff',{luz:1.1,prot:true}),0.006,0.009,0.0085,{n:6});return q;});
      this.cejas=[1,-1].map(s=>{const q=grupo(cab,s*0.057,cy+0.052,0.147,s*0.34);caja(q,0.048,0.0095,0.012,m.ceja,0,-0.005,0,{r:0.0045});return q;});
      this.ojeras=[1,-1].map(s=>{const q=grupo(cab,s*0.055,cy-0.014,0.1475,s*0.3);toro(q,0.02,0.0042,m.ojera,0,0.006,0,{arco:PI*0.8,rz:PI*1.1});toro(q,0.026,0.003,m.ojera,0,0.004,-0.002,{arco:PI*0.6,rz:PI*1.2});q.visible=false;return q;});
      const b=this.boca=grupo(cab,0,cy-0.064,0.1475);b.rotation.x=0.3;
      this.sonrisa=toro(b,0.03,0.0052,m.boca,0,0.024,0,{arco:PI*0.62,rz:PI*1.19,din:true});this.sonrisa.castShadow=false;
      this.abierta=esf(b,0.021,P_oscuro(),0,0,0,{s:[1.15,0.1,0.45],din:true});this.abierta.visible=false;
      if(o.cachete)for(const s of [1,-1])esf(cab,0.026,nuevoMat(o.cachete,{prot:true}),s*0.082,cy-0.03,0.122,{s:[1,0.72,0.35],ry:s*0.6,n:10});
    }
    const e=o.estilo,H=m.pelo;
    const capa_=(c,rx,y)=>poner(cab,new THREE.Mesh(geoPelo(),c),0,cy+(y||0.012),-0.006,{rx});
    if(e==='gorra'){const g1=nuevoMat(o.gorraC||'#c8463b',{prot:!!o.prot,r:0.75});capa_(H,-0.55,0.0);poner(cab,new THREE.Mesh(geoPelo(),g1),0,cy+0.035,-0.002,{rx:-0.12,s:[1.045,1,1.045]});caja(cab,0.17,0.014,0.13,g1,0,cy+0.048,0.205,{r:0.007,rx:0.16});esf(cab,0.014,g1,0,cy+0.218,-0.01,{n:8});}
    else if(e==='taquero'){capa_(H,-0.4);cil(cab,0.162,0.166,0.085,mat('#f2f2ee'),0,cy+0.085,-0.004,{s:[1,1,1.02]});}
    else{
      capa_(H,e==='canoso'?-0.62:-0.42);
      if(!e){for(const [x,y,z,r] of [[-0.09,0.125,0.095,0.05],[-0.035,0.14,0.115,0.055],[0.03,0.14,0.115,0.055],[0.085,0.122,0.095,0.048],[0.02,0.158,0.045,0.07]])esf(cab,r,H,x,cy+y,z,{s:[r>0.06?1.5:1.1,r>0.06?0.5:0.72,r>0.06?1.25:0.9],n:12});for(const s of [1,-1])caja(cab,0.014,0.06,0.045,H,s*0.147,cy+0.0,0.045,{r:0.007});}
      if(e==='chongo'||e==='coleta'){for(const s of [1,-1]){esf(cab,0.075,H,s*0.075,cy+0.115,0.075,{s:[1.15,0.55,0.75],rz:-s*0.5,n:12});esf(cab,0.05,H,s*0.142,cy+0.04,0.02,{s:[0.4,1.3,1],n:10});}}
      if(e==='chongo'){esf(cab,0.072,H,0,cy+0.19,-0.085,{s:[1.05,0.9,1]});toro(cab,0.05,0.012,H,0,cy+0.16,-0.075,{rx:1.1});}
      if(e==='coleta'){toro(cab,0.028,0.012,mat('#d8453a',{prot:!!o.prot}),0,cy+0.06,-0.172,{rx:0.3});cap(cab,0.04,0.15,H,0,cy-0.05,-0.205,{rx:0.16,s:[1,1,0.75]});esf(cab,0.035,H,0,cy-0.16,-0.187,{s:[0.8,1.2,0.7]});}
      if(o.canas){const G=nuevoMat('#b9b4ad',{prot:!!o.prot});for(const s of [1,-1]){tubo(cab,[[s*0.03,cy+0.165,0.1],[s*0.1,cy+0.125,0.085],[s*0.15,cy+0.05,0.03]],0.008,G);tubo(cab,[[s*0.05,cy+0.175,0.06],[s*0.12,cy+0.14,0.02],[s*0.155,cy+0.06,-0.03]],0.006,G);}toro(cab,0.055,0.006,G,0,cy+0.205,-0.085,{rx:0.9});}
    }
    if(o.barba)esf(cab,0.1,H,0,cy-0.09,0.075,{s:[1.05,0.62,0.75]});
    if(o.bigote||e==='taquero')cap(cab,0.011,0.05,H,0,cy-0.043,0.163,{rz:PI/2});
    if(o.lentes){const L=mat('#1c1c22',{prot:!!o.prot,r:0.3});for(const s of [1,-1]){toro(cab,0.036,0.0052,L,s*0.056,cy+0.012,0.166,{ry:s*0.28});caja(cab,0.004,0.006,0.15,L,s*0.137,cy+0.018,0.09,{r:0,ry:s*0.09});disco(cab,0.034,mat('#cfeaff',{luz:0.8,op:0.16,prot:true}),s*0.056,cy+0.012,0.165,{ry:s*0.28});}caja(cab,0.026,0.006,0.006,L,0,cy+0.014,0.171,{r:0});}
    if(o.aretes)for(const s of [1,-1])esf(cab,0.011,mat('#f2c14e',{prot:true,r:0.3}),s*0.15,cy-0.045,0.006,{n:8});
    if(o.yo){ // ojitos rojos que salen en la frente cuando hay demasiadas notificaciones
      this.notif=[[-0.058,0.098,-0.42],[0.052,0.108,0.36],[0,0.122,0],[-0.1,0.072,-0.75],[0.096,0.078,0.7]].map(([x,y,r])=>{const q=grupo(cab,x,cy+y,Math.sqrt(Math.max(0,0.0245-x*x-y*y*0.62)),r);q.rotation.x=-0.45;
        esf(q,0.0185,mat('#ff3b3b',{luz:1.5,prot:true}),0,0,0,{n:10,s:[1,1,0.7]});esf(q,0.0075,mat('#2a0204',{luz:1,prot:true}),0,0,0.011,{n:8});q.visible=false;return q;});
    }
  }
  ropaje(o,m,esp,cad){
    const prot=!!o.prot;
    if(o.mandil){const M_=nuevoMat('#ece4d2',{prot});this.mandil=grupo(esp,0,0,0);
      const pet=(r1,r2,h,y,ab)=>poner(this.mandil,new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,16,1,true,-ab,ab*2),nuevoMat('#ece4d2',{prot,doble:true})),0,y,0,{s:[1.02,1,0.78]});
      pet(0.166,0.162,0.2,0.27,0.62);pet(0.168,0.19,0.42,-0.03,1.05);caja(this.mandil,0.1,0.075,0.012,nuevoMat('#d77a8a',{prot}),0.02,-0.1,0.142,{r:0.006,rx:-0.05});
      for(const s of [1,-1])tubo(this.mandil,[[s*0.085,0.37,0.125],[s*0.09,0.45,0.07],[s*0.05,0.5,-0.03]],0.009,M_);}
    if(o.bata){const B=nuevoMat('#f3f3f0',{doble:true,r:0.8});poner(esp,new THREE.Mesh(new THREE.CylinderGeometry(0.172,0.2,0.66,20,1,true,0.22,PI*2-0.44),B),0,0.12,0,{s:[1.06,1,0.8]});for(const s of [1,-1])caja(esp,0.03,0.2,0.012,B,s*0.05,0.27,0.13,{rz:s*0.25,rx:-0.12,r:0.005});tubo(esp,[[-0.07,0.48,0.03],[-0.075,0.36,0.135],[0,0.28,0.142],[0.075,0.36,0.135],[0.07,0.48,0.03]],0.008,mat('#3a3f46'));}
    if(o.corbata)caja(esp,0.042,0.25,0.012,mat('#2a2f45'),0,0.2,0.126,{r:0.005,rx:-0.04});
    if(o.rebozo){const R_=nuevoMat('#6b4a7a',{r:0.9});torno(esp,[[0.198,0.24],[0.21,0.33],[0.2,0.41],[0.14,0.475],[0.07,0.512]],R_,0,0,0,{s:[1.12,1,0.86]});toro(esp,0.2,0.02,nuevoMat('#8d6aa0',{r:0.9}),0,0.25,0,{rx:PI/2,s:[1.12,0.86,1]});}
    if(o.gafete){tubo(esp,[[-0.06,0.49,0.02],[-0.035,0.36,0.128],[0,0.27,0.13],[0.035,0.36,0.128],[0.06,0.49,0.02]],0.004,mat('#b0302a'));caja(esp,0.055,0.075,0.008,mat('#f4f4f0'),0,0.2,0.126,{r:0.004});}
  }
  // lo que trae en la mano
  mano(lado,tipo){
    const key=lado+tipo;for(const k in this.manos)if(k[0]===lado)this.manos[k].visible=k===key;
    if(!tipo||this.manos[key])return;
    const q=grupo((lado==='I'?this.bI:this.bD).ma,0,-0.03,0.02);this.manos[key]=q;
    if(tipo==='tel'){caja(q,0.074,0.15,0.012,mat('#121318',{r:0.3}),0,-0.085,0.016,{r:0.006});plano(q,0.064,0.134,mat('#8fe0ff',{luz:1.7,prot:true}),0,-0.01,0.0235);}
    else if(tipo==='taco'){const a=q;a.rotation.x=1.2;poner(a,new THREE.Mesh(new THREE.TorusGeometry(0.045,0.02,8,14,PI),mat('#e9c46a',{prot:true})),0,0,0.03,{rx:PI/2,s:[1,1,0.6]});for(let i=0;i<5;i++)esf(a,0.013,mat(i%2?'#7bbf4a':'#a0522d',{prot:true}),-0.035+i*0.018,0.012,0.045,{n:6});}
    else if(tipo==='cafe'){q.rotation.x=1.35;cil(q,0.038,0.03,0.1,mat('#f4f1ea',{prot:true}),0,-0.03,0.03);cil(q,0.0395,0.036,0.045,mat('#a35d3e',{prot:true}),0,0,0.03);disco(q,0.034,mat('#3a2218',{prot:true}),0,0.071,0.03,{rx:-PI/2});}
  }
  poner(esc,x,y,z,ry,pose,extra){
    if(this.g.parent!==esc)esc.add(this.g);
    this.g.visible=true;this.x=x;this.y=y;this.z=z;this.ry=ry;
    if(pose!==this.pose||extra&&extra.ya)this.nuevo=this.nuevo||!(extra&&extra.fluye);
    this.pose=pose||'pie';this.e=extra||{};return this;
  }
  mover(dt,t){
    const e=this.e||{},q=this.obj,p=this.pose,s=Math.sin,f=this.fase;
    Object.assign(q,{cy:0.82,cz:0,crx:0,ex:0.02+s(t*1.5+f)*0.008,ey:0,ez:0,nx:0.02+s(t*0.7+f)*0.02,ny:s(t*0.37+f*2)*0.07,nz:0,aIx:0.03,aIz:0.13,aIy:0,cI:-0.22,aDx:0.03,aDz:-0.13,aDy:0,cD:-0.22,mIx:0,mIz:0.03,kI:0.03,mDx:0,mDz:-0.03,kD:0.03,grx:0,cu:0});
    if(p==='andar'){
      this.paso=(this.paso||0)+dt*(e.prisa||1)*7.4;const a=this.paso,amp=e.amp||1;
      q.mIx=s(a)*0.55*amp;q.mDx=-s(a)*0.55*amp;q.kI=Math.max(0,s(a+2.1))*0.85*amp+0.06;q.kD=Math.max(0,-s(a+2.1))*0.85*amp+0.06;
      q.aIx=-s(a)*0.48*amp;q.aDx=s(a)*0.48*amp;q.cI=-0.42;q.cD=-0.42;q.cy=0.805+Math.abs(Math.cos(a))*0.025;q.ex=0.06;q.ey=s(a)*0.07;q.ez=s(a)*0.018;
    }else if(p==='sent'||p==='teclea'||p==='mesa'||p==='duermeMesa'){
      const h=e.alto==null?0.45:e.alto;q.cy=h+0.09;q.mIx=q.mDx=-1.5+(0.45-h)*-0.6;q.kI=1.48-(0.45-h)*0.2;q.kD=q.kI-0.06;q.mIz=0.12;q.mDz=-0.12;q.ex=0.1+s(t*1.5+f)*0.012;
      q.aIx=-0.52;q.aDx=-0.5;q.cI=-0.75;q.cD=-0.78;q.aIz=0.1;q.aDz=-0.1;
      if(p==='teclea'){q.ex=0.16;q.nx=0.12;q.aIx=-0.62+s(t*13+f)*0.03;q.aDx=-0.62+s(t*15+f+2)*0.03;q.cI=-0.92+s(t*17+f)*0.05;q.cD=-0.92+s(t*14+f+1)*0.05;q.aIz=-0.08;q.aDz=0.08;}
      if(p==='mesa'){q.ex=0.2;q.aIx=-0.85;q.aDx=-0.85;q.cI=-0.75;q.cD=-0.75;q.aIz=-0.12;q.aDz=0.12;}
      if(p==='duermeMesa'){q.ex=0.86;q.nx=0.35;q.nz=0.3;q.ny=0.5;q.aIx=-1.75;q.aDx=-1.75;q.cI=-0.5;q.cD=-0.5;q.aIz=-0.35;q.aDz=0.35;}
    }else if(p==='cama'){q.cy=0.12;q.grx=-PI/2;q.aIz=0.2;q.aDz=-0.2;q.cI=-0.5;q.cD=-0.5;q.nx=0.25;q.ex=0;}
    else if(p==='mamaCama'){q.cy=0.13;q.grx=-PI/2+0.02;q.ex=0.3;q.nx=0.32;q.aIz=0.32;q.aDz=-0.3;q.aIx=-0.12;q.aDx=-0.12;q.cI=-0.42;q.cD=-0.42;q.mIx=q.mDx=0;if(e.manoI){q.aIx=-0.25;q.aIz=0.75;q.cI=-0.35;}}
    else if(p==='rio'){const r=Math.abs(s(t*7.5+f));q.ex=-0.12+r*0.1;q.nx=-0.22+r*0.12;q.cy=0.82-r*0.012;q.aIx=-0.5;q.cI=-1.5;q.aIz=-0.25;}
    else if(p==='mueve'){q.aDx=-0.8+Math.cos(t*3)*0.08;q.aDz=0.05+s(t*3)*0.1;q.cD=-0.85;q.nx=0.28;q.aIx=-0.2;q.cI=-0.9;}
    else if(p==='lagartija'){const b=e.baja||0;q.cy=lerp(0.4,0.16,b);q.grx=PI/2-lerp(0.2,0.06,b);q.aIx=q.aDx=-PI/2+lerp(0.2,0.06,b)*0+lerp(0,0.55,b);q.cI=q.cD=lerp(-0.05,-1.35,b);q.aIx-=lerp(0.18,0.75,b)*0+0;q.aIz=lerp(0.14,0.5,b);q.aDz=-q.aIz;q.nx=-0.5;q.ex=0;}
    if(e.tel){q.aDx=-0.62;q.aDz=0.16;q.aDy=0;q.cD=-1.62;q.nx=Math.max(q.nx,0.4);q.ny=-0.08;}
    if(e.telOreja){q.aDx=-1.86;q.aDy=0.08;q.aDz=-0.16;q.cD=-1.96;q.nz=0.02;}
    if(e.come||e.bebe){const k=0.5+0.5*s(t*0.9+f);q.aDx=-0.72-k*0.25;q.aDz=0.12;q.cD=-1.35-k*0.75;}
    if(e.copaI){q.aIx=-0.7;q.cI=-1.3;q.aIz=-0.05;}
    if(e.mano){q.aIx=-0.95;q.cI=-0.35;q.aIz=-0.1;}
    if(e.manoD){q.aDx=-1.0;q.cD=-0.3;q.aDz=0.05;q.ex=0.22;q.nx=0.3;}
    if(e.brazo){q.aDx=-0.4;q.aDz=-1.25;q.cD=-0.6;}
    if(e.agacha){q.ex=0.85;q.aDx=-0.9;q.cD=-0.3;q.nx=0.2;q.mIx=-0.25;q.kI=0.5;q.mDx=-0.2;q.kD=0.45;q.cy=0.76;}
    if(e.mira){q.ny=clamp(e.mira[0],-1.1,1.1);q.nx=e.mira[1]||0;}
    if(e.cae)q.nx=Math.max(q.nx,e.cae);
    if(e.ez)q.ez+=e.ez;
    if(e.cuello)q.cu=e.cuello;
    if(e.habla){q.nx+=s(t*9)*0.03;q.ny+=s(t*3.1)*0.09;if(p==='pie'||p==='sent')q.aIx-=0.25+s(t*3.7)*0.16,q.cI-=0.5+s(t*4.3)*0.2;}
    const c=this.k,la=this.nuevo?1e6:(p==='andar'?16:9);for(const n in q)c[n]=c[n]==null?q[n]:amort(c[n],q[n],la,dt||0.016);this.nuevo=false;
    this.g.position.set(this.x,this.y,this.z);this.g.rotation.set(0,this.ry,0);
    this.cad.position.set(0,c.cy,c.cz);this.cad.rotation.x=c.grx+c.crx;
    this.esp.rotation.set(c.ex,c.ey,c.ez);
    this.bI.h.rotation.set(c.aIx,c.aIy,c.aIz);this.bI.c.rotation.x=c.cI;this.bD.h.rotation.set(c.aDx,c.aDy,c.aDz);this.bD.c.rotation.x=c.cD;
    this.pI.h.rotation.set(c.mIx,0,c.mIz);this.pI.k.rotation.x=c.kI;this.pD.h.rotation.set(c.mDx,0,c.mDz);this.pD.k.rotation.x=c.kD;
    this.pI.z.rotation.x=clamp(-(c.mIx+c.kI),-0.9,0.5)*(p==='lagartija'||p==='cama'||p==='mamaCama'?0:0.8);this.pD.z.rotation.x=clamp(-(c.mDx+c.kD),-0.9,0.5)*(p==='lagartija'||p==='cama'||p==='mamaCama'?0:0.8);
    if(p==='lagartija'){this.pI.z.rotation.x=this.pD.z.rotation.x=0.9;}
    // el cuello se estira hacia la pantalla
    const cu=c.cu,ch=this.cab;ch.position.set(0,0.565-cu*0.16,0.006+cu);ch.rotation.set(c.nx-c.ex*0.4,c.ny,c.nz);
    if(cu>0.01){const dy=0.565-cu*0.16-0.5,L=Math.hypot(cu,dy);this.cuello.position.set(0,0.5+dy/2,cu/2);this.cuello.rotation.x=Math.atan2(cu,dy);this.cuello.scale.set(1-Math.min(0.35,cu*0.35),L/0.12+0.35,1-Math.min(0.35,cu*0.35));}
    else{this.cuello.position.set(0,0.54,0);this.cuello.rotation.x=0;this.cuello.scale.set(1,1,1);}
    // cara
    if(this.ojos){
      this.parp-=dt;if(this.parp<-0.12)this.parp=2+Math.random()*3.2;
      const cierra=e.duerme?0.08:this.parp<0&&this.uMar.value<0.95?0.12:1;for(const o of this.ojos)o.scale.y=amort(o.scale.y,cierra,40,dt||0.016);
      const h=e.habla?Math.max(0,s(t*21))*0.7+Math.max(0,s(t*13.3))*0.4:0,visible=e.boca!==false;
      this.sonrisa.visible=visible&&h<0.18;this.abierta.visible=visible&&h>=0.18||!!e.ohh;this.abierta.scale.y=0.2+h*0.75+(e.ohh?0.4:0);
      const ale=e.animo==null?(this.o.sonrisa?1:0.25):e.animo;this.sonrisa.scale.y=clamp(ale,-1,1)*0.85+(Math.abs(ale)<0.08?0.08:0);this.sonrisa.position.y=0.024*ale*0.9;
      this.cejas.forEach((k,i)=>{const sg=i?-1:1;k.rotation.z=sg*(ale<0?0.3:-0.05)*(ale<0?1:1);k.position.y=0.21+(p==='rio'?0.012:0)+(ale<0?0.002:0);});
    }
  }
  // cómo se le nota la vida: enfermo, de piedra, pegado al teléfono, borrándose
  vista(s){
    const d=clamp((65-s.cuerpo)/65,0,1),m=this.m;
    m.piel.color.set(mix(C.piel,C.pielEnf,d));m.ropa.color.set(mix('#4f6d9a','#5b606c',clamp(s.ruido/100,0,1)));
    this.uMar.value=s.marmol>=5?1:clamp(s.marmol*0.19,0,0.8);
    const on=s.cuerpo<60;this.ojeras.forEach(o=>o.visible=on);m.ojera.color.set(s.cuerpo<35?'#5d4866':mix(C.piel,'#6b4f5a',0.65));
    m.oscuro.color.set(s.cuerpo<28?'#7a1712':'#17100e');
    const n=s.ruido>=70?Math.min(5,1+(((s.ruido-70)/6)|0)):0;this.notif.forEach((q,i)=>{q.visible=i<n&&((T_now*3+i*1.7)|0)%5!==0;});
    return {tel:s.ruido>=45,boca:promLazos(s)>=22,cae:s.cuerpo<38?0.3:0,animo:s.marmol>=2?-0.1:s.cuerpo<40?-0.6:s.ruido<30?0.7:0.15};
  }
  brillo(on){this.m.piel.emissive.set(on?'#6fd6ff':'#000000');this.m.piel.emissiveIntensity=on?0.10:0;}
}
let _pOsc=null;function P_oscuro(){return _pOsc||(_pOsc=nuevoMat('#3a1512',{prot:true}));}
// persona de fondo: se congela en una pose y se funde en pocas mallas
function estatua(p,o,x,y,z,ry,pose,e){
  const a=new Persona(Object.assign({sinCara:false},o));a.e=e||{};a.pose=pose||'pie';if(e&&e.tel){a.mano('D','tel');a.brillo(true);}a.mover(0,o.f||1);
  const q=new THREE.Group();q.add(a.g);a.g.position.set(0,0,0);a.g.rotation.set(0,0,0);const lim=n=>{n.userData.din=false;n.children.forEach(lim);};lim(a.g);
  if(a.abierta)a.abierta.parent.remove(a.abierta);if(a.ojeras)a.ojeras.forEach(k=>k.parent.remove(k));
  fundir(q);q.position.set(x,y,z);q.rotation.y=ry||0;q.userData.din=true;p.add(q);return q;
}

// ---------- reparto ----------
const MAMA_O={prot:true,piel:'#c98d62',pelo:'#3a2b26',ropa:'#d77a8a',pant:'#4a3a4f',zap:'#2a1f22',estilo:'chongo',canas:true,mandil:true,sonrisa:true,cachete:'#d98a6a',aretes:true,corta:true,escala:0.92};
const BETO_O={prot:true,piel:'#b97d55',pelo:'#221510',ropa:'#e5c04b',pant:'#2f4a7a',zap:'#1d1d24',estilo:'gorra',sonrisa:true,cachete:'#c07a55',corta:true,escala:1.03};
const SOFIA_O={prot:true,piel:'#d39a6a',pelo:'#3b2417',ropa:'#3f9c94',pant:'#33384a',zap:'#1e1e26',estilo:'coleta',lentes:true,cachete:'#df9f78',escala:0.95,gafete:true};
const LUPE_O={piel:'#c08a60',pelo:'#8c8680',ropa:'#4b3a5a',pant:'#3a3046',estilo:'chongo',canas:true,rebozo:true,lentes:true,escala:0.9};
const DOC_O={piel:'#d0a07a',pelo:'#b9b4ad',ropa:'#7fa1b8',pant:'#4a5a6a',manga:'#f3f3f0',estilo:'canoso',bata:true};
const REP={};
function rep(n){return REP[n]||(REP[n]=new Persona(n==='yo'?{yo:true,gafete:false}:{mama:MAMA_O,beto:BETO_O,sofia:SOFIA_O,lupe:LUPE_O,doc:DOC_O}[n]));}
function esconderReparto(){for(const k in REP)REP[k].g.visible=false;}
function moverReparto(dt,t){for(const k in REP)if(REP[k].g.visible)REP[k].mover(dt,t);}

// ---------- las voces de internet ----------
const VOCES=new Set(['El Estoico','El Gurú','El Carrito']);
const VOZ3={};
function hacerEstoico(){
  const q=new THREE.Group(),M=nuevoMat('#e6e1d6',{prot:true,mar:{value:0.42},r:0.55,rim:0.4}),N=mat('#101010',{prot:true,r:0.15}),b=grupo(q,0,0,0);
  esf(b,0.3,M,0,0.52,0,{s:[0.86,1.12,0.92],n:26});caja(b,0.38,0.05,0.12,M,0,0.6,0.2,{r:0.024});cap(b,0.045,0.1,M,0,0.5,0.28,{rx:-0.2});
  for(let i=0;i<46;i++){const a=hash(i,1,3)*PI*2,e=hash(i,2,3)*0.9,r=0.29;esf(b,0.055+hash(i,3,3)*0.03,M,Math.sin(a)*Math.cos(e)*r*0.9,0.6+Math.sin(e)*r*1.05,Math.cos(a)*Math.cos(e)*r*0.95-0.035-(Math.cos(a)>0.5&&e<0.5?0.2:0),{n:9});}
  for(let i=0;i<30;i++){const a=(hash(i,4,3)-0.5)*2.5,h=hash(i,5,3);esf(b,0.045+hash(i,6,3)*0.03,M,Math.sin(a)*0.22*(1-h*0.35),0.38-h*0.17,Math.cos(a)*0.2*(1-h*0.2)+0.02,{n:9});}
  for(const s of [1,-1]){caja(b,0.2,0.105,0.05,N,s*0.115,0.515,0.255,{r:0.022,ry:s*0.2});caja(b,0.05,0.014,0.012,mat('#ffffff',{luz:1.2,prot:true}),s*0.15,0.585,0.284,{r:0.004,rz:0.5,ry:s*0.2});caja(b,0.02,0.03,0.24,N,s*0.245,0.55,0.12,{r:0.008});}caja(b,0.08,0.024,0.03,N,0,0.575,0.29,{r:0.01});
  const bo=caja(q,0.13,0.035,0.06,mat('#2a2622',{prot:true}),0,0.33,0.225,{r:0.015,din:true});q.userData.boca=(k)=>{bo.scale.y=0.5+k*2.2;bo.position.y=0.345-k*0.03;};
  cil(b,0.13,0.16,0.18,M,0,0.1,-0.01);torno(b,[[0.001,-0.02],[0.22,-0.02],[0.36,0.03],[0.38,0.1],[0.3,0.17],[0.14,0.22]],M,0,-0.02,0,{s:[1.1,1,0.72]});cil(b,0.17,0.2,0.09,mat('#8a847a',{prot:true}),0,-0.13,0);caja(b,0.46,0.07,0.36,mat('#8a847a',{prot:true}),0,-0.2,0);
  const gr=q.userData.grietas=grupo(q,0,0,0);tubo(gr,[[0.1,0.86,0.12],[0.06,0.74,0.24],[0.12,0.68,0.262],[0.05,0.62,0.285]],0.008,N);tubo(gr,[[-0.2,0.45,0.19],[-0.16,0.38,0.23],[-0.22,0.33,0.19]],0.007,N);tubo(gr,[[0.2,0.1,0.21],[0.1,0.06,0.26],[0.14,0.0,0.27]],0.007,N);
  fundir(b);return q;
}
function hacerGuru(){
  const q=new THREE.Group(),P_=nuevoMat('#e2a57c',{prot:true,r:0.5,rim:0.4}),N=mat('#161616',{prot:true}),O=mat('#f2c14e',{prot:true,r:0.25}),b=grupo(q,0,0,0);
  esf(b,0.3,P_,0,0.52,0,{s:[0.95,1.02,0.95],n:26});esf(b,0.05,P_,0,0.5,0.29,{s:[0.9,1,1.2]});for(const s of [1,-1])esf(b,0.06,P_,s*0.285,0.5,0,{s:[0.5,1,0.8]});
  poner(b,new THREE.Mesh(geoPelo(),N),0,0.57,-0.01,{s:[1.86,1.75,1.86],rx:-0.18});caja(b,0.3,0.025,0.2,N,0,0.62,-0.36,{r:0.012,rx:-0.1});caja(b,0.2,0.03,0.02,O,0,0.68,0.275,{r:0.008});
  for(const s of [1,-1]){caja(b,0.22,0.12,0.04,O,s*0.125,0.51,0.262,{r:0.05,ry:s*0.24});caja(b,0.19,0.095,0.02,mat('#111111',{prot:true,r:0.1}),s*0.127,0.522,0.281,{r:0.04,ry:s*0.24});}
  const di=(p,y)=>{for(let i=0;i<8;i++)caja(p,0.038,0.055,0.03,mat(i%2?'#ffffff':'#f0f0ee',{prot:true,r:0.2}),-0.14+i*0.04,y,0.262-Math.abs(i-3.5)*0.012,{r:0.008});};
  caja(b,0.33,0.1,0.04,mat('#5a1616',{prot:true}),0,0.29,0.235,{r:0.03});di(b,0.345);const man=grupo(q,0,0,0);di(man,0.285);caja(man,0.36,0.05,0.09,P_,0,0.235,0.225,{r:0.024});
  q.userData.boca=k=>{man.position.y=-k*0.06;};
  cil(b,0.11,0.13,0.14,P_,0,0.12,0);torno(b,[[0.001,-0.2],[0.42,-0.2],[0.42,-0.02],[0.34,0.09],[0.14,0.17]],N,0,0,0,{s:[1.05,1,0.7]});caja(b,0.2,0.24,0.02,O,0,-0.13,0.285,{r:0.01});tubo(b,[[-0.13,0.15,0.1],[-0.08,0.02,0.27],[0,-0.03,0.3],[0.08,0.02,0.27],[0.13,0.15,0.1]],0.014,O);
  toro(b,0.62,0.032,mat('#fff6d8',{luz:1.9,prot:true}),0,0.42,-0.22);
  fundir(b);return q;
}
function hacerCarrito(){
  const q=new THREE.Group(),R_=mat('#ff5fa8',{prot:true,r:0.35}),b=grupo(q,0,0.0,0);
  const barra_=(a,c,r)=>{const d=new V3(c[0]-a[0],c[1]-a[1],c[2]-a[2]),L=d.length(),m=cil(b,r||0.014,r||0.014,L,R_,0,0,0,{n:7});m.position.set((a[0]+c[0])/2,(a[1]+c[1])/2,(a[2]+c[2])/2);m.quaternion.setFromUnitVectors(new V3(0,1,0),d.normalize());return m;};
  const A=(u,v,s)=>[lerp(-0.42,0.42,u)*lerp(0.8,1,v),0.12+v*0.42,s*0.26*lerp(0.85,1,v)];
  for(const s of [1,-1]){for(let i=0;i<=7;i++)barra_(A(i/7,0,s),A(i/7,1,s),0.009);for(let j=0;j<=4;j++)barra_(A(0,j/4,s),A(1,j/4,s),j%4?0.009:0.017);}
  for(const u of [0,1]){for(let i=0;i<=4;i++){const k=lerp(-1,1,i/4);barra_([A(u,0,1)[0],0.12,k*0.22],[A(u,1,1)[0],0.54,k*0.26],0.009);}barra_(A(u,1,1),A(u,1,-1),0.017);barra_(A(u,0,1),A(u,0,-1),0.014);}
  barra_([-0.42,0.54,-0.2],[-0.6,0.66,-0.2],0.02);barra_([-0.42,0.54,0.2],[-0.6,0.66,0.2],0.02);barra_([-0.6,0.66,-0.24],[-0.6,0.66,0.24],0.028);
  caja(b,0.74,0.36,0.4,mat('#3a0d24',{prot:true}),0,0.14,0,{r:0.03});
  for(const x of [-0.28,0.28])for(const s of [1,-1]){barra_([x,0.12,s*0.2],[x,-0.06,s*0.2],0.014);cil(b,0.06,0.06,0.04,mat('#222222',{prot:true}),x,-0.12,s*0.2,{rx:PI/2,n:14});}
  for(let i=0;i<8;i++)caja(b,0.05,0.07,0.03,mat('#ffffff',{prot:true,r:0.2}),-0.245+i*0.07,0.4,0.272,{r:0.01});
  const bo=grupo(q,0,0,0);for(let i=0;i<7;i++)caja(bo,0.05,0.065,0.03,mat('#ffffff',{prot:true,r:0.2}),-0.21+i*0.07,0.2,0.262,{r:0.01});
  for(const s of [1,-1]){esf(b,0.1,mat('#ffffff',{prot:true,r:0.15}),s*0.16,0.66,0.14);esf(b,0.045,mat('#111111',{prot:true,r:0.1}),s*0.15,0.66,0.215);cil(b,0.02,0.02,0.1,R_,s*0.16,0.53,0.14);}
  q.userData.boca=k=>{bo.position.y=-k*0.09+0.02;};fundir(b);return q;
}
function voz3(n){return VOZ3[n]||(VOZ3[n]=n==='El Estoico'?hacerEstoico():n==='El Gurú'?hacerGuru():hacerCarrito());}
const tamVoz=n=>n==='El Estoico'?1+(S.marmol>=2)+(S.marmol>=4):n==='El Gurú'?1+(S.fake.prod>=150)+(S.fake.prod>=220):1+(S.cajas>=2)+(S.cajas>=4);

// capa que se dibuja encima de la escena: las voces cuando te hablan
const ENC={esc:new THREE.Scene(),cam:new THREE.PerspectiveCamera(28,1,0.1,60),usa:false};
cielo(ENC.esc,'#ffffff','#8a7f8c',1.5);{const l=new THREE.DirectionalLight('#fff4e0',2.4);l.position.set(2,3,4);ENC.esc.add(l);}
// coloca un objeto de la capa en píxeles de pantalla
function enPantalla(o,px,py,tam){const D=10,hh=Math.tan(14*DEG)*D;o.position.set((px/V.w*2-1)*hh*V.w/V.h,-(py/V.h*2-1)*hh,0);o.scale.setScalar(tam/V.h*2*hh);}
function vozEncima(n,t){
  const o=voz3(n);if(o.parent!==ENC.esc)ENC.esc.add(o);o.visible=true;ENC.usa=true;
  const libre=V.h-V.panel,k=[0.3,0.42,0.56][clamp(tamVoz(n)-1,0,2)],tam=Math.min(libre*k,V.w*0.42),b=reduceMotion?0:Math.sin(t*2.4+n.length)*libre*0.012;
  const iz=n==='El Gurú'&&V.w/V.h>1.2,px=iz?V.w*0.03+tam*0.55:V.w-V.w*0.03-tam*0.55,py=n==='El Carrito'?libre-tam*0.35:Math.max(62,V.tope)+tam*1.04;
  enPantalla(o,px,py+b,tam);o.rotation.set(0.05,(iz?0.35:-0.35)+(reduceMotion?0:Math.sin(t*0.9)*0.12),reduceMotion?0:Math.sin(t*1.3)*0.04);
  const h=escribiendo||!!(JUEGO&&JUEGO.evento&&T_now<JUEGO.evento.t0+1.6);o.userData.boca(h?Math.max(0,Math.sin(t*19)):0);
  if(o.userData.grietas)o.userData.grietas.visible=S.marmol>=3;
}

// ---------- retratos de quien habla ----------
const RET={esc:new THREE.Scene(),cam:new THREE.PerspectiveCamera(24,1,0.05,20),n:null,p:{},ctx:null,t:0};
cielo(RET.esc,'#fff2e0','#6a5a6a',1.25);{const l=new THREE.DirectionalLight('#fff0d8',2.6);l.position.set(1.2,2.2,2.6);RET.esc.add(l);const r=new THREE.DirectionalLight('#8fb8ff',1.4);r.position.set(-2,1.5,-1.5);RET.esc.add(r);}
const CARA_P={'Mamá':['mama','#6b3f33'],'Beto':['beto','#5a4718'],'Sofía':['sofia','#1f4a46'],'Doña Lupe':['lupe','#4a3558'],'Doctor':['doc','#34474f']};
const TIENE_CARA=new Set(Object.keys(CARA_P).concat(['Jefe','Trabajo','El Estoico','El Gurú','El Carrito']));
// el jefe y el trabajo solo existen en pantallas: siguen siendo de pixeles
function caraPixel(q,t,habla){
  if(q==='Jefe'){
    R(0,0,32,32,'#1d2a20');R(4,3,24,24,'#dcb48a');R(4,3,24,3,'#3a2a20');R(4,6,2,5,'#3a2a20');R(26,6,2,5,'#3a2a20');
    P(10,11,'#111111');P(21,11,'#111111');R(9,9,4,1,'#3a2a20');R(19,9,4,1,'#3a2a20');
    const k=habla?1+(((Math.sin(t*16)+1)*1.5)|0):1;R(7,17,18,3+k,'#5a1616');
    for(let i=0;i<9;i++){R(7+i*2,17,1,2,'#f6f3ea');R(7+i*2,18+k,1,2,'#f6f3ea');}
    R(0,28,32,4,'#0f1116');g.globalAlpha=0.2;for(let y=0;y<32;y+=2)R(0,y,32,1,'#000000');g.globalAlpha=1;
  }else{
    R(0,0,32,32,'#20242e');R(4,5,24,17,'#0f1116');R(5,6,22,15,'#9aa3b4');R(9,9,14,9,'#f4f4f0');
    for(let i=0;i<7;i++){P(9+i,9+Math.floor(i*0.6),'#9aa3b4');P(22-i,9+Math.floor(i*0.6),'#9aa3b4');}
    R(14,22,4,3,'#0f1116');R(10,25,12,2,'#0f1116');
    R(22,3,7,7,((t*3)|0)%2?'#e0473a':'#b0302a');P(25,4,'#ffffff');P(25,5,'#ffffff');P(25,6,'#ffffff');P(25,8,'#ffffff');
  }
}
function pintarRetrato(q,t,dt,habla){
  RET.t-=dt;if(RET.t>0&&RET.n===q)return;const paso=RET.n===q?1/24:0.05;RET.t=1/24;
  const x=RET.ctx||(RET.ctx=$('cara').getContext('2d'));
  if(q==='Jefe'||q==='Trabajo'){RET.n=q;g=x;x.save();x.imageSmoothingEnabled=false;x.scale(6,6);caraPixel(q,t,habla);x.restore();return;}
  for(const k in RET.p)RET.p[k].visible=false;
  let o=RET.p[q];
  if(CARA_P[q]){
    if(!o){const a=new Persona({mama:MAMA_O,beto:BETO_O,sofia:SOFIA_O,lupe:LUPE_O,doc:DOC_O}[CARA_P[q][0]]);a.g.scale.setScalar(1);a.poner(RET.esc,0,0,0,0,'pie');o=RET.p[q]=a.g;o.userData.persona=a;}
    const a=o.userData.persona;a.e={habla};a.mover(paso,t);a.g.rotation.y=-0.28+Math.sin(t*0.8)*0.06;
    RET.esc.background=new THREE.Color(CARA_P[q][1]);RET.cam.position.set(0,1.56,1.62);RET.cam.lookAt(0,1.5,0);
  }else{
    if(!o){o=RET.p[q]=q==='El Estoico'?hacerEstoico():q==='El Gurú'?hacerGuru():hacerCarrito();RET.esc.add(o);if(o.userData.grietas)o.userData.grietas.visible=false;}
    o.rotation.y=-0.25+Math.sin(t*0.9)*0.1;o.userData.boca(habla?Math.max(0,Math.sin(t*19)):0);if(o.userData.grietas)o.userData.grietas.visible=S.marmol>=3;
    RET.esc.background=new THREE.Color({'El Estoico':'#2a2622','El Gurú':'#4a3510','El Carrito':'#4a1230'}[q]);RET.cam.position.set(0,0.5,q==='El Carrito'?3.1:2.3);RET.cam.lookAt(0,q==='El Carrito'?0.32:0.46,0);
  }
  o.visible=true;RET.n=q;
  const de=U.desat.value;U.desat.value=0;
  ren.setRenderTarget(POST.ret);ren.render(RET.esc,RET.cam);
  const u=mFinal.uniforms,g0=[u.uMix.value,u.uExpo.value,u.uBloom.value,u.uVin.value,u.uRojo.value,u.uGli.value,u.uReb.value,u.uLuz.value,u.uGrano.value];
  u.uMix.value=1;u.uExpo.value=1;u.uBloom.value=0;u.uVin.value=0.2;u.uRojo.value=u.uGli.value=u.uReb.value=u.uLuz.value=0;u.uGrano.value=0;u.uTinte.value.setRGB(1,1,1);u.tA.value=POST.ret.texture;
  const lado=Math.min(192,V.h*0.9),pr=ren.getPixelRatio();
  ren.setRenderTarget(null);ren.setViewport(0,0,lado,lado);ren.setScissor(0,0,lado,lado);ren.setScissorTest(true);mallaQ.material=mFinal;ren.render(escQ,camQ);ren.setScissorTest(false);ren.setViewport(0,0,V.w,V.h);
  x.imageSmoothingEnabled=true;x.drawImage(cvGL,0,cvGL.height-Math.floor(lado*pr),Math.floor(lado*pr),Math.floor(lado*pr),0,0,192,192);
  [u.uMix.value,u.uExpo.value,u.uBloom.value,u.uVin.value,u.uRojo.value,u.uGli.value,u.uReb.value,u.uLuz.value,u.uGrano.value]=g0;U.desat.value=de;
}
