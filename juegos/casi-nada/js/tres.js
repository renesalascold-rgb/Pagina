// ============ CASI NADA 3D · render: materiales, piezas, luz, cámara y postproceso ============
const DEG=Math.PI/180,PI=Math.PI,V3=THREE.Vector3;
const cvGL=$('gl');
const tactil=matchMedia('(pointer:coarse)').matches;
const BAJO=!!window.__BAJO||(navigator.deviceMemory||8)<=3||(tactil&&(navigator.hardwareConcurrency||8)<=4);
let ren=null;
try{ren=new THREE.WebGLRenderer({canvas:cvGL,antialias:false,alpha:false,stencil:false,powerPreference:'high-performance'});}catch(e){ren=null;}
const Q={pr:Math.min(window.devicePixelRatio||1,BAJO?1:1.75),escala:1,bloom:true,sombra:BAJO?1024:2048,ms:16,malos:0,buenos:0};
if(ren){ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFShadowMap;ren.toneMapping=THREE.NoToneMapping;ren.info.autoReset=false;}

// ---------- materiales ----------
// La desaturación vive en cada material: el mundo pierde color con el ruido,
// menos la gente que quieres, la publicidad y lo que compras (prot:true).
const U={desat:{value:0},t:{value:0},viento:{value:1},pecho:{value:0}};
const GLSL_RUIDO=`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
function parchar(m,o){
  const clave=[o.prot?1:0,o.rim||0,o.mar?1:0,o.viento||0,o.cerca?1:0].join('_');
  m.onBeforeCompile=s=>{
    s.uniforms.uDesat=U.desat;
    let f='uniform float uDesat;\n'+s.fragmentShader,v=s.vertexShader;
    if(!o.prot)f=f.replace('#include <fog_fragment>','#include <fog_fragment>\n{float l_=dot(gl_FragColor.rgb,vec3(.3,.59,.11));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(l_)*vec3(.96,.99,1.07),uDesat);}');
    if(o.rim)f=f.replace('#include <opaque_fragment>','{float fr_=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);outgoingLight+=fr_*'+o.rim.toFixed(2)+'*(diffuseColor.rgb*.7+.06);}\n#include <opaque_fragment>');
    // lo que estorba entre la cámara y el personaje se deshace en puntos
    if(o.cerca)f=f.replace('#include <map_fragment>','#include <map_fragment>\n{float dc_=length(vViewPosition);if(dc_<2.6){vec2 a_=floor(gl_FragCoord.xy*.5);float th_=fract(floor(mod(a_.x,4.))*.3125+floor(mod(a_.y,4.))*.4375+.05);if(th_>(dc_-1.1)/1.5)discard;}}');
    if(o.mar){
      s.uniforms.uMar=o.mar;
      v='varying vec3 vLoc;\n'+v.replace('#include <begin_vertex>','#include <begin_vertex>\nvLoc=position;');
      f='varying vec3 vLoc;uniform float uMar;\n'+GLSL_RUIDO+f.replace('#include <color_fragment>',`#include <color_fragment>
{float n_=vn(vLoc*9.+3.)*.62+vn(vLoc*24.+9.)*.38;float k_=smoothstep(.06,-.02,n_-uMar*1.12+.1);
 float ve_=smoothstep(.06,.0,abs(vn(vLoc*7.+20.)-.5))*.5+smoothstep(.03,.0,abs(vn(vLoc*17.+5.)-.5))*.3;
 vec3 ma_=mix(vec3(.80,.77,.70),vec3(.33,.31,.29),ve_);
 float bo_=smoothstep(.10,.03,abs(n_-uMar*1.12+.1))*step(.01,uMar)*(1.-step(.99,uMar));
 diffuseColor.rgb=mix(diffuseColor.rgb,ma_,k_);diffuseColor.rgb*=1.-bo_*.45;}`);
    }
    if(o.viento){
      s.uniforms.uT=U.t;s.uniforms.uV=U.viento;
      v='uniform float uT;uniform float uV;\n'+v.replace('#include <begin_vertex>',`#include <begin_vertex>
#ifdef USE_INSTANCING
 vec3 o_=instanceMatrix[3].xyz;
#else
 vec3 o_=vec3(0.);
