/* Teixnematli: nave «Gato robot» para el palacio 3D (objeto premium).
   Modelo hecho por código a partir de las láminas de René (frente, lado, arriba y atrás).
   La nave mira hacia -Z. Cada pieza móvil (cabeza, orejas, patas, turbinas y cola) es un nodo aparte;
   lo demás se une por material para que el celular dibuje pocas piezas. */
(function(){
'use strict';
var EV=null;
function crear(h){
  var T=window.THREE,V=function(x,y,z){return new T.Vector3(x,y,z);},g=new T.Group();

  /* ---------- materiales ---------- */
  function env(){if(EV)return EV;var c=document.createElement('canvas');c.width=256;c.height=128;var x=c.getContext('2d'),l=x.createLinearGradient(0,0,0,128);
    l.addColorStop(0,'#c9d2e6');l.addColorStop(.28,'#8490ac');l.addColorStop(.47,'#545c78');l.addColorStop(.53,'#2a2c42');l.addColorStop(.75,'#2b2348');l.addColorStop(1,'#0b0b16');x.fillStyle=l;x.fillRect(0,0,256,128);
    [[58,24,'rgba(255,255,255,.95)',26],[176,30,'rgba(200,225,255,.8)',30],[120,64,'rgba(120,225,240,.35)',26],[222,74,'rgba(190,120,255,.55)',34],[20,82,'rgba(255,190,120,.35)',26]].forEach(function(b){var r=x.createRadialGradient(b[0],b[1],0,b[0],b[1],b[3]);r.addColorStop(0,b[2]);r.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=r;x.fillRect(0,0,256,128);});
    var t=h.cTex(c);t.mapping=T.EquirectangularReflectionMapping;return EV=t;}
  var ev=env(),std=function(c,m,r,e,o){return new T.MeshStandardMaterial(Object.assign({color:c,metalness:m,roughness:r,envMap:ev,envMapIntensity:e},o||{}));},
    luz=function(e,k){return new T.MeshStandardMaterial({color:0x08060c,emissive:e,emissiveIntensity:k,metalness:0,roughness:.5});};
  var M={acero:std(0x7c839b,.7,.45,.6,{side:T.DoubleSide}),claro:std(0x989eb4,.68,.42,.62,{side:T.DoubleSide}),medio:std(0x555a70,.74,.44,.6,{side:T.DoubleSide}),
    oscuro:std(0x14151f,.6,.55,.35,{side:T.DoubleSide}),bronce:std(0xa87a44,.78,.38,.7,{side:T.DoubleSide}),
    violeta:luz(0xa44dff,1),lila:luz(0x8d7dff,.85),ambar:luz(0xff9d1e,.95),ojo:luz(0xff9a10,1),pupila:luz(0xffe07a,1),cian:luz(0x3fdcec,.9),nariz:std(0xb3705e,.2,.55,.3)};

  /* ---------- unir piezas por nodo y material ---------- */
  var nodos=[];
  function nodo(padre,x,y,z){var n=new T.Group();n.position.set(x||0,y||0,z||0);(padre||g).add(n);n._p=new Map();nodos.push(n);return n;}
  function pon(n,mat,geo,x,y,z,rx,ry,rz,sx,sy,sz){var m=new T.Matrix4().compose(V(x||0,y||0,z||0),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)),V(sx==null?1:sx,sy==null?1:sy,sz==null?1:sz));
    var q=geo.index?geo.toNonIndexed():geo.clone();q.applyMatrix4(m);if(m.determinant()<0){var p=q.attributes.position,nn=q.attributes.normal;for(var i=0;i<p.count;i+=3){[p,nn].forEach(function(a){var X=a.getX(i),Y=a.getY(i),Z=a.getZ(i);a.setXYZ(i,a.getX(i+1),a.getY(i+1),a.getZ(i+1));a.setXYZ(i+1,X,Y,Z);});}}
    if(!n._p.has(mat))n._p.set(mat,[]);n._p.get(mat).push(q);}
  function cierra(){nodos.forEach(function(n){n._p.forEach(function(l,mat){var c=0;l.forEach(function(q){c+=q.attributes.position.count;});var P=new Float32Array(c*3),N=new Float32Array(c*3),o=0;
      l.forEach(function(q){P.set(q.attributes.position.array,o);N.set(q.attributes.normal.array,o);o+=q.attributes.position.array.length;q.dispose();});
      var b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(P,3));b.setAttribute('normal',new T.BufferAttribute(N,3));n.add(new T.Mesh(b,mat));});n._p=null;});}

  /* ---------- formas ---------- */
  var ESF=new T.SphereGeometry(1,24,18),ESFc=new T.SphereGeometry(1,12,9);
  function cil(a,b,l,s,ab){return new T.CylinderGeometry(a,b,l,s||20,1,!!ab);}
  function aro(R,r,s){return new T.TorusGeometry(R,r,7,s||28);}
  function caja(x,y,z){return new T.BoxGeometry(x,y,z);}
  /* tubo de sección elíptica por una ruta: puntos [x,y,z,ancho,alto] */
  function tubo(pts,N,K){N=N||20;K=K||16;var cv=new T.CatmullRomCurve3(pts.map(function(p){return V(p[0],p[1],p[2]);})),pos=[],idx=[],P=V(),D=V(),S=V(),U=V();
    function rad(t,k){var f=t*(pts.length-1),i=Math.min(pts.length-2,Math.floor(f)),u=f-i;u=u*u*(3-2*u);return pts[i][k]*(1-u)+pts[i+1][k]*u;}
    for(var i=0;i<=N;i++){var t=i/N;cv.getPoint(t,P);cv.getTangent(t,D);S.set(0,1,0).cross(D);if(S.lengthSq()<1e-3)S.set(1,0,0);S.normalize();U.crossVectors(D,S).normalize();var a=rad(t,3),b=rad(t,4);
      for(var j=0;j<K;j++){var w=j/K*Math.PI*2,cx=Math.cos(w)*a,cy=Math.sin(w)*b;pos.push(P.x+S.x*cx+U.x*cy,P.y+S.y*cx+U.y*cy,P.z+S.z*cx+U.z*cy);}}
    for(i=0;i<N;i++)for(j=0;j<K;j++){var A=i*K+j,B=i*K+(j+1)%K;idx.push(A,A+K,B,B,A+K,B+K);}
    [0,N].forEach(function(e){cv.getPoint(e/N,P);var c=pos.length/3;pos.push(P.x,P.y,P.z);for(j=0;j<K;j++){var A=e*K+j,B=e*K+(j+1)%K;e?idx.push(c,B,A):idx.push(c,A,B);}});
    var q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setIndex(idx);q.computeVertexNormals();return q;}
  /* placa curva encimada (lomo y cuello): arco elíptico con el borde delantero levantado */
  function placa(z0,z1,y0,y1,rx0,ry0,rx1,ry1,arco,gr){var K=22,pos=[],idx=[],a0=Math.PI/2-arco/2;gr=gr||.045;
    [[z0+.02,y0,rx0-.02,ry0-.02],[z0,y0,rx0+gr*.7,ry0+gr*.7],[z0+.035,y0,rx0+gr,ry0+gr],[z1,y1,rx1+gr*.25,ry1+gr*.25],[z1+.005,y1,rx1-.03,ry1-.03]].forEach(function(r){for(var j=0;j<=K;j++){var w=a0+arco*j/K;pos.push(Math.cos(w)*r[2],r[1]+Math.sin(w)*r[3],r[0]);}});
    var W=K+1,P2=[];for(var i=0;i<4;i++){var b=P2.length/3;P2.push.apply(P2,pos.slice(i*W*3,(i+2)*W*3));for(var j=0;j<K;j++){var A=b+j,B=A+1,C=A+W,D=C+1;idx.push(A,C,B,B,C,D);}}
    var q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(P2,3));q.setIndex(idx);q.computeVertexNormals();return q;}
  function prisma(pts,alto,bisel){var s=new T.Shape();pts.forEach(function(p,i){i?s.lineTo(p[0],p[1]):s.moveTo(p[0],p[1]);});s.closePath();var q=new T.ExtrudeGeometry(s,{depth:alto,bevelEnabled:true,bevelThickness:bisel||.012,bevelSize:bisel||.012,bevelSegments:1,curveSegments:4});q.translate(0,0,-alto/2);return q;}

  /* ---------- cabeza ---------- */
  var cab=nodo(g,0,.12,-1.5);
  /* superficie esculpida: entra un punto de la esfera unidad, sale el punto de la cara */
  function piel(x,y,z,o){var s=o||0,X=x*.485,Y=y*(y>0?.5:.46),Z=z*.45;
    X*=1+.13*Math.exp(-Math.pow((y+.25)/.36,2))*(z<.2?1:.55);                       /* cachetes */
    if(y>.45)Y-=(y-.45)*.09;if(y<-.55)X*=1-(-.55-y)*.45;                              /* coronilla y barbilla */
    if(z<0){var m=Math.exp(-(Math.pow(x/.36,2)+Math.pow((y+.4)/.3,2)));Z-=.12*m;       /* hocico */
      var t=Math.exp(-(Math.pow(x/.13,2)+Math.pow((y+.02)/.42,2)));Z-=.045*t;          /* tabique */
      var e=Math.exp(-(Math.pow((Math.abs(x)-.5)/.24,2)+Math.pow((y-.0)/.2,2)));Z+=.045*e;}   /* cuencas */
    if(s){var l=Math.sqrt(x*x+y*y+z*z)||1;X+=x/l*s;Y+=y/l*s;Z+=z/l*s;}return [X,Y,Z];}
  var hg=new T.SphereGeometry(1,56,42),hp=hg.attributes.position;for(var i=0;i<hp.count;i++){var q=piel(hp.getX(i),hp.getY(i),hp.getZ(i));hp.setXYZ(i,q[0],q[1],q[2]);}hg.computeVertexNormals();
  pon(cab,M.acero,hg);
  /* calcomanía pegada a la cara: polígono en el plano frontal (x,y de la esfera unidad) */
  function calco(p,o,detras){var c=[0,0],R=5,pos=[],idx=[],n=p.length;p.forEach(function(q){c[0]+=q[0]/n;c[1]+=q[1]/n;});
    function at(x,y){var r=x*x+y*y,z=-Math.sqrt(Math.max(.02,1-r));return piel(x,y,detras?-z:z,o);}
    pos.push.apply(pos,at(c[0],c[1]));for(var k=1;k<=R;k++)p.forEach(function(q){pos.push.apply(pos,at(c[0]+(q[0]-c[0])*k/R,c[1]+(q[1]-c[1])*k/R));});
    for(var j=0;j<n;j++){idx.push(0,1+j,1+(j+1)%n);for(k=0;k<R-1;k++){var A=1+k*n+j,B=1+k*n+(j+1)%n;idx.push(A,A+n,B,B,A+n,B+n);}}
    var q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));q.setIndex(idx);q.computeVertexNormals();var nn=q.attributes.normal;if(nn.getZ(0)*(detras?-1:1)>0){var ix=q.index.array;for(j=0;j<ix.length;j+=3){var s=ix[j];ix[j]=ix[j+1];ix[j+1]=s;}q.computeVertexNormals();}return q;}
  function suave(p,n){var c=new T.CatmullRomCurve3(p.map(function(q){return V(q[0],q[1],0);}),true,'catmullrom',.35);return c.getPoints(n||28).slice(0,-1).map(function(q){return [q.x,q.y];});}
  function esc2(p,k,dx,dy){var c=[0,0];p.forEach(function(q){c[0]+=q[0]/p.length;c[1]+=q[1]/p.length;});return p.map(function(q){return [c[0]+(q[0]-c[0])*k+(dx||0),c[1]+(q[1]-c[1])*k+(dy||0)];});}
  function esp(p,s){return p.map(function(q){return [q[0]*s,q[1]];});}
  var ojos=nodo(cab,0,0,0),ojoP=suave([[.2,-.16],[.3,.0],[.47,.1],[.71,.15],[.67,-.01],[.55,-.13],[.38,-.19]],32);
  [-1,1].forEach(function(s){
    pon(cab,M.oscuro,calco(esp(esc2(ojoP,1.26),s),.008));
    pon(ojos,M.ojo,calco(esp(ojoP,s),.018));
    pon(ojos,M.pupila,calco(esp(esc2(ojoP,.5,-.01,-.01),s),.026));
    /* placas de la cara */
    pon(cab,M.claro,calco(esp([[.1,.26],[.3,.3],[.62,.42],[.5,.66],[.24,.74],[.2,.5]],s),.012));
    pon(cab,M.medio,calco(esp([[.84,.06],[.93,.02],[.94,-.18],[.84,-.34],[.78,-.2]],s),.014));
    pon(cab,M.cian,calco(esp([[.87,-.02],[.905,-.03],[.885,-.2],[.85,-.2]],s),.022));
    pon(cab,M.claro,calco(esp(suave([[.02,-.3],[.2,-.33],[.3,-.45],[.22,-.6],[.05,-.6],[.015,-.45]],22),s),.02));
    pon(cab,M.violeta,calco(esp([[.52,.5],[.545,.5],[.6,.62],[.575,.62]],s),.02));
    /* bigotes */
    for(var b=0;b<3;b++){var by=-.4-b*.07,p0=piel(.3*s,by,-Math.sqrt(1-.09-by*by),.01),L=.36-.03*b,w=cil(.0035,.007,L,5);w.translate(0,L/2,0);pon(cab,M.claro,w,p0[0],p0[1],p0[2],-.18,0,s*(-Math.PI/2-.02-b*.17+.12));}
  });
  pon(cab,M.medio,calco([[-.16,.3],[.16,.3],[.19,.5],[.13,.72],[-.13,.72],[-.19,.5]],.02));      /* placa de la frente */
  pon(cab,M.claro,calco([[-.09,.36],[.09,.36],[.12,.5],[.08,.63],[-.08,.63],[-.12,.5]],.032));
  pon(cab,M.nariz,calco(suave([[-.1,-.2],[0,-.18],[.1,-.2],[.05,-.3],[0,-.33],[-.05,-.3]],20),.036));
  [-1,1].forEach(function(s){pon(cab,M.oscuro,calco(esp([[.0,-.45],[.07,-.5],[.18,-.48],[.18,-.5],[.07,-.53],[.0,-.49]],s),.03));});   /* boca */
  pon(cab,M.medio,ESF,0,-.365,-.27,0,0,0,.21,.08,.19);                                           /* mandíbula */
  /* nuca segmentada */
  for(i=0;i<4;i++)pon(cab,i%2?M.medio:M.acero,placa(.1+i*.09,.21+i*.09,-.01,-.01,.485-i*.04,.47-i*.045,.45-i*.045,.43-i*.05,Math.PI*1.25,.022));
  /* orejas */
  var orejas=[-1,1].map(function(s){var o=nodo(cab,s*.285,.33,.04);o.rotation.set(-.08,s*-.28,s*-.3);
    var c=cil(.012,.205,.42,22);pon(o,M.acero,c,0,.17,0,0,0,0,1,1,.62);pon(o,M.oscuro,cil(.008,.15,.36,18),0,.145,-.038,0,0,0,1,1,.62);pon(o,M.bronce,cil(.006,.085,.2,14),0,.07,-.075,0,0,0,1,1,.55);return o;});

  /* ---------- cuerpo ---------- */
  var cue=nodo(g,0,0,0);
  pon(cue,M.oscuro,tubo([[0,.14,-1.3,.26,.26],[0,.12,-.8,.4,.38],[0,.12,-.2,.34,.36],[0,.16,.4,.3,.33],[0,.2,1.0,.36,.36],[0,.2,1.5,.28,.28]],34,22));
  pon(cue,M.acero,tubo([[0,-.04,-1.12,.2,.18],[0,-.12,-.75,.44,.34],[0,-.13,-.3,.36,.3],[0,-.08,.2,.26,.24],[0,.0,.7,.24,.22]],28,22));   /* pecho y vientre */
  for(i=0;i<3;i++)pon(cue,i%2?M.medio:M.claro,placa(-1.28+i*.12,-1.13+i*.12,.16,.17,.3+i*.03,.3+i*.03,.3+i*.035,.31+i*.03,Math.PI*1.3,.035));   /* cuello */
  var nv=9;for(i=0;i<nv;i++){var t=i/(nv-1),z=-.92+t*1.95,rx=.43-.1*Math.sin(t*Math.PI)-.02*t,ry=.46+.02*Math.sin(t*Math.PI);
    pon(cue,i%2?M.acero:M.claro,placa(z,z+.25,.16+.05*t,.16+.05*t,rx,ry,rx-.035,ry-.035,Math.PI*(i<2||i>6?1.02:.78),.05));
    if(i>0&&i<nv-1)pon(cue,M.violeta,caja(.1,.03,.035),0,.16+.05*t+ry+.028,z-.012);
    pon(cue,M.medio,caja(.15,.07,.15),0,.16+.05*t+ry+.02,z+.1,-.12);}
  /* costillas y tubos de luz */
  for(i=0;i<5;i++){z=-.28+i*.22;[-1,1].forEach(function(s){
      pon(cue,M.acero,tubo([[s*.3,.4,z-.02,.045,.05],[s*.41,.18,z+.05,.05,.055],[s*.37,-.08,z+.1,.045,.05],[s*.22,-.22,z+.12,.03,.03]],14,8));
      pon(cue,M.violeta,tubo([[s*.27,.36,z+.09,.026,.026],[s*.38,.17,z+.15,.028,.028],[s*.33,-.06,z+.2,.024,.024]],12,7));});}
  /* hombros y grupa */
  [-1,1].forEach(function(s){
    pon(cue,M.acero,ESF,s*.4,.06,-.68,0,0,s*.12,.24,.37,.36);pon(cue,M.claro,placa(-.2,.2,0,0,.2,.33,.17,.29,Math.PI*.8,.03),s*.43,.06,-.72,0,0,s*-.5);
    pon(cue,M.acero,ESF,s*.36,.12,1.18,0,0,0,.27,.43,.48);pon(cue,M.medio,ESF,s*.42,.3,1.02,.25,0,s*-.35,.17,.2,.34);
    pon(cue,M.ambar,caja(.07,.17,.02),s*.37,.2,1.655,-.28);pon(cue,M.oscuro,caja(.11,.21,.02),s*.37,.2,1.645,-.28);});
  pon(cue,M.acero,ESF,0,.22,1.28,0,0,0,.33,.37,.4);
  pon(cue,M.cian,prisma([[-.1,.05],[.1,.05],[.065,-.07],[-.065,-.07]],.02),0,.5,1.6,-.75);pon(cue,M.oscuro,prisma([[-.14,.08],[.14,.08],[.09,-.1],[-.09,-.1]],.02),0,.495,1.585,-.75);
  /* motores bajo la cola */
  [-1,1].forEach(function(s){pon(cue,M.medio,cil(.13,.1,.2,20),s*.14,.0,1.6,Math.PI/2);pon(cue,M.violeta,cil(.095,.095,.02,20),s*.14,.0,1.7,Math.PI/2);pon(cue,M.bronce,aro(.115,.018,22),s*.14,.0,1.7);});

  /* ---------- patas delanteras con ala ---------- */
  function garra(n,x,y,z,k){pon(n,M.claro,ESF,x,y,z,0,0,0,.155*k,.105*k,.2*k);for(var j=0;j<4;j++){var dx=(j-1.5)*.078*k,dz=-.15*k+(Math.abs(j-1.5)>1?.035:0);pon(n,M.acero,ESFc,x+dx,y-.02,z+dz,0,0,0,.05*k,.066*k,.085*k);pon(n,M.oscuro,cil(.002,.015*k,.06*k,6),x+dx,y-.05*k,z+dz-.08*k,-Math.PI/2-.5);}}
  var brazos=[-1,1].map(function(s){var n=nodo(g,s*.56,-.04,-.7),c=nodo(n,s*.12,-.5,-.24);
    pon(n,M.oscuro,cil(.15,.15,.14,22),s*.08,0,0,0,0,Math.PI/2);pon(n,M.bronce,aro(.15,.026),s*.15,0,0,0,Math.PI/2);pon(n,M.violeta,cil(.085,.085,.02,22),s*.16,0,0,0,0,Math.PI/2);pon(n,M.medio,aro(.055,.016,18),s*.172,0,0,0,Math.PI/2);
    pon(n,M.acero,tubo([[s*.06,-.04,.04,.13,.16],[s*.1,-.25,-.08,.125,.155],[s*.12,-.46,-.2,.08,.1]],14,14));
    pon(n,M.claro,tubo([[s*.14,-.1,-.04,.07,.09],[s*.175,-.26,-.12,.065,.1],[s*.17,-.4,-.18,.03,.05]],10,10));
    pon(c,M.bronce,cil(.085,.085,.21,20),0,0,0,0,0,Math.PI/2);pon(c,M.oscuro,cil(.05,.05,.23,14),0,0,0,0,0,Math.PI/2);
    pon(c,M.acero,tubo([[0,-.02,-.04,.09,.09],[0,-.07,-.3,.15,.13],[0,-.14,-.66,.125,.115],[0,-.17,-.86,.09,.08]],18,16));
    pon(c,M.claro,placa(-.75,-.2,-.12,-.05,.12,.115,.155,.14,Math.PI*.7,.02));pon(c,M.cian,caja(.025,.012,.16),s*-.07,.07,-.42,-.1);
    pon(c,M.oscuro,cil(.085,.085,.1,16),0,-.18,-.9,Math.PI/2);pon(c,M.bronce,aro(.09,.016,20),0,-.18,-.87);
    garra(c,0,-.2,-1.1,1);
    /* ala-cuchilla */
    var w=[[.1,-.74],[.18,-.72],[1.02,.22],[1.06,.42],[.94,.36],[.1,-.1]].map(function(p){return [p[0]*s,-p[1]];});pon(c,M.acero,prisma(w,.03,.014),0,-.08,0,-Math.PI/2,0,0);
    pon(c,M.bronce,prisma([[.9,.1],[1.03,.23],[1.07,.43],[.94,.37],[.84,.29]].map(function(p){return [p[0]*s,-p[1]];}),.045,.012),0,-.08,0,-Math.PI/2);
    pon(c,M.medio,prisma([[.17,-.56],[.75,.1],[.7,.16],[.17,-.26]].map(function(p){return [p[0]*s,-p[1]];}),.055,.008),0,-.08,0,-Math.PI/2);
    pon(c,M.violeta,caja(.022,.012,.46),s*.5,-.05,-.22,0,s*.82);
    n._c=c;n._s=s;return n;});

  /* ---------- turbinas de la cadera ---------- */
  var anillos=[];
  [-1,1].forEach(function(s){
    for(var j=0;j<4;j++)pon(cue,j%2?M.bronce:M.oscuro,cil(.25-j*.035,.27-j*.035,.07,26),s*(.6+j*.07),.06,1.24,0,0,s*-Math.PI/2);
    pon(cue,M.medio,cil(.05,.05,.5,12),s*1.0,.06,1.24,0,0,Math.PI/2);
    [[.93,.36,.085,1],[1.2,.21,.05,-1]].forEach(function(r){var n=nodo(g,s*r[0],.06,1.24);n.rotation.y=s*Math.PI/2;
      pon(n,M.acero,aro(r[1],r[2],36),0,0,0,0,0,0,1,1,1.15);pon(n,M.bronce,aro(r[1]+r[2]*.75,r[2]*.32,36),0,0,r[2]*.62);pon(n,M.bronce,aro(r[1]+r[2]*.75,r[2]*.32,36),0,0,-r[2]*.62);
      pon(n,M.lila,cil(r[1]*.86,r[1]*.86,.02,32),0,0,0,Math.PI/2);pon(n,M.violeta,aro(r[1]*.62,r[1]*.07,28),0,0,.02);pon(n,M.violeta,aro(r[1]*.62,r[1]*.07,28),0,0,-.02);
      for(var k=0;k<6;k++)pon(n,M.medio,caja(r[1]*.85,r[1]*.12,.05),Math.cos(k*Math.PI/3)*r[1]*.45,Math.sin(k*Math.PI/3)*r[1]*.45,0,0,0,k*Math.PI/3);
      pon(n,M.oscuro,cil(r[1]*.26,r[1]*.26,.09,18),0,0,0,Math.PI/2);pon(n,M.lila,ESFc,0,0,.045,0,0,0,r[1]*.14,r[1]*.14,.03);pon(n,M.lila,ESFc,0,0,-.045,0,0,0,r[1]*.14,r[1]*.14,.03);
      for(k=0;k<4;k++)pon(n,M.cian,caja(.05,.012,r[2]*1.2),Math.cos(k*Math.PI/2+.4)*(r[1]+r[2]),Math.sin(k*Math.PI/2+.4)*(r[1]+r[2]),0,0,0,k*Math.PI/2+.4+Math.PI/2);
      n.userData.sp=r[3]*s*(r[3]>0?1.1:1.9);anillos.push(n);});});

  /* ---------- patas traseras ---------- */
  var patas=[-1,1].map(function(s){var n=nodo(g,s*.42,-.12,1.3),c=nodo(n,s*.03,-.32,.46);
    pon(n,M.acero,tubo([[0,.06,-.05,.17,.25],[s*.02,-.1,.18,.16,.2],[s*.03,-.28,.42,.09,.1]],16,16));pon(n,M.claro,tubo([[s*.1,.04,.04,.09,.17],[s*.12,-.1,.2,.085,.14],[s*.1,-.24,.36,.03,.05]],10,10));
    pon(c,M.bronce,cil(.085,.085,.22,18),0,0,0,0,0,Math.PI/2);pon(c,M.violeta,cil(.04,.04,.235,14),0,0,0,0,0,Math.PI/2);
    pon(c,M.acero,tubo([[0,-.03,.02,.085,.085],[0,-.2,.1,.1,.09],[0,-.4,.17,.07,.065]],12,14));pon(c,M.ambar,caja(.06,.14,.02),0,-.18,.195,.38);
    pon(c,M.bronce,cil(.065,.065,.18,16),0,-.43,.18,0,0,Math.PI/2);garra(c,0,-.55,.2,.82);
    n._c=c;n._s=s;return n;});

  /* ---------- cola articulada ---------- */
  var DIR=[-46,-42,-32,-18,-4,12,32,54,78,104,130,154,172],cola=[],pa=nodo(g,0,.34,1.52);
  pon(cue,M.medio,aro(.15,.04,22),0,.34,1.53,.75);
  for(i=0;i<DIR.length;i++){var r0=.145-.0055*i,r1=r0-.012,L=.235-.004*i,n=nodo(i?cola[i-1]:pa,0,0,i?.235-.004*(i-1):0);
    pon(n,M.oscuro,ESFc,0,0,0,0,0,0,r0*.82,r0*.82,r0*.82);pon(n,M.acero,cil(r1,r0,L*.8,18),0,0,L*.55,Math.PI/2);pon(n,M.acero,aro(r0*.97,.014,18),0,0,L*.17);
    if(i===DIR.length-1)pon(n,M.acero,ESF,0,0,L*.95,0,0,0,r1,r1,r1*1.25);
    cola.push(n);}
  cierra();

  /* ---------- luces suaves ---------- */
  function brillo(p,col,x,y,z,sc,op){var s=new T.Sprite(new T.SpriteMaterial({map:h.glow(),color:col,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:op}));s.position.set(x,y,z);s.scale.setScalar(sc);p.add(s);return s;}
  var bo=[-1,1].map(function(s){return brillo(cab,0xff8a10,s*.22,.0,-.44,.5,.3);});
  var fl=[brillo(g,0xa77bff,-.14,0,1.92,.6,.9),brillo(g,0xa77bff,.14,0,1.92,.6,.9),brillo(g,0x7fb4ff,0,.0,1.86,.8,.5)];
  [-1,1].forEach(function(s){brillo(g,0x8f7bff,s*1.05,.06,1.24,.95,.35);});

  /* ---------- movimiento ---------- */
  var est=0,giro=0,vol=0,paso=0,par=2500,fue=0;
  g.userData.rings=anillos;g.userData.flame=fl;
  g.userData.tick=function(t,dt,o){
    var v=Math.max(0,Math.min(1,o.speed/45)),q=o.quieto?0:1,k=Math.min(1,dt*4);est+=(v-est)*Math.min(1,dt*2.2);giro+=(o.turn-giro)*k;vol+=(o.climb-vol)*k;paso+=dt*(1.6+est*9);if(o.fire)fue=1;fue=Math.max(0,fue-dt*5);
    cab.rotation.set(vol*.22+Math.sin(t/900)*.025*q,-giro*.34,giro*-.1);
    orejas.forEach(function(e,j){var s=j?1:-1,tic=q*Math.max(0,Math.sin(t/610+j*2)-.97)*7;e.rotation.set(-.08+est*.5+tic*.25,s*-.28,s*(-.3-tic*.35));});
    brazos.forEach(function(b){var c=Math.sin(paso+b._s*.35);b.rotation.x=c*.16*est*q+.05*(1-est);b.rotation.z=b._s*giro*b._s*.12;b._c.rotation.x=-c*.14*est*q-.06*(1-est);});
    patas.forEach(function(b){var c=Math.sin(paso+2.2+b._s*.35);b.rotation.x=c*.24*est*q-.12*est;b._c.rotation.x=-c*.3*est*q-.35*est;});
    /* la cola se enrosca al flotar y se estira al acelerar */
    for(var i=0;i<cola.length;i++){var a=DIR[i]-(i?DIR[i-1]:0),f=1-est*.72;cola[i].rotation.x=-a*Math.PI/180*(i?f:1-est*.55)+Math.sin(t/820-i*.5)*.035*q;cola[i].rotation.y=q*Math.sin(t/(760-est*380)-i*.42)*(.055+.03*est)+giro*.07;}
    /* parpadeo y brillo de los ojos */
    if(t>par)par=t+2600+Math.random()*3800;var ab=(q&&par-t<130)?.12:1;ojos.scale.y+=(ab-ojos.scale.y)*Math.min(1,dt*30);ojos.position.y=(1-ojos.scale.y)*-.005;
    M.ojo.emissiveIntensity=1+fue*.9+q*Math.sin(t/500)*.06;bo.forEach(function(b){b.material.opacity=(.28+fue*.6)*ojos.scale.y;b.scale.setScalar(.5+fue*.45);});
    M.violeta.emissiveIntensity=.92+est*.35+q*Math.sin(t/330)*.1;M.lila.emissiveIntensity=.8+est*.35;
  };
  g.userData.mats=M;g.scale.setScalar(.38);return g;
}
window.TXNaves={nave_gato:{id:'nave_gato',n:'Gato robot',d:'Cola que se enrosca, turbinas en la cadera y ojos que disparan.',img:'naves/gato.webp',crear:crear,disparo:{color:0xffb13a,x:.1,y:.02}}};
})();
