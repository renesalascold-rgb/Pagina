// Todo lo que no cambia durante la partida: taquerías, tacos, mejoras, eventos y metas.
// Es el mismo contenido que scripts/datos.gd (Godot). Si balanceas uno, balancea el otro.

export const DURACION_DIA = 60.0; // Segundos de simulación por día (a velocidad x1)
export const PASO_CARNE = 10; // De cuánto en cuánto se pide carne (en tacos)
export const CARNE_MAX = 600;
export const MAX_TAQUEROS = 4;
export const MAX_MEJORA = 5;
export const MINUTOS_POR_DIA_FUERA = 10.0; // Con gerente, cada 10 min fuera cuenta como un día
export const HORAS_FUERA_MAX = 6.0;
export const FAMA_TITULOS = [0, 150, 500, 1500, 4000, 10000];
export const TITULOS = ["Taquero de esquina", "Taquero con local", "Dueño de cadena",
	"Magnate del trompo", "Rey del Taco de la CDMX", "Leyenda chilanga"];

// Tipos de cliente, en el mismo orden que las filas de arte/clientes.png.
// presupuesto: 1 bajo, 2 medio, 3 alto. paciencia: multiplica la base.
export const CLIENTES = [
	{ id: "estudiante", n: "Estudiante", presupuesto: 1, paciencia: 1.0, tacos: [2, 4], propina: 0.2, exige: 0.0 },
	{ id: "godin", n: "Godín", presupuesto: 2, paciencia: 0.75, tacos: [2, 4], propina: 0.4, exige: 0.1 },
	{ id: "obrero", n: "Obrero", presupuesto: 1, paciencia: 1.15, tacos: [3, 5], propina: 0.3, exige: 0.0 },
	{ id: "senora", n: "Señora", presupuesto: 2, paciencia: 0.9, tacos: [2, 3], propina: 0.3, exige: 0.35 },
	{ id: "familia", n: "Familia", presupuesto: 2, paciencia: 1.0, tacos: [5, 8], propina: 0.5, exige: 0.1 },
	{ id: "influencer", n: "Influencer", presupuesto: 3, paciencia: 0.8, tacos: [2, 3], propina: 0.6, exige: 0.4 },
	{ id: "turista", n: "Turista", presupuesto: 3, paciencia: 1.1, tacos: [2, 4], propina: 0.9, exige: 0.1 },
];

