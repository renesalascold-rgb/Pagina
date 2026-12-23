// ============ historia: una decisión, tres vidas ============
const VOZ={
  'N':{c:'#a8a094'},
  'Mamá':{c:'#ff9e6b',b:520},'Beto':{c:'#f4d35e',b:300},'Sofía':{c:'#7fd1c4',b:620},
  'Jefe':{c:'#b5cf6b',b:170,tipo:'sawtooth',dig:true},'Trabajo':{c:'#b5cf6b',b:900,dig:true},
  'El Estoico':{c:'#efe9dc',b:110,dig:true},'El Gurú':{c:'#f2c14e',b:240,dig:true},'El Carrito':{c:'#ff7ab6',b:760,dig:true},
  'Doña Lupe':{c:'#f0a36b',b:480},'Doctor':{c:'#dfe7ef',b:260}
};

function espejoTexto(s){
  const p=[];
  if(s.marmol>=3)p.push('La piedra ya te cubre media cara. Ya no te tiembla el ojo. Ya no te tiembla nada.');
  else if(s.marmol>=1)p.push('Tienes manchas grises en la cara, frías como el lavabo.');
  if(s.ruido>=70)p.push('En la frente te salieron ojitos rojos. Parpadean cada vez que algo vibra.');
  else if(s.ruido>=45)p.push('El teléfono ya no se te despega de la mano. Te ilumina la cara de azul, como a un pez de acuario.');
  if(s.cuerpo<35)p.push('La piel se te puso del color de la oficina.');
  else if(s.cuerpo<55)p.push('Las ojeras ya tienen ojeras.');
  if(promLazos(s)<22)p.push('Hace días que no hablas con nadie. Tu boca se está borrando.');
  if(s.cajas>=3)p.push('Detrás de ti, en el reflejo, las cajas casi llegan al techo.');
  if(!p.length)p.push('Te ves cansado. Pero te ves. Eso ya es mucho.');
  return p.slice(0,3).join(' ');
}

// hotspots que se repiten
const HS_SOFIA=(verbo,pasos,fin)=>({en:'sofia',verbo,pasos,fin:!!fin,queda:!!fin,una:!fin});
const HS_ESCRITORIO={en:'escritorio',verbo:'Sentarte a trabajar',fin:true,pasos:[]};

// lo que hay en la vereda del bosque (también se usa en «Solo caminar en el bosque»)
const HS_BOSQUE=()=>[
  {en:'musgo',verbo:'Tocar el musgo',una:true,pasos:[{q:'N',t:'El musgo está frío y mojado. Hace semanas que no tocabas nada que no fuera una pantalla.'}]},
  {en:'arroyo',verbo:'Escuchar el arroyo',una:true,pasos:[{q:'N',t:'Te paras en el puente. El agua no tiene nada que decirte. Te quedas a oírla.'}]},
  {en:'mariposas',verbo:'Mirar las mariposas',una:true,pasos:[{q:'N',t:'Monarcas. Cruzaron tres países para venir a descansar en un árbol. Nadie les dice flojas.'}]},
  {en:'venado',verbo:'Quedarte quieto',una:true,pasos:[{q:'N',t:'Un venado te mira. No te mide, no te cuenta, no te sigue. Te mira y ya.'}]},
  {en:'tronco',verbo:'Sentarte en el tronco',fin:true,queda:true,pasos:[]}
];

// ---------- prólogo: la única decisión ----------
const PROLOGO=()=>[
  {card:'Día 0',sub:'Domingo en la noche'},
  {esc:'depa',v:'noche'},
  {q:'N',t:'Mañana empiezas en la oficina. Tienes veinticuatro años, una planta que te regaló tu mamá y un teléfono que no se calla.'},
  {q:'N',t:'Esta noche vas a decidir cómo vas a vivir. Solo una vez. Después ya no vas a poder escoger.'},
  {explorar:{esc:'depa',v:'noche',desde:'puerta',obj:'Camina por el cuarto con las flechas, o tocando donde quieras ir. Tres cosas te hablan.',hs:[
    {en:'foto',verbo:'Mirar la foto',pasos:[{q:'Mamá',msg:true,t:'Mijo, no se te olvide comer. Y dormir. Lo demás sale solo.'},{decidir:'casi'}]},
    {en:'laptop',verbo:'Abrir la laptop',pasos:[{q:'El Carrito',t:'TENLO TODO. LO QUE QUIERAS, CUANDO QUIERAS. TE LO MERECES.'},{decidir:'tener'}]},
    {en:'telefono',verbo:'Ver el teléfono',pasos:[{q:'El Estoico',t:'SÉ DE PIEDRA. DISCIPLINA. ÉXITO. NO NECESITES A NADIE.'},{q:'El Gurú',t:'MIENTRAS TÚ DUERMES, ALGUIEN MÁS CONSTRUYE TU SUEÑO.'},{decidir:'piedra'}]}
  ]}}
];

