/* Fichas de proyecto: tema, clip, píxeles de fondo, ventana para jugar y compartir. */
{
const $=i=>document.getElementById(i),root=document.documentElement;
const lee=k=>{try{return localStorage.getItem(k)}catch(e){return null}},guarda=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};

/* El tema es el mismo que se eligió en la página principal */
const tb=$('tema'),pon=c=>{c?root.dataset.tema='claro':delete root.dataset.tema;tb.setAttribute('aria-label',c?'Cambiar a tema oscuro':'Cambiar a tema claro');$('tc').content=c?'#ffffff':'#000000'};
pon(root.dataset.tema==='claro');
tb.addEventListener('click',()=>{const c=root.dataset.tema!=='claro';pon(c);guarda('tema',c?'claro':'oscuro')});

/* El clip solo se baja si no pidieron menos movimiento, ahorro de datos ni pausa */
const clip=$('clip'),bp=$('pausa');
if(clip){
 const puede=!matchMedia('(prefers-reduced-motion: reduce)').matches&&!navigator.connection?.saveData;
 if(!puede)bp.hidden=true;
 else{
  const icono=q=>{bp.setAttribute('aria-label',q?'Reanudar video':'Pausar video');bp.innerHTML=`<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="${q?'M8 5.5v13l10.5-6.5z':'M7 5.5h3.6v13H7zM13.4 5.5H17v13h-3.6z'}"/></svg>`};
  const anda=()=>{if(!clip.src)clip.src=clip.dataset.src;clip.play().then(()=>clip.classList.add('on')).catch(()=>{})};
  let quieto=lee('quieto')==='1';icono(quieto);if(!quieto)anda();
  bp.addEventListener('click',()=>{quieto=!quieto;guarda('quieto',quieto?'1':'0');icono(quieto);quieto?clip.pause():anda()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)clip.pause();else if(!quieto&&!$('vis')?.open)anda()});
  $('vis')?.addEventListener('close',()=>{if(!quieto)anda()});
 }
}

/* Las capturas de celular llevan de fondo la misma captura en píxeles grandes */
const px=$('px'),tel=$('tel');
if(px&&tel){const dibuja=()=>{const w=px.width=18,h=px.height=12,g=px.getContext('2d'),r=tel.naturalWidth/w;g.drawImage(tel,0,tel.naturalHeight*.12,tel.naturalWidth,h*r,0,0,w,h)};
 tel.complete&&tel.naturalWidth?dibuja():tel.addEventListener('load',dibuja)}

/* Jugar o usar aquí mismo (la ventana está en ventana.js) */
const vis=$('vis');
if(vis)$('jugar').addEventListener('click',()=>{Ventana.juega(vis.dataset);clip?.pause()});

/* En iPhone y iPad el APK no sirve: no se ofrece */
if(/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){
 const a=document.querySelector('[data-apk]'),ins=$('instalar');
 if(a){if(vis)a.remove();else{const p=document.createElement('p');p.className='pronto';p.textContent='Solo para Android';a.replaceWith(p)}}
 if(ins)ins.hidden=true}

/* Compartir: la hoja del teléfono si existe; si no, copia el enlace */
const co=$('compartir');co.hidden=false;
co.addEventListener('click',async()=>{const u=document.querySelector('link[rel=canonical]').href,t=document.title;
 if(navigator.share){try{await navigator.share({title:t,url:u})}catch(e){}return}
 let ok=1;try{await navigator.clipboard.writeText(u)}catch(e){ok=0}
 const antes=co.textContent;co.textContent=ok?'Enlace copiado':'Copia la dirección de arriba';setTimeout(()=>{co.textContent=antes},2200)});

/* La captura que tocaste crece hasta ser la portada de la otra ficha */
document.querySelectorAll('.fila a').forEach(a=>a.addEventListener('click',()=>{const m=document.querySelector('.med');if(m)m.style.viewTransitionName='none';document.querySelectorAll('.fila span').forEach(s=>{s.style.viewTransitionName=''});a.querySelector('span').style.viewTransitionName='portada'}));
addEventListener('pageshow',e=>{if(!e.persisted)return;document.querySelectorAll('.fila span').forEach(s=>{s.style.viewTransitionName=''});const m=document.querySelector('.med');if(m)m.style.viewTransitionName=''});
}