// Las taquerías, en colonias reales. lat/lon ubican el pin en el mapa.
// trafico: gente que pasa por minuto (x30). mult: precio de venta. costo: precio de mejoras.
// mezcla: peso de cada tipo de cliente (mismo orden que CLIENTES).
export const DISTRITOS = [
	{ id: "iztapalapa", n: "Iztapalapa", tienda: "Tacos Doña Chela", colonia: "Barrio San Lucas", alcaldia: "Iztapalapa",
		lat: 19.3575, lon: -99.0925, precio: 0, fama: 0, trafico: 1.0, mult: 1.0, costo: 1.0,
		mezcla: [3, 1, 4, 3, 3, 0.1, 0.3], desc: "Tu primer puesto, al pie del Cerro de la Estrella. Clientela fiel y con hambre." },
	{ id: "centro", n: "Centro Histórico", tienda: "El Trompo Dorado", colonia: "Centro", alcaldia: "Cuauhtémoc",
		lat: 19.4310, lon: -99.1360, precio: 3000, fama: 0, trafico: 1.3, mult: 1.25, costo: 1.4,
		mezcla: [2, 4, 2, 2, 1, 0.3, 3], desc: "A dos cuadras del Zócalo. Godínez a mediodía, turistas todo el día." },
	{ id: "tepito", n: "Tepito", tienda: "Tacos El Bravo", colonia: "Morelos", alcaldia: "Cuauhtémoc",
		lat: 19.4455, lon: -99.1265, precio: 6000, fama: 40, trafico: 1.45, mult: 1.05, costo: 1.6,
		mezcla: [1, 1, 5, 3, 2, 0.1, 0.3], desc: "Barrio bravo, puestos sin fin. Aquí se vende por volumen." },
	{ id: "copilco", n: "Copilco", tienda: "Tacos El Pumita", colonia: "Copilco Universidad", alcaldia: "Coyoacán",
		lat: 19.3360, lon: -99.1775, precio: 9000, fama: 80, trafico: 1.35, mult: 1.1, costo: 1.9,
		mezcla: [6, 1, 1, 1, 1, 0.2, 0.3], desc: "Junto a CU. Estudiantes sin lana pero con mucha hambre." },
	{ id: "coyoacan", n: "Coyoacán", tienda: "Tacos Los Coyotes", colonia: "Del Carmen", alcaldia: "Coyoacán",
		lat: 19.3505, lon: -99.1610, precio: 13000, fama: 150, trafico: 1.3, mult: 1.3, costo: 2.3,
		mezcla: [2, 1, 1, 3, 4, 0.4, 3], desc: "El kiosco, los coyotes y la plaza llena los domingos." },
	{ id: "roma", n: "Roma Norte", tienda: "Tacos La Roma", colonia: "Roma Norte", alcaldia: "Cuauhtémoc",
		lat: 19.4175, lon: -99.1625, precio: 18000, fama: 300, trafico: 1.3, mult: 1.55, costo: 2.8,
		mezcla: [2, 4, 1, 1, 1, 1.2, 3], desc: "Jacarandas, perritos y café de especialidad. Pagan bien por un buen pastor." },
	{ id: "villa", n: "La Villa", tienda: "Tacos La Villita", colonia: "Villa Gustavo A. Madero", alcaldia: "Gustavo A. Madero",
		lat: 19.4830, lon: -99.1150, precio: 24000, fama: 450, trafico: 1.6, mult: 1.2, costo: 3.2,
		mezcla: [1, 1, 3, 4, 4, 0.2, 2], desc: "Frente a la Basílica. Peregrinos todo el año." },
	{ id: "xochimilco", n: "Xochimilco", tienda: "Tacos Trajinera", colonia: "Xaltocan", alcaldia: "Xochimilco",
		lat: 19.2600, lon: -99.1030, precio: 30000, fama: 650, trafico: 1.4, mult: 1.4, costo: 3.6,
		mezcla: [2, 1, 1, 2, 5, 0.5, 4], desc: "Trajineras, mariachi y fiesta desde temprano." },
	{ id: "estadio", n: "Estadio", tienda: "Tacos El Gol", colonia: "Santa Úrsula Coapa", alcaldia: "Coyoacán",
		lat: 19.3060, lon: -99.1470, precio: 40000, fama: 900, trafico: 1.45, mult: 1.45, costo: 4.2,
		mezcla: [2, 2, 4, 1, 4, 0.3, 2], desc: "A la salida del estadio. Los días de partido no se puede ni caminar." },
	{ id: "santafe", n: "Santa Fe", tienda: "Pastor Corporativo", colonia: "Santa Fe", alcaldia: "Álvaro Obregón",
		lat: 19.3615, lon: -99.2620, precio: 55000, fama: 1300, trafico: 1.3, mult: 1.95, costo: 5.2,
		mezcla: [1, 7, 1, 1, 0.5, 0.6, 1], desc: "Torres de vidrio y godínez con prisa. Taco caro, pero rápido." },
	{ id: "polanco", n: "Polanco", tienda: "Pastor de Polanco", colonia: "Polanco", alcaldia: "Miguel Hidalgo",
		lat: 19.4325, lon: -99.1960, precio: 80000, fama: 2000, trafico: 1.25, mult: 2.4, costo: 6.5,
		mezcla: [0.5, 3, 0.5, 2, 1, 1.5, 4], desc: "Masaryk a la vuelta. Taco de $60 y nadie se queja." },
];

// precio y costo son por taco, a precio "justo". desbloqueo: lo que cuesta agregarlo al menú.
export const TACOS = [
	{ id: "pastor", n: "Pastor", precio: 15, costo: 5, desbloqueo: 0 },
	{ id: "suadero", n: "Suadero", precio: 17, costo: 6, desbloqueo: 0 },
	{ id: "bistec", n: "Bistec", precio: 20, costo: 7, desbloqueo: 600 },
	{ id: "campechano", n: "Campechano", precio: 23, costo: 8, desbloqueo: 1500 },
	{ id: "tripa", n: "Tripa", precio: 22, costo: 8, desbloqueo: 3500 },
	{ id: "gringa", n: "Gringa", precio: 38, costo: 13, desbloqueo: 9000 },
];