// ---------- las tres vidas ----------
const CAMINOS={
piedra:{nombre:'Ser de piedra',frase:'disciplina, éxito, no necesitar a nadie',fin:'Piedra',
  rut:{esc:[['depa','noche'],['metro',null],['oficina',null],['oficina','noche']],txt:['5:00 a.m.','metro','once horas','más horas'],finde:['oficina','noche','también en fin de semana']},
  final:{esc:'lobby',v:null,frase:'Tu busto en el lobby. Nadie lo mira.',flags:{mamaMurio:true},marmol:5},
  cuentas:['«Buenos días» de tu mamá: 90. Contestados: ninguno, salvo audios de cuatro segundos.','Mensajes de voz que escuchaste demasiado tarde: 14.','Horas extra sin pagar: 300.','Veces que fuiste al bosque: 0. Estaba a hora y media.'],
  caps:[
  {num:1,sub:'Lunes',st:{cuerpo:70,ruido:32,marmol:0,cajas:0,planta:70,mama:55,beto:55,sofia:25,prod:100,seg:12,racha:1},
   res:{esc:'depa',v:'noche',cap:'A las cinco: lagartijas para la cámara.'},
   pasos:()=>[
    {esc:'depa',v:'noche'},{son:'alarma'},
    {q:'N',t:'5:00 a.m. El club de las cinco. Tus ojos todavía no saben que ya es lunes.'},
    {q:'El Estoico',t:'LOS DÉBILES DUERMEN. TÚ NO ERES DÉBIL.'},
    {juego:{tipo:'lagartijas',nivel:1}},
    {esc:'metro'},
    {juego:{tipo:'metro'}},
    {q:'N',t:'Escuchas al Gurú a doble velocidad. Doscientas personas a diez centímetros de ti, y tú en tu proceso.'},
    {esc:'oficina'},
    {q:'Jefe',t:'¡BUENOS DÍAS, FAMILIA! ESTE TRIMESTRE VAMOS A DAR EL 110 %.'},
    {explorar:{esc:'oficina',desde:'entrada',obj:'Ve a tu escritorio.',hs:[
      HS_SOFIA('Saludar a Sofía',[{q:'Sofía',t:'Hola... soy Sofía, la del escritorio de al lado. Llevo dos años aquí y nadie se sabe mi nombre.'},{q:'N',t:'Te pones los audífonos. No es personal: es enfoque.'}]),
      HS_ESCRITORIO]}},
    {juego:{tipo:'correos',nivel:1}},
    {q:'Jefe',t:'¡ESO ES ACTITUD! ASÍ SE EMPIEZA EN ESTA FAMILIA.'},
    {q:'Mamá',msg:true,t:'¿Cómo te fue en tu primer día, mijo?'},
    {q:'N',t:'Le mandas un audio de cuatro segundos: «Bien, ma, luego te cuento». Luego no le cuentas.'}]},
  {num:12,sub:'Viernes',st:{cuerpo:60,ruido:44,marmol:1,cajas:0,planta:55,mama:48,beto:38,sofia:20,prod:125,seg:90,racha:12},
   res:{esc:'oficina',v:'noche',cap:'Los tacos con Beto: «otro día».'},
   pasos:()=>[
    {esc:'oficina',v:'noche'},
    {q:'N',t:'Viernes, 9:10 p.m. Eres el último en la oficina. El Gurú dice que eso es buena señal.'},
    {q:'Beto',msg:true,t:'Carnal, ¿tacos hoy en los de siempre? Como en la prepa.'},
    {q:'N',t:'No le contestas. No por malo: por disciplina.'},
    {juego:{tipo:'correos',nivel:2,noche:true}},
    {q:'Beto',msg:true,t:'Va, otro día.'},
    {q:'El Gurú',t:'LOS DEMÁS ESTÁN EN TACOS. TÚ ESTÁS EN TU PROCESO.'},
    {q:'N',t:'Te duele la espalda, abajo, a la derecha. Le vas a poner atención luego.'}]},
  {num:28,sub:'Domingo',st:{cuerpo:52,ruido:54,marmol:1,cajas:0,planta:40,mama:36,beto:30,sofia:16,prod:140,seg:160,racha:28},
   res:{esc:'depa',v:'manana',cap:'El mole de tu mamá se quedó en un tupper.'},
   pasos:()=>[
    {esc:'depa',v:'manana'},
    {q:'Mamá',msg:true,t:'Mijo, hoy hice mole. Te espero a las 3. Si no puedes, no pasa nada.'},
    {q:'Mamá',msg:true,t:'Ah, y fíjate que ayer me mareé en el mercado. Nada grave, ya ves cómo soy.'},
    {q:'N',t:'Tu dedo escribe «no puedo, ma, tengo trabajo» antes de que tú lo pienses.'},
    {explorar:{esc:'depa',v:'manana',desde:'ventana',obj:'Es domingo. Ve a la laptop.',hs:[
      {en:'foto',verbo:'Mirar la foto',una:true,pasos:[{q:'N',t:'La foto de tu mamá. La volteas para que no te vea trabajar.'}]},
      {en:'laptop',verbo:'Abrir la laptop',fin:true,pasos:[]}]}},
    {juego:{tipo:'correos',nivel:2,dur:15}},
    {q:'Mamá',msg:true,t:'Te guardé en un tupper :)'},
    {q:'N',t:'El tupper se va a quedar en tu refri hasta que le salga una flor gris. No lo vas a abrir.'}]},
  {num:45,sub:'Miércoles',st:{cuerpo:42,ruido:66,marmol:2,cajas:0,planta:30,mama:28,beto:22,sofia:6,prod:160,seg:260,racha:45},
   res:{esc:'oficina',v:null,cap:'Sofía se desmayó. Nadie dejó de teclear.'},
   pasos:()=>[
    {esc:'oficina'},
    {q:'Jefe',t:'FAMILIA: VIENE UNA REESTRUCTURA. NADIE SERÁ DESPEDIDO. ALGUNOS SERÁN LIBERADOS.'},
    {q:'N',t:'Liberaron a don Memo. Diecinueve años aquí. Su taza sigue en el escritorio.'},
    {q:'N',t:'Sofía está muy pálida. Teclea con una mano y con la otra se aprieta el pecho.'},
    {q:'El Estoico',t:'NO ES TU PROBLEMA. CONTROLA LO QUE PUEDES CONTROLAR: TU BANDEJA.'},
    {juego:{tipo:'correos',nivel:3,evento:'sofia'}},
    {fx:s=>{s.flags.sofiaSeFue=true;}},
    {q:'N',t:'Se la llevan los paramédicos. Nadie deja de teclear. Tú tampoco.'},
    {q:'Trabajo',msg:true,t:'AVISO: HOY NO USEN EL ELEVADOR DE CARGA. GRACIAS, FAMILIA.'},
    {q:'N',t:'En la noche ves su lugar vacío y sientes algo. Dura poquito. El video dice que eso es debilidad saliendo del cuerpo.'}]},
  {num:62,sub:'Sábado',st:{cuerpo:34,ruido:76,marmol:2,cajas:0,planta:22,mama:22,beto:6,sofia:0,prod:175,seg:420,racha:62,flags:{sofiaSeFue:true}},
   res:{esc:'depa',v:'noche',cap:'Viste la despedida de Beto en la historia de alguien más.'},
   pasos:()=>[
    {esc:'depa',v:'noche'},
    {q:'Beto',msg:true,t:'Me voy a vivir a Querétaro. Hoy es la despedida. Te iba a decir en persona, pero ya no contestas.'},
    {q:'El Estoico',t:'LA GENTE VA Y VIENE. EL PROPÓSITO SE QUEDA.'},
    {q:'N',t:'Retiro de disciplina: ayuno, agua helada y lagartijas. Lo transmites en vivo.'},
    {juego:{tipo:'lagartijas',nivel:2}},
    {q:'N',t:'En la noche ves la despedida en la historia de alguien más. Beto sale riéndose con todo el cuerpo.'},
    {q:'N',t:'Le das like. Es lo único que le das.'}]},
  {num:79,sub:'Martes',st:{cuerpo:26,ruido:86,marmol:3,cajas:0,planta:14,mama:16,beto:4,sofia:0,prod:210,seg:640,racha:79,flags:{sofiaSeFue:true}},
   res:{esc:'espejo',v:null,cap:'Ascenso. Catorce mensajes de voz sin escuchar.'},
   pasos:()=>[
    {esc:'espejo'},
    {q:'N',t:'Te miras en el espejo del baño.'},
    {q:'N',t:s=>espejoTexto(s)},
    {q:'N',t:'Se parece a ti como se parece una foto vieja.'},
    {esc:'oficina'},
    {q:'Jefe',t:'¡FELICIDADES! ERES GERENTE JR. DE SINERGIA HUMANA. SOLO NECESITAMOS TU DISPONIBILIDAD TOTAL.'},
    {q:'N',t:'Firmas. Te dan una placa con tu nombre mal escrito.'},
    {q:'Mamá',msg:true,t:'Mijo, fui al doctor. Dice que es el corazón. No te preocupes.'},
    {q:'N',t:'No te preocupas. Lo dice el mensaje.'},
    {q:'N',t:'Tienes catorce mensajes de voz sin escuchar. Todos de ella. Los vas a escuchar el domingo. Siempre es el domingo.'}]},
  {num:90,sub:'Sábado',st:{cuerpo:18,ruido:94,marmol:4,cajas:0,planta:6,mama:10,beto:0,sofia:0,prod:240,seg:900,racha:90,flags:{sofiaSeFue:true}},
   res:{esc:'hospital',v:'vacio',cap:'Terminaste la entrega. Llegaste a las 11:40 p.m.'},
   pasos:()=>[
    {esc:'oficina'},
    {q:'Jefe',t:'FAMILIA: HOY NADIE SE VA HASTA QUE SALGA LA ENTREGA. LOS QUIERO MUCHO. NO ES OPCIONAL.'},
    {son:'vibra'},
    {q:'N',t:'4:12 p.m. Vibra tu teléfono. Es doña Lupe, la vecina de tu mamá.'},
    {q:'Doña Lupe',t:'Mijo, tu mamá se puso muy mal. La trajimos al General. Pregunta por ti. Ven, por favor.'},
    {q:'El Estoico',t:'NO CONTROLAS LO QUE LE PASA. SOLO TU RESPUESTA. RESPONDE: TERMINA.'},
    {q:'N',t:'Hace noventa días decidiste cómo vivir. Hoy ya no decides nada.'},
    {juego:{tipo:'correos',nivel:4,llamadas:true,dur:22}},
    {q:'N',t:'La entrega sale a las 7:58 p.m. El jefe manda un emoji de fuego.'},
    {esc:'hospital',v:'vacio'},
    {q:'N',t:'Llegas a urgencias a las 11:40 p.m.'},
    {q:'Doña Lupe',t:'Se fue a las nueve y cuarto, mijo. Preguntó por ti hasta el final. Le dije que ya venías.'},
    {q:'N',t:'Le dijo que ya venías. Fue lo último que alguien le dijo.'},
    {fx:s=>{s.flags.mamaMurio=true;}},
    {esc:'cocina',v:'velorio'},
    {q:'N',t:'En el velorio no lloras. Los videos te enseñaron bien.'},
    {q:'N',t:'Revisas el teléfono tres veces. Tienes cuarenta y dos correos.'},
    {q:'N',t:'En la madrugada escuchas por fin los catorce mensajes de voz. El último es del martes.'},
    {q:'Mamá',msg:true,t:'Mijo, me siento rara. ¿Me llamas cuando puedas?'},
    {q:'N',t:'Cuando puedas.'},
    {fx:s=>{s.marmol=5;}},
    {esc:'lobby'},
    {q:'N',t:'El lunes regresas a trabajar. Te ofrecen el día libre y no lo tomas.'},
    {q:'N',t:'Un año después ponen tu busto en el lobby: Empleado del Mes. Es de mármol. Se te parece mucho.'},
    {q:'El Estoico',t:'LO LOGRASTE. ERES DE PIEDRA.'},
    {q:'N',t:'Nadie lo mira. La gente pasa viendo su teléfono.'},
    {finalCamino:'piedra'}]}
  ]},

tener:{nombre:'Tenerlo todo',frase:'comprar, pedir, merecer',fin:'Caja',
  rut:{esc:[['depa','manana'],['metro',null],['oficina',null],['calle','sola']],txt:['paquetes','metro','once horas','ofertas'],finde:['depa','manana','pedir comida, abrir cajas']},
  final:{esc:'depa',v:'caja',frase:'Ella no puede hablar. Tú puedes y no lo haces.',flags:{},cajas:12},
  cuentas:['Compras en noventa días: 87.','Deuda: 43 mil pesos.','«Buenos días» de tu mamá: 90. Contestados: 31, con un sticker.','Veces que fuiste al bosque: 0. Estaba a hora y media.'],
  caps:[
  {num:1,sub:'Lunes',st:{cuerpo:66,ruido:36,marmol:0,cajas:1,planta:65,mama:55,beto:55,sofia:25,prod:100,seg:20,racha:0},
   res:{esc:'depa',v:'manana',cap:'Tres compras antes del desayuno.'},
   pasos:()=>[
    {esc:'depa',v:'manana'},
    {q:'N',t:'6:10 a.m. Te despierta el timbre: llegó un paquete. No te acuerdas qué pediste. Igual te emociona.'},
    {q:'El Carrito',t:'BUENOS DÍAS. TE LO MERECES. ¿QUÉ TE MERECES HOY?'},
    {juego:{tipo:'carrito'}},
    {esc:'metro'},
    {juego:{tipo:'metro'}},
    {esc:'oficina'},
    {explorar:{esc:'oficina',desde:'entrada',obj:'Ve a tu escritorio.',hs:[
      HS_SOFIA('Saludar a Sofía',[{q:'Sofía',t:'Hola... soy Sofía. ¿Tú también vienes de lejos?'},{q:'N',t:'Le contestas viendo un anuncio en el teléfono. Se te olvida su cara antes de sentarte.'}]),
      HS_ESCRITORIO]}},
    {juego:{tipo:'correos',nivel:1}},
    {esc:'depa',v:'noche'},
    {q:'N',t:'En la noche pides hamburguesas. El repartidor es la única persona que te mira a los ojos en todo el día.'},
    {q:'N',t:'Le das cinco estrellas. Él te da una bolsa tibia. Es lo más parecido a un abrazo que vas a tener esta semana.'}]},
  {num:12,sub:'Viernes',st:{cuerpo:58,ruido:46,marmol:0,cajas:3,planta:52,mama:48,beto:40,sofia:20,prod:105,seg:40,racha:0},
   res:{esc:'calle',v:'sola',cap:'Pediste los tacos a domicilio. Llegaron fríos.'},
   pasos:()=>[
    {esc:'calle',v:'sola'},
    {q:'Beto',msg:true,t:'Carnal, ¿tacos hoy en los de siempre? Como en la prepa.'},
    {explorar:{esc:'calle',v:'sola',desde:'izq',obj:'Beto te espera en la taquería.',hs:[
      {en:'tiendita',verbo:'Entrar a la tiendita',una:true,pasos:[{q:'N',t:'Compras unas papas que no se te antojaban. Te las comes en la banqueta.'}]},
      {en:'taqueria',verbo:'Entrar a la taquería',fin:true,queda:true,pasos:[
        {q:'N',t:'Desde la puerta ves a Beto riéndose con el taquero. Hay mucha gente. Te da flojera la gente.'},
        {q:'N',t:'Te das la vuelta y pides los mismos tacos a domicilio.'}]}]}},
    {esc:'depa',v:'noche'},
    {q:'N',t:'Llegan fríos.'},
    {q:'Beto',msg:true,t:'Te guardé lugar, wey. ¿Qué pasó?'},
    {q:'N',t:'Le mandas un sticker. Los stickers no tienen cara.'}]},
  {num:28,sub:'Domingo',st:{cuerpo:50,ruido:56,marmol:0,cajas:5,planta:40,mama:36,beto:32,sofia:16,prod:105,seg:70,racha:0},
   res:{esc:'depa',v:'manana',cap:'Mole de aplicación, en recipiente de plástico.'},
   pasos:()=>[
    {esc:'depa',v:'manana'},
    {q:'Mamá',msg:true,t:'Mijo, hoy hice mole. Te espero a las 3. Si no puedes, no pasa nada.'},
    {q:'Mamá',msg:true,t:'Ah, y fíjate que ayer me mareé en el mercado. Nada grave, ya ves cómo soy.'},
    {q:'N',t:'Ir hasta su casa son dos horas de camión. Hay una aplicación que trae mole en cuarenta minutos.'},
    {juego:{tipo:'carrito',items:'mole'}},
    {q:'N',t:'El mole llega en un recipiente de plástico. Está rico. Le falta algo y no sabes qué.'},
    {q:'Mamá',msg:true,t:'¿Entonces no vienes? No pasa nada, mijo :)'}]},
  {num:45,sub:'Miércoles',st:{cuerpo:42,ruido:70,marmol:0,cajas:8,planta:28,mama:30,beto:26,sofia:8,prod:105,seg:110,racha:0},
   res:{esc:'oficina',v:null,cap:'Sofía te escribió. La dejaste en visto.'},
   pasos:()=>[
    {esc:'depa',v:'manana'},
    {q:'N',t:'Buen Fin. Tu tarjeta de crédito tiene un límite. Tú no.'},
    {juego:{tipo:'carrito',nivel:2}},
    {esc:'oficina'},
    {explorar:{esc:'oficina',desde:'entrada',obj:'Ve a tu escritorio.',hs:[
      HS_SOFIA('Hablar con Sofía',[{q:'Sofía',t:'¿Subimos por un café? Te ves cansado.'},{q:'N',t:'Le dices que no puedes: estás esperando un paquete. Es verdad.'}]),
      HS_ESCRITORIO]}},
    {juego:{tipo:'correos',nivel:2}},
    {q:'Sofía',msg:true,t:'Oye, ¿ya no hablamos? Me voy de la empresa el viernes.'},
    {q:'N',t:'La dejas en visto. No por malo: estabas viendo ofertas.'},
    {fx:s=>{s.flags.sofiaSeFue=true;}}]},
  {num:62,sub:'Sábado',st:{cuerpo:36,ruido:78,marmol:0,cajas:10,planta:18,mama:24,beto:10,sofia:2,prod:105,seg:150,racha:0,flags:{sofiaSeFue:true}},
   res:{esc:'depa',v:'noche',cap:'Una tarjeta de regalo en lugar de un abrazo.'},
   pasos:()=>[
    {esc:'depa',v:'noche'},
    {q:'Beto',msg:true,t:'Me voy a Querétaro. Hoy es la despedida en los tacos. Ven, ¿no?'},
    {q:'N',t:'Le mandas una tarjeta de regalo de quinientos pesos. Es más fácil que un abrazo.'},
    {q:'Beto',msg:true,t:'Gracias, carnal. Hubiera preferido verte.'},
    {explorar:{esc:'depa',v:'noche',desde:'puerta',obj:'Tu cuarto. Ya casi no se ve el piso.',hs:[
      {en:'caja',verbo:'Abrir una caja',una:true,pasos:[{q:'N',t:'Abres una caja. Adentro hay otra caja. Así llegó, no es metáfora.'}]},
      {en:'cama',verbo:'Acostarte',fin:true,pasos:[{q:'N',t:'Te duermes viendo videos de gente que abre cajas.'}]}]}}]},
  {num:79,sub:'Martes',st:{cuerpo:30,ruido:86,marmol:0,cajas:12,planta:10,mama:18,beto:6,sofia:0,prod:105,seg:190,racha:0,flags:{sofiaSeFue:true}},
   res:{esc:'espejo',v:null,cap:'Cuarenta y tres mil pesos de deuda.'},
   pasos:()=>[
    {esc:'espejo'},
    {q:'N',t:'Te miras en el espejo del baño.'},
    {q:'N',t:s=>espejoTexto(s)},
    {q:'N',t:'Debes cuarenta y tres mil pesos. Te llegan correos de cobranza en mayúsculas.'},
    {q:'Mamá',msg:true,t:'Mijo, fui al doctor. Dice que es el corazón. No te preocupes.'},
    {q:'N',t:'Te preocupas. Compras un reloj que te mide el ritmo cardiaco. Para ti.'}]},
  {num:90,sub:'Sábado',st:{cuerpo:26,ruido:92,marmol:0,cajas:12,planta:4,mama:12,beto:4,sofia:0,prod:105,seg:230,racha:0,flags:{sofiaSeFue:true}},
   res:{esc:'hospital',v:'mama',cap:'El teléfono en «no molestar». Doce llamadas perdidas.'},
   pasos:()=>[
    {esc:'depa',v:'manana'},
    {q:'N',t:'Es día de ofertas. Pones el teléfono en «no molestar» para comprar tranquilo.'},
    {juego:{tipo:'carrito',nivel:3}},
    {q:'N',t:'A las 11 de la noche ves las llamadas perdidas. Doce. Todas de doña Lupe.'},
    {esc:'hospital',v:'mama'},
    {q:'Doña Lupe',t:'Le dio un derrame, mijo. Está viva, pero ya no puede hablar.'},
    {q:'N',t:'Te sientas junto a ella. Te mira. Abre la boca y no sale nada.'},
    {q:'N',t:'Noventa días de «buenos días» sin contestar. Ahora es ella la que no puede contestar.'},
    {q:'N',t:'No sabes qué hacer con las manos. Abres la aplicación.'},
    {juego:{tipo:'carrito',sala:true}},
    {esc:'depa',v:'caja'},
    {q:'N',t:'Las cajas siguen llegando a tu departamento. Tú ya casi no llegas a ningún lado.'},
    {q:'N',t:'Los domingos vas a verla. Ella no puede hablar. Tú puedes y no lo haces: miras el teléfono.'},
    {q:'El Carrito',t:'¿VACÍO? TENEMOS ALGO PARA ESO. SIEMPRE TENEMOS ALGO PARA ESO.'},
    {q:'N',t:'Hasta abajo de todas las cajas está el tupper de tu mamá. Nunca se lo regresaste.'},
    {finalCamino:'tener'}]}
  ]},

casi:{nombre:'Casi nada',frase:'dormir, comer con los tuyos, querer',fin:'Casi nada',
  rut:{esc:[['depa','manana'],['metro',null],['oficina',null],['cocina','visita']],txt:['siete horas de sueño','metro','ocho horas','cenar con alguien'],finde:['cocina','visita','domingo con tu mamá']},
  final:{esc:'bosque',v:'final',frase:'Te dolió todo. Pero estabas ahí.',flags:{mamaMurio:true,despedida:true}},
  cuentas:['«Buenos días» de tu mamá: 90. Contestados: 90.','Horas extra sin pagar: 0. Te costó un ascenso.','Veces que fuiste al bosque: 3.','Moles que hiciste con ella: 9.'],
  caps:[
  {num:1,sub:'Lunes',st:{cuerpo:74,ruido:22,marmol:0,cajas:0,planta:75,mama:62,beto:58,sofia:30,prod:100,seg:12,racha:0},
   res:{esc:'depa',v:'manana',cap:'Siete horas de sueño. El sol de las 6:40.'},
   pasos:()=>[
    {esc:'depa',v:'manana'},{son:'alarma'},
    {q:'N',t:'6:10 a.m. Dormiste siete horas. En esta ciudad, eso ya es una rebeldía.'},
    {q:'N',t:'A las 6:40 entra el sol de lado y le pega a la planta. Dura cuatro minutos. Los ves los cuatro.',marca:'sol'},
    {esc:'metro'},
    {juego:{tipo:'metro'}},
    {q:'N',t:'Junto a la puerta, un niño le enseña a su papá una piedrita. El papá la mira como si fuera oro.',marca:'piedra'},
    {esc:'oficina'},
    {explorar:{esc:'oficina',desde:'entrada',obj:'Ve a tu escritorio.',hs:[
      HS_SOFIA('Saludar a Sofía',[{q:'Sofía',t:'Hola... soy Sofía. Llevo dos años aquí y nadie se sabe mi nombre.'},{q:'N',t:'Le dices el tuyo. Ahora son dos los que se saben un nombre.'}]),
      HS_ESCRITORIO]}},
    {juego:{tipo:'correos',nivel:1}},
    {q:'Jefe',t:'¡EL 110 %, FAMILIA!'},
    {q:'N',t:'Das el cien. El diez extra te lo quedas para ti.'},
    {esc:'calle',v:'sola'},
    {explorar:{esc:'calle',v:'sola',desde:'centro',obj:'Ya es de noche. Háblale a tu mamá.',hs:[
      {en:'chato',verbo:'Saludar al Chato',una:true,pasos:[{q:'N',t:'El Chato, el perro de la cuadra, te mueve la cola. Le rascas la cabeza.',marca:'chato'}]},
      {en:'poste',verbo:'Llamarle a mamá',fin:true,pasos:[]}]}},
    {esc:'cocina',v:'llamada'},
    {q:'N',t:'Contesta al primer timbre, como si hubiera estado esperando con el teléfono en la mano.'},
    {q:'Mamá',t:'¡Mijo! ¿Ya cenaste? Se acabó el gas, pero ya vino el señor.'},
    {q:'N',t:'Te cuenta del gas, de la vecina, de la novela. Nada importante. Lo más importante del día.'}]},
  {num:12,sub:'Viernes',st:{cuerpo:72,ruido:20,marmol:0,cajas:0,planta:80,mama:64,beto:72,sofia:34,prod:95,seg:12,racha:0},
   res:{esc:'calle',v:'beto',cap:'Tacos con Beto. Te reíste con todo el cuerpo.'},
   pasos:()=>[
    {esc:'calle',v:'sola'},
    {q:'Beto',msg:true,t:'Carnal, ¿tacos hoy en los de siempre? Como en la prepa.'},
    {explorar:{esc:'calle',v:'sola',desde:'izq',obj:'Ve a la taquería.',hs:[
      {en:'chato',verbo:'Saludar al Chato',una:true,pasos:[{q:'N',t:'El Chato te sigue dos cuadras. Luego se acuerda de que tiene su esquina.',marca:'chato'}]},
      {en:'taqueria',verbo:'Entrar a la taquería',fin:true,pasos:[]}]}},
    {esc:'calle',v:'beto'},
    {q:'N',t:'El taquero se acuerda de cómo te gustan: sin cebolla, con mucho limón.',marca:'taquero'},
    {q:'Beto',t:'¿Te acuerdas cuando nos sacaron del cine por reírnos? ¡Wey! Nos seguimos riendo en la banqueta.'},
    {q:'N',t:'Beto se ríe con todo el cuerpo, como en la prepa. Por una hora no existe ningún correo.',marca:'risa'},
    {q:'El Gurú',t:'CALORÍAS Y GENTE QUE NO SUMA. MAL, CAMPEÓN.'},
    {q:'N',t:'La voz se oye lejos, como un radio en otro cuarto.'}]},
  {num:28,sub:'Domingo',st:{cuerpo:74,ruido:16,marmol:0,cajas:0,planta:85,mama:80,beto:68,sofia:34,prod:95,seg:12,racha:0},
   res:{esc:'cocina',v:'visita',cap:'Hiciste mole con tu mamá.'},
   pasos:()=>[
    {esc:'cocina',v:'visita'},
    {q:'Mamá',t:'¡Mijo! Ven, ayúdame con el mole, que ya no veo bien los chiles.'},
    {juego:{tipo:'mole'}},
    {q:'Mamá',t:'Te salió igualito al de tu abuela. Bueno, casi.',marca:'mole'},
    {q:'Mamá',t:'Fíjate que ayer me mareé en el mercado. Nada grave, ya ves cómo soy.'},
    {q:'N',t:'Le dices que vayan al doctor. Ella dice que sí para que te calles. Tú apuntas la cita, para que no se le olvide a ninguno de los dos.'},
    {q:'N',t:'El gato duerme junto a la estufa. Afuera alguien grita «¡tamales!». Es domingo de verdad.'}]},
  {num:45,sub:'Miércoles',st:{cuerpo:72,ruido:14,marmol:0,cajas:0,planta:88,mama:78,beto:66,sofia:56,prod:95,seg:12,racha:0},
   res:{esc:'terraza',v:'cafe',cap:'Un café con Sofía. Se veían los volcanes.'},
   pasos:()=>[
    {esc:'oficina'},
    {q:'Jefe',t:'FAMILIA: VIENE UNA REESTRUCTURA. NADIE SERÁ DESPEDIDO. ALGUNOS SERÁN LIBERADOS.'},
    {q:'N',t:'Liberaron a don Memo. Diecinueve años aquí. Eres el único que se despide de él. Te regala su taza.'},
    {explorar:{esc:'oficina',desde:'escritorio',obj:'Es la hora de la comida. Busca a Sofía.',hs:[
      HS_SOFIA('Invitar a Sofía',[{q:'Sofía',t:'¿Subimos? Si como otra vez frente a la pantalla, me voy a volver pantalla.'}],true)]}},
    {esc:'terraza',v:'cafe'},
    {q:'N',t:'Suben a la azotea con dos cafés de la tiendita.',marca:'cafe'},
    {q:'N',t:'Se ven los volcanes. Casi nunca se ven. Nadie más se asomó.',marca:'volcanes'},
    {q:'Sofía',t:'Mi papá decía que uno no se cansa del trabajo. Se cansa de no tener con quién quejarse.'},
    {q:'N',t:'Se ríen de nada. La oficina, desde arriba, parece un lugar donde hay personas.'}]},
  {num:62,sub:'Sábado',st:{cuerpo:80,ruido:8,marmol:0,cajas:0,planta:92,mama:76,beto:86,sofia:58,prod:95,seg:12,racha:0,flags:{despedida:true}},
   res:{esc:'bosque',v:'solo',cap:'La despedida de Beto. Después, el bosque.'},
   pasos:()=>[
    {esc:'calle',v:'despedida'},
    {q:'N',t:'La despedida de Beto. Se va a vivir a Querétaro.'},
    {q:'N',t:'Te abraza tan fuerte que te truena la espalda. Algo se acomoda.',marca:'risa'},
    {q:'Beto',t:'Querétaro está a tres horas, no en la luna. ¿Vas a ir a verme o qué?'},
    {q:'N',t:'Le dices que sí. Lo dices en serio.'},
    {esc:'bosque',v:'solo'},
    {q:'N',t:'Al día siguiente, dos camiones y una vereda. Oyameles. Neblina.',marca:'neblina'},
    {explorar:{esc:'bosque',v:'solo',desde:'vereda',obj:'Camina sin prisa. La vereda termina en un tronco caído.',hs:HS_BOSQUE()}},
    {q:'N',t:'Shinrin-yoku. En Japón lo midieron en veinticuatro bosques: menos cortisol, el pulso más lento, la presión más baja.'},
    {juego:{tipo:'respirar'}},
    {q:'El Estoico',t:'EL SABIO NO NECESITA NADA.'},
    {q:'N',t:'Aquí la voz se oye chiquita. No necesitas nada, dice. Pero tú sí necesitas. Poquito. Pero sí.'}]},
  {num:79,sub:'Martes',st:{cuerpo:70,ruido:12,marmol:0,cajas:0,planta:90,mama:82,beto:80,sofia:60,prod:95,seg:12,racha:0,flags:{despedida:true}},
   res:{esc:'hospital',v:'consulta',cap:'Acompañaste a tu mamá al doctor.'},
   pasos:()=>[
    {esc:'espejo'},
    {q:'N',t:'Te miras en el espejo del baño.'},
    {q:'N',t:s=>espejoTexto(s)},
    {esc:'hospital',v:'consulta'},
    {q:'N',t:'Acompañas a tu mamá al doctor. En la sala de espera le das la mano. Tiene la mano más chiquita de lo que te acordabas.'},
    {q:'Doctor',t:'Su mamá tiene el corazón muy cansado. Hay que cuidarla. Y cuídese usted también.'},
    {q:'Mamá',t:'No pongas esa cara, mijo. Todavía me falta enseñarte el pipián.'},
    {q:'N',t:'Esa noche no duermes. Riegas la planta a las tres de la mañana, nomás para hacer algo con las manos.'}]},
  {num:90,sub:'Sábado',st:{cuerpo:62,ruido:14,marmol:0,cajas:0,planta:88,mama:90,beto:80,sofia:62,prod:95,seg:12,racha:0,flags:{despedida:true}},
   res:{esc:'hospital',v:'quedate',cap:'Te quedaste toda la noche.'},
   pasos:()=>[
    {esc:'oficina'},
    {q:'Jefe',t:'FAMILIA: HOY NADIE SE VA HASTA QUE SALGA LA ENTREGA. NO ES OPCIONAL.'},
    {son:'vibra'},
    {q:'N',t:'4:12 p.m. Vibra tu teléfono. Es doña Lupe, la vecina de tu mamá.'},
    {q:'Doña Lupe',t:'Mijo, tu mamá se puso muy mal. La trajimos al General. Pregunta por ti.'},
    {q:'N',t:'Te levantas. El Estoico grita algo. Ya no lo oyes.'},
    {q:'Jefe',t:'SI TE VAS HOY, NO HACE FALTA QUE REGRESES EL LUNES.'},
    {q:'N',t:'No regresas el lunes.'},
    {esc:'hospital',v:'mama'},
    {explorar:{esc:'hospital',v:'mama',desde:'entrada',obj:'Ve con ella.',hs:[
      {en:'mano',verbo:'Tomarle la mano',fin:true,queda:true,pasos:[{q:'Mamá',t:'Ay, mijo... ¿y tu trabajo? No hubieras venido.'}]}]}},
    {esc:'hospital',v:'quedate'},
    {juego:{tipo:'quedate'}},
    {fx:s=>{s.flags.mamaMurio=true;}},
    {q:'N',t:'Murió a las 6:40 de la mañana, la hora en que el sol entra de lado por tu ventana.'},
    {q:'N',t:'Estabas ahí. Te dolió todo. Pero estabas ahí.',marca:'gracias'},
    {esc:'bosque',v:'final'},
    {q:'N',t:'Una semana después, Beto viene de Querétaro y Sofía trae café. Se van al bosque sin decir mucho.'},
    {q:'N',t:'No te curaste. Esto no se cura. Pero respiras.'},
    {q:'N',t:'Y los domingos haces mole. Te sale casi igual.'},
    {finalCamino:'casi'}]}
  ]}
};

