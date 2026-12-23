// ============ CASI NADA 3D · base: estado, utilidades, dibujo en pixel para pantallas y sonido ============
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const RAPIDO=!!window.__RAPIDO;
let T_now=0,escribiendo=false;

// ---------- estado ----------
function S0(){return{diaNum:0,diaIdx:0,gap:1,cuerpo:70,ruido:25,marmol:0,cajas:0,planta:70,
  lazo:{mama:55,beto:55,sofia:25},fake:{racha:0,prod:100,seg:12},
  vistos:{},flags:{},final:null,hablando:null,camino:null,recorrido:[]};}
let S=S0();

const C={piel:'#c58a5c',piel2:'#a46a43',pielEnf:'#a3aa86',pielEnf2:'#7f8766',pelo:'#2a1c16',canas:'#b9b4ad',marmol:'#e4dfd4',marmol2:'#c4bdb0',vena:'#8f8a82'};

// ---------- utilidades ----------
let g=null; // lienzo 2D activo (caras del jefe, letreros, productos)
function R(x,y,w,h,c){g.fillStyle=c;g.fillRect(x|0,y|0,w|0,h|0);}
function P(x,y,c){g.fillStyle=c;g.fillRect(x|0,y|0,1,1);}
function clamp(v,a,b){return v<a?a:v>b?b:v;}
function lerp(a,b,t){return a+(b-a)*t;}
function hash(x,y,s){let h=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul((s|0)+1,1442695041);h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return (h>>>0)/4294967296;}
const HX={};
function hex(c){let v=HX[c];if(!v){const n=parseInt(c.slice(1),16);v=HX[c]=[n>>16&255,n>>8&255,n&255];}return v;}
const MX={};
function mix(a,b,t){t=clamp(t,0,1);const k=a+b+((t*64)|0);let r=MX[k];if(r)return r;const A=hex(a),B=hex(b);
  r='#'+[0,1,2].map(i=>Math.round(lerp(A[i],B[i],t)).toString(16).padStart(2,'0')).join('');MX[k]=r;return r;}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function fmt(n){if(n>=1000){const k=n/1000;return (k>=10?Math.round(k):Math.round(k*10)/10).toString().replace('.',',')+' mil';}return String(n);}
function veces(n){const w=['ninguna','una','dos','tres','cuatro','cinco','seis'][n]||String(n);return n===1?w+' vez':w+' veces';}
function promLazos(s){return (s.lazo.mama+s.lazo.beto+s.lazo.sofia)/3;}
const $=id=>document.getElementById(id);
function suave(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}
function amort(a,b,k,dt){return a+(b-a)*(1-Math.exp(-k*dt));}

