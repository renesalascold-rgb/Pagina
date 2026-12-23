/* Ventanas (jugar, ver fotos y buscar) y el botón «Atrás». Lo usan index.html y las fichas (p/ficha.js).

   Capas.abre(dialogo)    abre una ventana y agrega un paso al historial: con «Atrás» se cierra la ventana
                          en vez de salirse de la página.
   Capas.luego(funcion)   lo que sigue en esta misma página al cerrar la ventana (abrir un álbum, ir a una sección).
   Capas.pasos(n)         cuántos pasos dejó en el historial lo que se vio dentro de la ventana, para regresarlos juntos.
   Capas.va(direccion)    ir a otra página desde una ventana. Toma el lugar de su paso, así «Atrás» regresa a la página.
   Ventana.juega({w,n,h}) abre un juego o una app: w = dirección, n = nombre, h = '1' si se ve mejor acostado. */
{
const $=i=>document.getElementById(i),capas=new Set();
let pendiente=null,volviendo=0,dentro=0;
const corre=()=>{const f=pendiente;pendiente=null;f?.()};
/* Un paso que ya no tiene su ventana abierta (por ejemplo, si recargaron) deja de contar */
const limpia=()=>{if(history.state?.capa&&![...capas].some(d=>d.open))history.replaceState(null,'')};
limpia();
const alCerrar=d=>{const n=dentro;dentro=0;
 /* El navegador avisa del cierre un momento después: si ya la volvieron a abrir, ese aviso no cuenta.
    Y con un regreso en camino no se pide otro, que sacaría de la página. */
 if(d.open||volviendo)return;
 if(history.state?.capa!==d.id){corre();return}
 volviendo=setTimeout(()=>{volviendo=0;corre()},3000);history.go(-1-n)};
const abre=d=>{
 if(!capas.has(d)){capas.add(d);d.addEventListener('close',()=>alCerrar(d))}
 /* Cerraron una ventana y abrieron otra de inmediato: la nueva espera a que termine el regreso */
 if(volviendo){const antes=pendiente;pendiente=()=>{antes?.();abre(d)};return}
 d.showModal();
 /* Si el paso de la ventana anterior sigue ahí, se usa ese mismo */
 if(history.state?.capa){history.replaceState({capa:d.id},'');return}
 /* Con «#juegos» en la dirección, al regresar el navegador saltaría al inicio de esa sección */
 if(location.hash)history.replaceState(null,'',location.pathname+location.search);
 history.pushState({capa:d.id},'')};
addEventListener('popstate',()=>{const c=history.state?.capa;
 capas.forEach(d=>{if(d.open&&d.id!==c)d.close()});limpia();
 clearTimeout(volviendo);volviendo=0;
 /* Un momento después, para que el navegador termine de acomodar la página donde estaba */
 if(pendiente)setTimeout(corre,40)});
/* Si se guarda la página para volver a ella, que no aparezca con la ventana abierta */
addEventListener('pagehide',()=>capas.forEach(d=>{if(d.open)d.close()}));
window.Capas={abre,pasos:n=>{dentro=n},luego:f=>{pendiente=f},va:u=>location.replace(u)};

/* ---- Ventana para jugar o usar ---- */
const vis=$('vis');
if(vis){
 const aviso=$('vgira');let marco=null,dir='',acostado=false;
 const quita=()=>{marco?.remove();marco=null};
 const juega=({w,n,h})=>{quita();dir=w;acostado=h==='1';
  $('vt').textContent=n;aviso.hidden=!acostado;
  /* El marco se crea nuevo cada vez, para que el juego no deje pasos en el historial de la página */
  marco=document.createElement('iframe');marco.id='vfr';marco.title=n;marco.allow='fullscreen; autoplay; microphone; camera; gamepad; accelerometer; gyroscope; screen-wake-lock';marco.src=w;
  vis.append(marco);Capas.abre(vis);marco.focus()};
 /* Hay apps que dejan sus propios pasos en el historial (Arco, al cambiar de pantalla). El navegador que no los sabe contar
    regresa uno solo. */
 vis.addEventListener('close',()=>{let n=0;
  if(history.state?.capa)try{n=marco.contentWindow.navigation.currentEntry.index}catch(e){}
  Capas.pasos(n>0?n:0);quita()});
 $('vcerrar').addEventListener('click',()=>vis.close());
 $('vgirax').addEventListener('click',()=>{aviso.hidden=true;marco?.focus()});
 /* Pantalla completa de verdad donde se puede (y acostada si el juego lo pide); en iPhone se abre el juego solo */
 $('vfull').addEventListener('click',async()=>{
  const sola=()=>Capas.va(dir);
  if(!marco?.requestFullscreen||!document.fullscreenEnabled)return sola();
  try{await marco.requestFullscreen()}catch(e){return sola()}
  marco.focus();
  if(acostado)try{await screen.orientation.lock('landscape')}catch(e){}});
 window.Ventana={juega};
}
}