const VISTOS=[['sol','el sol de las 6:40 en tu ventana'],['piedra','un niño enseñándole una piedrita a su papá'],['chato','el Chato moviéndote la cola'],['taquero','el taquero que se sabía cómo te gustan'],['risa','la risa de Beto'],['mole','el mole con tu mamá'],['cafe','un café en la azotea con Sofía'],['volcanes','los volcanes, que casi nunca se ven'],['neblina','la neblina entre los oyameles'],['gracias','la última noche con tu mamá']];

// estado visual de un capítulo (sirve para jugarlo y para la cámara rápida)
function aplicarSt(s,st){
  s.cuerpo=st.cuerpo;s.ruido=st.ruido;s.marmol=st.marmol||0;s.cajas=st.cajas||0;s.planta=st.planta;
  s.lazo.mama=st.mama;s.lazo.beto=st.beto;s.lazo.sofia=st.sofia;
  s.fake.prod=st.prod;s.fake.seg=st.seg;s.fake.racha=st.racha;
  Object.assign(s.flags,st.flags||{});
}
function estadoCap(k,i){const s=S0();s.camino=k;const c=CAMINOS[k].caps[i];aplicarSt(s,c.st);s.diaNum=c.num;s.diaIdx=i+1;return s;}
function estadoFinal(k){const C_=CAMINOS[k],s=estadoCap(k,C_.caps.length-1);Object.assign(s.flags,C_.final.flags||{});if(C_.final.marmol!=null)s.marmol=C_.final.marmol;if(C_.final.cajas!=null)s.cajas=C_.final.cajas;return s;}
function nuevoCap(k,i,antes){
  const c=CAMINOS[k].caps[i];antes=antes||{prod:S.fake.prod,seg:S.fake.seg,racha:S.fake.racha};
  aplicarSt(S,c.st);S.diaNum=c.num;S.diaIdx=i+1;S.gap=1;
  const sube=[],dr=S.fake.racha-antes.racha;
  if(dr>0)sube.push('+'+dr+(dr===1?' día de racha':' días de racha'));
  if(S.fake.prod>antes.prod)sube.push('+'+(S.fake.prod-antes.prod)+'% productividad');
  if(S.fake.seg>antes.seg&&i>0)sube.push('+'+(S.fake.seg-antes.seg)+' seguidores');
  sube.forEach(t=>pop(t,'bien'));if(sube.length)ding();
  hud();
}
