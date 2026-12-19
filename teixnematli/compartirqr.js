/* Teixnematli: compartir una materia por código QR, sin internet ni servidor.
   Una materia no cabe en un solo QR, así que viaja en un QR animado: cada cuadro lleva un pedazo.
   Después de los primeros K pedazos, cada cuadro nuevo es una mezcla (XOR) de varios, por eso no importa
   si el escáner se pierde algunos: le basta con juntar K cuadros distintos, en cualquier orden.
   Con Wi-Fi, el QR es fijo y solo lleva la dirección y la clave: la materia pasa completa y cifrada por la red local.
   Cuadro = base45( tipo[1] id[4] largo[4] bloque[2] seq[2] suma[2] datos[bloque] ), precedido por "TX:". */
(function(){
'use strict';
var AB='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:',PRE='TX:',HEAD=15,MAX_ENVIO=450*1024,MAX_LARGO=2*1024*1024,MAX_JSON=48*1024*1024;
var MODO={normal:{bs:480,ms:100},facil:{bs:190,ms:160}};

/* ---------- códec ---------- */
var CT=(function(){var t=new Uint32Array(256),i,c,k;for(i=0;i<256;i++){c=i;for(k=0;k<8;k++)c=c&1?(c>>>1)^0xEDB88320:c>>>1;t[i]=c>>>0;}return t;})();
function crc(a,desde){var c=0xFFFFFFFF,i;for(i=desde||0;i<a.length;i++)c=CT[(c^a[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0;}
function b45(a){var s='',i,n;for(i=0;i+1<a.length;i+=2){n=a[i]*256+a[i+1];s+=AB[n%45]+AB[Math.floor(n/45)%45]+AB[Math.floor(n/2025)];}if(i<a.length)s+=AB[a[i]%45]+AB[Math.floor(a[i]/45)];return s;}
var BA={};AB.split('').forEach(function(c,i){BA[c]=i;});
function unb45(s){
  if(s.length%3===1)return null;
  var out=new Uint8Array(Math.floor(s.length/3)*2+(s.length%3?1:0)),o=0,i,a,b,c,n;
  for(i=0;i<s.length;i+=3){a=BA[s[i]];b=BA[s[i+1]];if(a===undefined||b===undefined)return null;
    if(i+2<s.length){c=BA[s[i+2]];if(c===undefined)return null;n=a+b*45+c*2025;if(n>65535)return null;out[o++]=n>>8;out[o++]=n&255;}
    else{n=a+b*45;if(n>255)return null;out[o++]=n;}}
  return out;
}
/* qué pedazos se mezclan en el cuadro seq (igual en quien envía y en quien recibe) */
function mezcla(seq,id,K){
  var w=new Uint32Array((K+31)>>>5),i,x,any=0;
  if(seq<K){w[seq>>>5]=(1<<(seq&31))>>>0;return w;}
  x=(Math.imul(seq+1,0x9E3779B1)^id)>>>0;
  for(i=0;i<w.length;i++){x=(x+0x6D2B79F5)>>>0;var t=Math.imul(x^(x>>>15),1|x);t=(t+Math.imul(t^(t>>>7),61|t))^t;w[i]=(t^(t>>>14))>>>0;}
  if(K&31)w[w.length-1]&=(Math.pow(2,K&31)-1);
  for(i=0;i<w.length;i++)any|=w[i];
  if(!any)w[0]=1;
  return w;
}
function xor(a,b){for(var i=0;i<a.length;i++)a[i]^=b[i];}
function Emisor(data,tipo,meta){
  var K=Math.max(1,Math.ceil(data.length/meta)),bs=Math.ceil(data.length/K),id=crc(data);
  this.K=K;this.id=id;
  this.cuadro=function(seq){
    if(K===1)seq=0;else if(seq>65535)seq=K+(seq-K)%(65536-K);
    var f=new Uint8Array(HEAD+bs),v=new DataView(f.buffer),w=mezcla(seq,id,K),d=f.subarray(HEAD),i,j,o,e;
    f[0]=tipo;v.setUint32(1,id);v.setUint32(5,data.length);v.setUint16(9,bs);v.setUint16(11,seq);
    for(i=0;i<K;i++)if(w[i>>>5]&(1<<(i&31))){o=i*bs;e=Math.min(bs,data.length-o);for(j=0;j<e;j++)d[j]^=data[o+j];}
    v.setUint16(13,crc(f)&0xFFFF);
    return PRE+b45(f);
  };
}
function Receptor(){
  var key='',R=null;
  function nuevo(tipo,id,len,bs){var K=Math.ceil(len/bs);R={tipo:tipo,id:id,len:len,bs:bs,K:K,piv:new Array(K),n:0,vistos:{}};}
  this.avance=function(){return R?R.n/R.K:0;};
  /* devuelve null si no es nuestro, o {avance, listo?, datos?, tipo?} */
  this.recibe=function(txt){
    if(typeof txt!=='string'||txt.slice(0,3)!==PRE)return null;
    var f=unb45(txt.slice(3));if(!f||f.length<=HEAD)return null;
    var v=new DataView(f.buffer),tipo=f[0],id=v.getUint32(1),len=v.getUint32(5),bs=v.getUint16(9),seq=v.getUint16(11),sum=v.getUint16(13);
    v.setUint16(13,0);
    if((crc(f)&0xFFFF)!==sum||(tipo!==1&&tipo!==2)||!bs||f.length!==HEAD+bs||!len||len>MAX_LARGO||Math.ceil(len/bs)>12000)return null;
    var k=[tipo,id,len,bs].join('.');if(k!==key){key=k;nuevo(tipo,id,len,bs);}
    if(R.vistos[seq])return {avance:R.n/R.K,repetido:true};
    R.vistos[seq]=1;
    var w=mezcla(seq,id,R.K),d=f.slice(HEAD),i,p;
    for(i=0;i<R.K;i++)if(w[i>>>5]&(1<<(i&31))){p=R.piv[i];if(p){xor(w,p.w);xor(d,p.d);}else{R.piv[i]={w:w,d:d};R.n++;break;}}
    if(R.n<R.K)return {avance:R.n/R.K};
    for(i=R.K-1;i>=0;i--){p=R.piv[i];for(var j=i+1;j<R.K;j++)if(p.w[j>>>5]&(1<<(j&31)))xor(p.d,R.piv[j].d);}
    var out=new Uint8Array(R.K*bs);for(i=0;i<R.K;i++)out.set(R.piv[i].d,i*bs);out=out.slice(0,len);
    key='';var ok=crc(out)===id;R=null;
    return ok?{avance:1,listo:true,datos:out,tipo:tipo}:{avance:0};
  };
}
function comprime(txt){
  var b=new TextEncoder().encode(txt);
  if(typeof CompressionStream==='undefined')return Promise.resolve({datos:b,tipo:2});
  return new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer().then(function(r){return {datos:new Uint8Array(r),tipo:1};});
}
function descomprime(datos,tipo){
  if(tipo===2)return Promise.resolve(new TextDecoder().decode(datos));
  if(typeof DecompressionStream==='undefined')return Promise.reject(new Error('sin DecompressionStream'));
  var rd=new Blob([datos]).stream().pipeThrough(new DecompressionStream('deflate')).getReader(),dec=new TextDecoder(),s='',tot=0;
  return (function sigue(){return rd.read().then(function(r){if(r.done)return s+dec.decode();tot+=r.value.length;if(tot>MAX_JSON){rd.cancel();throw new Error('demasiado grande');}s+=dec.decode(r.value,{stream:true});return sigue();});})();
}

/* ---------- preparar la materia ---------- */
function achica(src){return new Promise(function(ok){
  var im=new Image();im.onerror=function(){ok(null);};
  im.onload=function(){try{var m=Math.max(im.naturalWidth,im.naturalHeight)||1,k=Math.min(1,640/m),c=document.createElement('canvas');c.width=Math.max(1,Math.round((im.naturalWidth||300)*k));c.height=Math.max(1,Math.round((im.naturalHeight||300)*k));var g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL('image/webp',.5));}catch(e){ok(null);}};
  im.src=src;});}
function cuentaImgs(s){var v={},n=0;s.notes.forEach(function(x){(x.imgs||[]).forEach(function(i){if(!v[i]&&TX.imgData.has(i)){v[i]=1;n++;}});});return n;}
/* mismo formato que el archivo .teix, pero sin lo que no hace falta para estudiar */
function arma(s,conImgs){
  var ids={},im={},imgs={},lista=[];
  s.notes.forEach(function(n,i){ids[n.id]=i.toString(36);});
  if(conImgs)s.notes.forEach(function(n){(n.imgs||[]).forEach(function(i){if(!im[i]&&TX.imgData.has(i)){im[i]=TX.uid();lista.push(i);}});});
  return lista.reduce(function(p,i){return p.then(function(){return achica(TX.imgData.get(i));}).then(function(d){if(d)imgs[im[i]]=d;});},Promise.resolve()).then(function(){
    var o={app:'teixnematli-compartir',v:1,subjects:[{name:s.name,color:s.color,layout:s.layout,spacing:s.spacing,notes:s.notes.map(function(n){
      var r={id:ids[n.id],t:n.t,body:n.body||undefined,x:Math.round(n.x),y:Math.round(n.y)},l=(n.links||[]).map(function(q){return ids[q];}).filter(Boolean),g=conImgs?(n.imgs||[]).map(function(q){return im[q];}).filter(function(q){return imgs[q];}):[];
      if(n.color!==s.color)r.color=n.color;if(n.skin)r.skin=n.skin;if(n.parent!=null&&ids[n.parent])r.parent=ids[n.parent];if(l.length)r.links=l;if(g.length)r.imgs=g;return r;})}]};
    if(Object.keys(imgs).length)o.imgs=imgs;
    var falta=cuentaImgs(s)-Object.keys(imgs).length;if(falta>0)o.sinImgs=falta;
    return comprime(JSON.stringify(o));
  });
}

/* ---------- red local (Android: RedPlugin.java; Linux: red.js) ---------- */
var PREW='TXW:';
function b64(a){var s='',i;for(i=0;i<a.length;i+=32768)s+=String.fromCharCode.apply(null,a.subarray(i,i+32768));return btoa(s);}
function unb64(s){var b=atob(s),a=new Uint8Array(b.length),i;for(i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a;}
var alEnviar=null,alAvanzar=null,sirviendo=false;
var RED=(function(){
  var P=window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&Capacitor.Plugins&&Capacitor.Plugins.Red,D=window.bovedaDesktop&&window.bovedaDesktop.red;
  function env(n){if(alEnviar)alEnviar(n);}function av(p){if(alAvanzar)alAvanzar(p);}
  function cod(e){var x=new Error('red');x.code=(e&&e.code)||'ERROR';throw x;}
  if(P){P.addListener('enviada',function(r){env(r.n);});P.addListener('avance',function(r){av(r.p);});
    return {servir:function(d,t){return P.servir({datos:b64(d),token:b64(t)}).catch(cod);},parar:function(){P.parar().catch(function(){});},
      recibir:function(ips,pto,t){return P.recibir({ips:ips,puerto:pto,token:b64(t)}).then(function(r){return unb64(r.datos);},cod);},cancelar:function(){P.cancelar().catch(function(){});}};}
  if(D){D.alEnviar(env);D.alAvanzar(av);var ve=function(r){if(!r||r.error)cod({code:r&&r.error});return r;};
    return {servir:function(d,t){return D.servir(d,t).then(ve);},parar:function(){D.parar();},recibir:function(ips,pto,t){return D.recibir(ips,pto,t).then(ve).then(function(r){return new Uint8Array(r.datos);});},cancelar:function(){D.cancelar();}};}
  return null;
})();
function para(){alEnviar=null;if(sirviendo){sirviendo=false;RED.parar();}}
/* invitación = versión[1] token[8] clave[16] puerto[2] ips[4 c/u] */
function invita(token,clave,puerto,ips){var a=[1].concat(Array.from(token),Array.from(clave),[puerto>>8,puerto&255]);ips.forEach(function(i){a=a.concat(i.split('.').map(Number));});return PREW+b45(Uint8Array.from(a));}
function leeInvita(txt){var a=unb45(txt.slice(4)),i,ips=[];if(!a||a[0]!==1||a.length<31||(a.length-27)%4)return null;for(i=27;i<a.length&&ips.length<4;i+=4)ips.push(Array.from(a.slice(i,i+4)).join('.'));return {token:a.slice(1,9),clave:a.slice(9,25),puerto:a[25]*256+a[26],ips:ips};}
function aes(clave,uso){return crypto.subtle.importKey('raw',clave,'AES-GCM',false,[uso]);}
function cifra(datos,tipo,clave){var iv=crypto.getRandomValues(new Uint8Array(12));return aes(clave,'encrypt').then(function(k){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv,additionalData:Uint8Array.of(tipo)},k,datos);}).then(function(c){var o=new Uint8Array(13+c.byteLength);o[0]=tipo;o.set(iv,1);o.set(new Uint8Array(c),13);return o;});}
function descifra(o,clave){return aes(clave,'decrypt').then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:o.slice(1,13),additionalData:o.slice(0,1)},k,o.slice(13));}).then(function(d){return {datos:new Uint8Array(d),tipo:o[0]};});}

