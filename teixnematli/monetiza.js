/* Teixnematli: anuncio con recompensa (AdMob) y compras de Google Play (apagadas por ahora, ver «ventas»).
   No hay anuncios fijos: el único anuncio es el que la persona decide ver para recibir suministros o fragmentos de paquetes y naves.
   Solo funciona dentro de la app de Android; en el navegador no hace nada. */
(function(){
'use strict';
var CFG={
  // Ventas apagadas: todo se desbloquea con anuncios opcionales. Para vender hace falta la cuenta de comerciante (Google muestra
  // la dirección completa del vendedor) y los productos activos en Play Console; entonces pon true.
  ventas:false,
  // Bloque «Suministros con recompensa» de la cuenta de AdMob de René.
  rewardId:'ca-app-pub-5041682713201762/5315923627',
  // Con true siempre salen anuncios de prueba de Google (déjalo así durante la prueba cerrada, para que nadie toque
  // anuncios reales por accidente). Pon false en la versión que se mande a producción.
  pruebas:true
};
var PAY=window.TXPAY={ventas:CFG.ventas,ok:false,ads:false,prices:{},listo:false,   // listo: Google Play ya dijo qué productos están a la venta
 
  buy:function(){return Promise.resolve('no');},restore:function(){return Promise.resolve(false);},reward:function(){return Promise.resolve('no');}};
var C=window.Capacitor;
var nativo=!!(C&&typeof C.isNativePlatform==='function'&&C.isNativePlatform());
if(!nativo||!C.Plugins)return;
var Ad=C.Plugins.AdMob,NP=CFG.ventas?C.Plugins.NativePurchases:null;
function T(){return window.TX&&window.TX.tienda;}
function valida(p){return !!p&&String(p.purchaseState)==='1';}
/* apoyo voluntario: se agradece una vez por pago y se consume, para que se pueda repetir */
function esApoyo(p){var t=T();return !!(p&&t&&t.apoyo&&p.productIdentifier===t.apoyo);}
function agradece(p){
  var k=String(p.purchaseToken||p.transactionId||p.orderId||''),v='';try{v=localStorage.getItem('tx-apoyo')||'';}catch(e){}
  if(k&&v===k)return;try{localStorage.setItem('tx-apoyo',k);}catch(e){}T().gracias();
}
function consume(p){if(p&&p.purchaseToken&&NP.consumePurchase)NP.consumePurchase({purchaseToken:p.purchaseToken}).catch(function(){});}

/* ---- compras ---- */
PAY.ok=!!NP;
function sync(){
  if(!NP||!T())return Promise.resolve(false);
  return NP.getPurchases({productType:'inapp'}).then(function(r){
    var L=((r&&r.purchases)||[]).filter(valida);L.filter(esApoyo).forEach(function(p){agradece(p);consume(p);});
    var ids=L.filter(function(p){return !esApoyo(p);}).map(function(p){return p.productIdentifier;});
    T().setOwned(ids);return true;
  }).catch(function(){return false;/* sin conexión: se conserva lo guardado */});
}
function precios(){
  if(!NP||!T())return;
  NP.getProducts({productIdentifiers:T().ids,productType:'inapp'}).then(function(r){
    ((r&&r.products)||[]).forEach(function(p){if(p&&p.identifier&&p.priceString)PAY.prices[p.identifier]=p.priceString;});
    PAY.listo=true;T().refresh();
  }).catch(function(e){
    if(e&&e.code==='PRODUCT_NOT_FOUND'){PAY.listo=true;T().refresh();}   // todavía no hay ningún producto activo
  });
}
/* si se abrió sin conexión, los precios se piden otra vez al volver */
function reintenta(){if(!PAY.listo)precios();}
window.addEventListener('online',reintenta);
document.addEventListener('visibilitychange',function(){if(!document.hidden)reintenta();});
PAY.buy=function(id){
  if(!NP||!T())return Promise.resolve('no');
  return NP.purchaseProduct({productIdentifier:id,productType:'inapp',quantity:1}).then(function(tx){
    if(tx&&tx.productIdentifier===id&&valida(tx)){T().grant(id);return 'ok';}
    return 'pendiente';
  }).catch(function(e){
    if(e&&e.code==='PURCHASE_PENDING')return 'pendiente';   // pago en efectivo: se desbloquea cuando Google lo confirme
    // Cancelada o fallida: por si ya la tenía comprada, se vuelve a revisar.
    return sync().then(function(){return T().has(id)?'ok':'no';});
  });
};
PAY.apoya=function(){
  if(!NP||!T())return Promise.resolve('no');
  return NP.purchaseProduct({productIdentifier:T().apoyo,productType:'inapp',quantity:1,isConsumable:true}).then(function(tx){
    if(tx&&valida(tx)){agradece(tx);return 'ok';}return 'pendiente';
  }).catch(function(e){return e&&e.code==='PURCHASE_PENDING'?'pendiente':'no';});
};
PAY.restore=function(){
  if(!NP)return Promise.resolve(false);
  return Promise.resolve(NP.restorePurchases?NP.restorePurchases():null).catch(function(){}).then(sync);
};
if(NP&&NP.addListener){
  NP.addListener('transactionUpdated',function(tx){
    if(!valida(tx)||!tx.productIdentifier||!T())return;
    if(esApoyo(tx)){agradece(tx);consume(tx);}else T().grant(tx.productIdentifier);
  });
}
if(NP)sync().then(precios);

/* ---- anuncio con recompensa (opcional) ---- */
PAY.ads=!!Ad;
var listo=null,viendo=false;
/* donde la ley lo pide, la persona puede cambiar su respuesta sobre los anuncios (botón en Política de privacidad) */
function guardaUmp(i){if(i&&i.privacyOptionsRequirementStatus)try{localStorage.setItem('tx-ump',i.privacyOptionsRequirementStatus==='REQUIRED'?'1':'');}catch(e){}return i;}
PAY.eligio=function(){try{return !!Ad&&localStorage.getItem('tx-ump')==='1';}catch(e){return false;}};
PAY.opciones=function(){return Ad.requestConsentInfo().then(guardaUmp).then(function(){return Ad.showPrivacyOptionsForm();});};
function prepara(){
  if(!Ad)return Promise.reject();
  if(!listo){
    listo=Ad.initialize({initializeForTesting:CFG.pruebas}).then(function(){
      return Ad.requestConsentInfo().then(guardaUmp).then(function(info){
        if(info&&info.isConsentFormAvailable&&info.status==='REQUIRED')return Ad.showConsentForm().then(guardaUmp);
        return info;
      }).catch(function(){return null;});
    }).then(function(info){
      if(info&&info.canRequestAds===false)throw new Error('sin consentimiento');
    });
    listo.catch(function(){listo=null;});
  }
  return listo;
}
PAY.reward=function(){
  // Devuelve 'ok' (vio el anuncio completo), 'cancel' (lo cerró antes) o 'no' (no hubo anuncio).
  if(!Ad||viendo)return Promise.resolve('no');
  viendo=true;
  return prepara().then(function(){
    return Ad.prepareRewardVideoAd({adId:CFG.rewardId,isTesting:CFG.pruebas});
  }).then(function(){
    return Ad.showRewardVideoAd();
  }).then(function(item){
    viendo=false;return item?'ok':'no';
  }).catch(function(e){
    viendo=false;return (e&&e.code==='REWARDED_AD_CANCELLED')?'cancel':'no';
  });
};
})();