// ============ sonido (todo sintetizado) ============
const A={ctx:null,master:null,on:true,amb:null,ruido:null};
try{if(localStorage.getItem('casinada.sonido')==='no')A.on=false;}catch(e){}
function audioInit(){
  if(A.ctx){if(A.ctx.state==='suspended')A.ctx.resume().catch(()=>{});return;}
  try{
    const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
    A.ctx=new AC();A.master=A.ctx.createGain();A.master.gain.value=A.on?0.7:0;A.master.connect(A.ctx.destination);
    const b=A.ctx.createBuffer(1,A.ctx.sampleRate*2,A.ctx.sampleRate),d=b.getChannelData(0);
    for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
    A.ruido=b;
    ambiente(nombreAmbiente());
  }catch(e){A.ctx=null;}
}
function sonido(on){A.on=on;if(A.master)A.master.gain.setTargetAtTime(on?0.7:0,A.ctx.currentTime,0.05);try{localStorage.setItem('casinada.sonido',on?'si':'no');}catch(e){}}
function tono(f,dur,tipo,vol,cuando,glide){
  if(!A.ctx||!A.on)return;
  try{
    const t0=A.ctx.currentTime+(cuando||0),o=A.ctx.createOscillator(),gn=A.ctx.createGain();
    o.type=tipo||'sine';o.frequency.setValueAtTime(f,t0);if(glide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*glide),t0+dur);
    gn.gain.setValueAtTime(0.0001,t0);gn.gain.exponentialRampToValueAtTime(vol||0.05,t0+0.01);gn.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    o.connect(gn);gn.connect(A.master);o.start(t0);o.stop(t0+dur+0.05);
  }catch(e){}
}
function soplo(dur,vol,tipo,freq,cuando){
  if(!A.ctx||!A.on||!A.ruido)return;
  try{
    const t0=A.ctx.currentTime+(cuando||0),src=A.ctx.createBufferSource(),f=A.ctx.createBiquadFilter(),gn=A.ctx.createGain();
    src.buffer=A.ruido;f.type=tipo||'lowpass';f.frequency.value=freq||800;
    gn.gain.setValueAtTime(0.0001,t0);gn.gain.exponentialRampToValueAtTime(vol||0.05,t0+0.005);gn.gain.exponentialRampToValueAtTime(0.0001,t0+dur);
    src.connect(f);f.connect(gn);gn.connect(A.master);src.start(t0,Math.random());src.stop(t0+dur+0.05);
  }catch(e){}
}
function ambiente(n){
  if(!A.ctx||!A.ruido)return;
  try{
    const ahora=A.ctx.currentTime;
    if(A.amb){const v=A.amb;v.g.gain.setTargetAtTime(0.0001,ahora,0.25);setTimeout(()=>v.nodos.forEach(x=>{try{if(x.stop)x.stop();}catch(e){}try{x.disconnect();}catch(e){}}),1500);A.amb=null;}
    const g2=A.ctx.createGain();g2.gain.value=0.0001;g2.connect(A.master);
    const nodos=[g2];
    const ruido=(tipo,freq,q,vol)=>{const s=A.ctx.createBufferSource();s.buffer=A.ruido;s.loop=true;const f=A.ctx.createBiquadFilter();f.type=tipo;f.frequency.value=freq;f.Q.value=q;const gg=A.ctx.createGain();gg.gain.value=vol;s.connect(f);f.connect(gg);gg.connect(g2);s.start();nodos.push(s,f,gg);return gg;};
    const osc=(tipo,freq,vol)=>{const o=A.ctx.createOscillator();o.type=tipo;o.frequency.value=freq;const gg=A.ctx.createGain();gg.gain.value=vol;o.connect(gg);gg.connect(g2);o.start();nodos.push(o,gg);return gg;};
    switch(n){
      case 'oficina':osc('sawtooth',55,0.010);ruido('lowpass',300,0.7,0.05);break;
      case 'oficina-noche':osc('sawtooth',55,0.007);ruido('lowpass',220,0.7,0.025);break;
      case 'metro':ruido('lowpass',170,0.9,0.22);osc('triangle',41,0.03);break;
      case 'calle':ruido('bandpass',480,0.5,0.08);break;
      case 'bosque':{const w=ruido('bandpass',650,0.4,0.10);const l=A.ctx.createOscillator();l.frequency.value=0.09;const lg=A.ctx.createGain();lg.gain.value=0.06;l.connect(lg);lg.connect(w.gain);l.start();nodos.push(l,lg);break;}
      case 'cocina':ruido('lowpass',900,0.6,0.025);break;
      case 'hospital':osc('sine',120,0.008);ruido('highpass',5000,0.6,0.008);break;
      case 'depa':case 'espejo':osc('sine',62,0.006);break;
      case 'terraza':ruido('bandpass',380,0.5,0.06);break;
      case 'titulo':ruido('bandpass',520,0.4,0.03);break;
      case 'lobby':ruido('bandpass',300,0.5,0.03);osc('sine',70,0.004);break;
      default:break;
    }
    g2.gain.setTargetAtTime(1,ahora,0.5);
    A.amb={g:g2,nodos};
  }catch(e){}
}
const SON={
  alarma:()=>{for(let i=0;i<6;i++)tono(i%2?880:988,0.11,'square',0.035,i*0.17);},
  vibra:()=>{for(let i=0;i<3;i++)tono(72,0.22,'sawtooth',0.05,i*0.38);}
};
function ping(){tono(1046,0.08,'sine',0.045);tono(1568,0.12,'sine',0.035,0.07);}
function ding(){tono(1318,0.09,'triangle',0.04);tono(1975,0.14,'triangle',0.03,0.05);}
function clic(){tono(620,0.03,'square',0.025);}
function crujido(){soplo(0.45,0.07,'lowpass',700);}
function blip(f,tipo){tono(f*(0.94+Math.random()*0.12),0.035,tipo||'square',0.01);}
function tecla(){soplo(0.018,0.035,'highpass',2600);}
function pajaro(){const f=2300+Math.random()*1100;tono(f,0.08,'sine',0.035,0,1.3);tono(f*1.08,0.07,'sine',0.028,0.11,0.85);}
function burbuja(){tono(170+Math.random()*130,0.06,'sine',0.025,0,1.7);}
function gota(){tono(1500+Math.random()*400,0.12,'sine',0.035,0,0.5);}
function chisporroteo(){soplo(0.04,0.018,'highpass',3600);}
function traqueteo(){soplo(0.08,0.05,'lowpass',320);}
function latidoSon(){tono(58,0.13,'sine',0.22);tono(52,0.12,'sine',0.16,0.17);}
function pasoSon(){soplo(0.03,0.035,'lowpass',420);}
function rebote(){tono(220,0.12,'square',0.04,0,0.5);soplo(0.08,0.05,'lowpass',900);}
function tropezon(){soplo(0.18,0.08,'lowpass',380);tono(160,0.15,'sawtooth',0.025,0,0.6);}
function kaching(){tono(1568,0.06,'square',0.03);tono(2093,0.18,'triangle',0.035,0.06);soplo(0.05,0.03,'highpass',4000,0.02);}
function sirena(){for(let i=0;i<6;i++)tono(i%2?740:960,0.32,'triangle',0.03,i*0.34);}
function pitidoPlano(){tono(880,2.6,'sine',0.03);}
function tic(){tono(1650,0.018,'square',0.018);}
function avanceRapido(){soplo(0.25,0.03,'bandpass',1800);tono(400,0.18,'sawtooth',0.012,0,2.2);}
function sonRebobinar(){for(let i=0;i<10;i++){tono(1200-i*60,0.09,'sawtooth',0.012,i*0.22,0.4);soplo(0.12,0.02,'highpass',3000,i*0.22);}}
let musTok=0;
function musica(modo){
  musTok++;const tok=musTok;if(!modo)return;
  const notas=modo==='calida'?[261.6,329.6,392,440,392,329.6,293.7,261.6]:[329.6,220,261.6,329.6,293.7,220,261.6,196];
  let i=0;
  const paso=()=>{if(tok!==musTok)return;const f=notas[i%notas.length];tono(f,1.5,'sine',0.045);tono(f*2,0.7,'triangle',0.01);i++;setTimeout(paso,i%8===0?1500:720);};
  paso();
}
function aleteo(){for(let i=0;i<7;i++)soplo(0.05,0.012,'bandpass',1500+Math.random()*900,i*0.06);}
let ultBeep=0;
function sonidosEscena(t,dt){
  if(!A.ctx||!A.on)return;
  const n=escena.nombre,v=escena.v;
  if(n==='oficina'){if(Math.random()<dt*(v==='noche'?1.2:6))tecla();}
  else if(n==='bosque'){if(Math.random()<dt*0.35)pajaro();}
  else if(n==='hospital'){if(!(S.flags.mamaMurio&&v==='quedate')&&t-ultBeep>1.4){ultBeep=t;tono(880,0.07,'sine',0.025);}}
  else if(n==='cocina'){if(v!=='noche'&&Math.random()<dt*2)burbuja();}
  else if(n==='espejo'){if(Math.random()<dt*0.3)gota();}
  else if(n==='calle'){if(Math.random()<dt*1.6)chisporroteo();}
  else if(n==='metro'){if(Math.random()<dt*0.6)traqueteo();}
}