/* ---------- pantalla encendida (y con brillo al mostrar el QR) ---------- */
var lock=null,despierta=false,turno=0;
/* solo quien abrió la última ventana puede apagar lo que encendió */
function prende(brillo){TXQR.busy=true;pantalla(true,brillo);return ++turno;}
function apaga(t){if(t!==turno)return;TXQR.busy=false;pantalla(false);para();}
function pantalla(on,brillo){
  despierta=on;
  var P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Pantalla;
  if(P&&P.encendida){P.encendida({on:on,brillo:!!brillo}).catch(function(){});return;}
  if(!on){if(lock){lock.release().catch(function(){});lock=null;}return;}
  if(navigator.wakeLock&&!lock)navigator.wakeLock.request('screen').then(function(l){if(despierta)lock=l;else l.release();},function(){});
}
var X='<button class="x" data-act="dclose" type="button" aria-label="Cerrar">×</button>';
function seg(s){s=Math.round(s);return s<5?'unos segundos':s<60?'unos '+s+' segundos':(s<90?'cerca de 1 minuto':'unos '+Math.round(s/60)+' minutos');}

/* ---------- mostrar ---------- */
function pinta(cv,q){
  var n=q.getModuleCount(),m=4,px=Math.max(3,Math.floor(Math.max(cv.clientWidth,200)*(window.devicePixelRatio||1)/(n+2*m))),lado=(n+2*m)*px,g,i,j;
  if(cv.width!==lado){cv.width=lado;cv.height=lado;}
  g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,lado,lado);g.fillStyle='#000';
  for(i=0;i<n;i++)for(j=0;j<n;j++)if(q.isDark(i,j)){var k=j;while(j+1<n&&q.isDark(i,j+1))j++;g.fillRect((k+m)*px,(i+m)*px,(j-k+1)*px,px);}
}
function vias(red){return RED?'<div class="qr-seg" role="group" aria-label="Cómo pasa la materia"><button type="button" id="qrSin" aria-pressed="'+!red+'">Sin red</button><button type="button" id="qrRed" aria-pressed="'+red+'">Por Wi-Fi</button></div>':'';}
/* por Wi-Fi: la materia completa, con sus imágenes originales, directo de un dispositivo a otro */
function mostrarRed(s,op){
  var ni=cuentaImgs(s);
  TX.openDlg('<div class="dh"><h2>Compartir por QR</h2>'+X+'</div><p class="qr-n"><b>'+TX.esc(s.name)+'</b><span>'+TX.plural(s.notes.length,'nota','notas')+(ni?' · '+TX.plural(ni,'imagen','imágenes'):'')+'</span></p>'+vias(true)
    +'<div class="qr-box"><canvas id="qrCv" width="10" height="10" role="img" aria-label="Código QR para recibir la materia por Wi-Fi"></canvas></div>'
    +'<p class="qr-st" id="qrSt" aria-live="polite">Preparando la materia…</p><p class="hint" id="qrHint" style="font-size:13px"></p><div class="row" style="margin-top:14px"><button type="button" id="qrArch">Enviar como archivo</button></div>');
  var $=function(i){return document.getElementById(i);},cv=$('qrCv'),st=$('qrSt'),mio=prende(true);
  $('qrSin').onclick=function(){mostrar(s,{facil:op.facil,imgs:op.imgs});};
  $('qrArch').onclick=function(){TX.closeDlg();TX.shareFile(s);};
  (function vigila(){if(!cv.isConnected){apaga(mio);return;}setTimeout(vigila,200);})();
  var token=crypto.getRandomValues(new Uint8Array(8)),clave=crypto.getRandomValues(new Uint8Array(16));
  Promise.resolve().then(function(){return comprime(TX.shareData([s]));}).then(function(r){return cifra(r.datos,r.tipo,clave);}).then(function(d){
    if(!cv.isConnected)return null;
    sirviendo=true;return RED.servir(d,token);
  }).then(function(r){
    if(!r)return;if(!cv.isConnected){if(mio===turno)para();return;}
    alEnviar=function(n){if(!cv.isConnected)return;st.textContent='Enviada a '+TX.plural(n,'dispositivo','dispositivos');TX.buzz('success');};
    var q=qrcode(0,'M');q.addData(invita(token,clave,r.puerto,r.ips),'Alphanumeric');q.make();pinta(cv,q);
    st.textContent='Listo para escanear';
    $('qrHint').textContent='Los dos conectados a la misma red Wi-Fi, o uno a la zona Wi-Fi del otro. Tu amigo toca «Escanear QR» y la recibe completa'+(ni?', con sus imágenes':'')+'. Deja esta ventana abierta; pueden escanearla varios.';
  }).catch(function(e){
    if(!cv.isConnected)return;para();cv.parentNode.hidden=true;
    st.textContent=e.code==='SINRED'?'No estás conectado a una red Wi-Fi.':e.code==='PERMISO'?'Teixnematli no tiene permiso para usar la red local.':'No se pudo compartir por Wi-Fi.';
    $('qrHint').textContent=e.code==='SINRED'?'Conéctate, o enciende tu zona Wi-Fi y pide a tu amigo que se conecte a ella. También puedes usar «Sin red».':e.code==='PERMISO'?'Dáselo en los ajustes del teléfono (Dispositivos cercanos), o usa «Sin red».':'Prueba con «Sin red» o envíala como archivo.';
  });
}
function mostrar(s,op){
  if(!s)return;op=op||{};para();
  if(!s.notes.length){TX.toast('Esta materia todavía no tiene notas que compartir.');return;}
  if(op.red){mostrarRed(s,op);return;}
  var modo=MODO[op.facil?'facil':'normal'],ni=cuentaImgs(s);
  TX.openDlg('<div class="dh"><h2>Compartir por QR</h2>'+X+'</div><p class="qr-n"><b>'+TX.esc(s.name)+'</b><span>'+TX.plural(s.notes.length,'nota','notas')+'</span></p>'+vias(false)
    +'<div class="qr-box"><canvas id="qrCv" width="10" height="10" role="img" aria-label="Código QR de la materia"></canvas></div>'
    +'<p class="qr-st" id="qrSt" aria-live="polite">Preparando el código…</p>'
    +'<p class="hint" id="qrHint" style="font-size:13px"></p>'
    +(ni?'<label class="qr-im"><input type="checkbox" id="qrIm"'+(op.imgs?' checked':'')+'><span>Incluir '+TX.plural(ni,'imagen','imágenes')+' en tamaño reducido<small id="qrImT">'+(RED?'Tarda más. Por Wi-Fi pasan completas':'Tarda más en pasar')+'</small></span></label>':'')
    +'<div class="row" style="margin-top:14px"><button type="button" id="qrFac">'+(op.facil?'Volver al código normal':'¿No lo lee? Código más sencillo')+'</button><button type="button" id="qrArch">Enviar como archivo</button></div>');
  var $=function(i){return document.getElementById(i);},cv=$('qrCv'),st=$('qrSt');
  if(RED)$('qrRed').onclick=function(){mostrar(s,{red:true,facil:op.facil,imgs:op.imgs});};
  $('qrFac').onclick=function(){mostrar(s,{facil:!op.facil,imgs:op.imgs});};
  $('qrArch').onclick=function(){TX.closeDlg();TX.shareFile(s);};
  if(ni)$('qrIm').onchange=function(){mostrar(s,{facil:op.facil,imgs:this.checked});};
  arma(s,!!op.imgs).then(function(r){
    if(!cv.isConnected)return;
    if(r.datos.length>MAX_ENVIO){
      st.textContent='Es demasiado para un código QR.';$('qrHint').textContent=op.imgs?'Quita las imágenes o usa «Enviar como archivo», que las manda completas.':'Usa «Enviar como archivo» para mandarla completa.';
      cv.parentNode.hidden=true;$('qrFac').hidden=true;return;
    }
    var E=new Emisor(r.datos,r.tipo,modo.bs),seq=0,sig=null,ult=0,t=E.K*modo.ms/1000*1.35;
    st.textContent=E.K===1?'Listo para escanear':'Listo: pasa en '+seg(t);
    $('qrHint').textContent='Tu amigo abre Teixnematli, toca «Escanear QR» y apunta a esta pantalla'+(E.K===1?'.':' hasta llegar al 100 %. El código cambia solo: es normal.')+' No hace falta internet.';
    function hace(){var q=qrcode(0,'L');q.addData(E.cuadro(seq++),'Alphanumeric');q.make();return q;}
    var mio=prende(true);pinta(cv,hace());
    (function vuelta(now){
      if(!cv.isConnected){apaga(mio);return;}
      if(E.K>1){if(!sig)sig=hace();if(now-ult>=modo.ms){ult=now;pinta(cv,sig);sig=null;}}
      requestAnimationFrame(vuelta);
    })(performance.now());
  },function(){if(cv.isConnected)st.textContent='No se pudo preparar el código. Usa «Enviar como archivo».';});
}