export const PRECIOS = [
	{ n: "Barato", mult: 0.8, entrar: 0.12, calif: 0.45, desc: "Más gente, menos lana por taco" },
	{ n: "Justo", mult: 1.0, entrar: 0.0, calif: 0.0, desc: "Precio de barrio: todos contentos" },
	{ n: "Caro", mult: 1.35, entrar: -0.14, calif: -0.45, desc: "Menos gente, más lana por taco" },
];

export const MEJORAS = [
	{ id: "trompo", n: "Trompo", icono: "trompo_i", base: 250, desc: "Tus taqueros preparan 15% más rápido por nivel" },
	{ id: "mesas", n: "Mesas", icono: "mesa", base: 300, desc: "+2 lugares para sentarse: piden agua y califican mejor" },
	{ id: "bodega", n: "Bodega", icono: "refri", base: 220, desc: "Guarda 15% más de la carne que sobra para mañana" },
	{ id: "salsero", n: "Salsero", icono: "salsa", base: 350, desc: "Mejores calificaciones y clientes más pacientes" },
	{ id: "letrero", n: "Letrero", icono: "letrero", base: 400, desc: "+10% de gente que se acerca al puesto" },
	{ id: "bebidas", n: "Aguas frescas", icono: "bebida", base: 280, desc: "Horchata y jamaica: más clientes piden agua" },
];

// Muebles de la casa de Infonavit (niveles 0 a 3). Los efectos son para todas las taquerías.
export const CASA = [
	{ id: "cama", n: "Cama", base: 600, desc: "Duermes bien: tus taqueros 4% más rápidos por nivel" },
	{ id: "estufa", n: "Estufa", base: 800, desc: "Practicas recetas: la carne cuesta 5% menos por nivel" },
	{ id: "refri", n: "Refri", base: 1000, desc: "Cada día llegan 10 tacos de carne gratis por nivel" },
	{ id: "compu", n: "Compu", base: 1400, desc: "Redes sociales: 5% más clientes por nivel" },
	{ id: "sala", n: "Sala y tele", base: 1200, desc: "Presumes tus tacos: 10% más fama por nivel" },
];
export const CASA_MAX = 3;
export const CASA_NOMBRES = ["Casita de Infonavit", "Casita con detalles", "Casita remodelada", "Casa de interés medio", "Casa de revista"];

// velocidad y manejo van de 1 a 5. reparto: ventas extra por entregas a domicilio.
export const COCHES = [
	{ id: "bici", n: "Bici de reparto", precio: 0, velocidad: 2, manejo: 5, reparto: 0.0, premio: 200 },
	{ id: "vocho", n: "Vocho", precio: 9000, velocidad: 3, manejo: 3, reparto: 0.04, premio: 400 },
	{ id: "tsuru", n: "Tsuru", precio: 18000, velocidad: 4, manejo: 3, reparto: 0.08, premio: 700 },
	{ id: "combi", n: "Combi", precio: 32000, velocidad: 3, manejo: 2, reparto: 0.12, premio: 1000 },
	{ id: "pickup", n: "Pick-up", precio: 55000, velocidad: 4, manejo: 4, reparto: 0.16, premio: 1500 },
	{ id: "alebrije", n: "Alebrije GT", precio: 110000, velocidad: 5, manejo: 5, reparto: 0.22, premio: 2500 },
];

// Eventos del día. voz: línea del anunciador. trafico: multiplica la gente que pasa.
export const EVENTOS = [
	{ id: "normal", n: "Día normal", peso: 7.0, trafico: 1.0, voz: "", icono: "sol", desc: "Nada fuera de lo común." },
	{ id: "quincena", n: "¡Quincena!", peso: 2.0, trafico: 1.3, voz: "anun_quincena", icono: "dinero", desc: "Todos traen lana: lo caro no espanta." },
	{ id: "lluvia", n: "Aguacero", peso: 2.0, trafico: 0.65, voz: "anun_lluvia", icono: "lluvia", desc: "Llueve fuerte: pasa menos gente." },
	{ id: "partido", n: "Día de partido", peso: 1.6, trafico: 1.45, voz: "anun_partido", icono: "balon", desc: "Obreros y familias con hambre de gol." },
	{ id: "marcha", n: "Marcha en Reforma", peso: 1.0, trafico: 0.75, voz: "anun_marcha", icono: "megafono", desc: "El tráfico está imposible." },
	{ id: "influencer", n: "Influencer en la zona", peso: 1.0, trafico: 1.1, voz: "anun_influencer", icono: "estrella", desc: "Si le gustan tus tacos, te hace famoso." },
];

