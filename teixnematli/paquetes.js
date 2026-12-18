/* Teixnematli: paquetes de planetas de la tienda.
   Para agregar un paquete:
   1. Copia las imágenes (.webp con fondo transparente) a la carpeta www/planetas/.
   2. Agrega aquí una entrada como la del ejemplo.
   3. En Play Console > Productos > Productos únicos crea un producto con el mismo "id" del paquete.
   Cada paquete se compra aparte (Teixnematli Pro solo quita los anuncios).
   Con gratis:true el paquete viene incluido para todos y no necesita producto en Play Console.
   En cada planeta: w y h son el tamaño de la imagen; cx, cy y r el centro y el radio del planeta dentro de ella.

   Ejemplo:
   {id:'paquete_selva', n:'Selvas vivas', d:'8 planetas cubiertos de jungla.', skins:[
     {id:'pk_selva1', n:'Jungla esmeralda', w:256, h:256, cx:128, cy:128, r:92, src:'planetas/pk_selva1.webp'}
   ]}
*/
window.TX_PACKS=[
 {id:'paquete_materias',n:'Materias',d:'Seis planetas para reconocer tus temas de un vistazo.',gratis:true,skins:[
  {id:'pk_mat1',n:'Biblioteca',w:447,h:306,cx:223.5,cy:153.4,r:150,src:'planetas/pk_mat1.webp'},
  {id:'pk_mat2',n:'Derecho',w:260,h:346,cx:129.9,cy:196.7,r:150,src:'planetas/pk_mat2.webp'},
  {id:'pk_mat3',n:'Matemáticas',w:476,h:306,cx:236.7,cy:152.9,r:150,src:'planetas/pk_mat3.webp'},
  {id:'pk_mat4',n:'Química',w:314,h:311,cx:157.0,cy:155.1,r:150,src:'planetas/pk_mat4.webp'},
  {id:'pk_mat5',n:'Historia',w:430,h:305,cx:214.3,cy:152.4,r:150,src:'planetas/pk_mat5.webp'},
  {id:'pk_mat6',n:'Neuronas',w:305,h:305,cx:152.1,cy:152.1,r:150,src:'planetas/pk_mat6.webp'}
 ]},
 {id:'paquete_mictlan',n:'Mictlán',d:'Cempasúchil, calavera de azúcar, jade y velas del inframundo.',skins:[
  {id:'pk_mic1',n:'Cempasúchil',w:457,h:310,cx:227.2,cy:154.9,r:150,src:'planetas/pk_mic1.webp'},
  {id:'pk_mic2',n:'Calavera de azúcar',w:302,h:310,cx:150.4,cy:154.8,r:150,src:'planetas/pk_mic2.webp'},
  {id:'pk_mic3',n:'Papel picado',w:425,h:305,cx:210.7,cy:152.4,r:150,src:'planetas/pk_mic3.webp'},
  {id:'pk_mic4',n:'Obsidiana y jade',w:445,h:306,cx:222.5,cy:152.0,r:150,src:'planetas/pk_mic4.webp'},
  {id:'pk_mic5',n:'Alebrije',w:341,h:307,cx:170.3,cy:152.7,r:150,src:'planetas/pk_mic5.webp'},
  {id:'pk_mic6',n:'Nueve niveles',w:306,h:307,cx:152.4,cy:152.8,r:150,src:'planetas/pk_mic6.webp'}
 ]},
 {id:'paquete_musica',n:'Música',d:'Vinilo, guitarra, traje charro y metales de big band.',skins:[
  {id:'pk_mus1',n:'Vinilo',w:486,h:308,cx:241.8,cy:153.8,r:150,src:'planetas/pk_mus1.webp'},
  {id:'pk_mus2',n:'Guitarra',w:490,h:308,cx:243.7,cy:153.6,r:150,src:'planetas/pk_mus2.webp'},
  {id:'pk_mus3',n:'Bocina',w:445,h:307,cx:221.2,cy:153.0,r:150,src:'planetas/pk_mus3.webp'},
  {id:'pk_mus4',n:'Partitura',w:435,h:306,cx:217.9,cy:152.4,r:150,src:'planetas/pk_mus4.webp'},
  {id:'pk_mus5',n:'Ranchero',w:442,h:311,cx:220.5,cy:155.5,r:150,src:'planetas/pk_mus5.webp'},
  {id:'pk_mus6',n:'Big band',w:489,h:309,cx:244.1,cy:155.5,r:150,src:'planetas/pk_mus6.webp'}
 ]},
 {id:'paquete_gatuno',n:'Gatuno',d:'Estambre, huellitas y ojos que se asoman desde una caja.',skins:[
  {id:'pk_gat1',n:'Estambre',w:479,h:315,cx:239.7,cy:156.6,r:150,src:'planetas/pk_gat1.webp'},
  {id:'pk_gat2',n:'Ojo de gato',w:306,h:306,cx:152.4,cy:152.4,r:150,src:'planetas/pk_gat2.webp'},
  {id:'pk_gat3',n:'Huellitas',w:313,h:309,cx:156.7,cy:154.3,r:150,src:'planetas/pk_gat3.webp'},
  {id:'pk_gat4',n:'Calicó',w:484,h:325,cx:240.8,cy:169.4,r:150,src:'planetas/pk_gat4.webp'},
  {id:'pk_gat5',n:'Caja de cartón',w:306,h:306,cx:152.7,cy:153.1,r:150,src:'planetas/pk_gat5.webp'},
  {id:'pk_gat6',n:'Gato robot',w:433,h:307,cx:215.5,cy:152.9,r:150,src:'planetas/pk_gat6.webp'}
 ]},
 {id:'paquete_antojos',n:'Antojos',d:'Concha, dona, elote y churro con cajeta.',skins:[
  {id:'pk_ant1',n:'Concha',w:309,h:308,cx:154.7,cy:153.8,r:150,src:'planetas/pk_ant1.webp'},
  {id:'pk_ant2',n:'Dona',w:493,h:312,cx:246.3,cy:156.2,r:150,src:'planetas/pk_ant2.webp'},
  {id:'pk_ant3',n:'Chocolate',w:471,h:307,cx:234.6,cy:153.2,r:150,src:'planetas/pk_ant3.webp'},
  {id:'pk_ant4',n:'Helado napolitano',w:308,h:306,cx:153.6,cy:152.7,r:150,src:'planetas/pk_ant4.webp'},
  {id:'pk_ant5',n:'Elote',w:460,h:309,cx:228.9,cy:153.9,r:150,src:'planetas/pk_ant5.webp'},
  {id:'pk_ant6',n:'Cajeta y churro',w:434,h:307,cx:216.2,cy:153.4,r:150,src:'planetas/pk_ant6.webp'}
 ]}
];