/* ---------- escanear ---------- */
var lector=null,OPC={formats:['QRCode'],maxNumberOfSymbols:1,tryHarder:true,tryRotate:false,tryInvert:false,tryDownscale:true};
function cargaLector(){
  if(!lector){lector=fetch('zxing_reader.wasm').then(function(r){if(!r.ok)throw new Error('sin lector');return r.arrayBuffer();}).then(function(b){return ZXingWASM.prepareZXingModule({overrides:{wasmBinary:b},fireImmediately:true});});lector.catch(function(){lector=null;});}
  return lector;
}
function escanear(){
  para();
  TX.openDlg('<div class="dh"><h2>Escanear QR</h2>'+X+'</div><div class="qr-cam" id="qrCam"><video id="qrVid" playsinline muted autoplay aria-label="Vista de la cámara"></video><i aria-hidden="true"></i></div>'
    +'<div class="qr-bar" id="qrBar" role="progressbar" aria-label="Materia recibida" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><span></span></div>'
    +'<p class="qr-st" id="qrSt" aria-live="polite">Abriendo la cámara…</p><p class="hint" id="qrHint" style="font-size:13px">Tu amigo mantiene pulsada su materia y elige «Mostrar código QR». Apunta hasta que el código llene el recuadro.</p><div class="row" id="qrRe" style="margin-top:14px" hidden><button class="primary" type="button">Volver a intentar</button></div>');
  var $=function(i){return document.getElementById(i);},vid=$('qrVid'),st=$('qrSt'),bar=$('qrBar'),R=new Receptor(),stream=null,fin=false,pidiendo=false,lado=1080,cv=document.createElement('canvas'),g=cv.getContext('2d',{willReadFrequently:true}),visto=0,pct=-1,mio=prende(false);
  $('qrRe').firstChild.onclick=escanear;
  function suelta(){if(stream){stream.getTracks().forEach(function(t){try{t.stop();}catch(e){}});stream=null;}try{vid.srcObject=null;}catch(e){}}
  function acaba(){if(fin)return;fin=true;suelta();apaga(mio);document.removeEventListener('visibilitychange',vis);}
  function falla(m){acaba();if(!vid.isConnected)return;$('qrCam').hidden=true;bar.hidden=true;st.textContent=m;$('qrHint').textContent='También puedes pedirle la materia como archivo y abrirla con Teixnematli.';$('qrRe').hidden=false;}
  function abre(){
    if(pidiendo||stream||fin)return;
    if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){falla('Este dispositivo no da acceso a la cámara.');return;}
    pidiendo=true;
    navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080},frameRate:{ideal:30}},audio:false}).then(function(s){
      pidiendo=false;stream=s;if(fin||!vid.isConnected){suelta();acaba();return;}
      if(document.hidden){suelta();return;}
      var tr=s.getVideoTracks()[0];try{var c=tr.getCapabilities?tr.getCapabilities():{};if(c.focusMode&&c.focusMode.indexOf('continuous')>=0)tr.applyConstraints({advanced:[{focusMode:'continuous'}]}).catch(function(){});}catch(e){}
      vid.srcObject=s;var p=vid.play();if(p&&p.catch)p.catch(function(){});if(pct<0)st.textContent='Busca el código de tu amigo';
    },function(e){pidiendo=false;falla(e&&e.name==='NotAllowedError'?'Teixnematli no tiene permiso para usar la cámara. Dáselo en los ajustes del teléfono.':(e&&e.name==='NotFoundError'?'No encontré ninguna cámara.':'No pude abrir la cámara. Cierra otras apps que la estén usando.'));});
  }
  function vis(){if(document.hidden)suelta();else if(vid.isConnected)abre();else acaba();}
  function avanza(v){var n=Math.floor(v*100);if(n===pct)return;pct=n;bar.firstChild.style.width=n+'%';bar.setAttribute('aria-valuenow',String(n));st.textContent='Recibiendo… '+n+' %';}
  function conecta(v){
    acaba();if(!RED){falla('Aquí no se puede recibir por Wi-Fi. Pide a tu amigo que elija «Sin red».');return;}
    $('qrCam').hidden=true;$('qrHint').textContent='';bar.firstChild.style.width='0';st.textContent='Conectando con tu amigo…';
    var viva=true;(function vigila(){if(!viva)return;if(!vid.isConnected){viva=false;alAvanzar=null;RED.cancelar();return;}setTimeout(vigila,200);})();
    alAvanzar=function(p){if(viva)avanza(p/100);};
    RED.recibir(v.ips,v.puerto,v.token).then(function(d){return descifra(d,v.clave);}).then(function(o){return descomprime(o.datos,o.tipo);}).then(function(txt){
      if(!viva)return;viva=false;alAvanzar=null;TX.buzz('success');TX.sharedText(txt);
    },function(e){if(!viva)return;viva=false;alAvanzar=null;
      falla(e&&e.code==='PERMISO'?'Teixnematli no tiene permiso para usar la red local. Dáselo en los ajustes del teléfono (Dispositivos cercanos).':'No pude conectar con tu amigo.');
      if(!(e&&e.code==='PERMISO'))$('qrHint').textContent='Revisen que los dos estén en la misma red Wi-Fi. Las redes de escuelas y cafés suelen bloquearlo: usen la zona Wi-Fi de un celular, o que tu amigo elija «Sin red».';});
  }
  function lee(){
    if(fin)return;if(!vid.isConnected){acaba();return;}
    var w=vid.videoWidth,h=vid.videoHeight,t0=performance.now();
    if(!stream||!w||!h||vid.readyState<2){setTimeout(lee,60);return;}
    var q=Math.min(w,h),d=Math.min(q,lado);if(cv.width!==d){cv.width=d;cv.height=d;}
    g.drawImage(vid,(w-q)/2,(h-q)/2,q,q,0,0,d,d);
    ZXingWASM.readBarcodes(g.getImageData(0,0,d,d),OPC).then(function(l){return l[0]&&l[0].isValid?l[0].text:'';},function(){return '';}).then(function(txt){
      if(fin)return;if(!vid.isConnected){acaba();return;}
      var inv=txt&&txt.slice(0,4)===PREW?leeInvita(txt):null;if(inv){conecta(inv);return;}
      var o=txt?R.recibe(txt):null;
      if(performance.now()-t0>70&&lado>640)lado-=120; /* teléfono lento: analizar una imagen más chica */
      if(o){visto=t0;if(o.listo){avanza(1);recibida(o);return;}avanza(o.avance);}
      else if(txt&&txt.slice(0,3)!==PRE&&!visto)st.textContent='Ese código no es de Teixnematli';
      else if(visto&&t0-visto>2500){st.textContent='Vuelve a apuntar al código · '+pct+' %';visto=t0;pct=-1;}
      setTimeout(lee,8);
    });
  }
  function recibida(o){
    acaba();TX.buzz('success');
    descomprime(o.datos,o.tipo).then(function(txt){if(vid.isConnected)TX.sharedText(txt);},function(){if(vid.isConnected)falla('El código llegó dañado. Inténtalo otra vez.');});
  }
  document.addEventListener('visibilitychange',vis);abre();
  cargaLector().then(lee,function(){falla('No pude iniciar el lector de códigos. Actualiza «Android System WebView» en Play Store e inténtalo otra vez.');});
}
window.TXQR={mostrar:mostrar,escanear:escanear,busy:false,_:{Emisor:Emisor,Receptor:Receptor,comprime:comprime,descomprime:descomprime,arma:arma}};
})();