export const RIVALES = ["Tacos El Güero Loco", "Taquería Los Primos", "El Califa del Barrio", "Tacos El Compa",
	"Pastor Express", "Tacos Don Beto", "La Tacopedia", "El Rey del Suadero"];

// Dilemas: salen antes de abrir, a veces. costo usa {renta} = 100 x costo del distrito.
export const DILEMAS = [
	{ id: "inspector", cara: "godin", t: "¡Llegó el inspector!", q: "Viene de Salubridad y quiere revisar la cocina de arriba a abajo.", voz: "anun_inspector",
		a: "Limpieza a fondo", costo_a: 2.0, b: "Que revise así", costo_b: 0.0 },
	{ id: "tortillas", cara: "chela", t: "Subió la tortilla", q: "La tortillería de la esquina te ofrece precio fijo con contrato.", voz: "",
		a: "Firmar contrato", costo_a: 4.0, b: "Aguantar", costo_b: 0.0 },
	{ id: "tele", cara: "obrero", t: "Juega la Selección", q: "¿Pones una pantalla para que la raza vea el partido aquí?", voz: "",
		a: "Poner pantalla", costo_a: 2.5, b: "Así déjalo", costo_b: 0.0 },
	{ id: "influencer", cara: "influencer", t: "Un influencer quiere grabar", q: "Pide tacos gratis a cambio de un video para sus seguidores.", voz: "",
		a: "Darle tacos", costo_a: 1.5, b: "Que pague", costo_b: 0.0 },
	{ id: "apagon", cara: "chela", t: "Se fue la luz", q: "Toda la cuadra está sin luz. Sin refri, la carne no aguanta.", voz: "",
		a: "Rentar planta", costo_a: 3.0, b: "Cocinar con lo que hay", costo_b: 0.0 },
	{ id: "humo", cara: "senora", t: "El vecino se queja", q: "Dice que el humo del trompo se le mete hasta la sala.", voz: "",
		a: "Poner extractor", costo_a: 3.5, b: "Ignorarlo", costo_b: 0.0 },
	{ id: "primo", cara: "estudiante", t: "Tu primo busca chamba", q: "No sabe ni prender el trompo, pero trabaja barato.", voz: "",
		a: "Contratarlo", costo_a: 0.0, b: "Mejor no", costo_b: 0.0 },
	{ id: "fiesta", cara: "familia", t: "Pedido para una fiesta", q: "Una quinceañera en la colonia quiere 40 tacos para hoy. Pagan por adelantado.", voz: "",
		a: "Aceptar", costo_a: 0.0, b: "No me da tiempo", costo_b: 0.0 },
];

// Metas en orden. tipo dice qué se mide; Juego.progreso_meta() sabe leerlo.
export const METAS = [
	{ id: "primer_dia", n: "Abre tu primer día", tipo: "dias", meta: 1, premio: 200 },
	{ id: "clientes_50", n: "Atiende a 50 clientes", tipo: "clientes", meta: 50, premio: 300 },
	{ id: "taquero", n: "Contrata a tu primer taquero", tipo: "contratados", meta: 1, premio: 300 },
	{ id: "bistec", n: "Agrega bistec al menú", tipo: "menu", meta: 3, premio: 400 },
	{ id: "mejora", n: "Compra 3 mejoras", tipo: "mejoras", meta: 3, premio: 500 },
	{ id: "dinero_3k", n: "Junta $3,000", tipo: "dinero", meta: 3000, premio: 500 },
	{ id: "segunda", n: "Abre tu segunda taquería", tipo: "tiendas", meta: 2, premio: 800 },
	{ id: "cinco_estrellas", n: "Consigue un día de 4.5 estrellas", tipo: "mejor_calif", meta: 45, premio: 800 },
	{ id: "fama_150", n: "Llega a 150 de fama", tipo: "fama", meta: 150, premio: 1000 },
	{ id: "gerente", n: "Contrata tu primer gerente", tipo: "gerentes", meta: 1, premio: 1200 },
	{ id: "casa", n: "Pon 3 muebles en tu casa", tipo: "casa", meta: 3, premio: 1200 },
	{ id: "arrancon", n: "Gana un arrancón", tipo: "carreras", meta: 1, premio: 1500 },
	{ id: "clientes_500", n: "Atiende a 500 clientes", tipo: "clientes", meta: 500, premio: 2000 },
	{ id: "rival", n: "Haz cerrar a un rival", tipo: "rivales", meta: 1, premio: 2500 },
	{ id: "tres", n: "Ten 3 taquerías", tipo: "tiendas", meta: 3, premio: 2500 },
	{ id: "coche", n: "Cómprate un coche", tipo: "coches", meta: 2, premio: 3000 },
	{ id: "fama_500", n: "Llega a 500 de fama", tipo: "fama", meta: 500, premio: 4000 },
	{ id: "menu_completo", n: "Ten los 6 tacos en el menú", tipo: "menu", meta: 6, premio: 5000 },
	{ id: "cinco", n: "Ten 5 taquerías", tipo: "tiendas", meta: 5, premio: 8000 },
	{ id: "dia_10k", n: "Gana $10,000 en un solo día", tipo: "mejor_dia", meta: 10000, premio: 10000 },
	{ id: "casa_llena", n: "Remodela toda tu casa", tipo: "casa", meta: 15, premio: 15000 },
	{ id: "fama_1500", n: "Llega a 1,500 de fama", tipo: "fama", meta: 1500, premio: 20000 },
	{ id: "polanco", n: "Abre en Polanco", tipo: "polanco", meta: 1, premio: 30000 },
	{ id: "imperio", n: "Las 11 taquerías con gerente", tipo: "gerentes", meta: 11, premio: 100000 },
];