#endif
 {float a_=${o.viento.toFixed(3)}*uV*max(0.,position.y);transformed.x+=sin(uT*1.1+o_.x*.35+o_.z*.22+position.y*.3)*a_;transformed.z+=cos(uT*.83+o_.x*.2-o_.z*.3)*a_*.7;}`);
    }
    s.vertexShader=v;s.fragmentShader=f;
  };
  m.customProgramCacheKey=()=>clave;
  return m;
}
function nuevoMat(c,o){
  o=o||{};
  const base={color:c,transparent:!!o.op||!!o.trans,opacity:o.op||1,side:o.doble?THREE.DoubleSide:THREE.FrontSide,map:o.map||null,vertexColors:!!o.vc,alphaTest:o.at||0,depthWrite:o.dw!==false};
  let m;
  if(o.luz){m=new THREE.MeshBasicMaterial(Object.assign(base,{fog:o.fog!==false}));m.color.multiplyScalar(o.luz);if(o.suma){m.blending=THREE.AdditiveBlending;m.transparent=true;m.depthWrite=false;}}
  else{
    Object.assign(base,{emissive:o.em||'#000000',emissiveIntensity:o.ei==null?1:o.ei,emissiveMap:o.emMap||null,flatShading:!!o.flat});
    m=(BAJO||o.mate)?new THREE.MeshLambertMaterial(base):new THREE.MeshStandardMaterial(Object.assign(base,{roughness:o.r==null?0.82:o.r,metalness:o.met||0}));
  }
  return parchar(m,o.luz?{prot:o.prot}:o);
}
const MATS=new Map();
function mat(c,o){
  if(typeof c!=='string')return c;
  if(o&&(o.map||o.emMap||o.mar))return nuevoMat(c,o);
  const k=c+JSON.stringify(o||0);let m=MATS.get(k);if(!m)MATS.set(k,m=nuevoMat(c,o));return m;
}

// ---------- piezas ----------
const GEO=new Map();
function geo(k,fn){let r=GEO.get(k);if(!r)GEO.set(k,r=fn());return r;}
function poner(p,m,x,y,z,o){
  m.position.set(x||0,y||0,z||0);o=o||{};
  if(o.rx||o.ry||o.rz)m.rotation.set(o.rx||0,o.ry||0,o.rz||0);
  if(o.s)m.scale.set(o.s[0],o.s[1],o.s[2]);
  if(m.isMesh){const tr=m.material.transparent||m.material.isMeshBasicMaterial;m.castShadow=o.sombra==null?!tr:o.sombra;m.receiveShadow=!tr;}
  if(o.din)m.userData.din=true;
  p.add(m);return m;
}
// caja con cantos redondeados; y es la base
function caja(p,w,h,d,c,x,y,z,o){
  o=o||{};const r=Math.min(o.r==null?0.025:o.r,w/2.05,h/2.05,d/2.05),seg=!BAJO&&Math.max(w,h,d)>0.35?2:1;
  const ge=geo('c'+[w,h,d,r,seg].map(v=>v.toFixed(3)).join(),()=>r<0.002?new THREE.BoxGeometry(w,h,d):new THREE.RoundedBoxGeometry(w,h,d,seg,r));
  return poner(p,new THREE.Mesh(ge,mat(c,o.m)),x,(y||0)+h/2,z,o);
}
function cil(p,r1,r2,h,c,x,y,z,o){o=o||{};const n=o.n||(BAJO?12:18);return poner(p,new THREE.Mesh(geo('l'+[r1,r2,h,n,o.abierto?1:0].join(),()=>new THREE.CylinderGeometry(r1,r2,h,n,1,!!o.abierto)),mat(c,o.m)),x,(y||0)+h/2,z,o);}
function esf(p,r,c,x,y,z,o){o=o||{};const n=o.n||(BAJO?12:18);return poner(p,new THREE.Mesh(geo('e'+r+'_'+n,()=>new THREE.SphereGeometry(r,n,Math.round(n*0.7))),mat(c,o.m)),x,y,z,o);}
function cap(p,r,l,c,x,y,z,o){o=o||{};const n=BAJO?8:12;return poner(p,new THREE.Mesh(geo('p'+r+'_'+l,()=>new THREE.CapsuleGeometry(r,l,BAJO?3:5,n)),mat(c,o.m)),x,y,z,o);}
function toro(p,R_,r,c,x,y,z,o){o=o||{};const arc=o.arco||PI*2;return poner(p,new THREE.Mesh(geo('t'+[R_,r,arc].join(),()=>new THREE.TorusGeometry(R_,r,BAJO?6:9,BAJO?18:28,arc)),mat(c,o.m)),x,y,z,o);}
function plano(p,w,h,c,x,y,z,o){o=o||{};return poner(p,new THREE.Mesh(geo('q'+w+'_'+h,()=>new THREE.PlaneGeometry(w,h)),mat(c,o.m)),x,y,z,o);}
function disco(p,r,c,x,y,z,o){o=o||{};return poner(p,new THREE.Mesh(geo('d'+r,()=>new THREE.CircleGeometry(r,BAJO?20:36)),mat(c,o.m)),x,y,z,o);}
function torno(p,pts,c,x,y,z,o){o=o||{};return poner(p,new THREE.Mesh(new THREE.LatheGeometry(pts.map(a=>new THREE.Vector2(a[0],a[1])),o.n||(BAJO?14:22)),mat(c,o.m)),x,y,z,o);}
function tubo(p,pts,r,c,o){o=o||{};const cu=new THREE.CatmullRomCurve3(pts.map(a=>new V3(a[0],a[1],a[2])));return poner(p,new THREE.Mesh(new THREE.TubeGeometry(cu,o.seg||Math.max(6,pts.length*5),r,o.n||7,false),mat(c,o.m)),0,0,0,o);}
function grupo(p,x,y,z,ry,fijo){const a=new THREE.Group();a.position.set(x||0,y||0,z||0);if(ry)a.rotation.y=ry;a.userData.din=!fijo;p.add(a);return a;}
// une las piezas quietas que comparten material: menos llamadas de dibujo
function fundir(raiz){
  raiz.updateMatrixWorld(true);
  const inv=raiz.matrixWorld.clone().invert(),lotes=new Map();
  const rec=n=>{for(const h of n.children){
    if(h.userData.din||h.isLight||h.isPoints||h.isInstancedMesh)continue;
    if(h.isMesh&&!Array.isArray(h.material)){const k=h.material.uuid+(h.castShadow?1:0)+(h.receiveShadow?1:0)+h.renderOrder;if(!lotes.has(k))lotes.set(k,[]);lotes.get(k).push(h);}
    rec(h);
  }};
  rec(raiz);
  for(const l of lotes.values()){
    if(l.length<2)continue;
    const gs=l.map(m=>{let q=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();for(const a of Object.keys(q.attributes))if(!['position','normal','uv','color'].includes(a))q.deleteAttribute(a);q.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv,m.matrixWorld));if(m.matrixWorld.determinant()<0){const ps=q.attributes.position;for(let i=0;i<ps.count;i+=3)for(const a of Object.values(q.attributes)){for(let c=0;c<a.itemSize;c++){const u=a.array[(i+1)*a.itemSize+c];a.array[(i+1)*a.itemSize+c]=a.array[(i+2)*a.itemSize+c];a.array[(i+2)*a.itemSize+c]=u;}}}return q;});
    if(gs.some(q=>!!q.attributes.color!==!!gs[0].attributes.color))continue;
    const un=THREE.mergeGeometries(gs,false);if(!un)continue;
    const m=new THREE.Mesh(un,l[0].material);m.castShadow=l[0].castShadow;m.receiveShadow=l[0].receiveShadow;m.renderOrder=l[0].renderOrder;
    for(const h of l){if(h.children.length){h.material=INVISIBLE;h.castShadow=false;}else h.parent.remove(h);}
    raiz.add(m);
  }
  return raiz;
}
const INVISIBLE=new THREE.MeshBasicMaterial({visible:false});

// ---------- texturas pintadas ----------
function lienzo(w,h,fn,o){
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');fn(x,w,h);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=BAJO?1:4;
  if(o&&o.rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(o.rep[0],o.rep[1]);}
  if(o&&o.pixel){t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestFilter;t.generateMipmaps=false;}
  t.userData={ctx:x,w,h};return t;
}
const TEX={};
function texBlanda(){return TEX.blanda||(TEX.blanda=lienzo(64,64,(x,w)=>{const r=x.createRadialGradient(w/2,w/2,0,w/2,w/2,w/2);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.45,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,w,w);}));}
function texRayo(){return TEX.rayo||(TEX.rayo=lienzo(64,128,(x,w,h)=>{const im=x.createImageData(w,h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){const u=i/(w-1)*2-1,v=j/(h-1),a=Math.pow(Math.max(0,1-Math.abs(u)),1.6)*Math.pow(Math.sin(PI*clamp(v*0.92+0.04,0,1)),0.8);const k=(j*w+i)*4;im.data[k]=im.data[k+1]=im.data[k+2]=255;im.data[k+3]=a*255;}x.putImageData(im,0,0);}));}
function texBorde(){return TEX.borde||(TEX.borde=lienzo(4,64,(x,w,h)=>{const r=x.createLinearGradient(0,0,0,h);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,.55)');x.fillStyle=r;x.fillRect(0,0,w,h);}));}
let MSOM=null;
// mancha de contacto debajo de las cosas: las pega al piso
function mancha(p,x,z,w,d,a,y){
  const m=geoMancha(a||0.4);const q=plano(p,1,1,m,x,y||0.006,z,{rx:-PI/2,s:[w,d,1],sombra:false});q.renderOrder=1;return q;
}
const MM={};
function geoMancha(a){return MM[a]||(MM[a]=new THREE.MeshBasicMaterial({map:texBlanda(),color:'#000000',transparent:true,opacity:a,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1}));}
// sombra suave donde se juntan pared y piso
let MBORDE=null;
function bordeOscuro(p,w,h,x,y,z,ry,rx){
  MBORDE=MBORDE||new THREE.MeshBasicMaterial({map:texBorde(),transparent:true,opacity:0.6,depthWrite:false});
  const q=plano(p,1,1,MBORDE,x,y,z,{ry:ry||0,rx:rx||0,s:[w,h,1],sombra:false});q.renderOrder=1;return q;
}
function rotulo(txt,o){
  o=o||{};const w=o.w||512,h=o.h||128;
  return lienzo(w,h,(x)=>{
    x.fillStyle=o.fondo||'#ffffff';x.fillRect(0,0,w,h);if(o.antes)o.antes(x,w,h);
    x.textAlign='center';x.textBaseline='middle';
    const ls=[].concat(txt);ls.forEach((l,i)=>{const t=typeof l==='string'?{t:l}:l;let px=t.px||h*0.62/ls.length;x.font=`${px}px "Lilita One","Trebuchet MS",sans-serif`;const an=x.measureText(t.t).width;if(an>w*0.92){px*=w*0.92/an;x.font=`${px}px "Lilita One","Trebuchet MS",sans-serif`;}
      const yy=t.y!=null?t.y*h:h*(i+0.5)/ls.length;if(o.sombra){x.fillStyle=o.sombra;x.fillText(t.t,w/2+px*0.06,yy+px*0.07);}x.fillStyle=t.c||o.c||'#1b1917';x.fillText(t.t,w/2,yy);});
  });
}
function cartel(p,tex,w,h,x,y,z,o){o=o||{};if(o.m&&o.m.em)o.m.emMap=tex;return plano(p,w,h,nuevoMat('#ffffff',Object.assign({map:tex,r:0.7},o.m||{})),x,y,z,Object.assign({sombra:false},o));}

// ---------- luces ----------
function sol(sc,c,i,pos,meta,ext,o){
  o=o||{};const l=new THREE.DirectionalLight(c,i);l.position.set(pos[0],pos[1],pos[2]);l.target.position.set(meta[0],meta[1],meta[2]);
  l.castShadow=true;l.shadow.mapSize.set(Q.sombra,Q.sombra);const k=l.shadow.camera;k.left=-ext;k.right=ext;k.top=ext;k.bottom=-ext;k.near=o.near||0.5;k.far=o.far||40;l.shadow.bias=-0.0006;l.shadow.normalBias=0.025;l.shadow.radius=o.radio||3;l.shadow.intensity=o.f==null?1:o.f;
  sc.add(l,l.target);return l;
}
function foco(sc,c,i,x,y,z,dist,dec){const l=new THREE.PointLight(c,i,dist||6,dec==null?1.6:dec);l.position.set(x,y,z);sc.add(l);return l;}
function cielo(sc,arriba,abajo,i){const l=new THREE.HemisphereLight(arriba,abajo,i);sc.add(l);return l;}

// ---------- cámara ----------
const CAM=new THREE.PerspectiveCamera(35,1,0.05,220);
const V={w:16,h:9,panel:0,tope:0,px:0,py:0};
const cam={p:new V3(0,2,8),m:new V3(0,1,0),fov:35,recorte:0.62,snap:true,temblor:0,rueda:0};
const _p=new V3(),_m=new V3();
function moverCam(dt,toma){
  _p.set(toma.p[0],toma.p[1],toma.p[2]);_m.set(toma.m[0],toma.m[1],toma.m[2]);
  const k=toma.k||3.2;
  if(cam.snap||toma.fija){cam.p.copy(_p);cam.m.copy(_m);cam.fov=toma.fov||35;cam.recorte=toma.recorte||0.62;cam.snap=false;}
  else{const f=1-Math.exp(-k*dt);cam.p.lerp(_p,f);cam.m.lerp(_m,f);cam.fov+=((toma.fov||35)-cam.fov)*f;cam.recorte+=((toma.recorte||0.62)-cam.recorte)*f;}
  CAM.position.copy(cam.p);
  if(!reduceMotion&&toma.par!==0){const a=toma.par==null?0.12:toma.par;CAM.position.x+=V.px*a;CAM.position.y+=-V.py*a*0.5;}
  if(cam.temblor>0.001&&!reduceMotion){CAM.position.x+=(Math.random()-0.5)*cam.temblor;CAM.position.y+=(Math.random()-0.5)*cam.temblor;}
  CAM.up.set(Math.sin(toma.ladeo||0),Math.cos(toma.ladeo||0),0);
  CAM.lookAt(cam.m);
  encuadrar(CAM,cam.fov,cam.recorte);
}
// el encuadre se diseña en 16:9; en pantallas altas abre el ángulo y deja libre la caja de texto
function encuadrar(c,fov,recorte){
  const libre=Math.max(140,V.h-V.panel-V.tope),a=V.w/libre,t0=Math.tan(fov*DEG/2);
  const tv=a<16/9?Math.max(t0,t0*(16/9)*lerp(recorte,1,clamp((a-0.7)/(16/9-0.7),0,1))/a):t0;
  c.fov=2*Math.atan(tv*V.h/libre)/DEG;c.aspect=V.w/V.h;
  c.setViewOffset(V.w,V.h,0,(V.panel-V.tope)/2,V.w,V.h);
}
function proyectar(x,y,z){_p.set(x,y,z).project(CAM);return {x:(_p.x*0.5+0.5)*V.w,y:(-_p.y*0.5+0.5)*V.h,z:_p.z};}
const rayo=new THREE.Raycaster();
function rayoDe(px,py){rayo.setFromCamera(new THREE.Vector2(px/V.w*2-1,-(py/V.h*2-1)),CAM);return rayo;}

// ---------- postproceso ----------
const POST={rt:null,ant:null,b1:null,b2:null,expoAnt:1};
const triGeo=new THREE.BufferGeometry();triGeo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,3,-1,0,-1,3,0],3));triGeo.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,2,0,0,2],2));
const camQ=new THREE.OrthographicCamera(-1,1,1,-1,0,1),escQ=new THREE.Scene(),mallaQ=new THREE.Mesh(triGeo,null);mallaQ.frustumCulled=false;escQ.add(mallaQ);
const VS='varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
const sh=(u,f)=>new THREE.ShaderMaterial({uniforms:u,vertexShader:VS,fragmentShader:f,depthTest:false,depthWrite:false});
const mCopia=sh({tA:{value:null}},'uniform sampler2D tA;varying vec2 vUv;void main(){gl_FragColor=vec4(texture2D(tA,vUv).rgb,1.);}');
const mBrillo=sh({tA:{value:null},px:{value:new THREE.Vector2()}},`uniform sampler2D tA;uniform vec2 px;varying vec2 vUv;
vec3 s(vec2 o){vec3 c=min(texture2D(tA,vUv+o*px).rgb,vec3(6.));float l=max(c.r,max(c.g,c.b));return c*smoothstep(.95,1.9,l);}
void main(){gl_FragColor=vec4((s(vec2(-1.))+s(vec2(1.,-1.))+s(vec2(-1.,1.))+s(vec2(1.)))*.25,1.);}`);
const mBorroso=sh({tA:{value:null},d:{value:new THREE.Vector2()}},`uniform sampler2D tA;uniform vec2 d;varying vec2 vUv;
void main(){vec3 c=texture2D(tA,vUv).rgb*.2;c+=(texture2D(tA,vUv+d*1.4).rgb+texture2D(tA,vUv-d*1.4).rgb)*.18;c+=(texture2D(tA,vUv+d*3.3).rgb+texture2D(tA,vUv-d*3.3).rgb)*.13;c+=(texture2D(tA,vUv+d*5.6).rgb+texture2D(tA,vUv-d*5.6).rgb)*.09;gl_FragColor=vec4(c,1.);}`);
const mFinal=sh({tA:{value:null},tB:{value:null},tC:{value:null},uMix:{value:1},uExpo:{value:1},uExpoB:{value:1},uBloom:{value:0.7},uVin:{value:0.35},uRojo:{value:0},uGrano:{value:0.02},uGli:{value:0},uReb:{value:0},uT:{value:0},uCelda:{value:6},uTinte:{value:new THREE.Color(1,1,1)},uLuz:{value:0}},`
uniform sampler2D tA,tB,tC;uniform float uMix,uExpo,uExpoB,uBloom,uVin,uRojo,uGrano,uGli,uReb,uT,uCelda,uLuz;uniform vec3 uTinte;varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float b2(vec2 a){a=floor(a);return fract(a.x/2.+a.y*a.y*.75);}
float b4(vec2 a){return b2(.5*a)*.25+b2(a);}
vec3 neutro(vec3 c){float s=.76,d=.15;float x=min(c.r,min(c.g,c.b));float o=x<.08?x-6.25*x*x:.04;c-=o;float p=max(c.r,max(c.g,c.b));if(p<s)return c;float q=1.-s;float n=1.-q*q/(p+q-s);c*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(c,vec3(n),g);}
void main(){
 vec2 uv=vUv;float tk=floor(uT*22.);
 float glx=max(uGli,uReb);
 if(glx>0.){float b=floor(uv.y*42.);float n=h(vec2(b,tk));if(n>1.-.16*glx)uv.x+=(h(vec2(b,tk+3.))-.5)*.09*glx;}
 vec3 a=texture2D(tA,uv).rgb;
 if(glx>0.){a.r=texture2D(tA,uv+vec2(.004*glx,0.)).r;a.b=texture2D(tA,uv-vec2(.004*glx,0.)).b;}
 a+=texture2D(tC,uv).rgb*uBloom;
 a=neutro(a*uExpo*uTinte);
 if(uMix<1.){float th=b4(gl_FragCoord.xy/uCelda);if(th+.03>uMix)a=neutro(texture2D(tB,vUv).rgb*uExpoB);}
 float r=length((vUv-.5)*vec2(1.05,1.));
 a*=1.-uVin*smoothstep(.32,.86,r);
 a=mix(a,vec3(.12,.004,.008),uRojo*smoothstep(.28,.72,r));
 a=mix(a,vec3(1.,.96,.88),uLuz);
 a=mix(a*12.92,1.055*pow(max(a,vec3(0.)),vec3(1./2.4))-.055,step(.0031308,a));
 a+=(h(vUv*913.+fract(uT)*7.)-.5)*uGrano;
 if(uReb>0.)a=mix(a,vec3(.85),step(.985,h(vec2(floor(vUv.y*220.),tk)))*.4);
 gl_FragColor=vec4(a,1.);}`);
function pase(m,dest){mallaQ.material=m;ren.setRenderTarget(dest||null);ren.render(escQ,camQ);}
function medidas(){
  const w=Math.max(16,cvGL.clientWidth),h=Math.max(16,cvGL.clientHeight);V.w=w;V.h=h;
  if(!ren)return;
  const pr=Q.pr*Q.escala;ren.setPixelRatio(pr);ren.setSize(w,h,false);
  const W_=Math.max(2,Math.round(w*pr)),H_=Math.max(2,Math.round(h*pr)),op={type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter};
  if(!POST.rt){POST.rt=new THREE.WebGLRenderTarget(W_,H_,Object.assign({samples:BAJO?0:4},op));POST.ant=new THREE.WebGLRenderTarget(W_>>1,H_>>1,Object.assign({depthBuffer:false},op));POST.b1=new THREE.WebGLRenderTarget(W_>>2,H_>>2,Object.assign({depthBuffer:false},op));POST.b2=POST.b1.clone();POST.ret=new THREE.WebGLRenderTarget(256,256,Object.assign({samples:BAJO?0:4},op));}
  else{POST.rt.setSize(W_,H_);POST.ant.setSize(W_>>1,H_>>1);POST.b1.setSize(W_>>2,H_>>2);POST.b2.setSize(W_>>2,H_>>2);}
  mFinal.uniforms.uCelda.value=Math.max(3,Math.round(w*pr/150));
}
function fotoAnterior(){if(!ren||!POST.rt)return;mCopia.uniforms.tA.value=POST.rt.texture;pase(mCopia,POST.ant);mFinal.uniforms.uExpoB.value=mFinal.uniforms.uExpo.value;}
function pintar(esc,encima){
  ren.info.reset();
  ren.setRenderTarget(POST.rt);ren.autoClear=true;ren.render(esc,CAM);
  if(encima){ren.autoClear=false;ren.clearDepth();ren.render(encima.esc,encima.cam);ren.autoClear=true;}
  const u=mFinal.uniforms;
  if(Q.bloom){
    mBrillo.uniforms.tA.value=POST.rt.texture;mBrillo.uniforms.px.value.set(1/POST.rt.width,1/POST.rt.height);pase(mBrillo,POST.b1);
    const d=mBorroso.uniforms;d.tA.value=POST.b1.texture;d.d.value.set(1/POST.b1.width,0);pase(mBorroso,POST.b2);d.tA.value=POST.b2.texture;d.d.value.set(0,1/POST.b1.height);pase(mBorroso,POST.b1);
    d.tA.value=POST.b1.texture;d.d.value.set(2.2/POST.b1.width,0);pase(mBorroso,POST.b2);d.tA.value=POST.b2.texture;d.d.value.set(0,2.2/POST.b1.height);pase(mBorroso,POST.b1);
  }
  u.tA.value=POST.rt.texture;u.tB.value=POST.ant.texture;u.tC.value=POST.b1.texture;if(!Q.bloom)u.uBloom.value=0;
  pase(mFinal,null);
}
// baja la resolución si el aparato no alcanza, la sube si le sobra
function cuidarRitmo(ms){
  if(document.hidden||RAPIDO||window.__FIJO)return;
  // aparato muy lento: diez cuadros seguidos arriba de 60 ms y baja la calidad de golpe
  Q.lentos=ms>60?(Q.lentos||0)+1:0;
  if(Q.lentos>=10){
    Q.lentos=0;Q.n=0;
    if(Q.escala>0.6){Q.escala=0.6;Q.bloom=false;POST.rt.samples=0;POST.rt.dispose();}
    else if(!Q.sinSombra){Q.escala=0.45;ren.shadowMap.autoUpdate=false;Q.sinSombra=true;}
    else if(Q.escala>0.3)Q.escala=0.3;else return;
    Q.techo=Q.escala;medidas();return;
  }
  if(!Q.listo)return;
  Q.ms=Q.ms*0.94+Math.min(ms,120)*0.06;Q.n=(Q.n||0)+1;if(Q.n<70)return;
  if(Q.ms>25){Q.n=0;if(Q.escala>0.5){Q.escala=Math.max(0.5,Q.escala*0.82);medidas();}else if(Q.bloom){Q.bloom=false;}else if(ren.shadowMap.enabled&&Q.ms>32){ren.shadowMap.autoUpdate=false;Q.sinSombra=true;}Q.techo=Q.escala;}
  else if(Q.ms<13&&Q.escala<(Q.techo?Math.min(1,Q.techo*1.12):1)){Q.n=0;Q.escala=Math.min(1,Q.escala*1.1);medidas();}
  else Q.n=50;
}