// Lo que dice Doña Chela. voz: archivo en sonido/voces.
export const CHELA = {
	bienvenida: { voz: "chela_bienvenida", t: "¡Órale, mijo! Bienvenido a tu primer puesto. Aquí se vende con sazón y con chispa." },
	pedido: { voz: "chela_pedido", t: "Pide carne con cabeza: si te sobra, se echa a perder; si te falta, se te van los clientes." },
	precio: { voz: "chela_precio", t: "Barato llena el puesto, caro llena la cartera. Tú sabrás." },
	abrir: { voz: "chela_abrir", t: "Prende el trompo y abre la cortina, que ya hay hambre en la calle." },
	contratar: { voz: "chela_contratar", t: "Contrata un taquero, que tú solito no vas a poder con la fila." },
	buen_dia: { voz: "chela_buen_dia", t: "¡Eso, mijo! Así se trabaja. Mañana, más." },
	mal_dia: { voz: "chela_mal_dia", t: "Ay, mijo… hoy no fue tu día. Mañana le echamos más ganas." },
	rival: { voz: "chela_rival", t: "¡Ese de enfrente quiere bajarnos la clientela! Que pruebe nuestra salsa." },
	nueva: { voz: "chela_nueva", t: "¡Otra taquería! Ya pareces cadena, mijo." },
	gerente: { voz: "chela_gerente", t: "Con gerente, el negocio sigue jalando aunque tú andes de vago." },
	offline: { voz: "chela_offline", t: "Mientras no estabas, el negocio siguió vendiendo. ¡Mira nada más!" },
	meta: { voz: "chela_meta", t: "¡Meta cumplida! Toma, una lanita extra." },
	sin_carne: { voz: "chela_sin_carne", t: "¡Se acabó la carne! Pide más para mañana." },
};

// Metas que dependen de la casa, los coches y los arrancones. Esas pantallas todavía no están en 3D,
// así que aquí se saltan para que la meta siguiente siempre se pueda cumplir.
export const TIPOS_PENDIENTES = ["casa", "carreras", "coches"];

const buscar = (lista) => (id) => lista.find((x) => x.id === id) ?? lista[0];
export const distrito = buscar(DISTRITOS);
export const taco = buscar(TACOS);
export const coche = buscar(COCHES);
export const evento = buscar(EVENTOS);
export const dilema = buscar(DILEMAS);
export const indiceDistrito = (id) => Math.max(0, DISTRITOS.findIndex((d) => d.id === id));

export function costoMejora(idMejora, nivel, idDistrito) {
	const m = MEJORAS.find((x) => x.id === idMejora);
	return m ? Math.round((m.base * 1.85 ** nivel * distrito(idDistrito).costo) / 10) * 10 : 0;
}

export const costoMueble = (i, nivel) => Math.floor(CASA[i].base * 2.6 ** nivel);

export function titulo(fama) {
	let t = 0;
	FAMA_TITULOS.forEach((f, i) => { if (fama >= f) t = i; });
	return t;
}
