// ===== Datos del juego: paleta, tacos, zonas de la CDMX, mejoras, coches, casa =====
const PAL = {
  ink: '#2b1a24', cream: '#f6e7c1', red: '#d63d2e', orange: '#f28c28', yellow: '#f7c948',
  green: '#3f9b4b', dgreen: '#1f5e3a', teal: '#2ba3a0', pink: '#e8467c', blue: '#3b6fb6',
  brown: '#7a4a2b', gray: '#8b8b8b', dgray: '#4a4a55', white: '#ffffff', sky: '#7ec8e3', sand: '#d9b26f'
};

// unlock = costo para agregarlo al menú (0 = ya viene). Más variedad = más clientes
const TACOS = [
  { id: 'pastor', n: 'Pastor', price: 15, col: '#e8742a', unlock: 0 },
  { id: 'suadero', n: 'Suadero', price: 17, col: '#d8b48a', unlock: 0 },
  { id: 'bistec', n: 'Bistec', price: 20, col: '#8a4b2a', unlock: 600 },
  { id: 'campechano', n: 'Campechano', price: 23, col: '#b8483a', unlock: 1500 },
  { id: 'tripa', n: 'Tripa', price: 22, col: '#e0c070', unlock: 3500 },
  { id: 'gringa', n: 'Gringa', price: 38, col: '#f3e3b0', unlock: 9000 }
];
// precio de venta: mueve cuántos clientes llegan, cuánto pagan y la reputación
const PRICE_LV = [
  { n: 'Barato', mul: 0.8, traffic: 1.3, rep: 1.5, d: 'Llega más raza, ganas menos por taco' },
  { n: 'Justo', mul: 1.0, traffic: 1.0, rep: 1.0, d: 'Precio de barrio, todos contentos' },
  { n: 'Caro', mul: 1.35, traffic: 0.7, rep: 0.6, d: 'Menos clientes, más lana por taco' }
];
// pedido de carne del día (en tacos). Lo que sobra se echa a perder a la mitad
const STOCK_STEP = 20, STOCK_MAX = 400;

// mult = precio de venta, traffic = clientes, passive = ingreso diario cuando no estas ahi
const DISTRICTS = [
  { id: 'iztapalapa', n: 'Iztapalapa', shop: 'Tacos Doña Chela', x: 292, y: 100, price: 0, rent: 60, mult: 1.0, traffic: 1.0, costMul: 1, passive: 260,
    desc: 'Tu primera taquería. Barrio bravo, clientela fiel.' },
  { id: 'centro', n: 'Centro Histórico', shop: 'El Trompo Dorado', x: 196, y: 70, price: 3000, rent: 140, mult: 1.15, traffic: 1.25, costMul: 1.6, passive: 600,
    desc: 'Oficinistas, turistas y el Zócalo al lado.' },
  { id: 'roma', n: 'Roma-Condesa', shop: 'Tacos La Roma', x: 140, y: 104, price: 16000, rent: 320, mult: 1.6, traffic: 1.2, costMul: 5, passive: 2400,
    desc: 'Hipsters, perros y café de especialidad.' },
  { id: 'coyoacan', n: 'Coyoacán', shop: 'Tacos Los Viveros', x: 190, y: 124, price: 11000, rent: 240, mult: 1.35, traffic: 1.3, costMul: 2.5, passive: 1100,
    desc: 'Plaza llena los domingos, mucho turismo.' },
  { id: 'xochimilco', n: 'Xochimilco', shop: 'Tacos Trajinera', x: 262, y: 130, price: 26000, rent: 400, mult: 1.45, traffic: 1.4, costMul: 3.5, passive: 1600,
    desc: 'Trajineras, mariachi y fiesta todo el día.' },
  { id: 'polanco', n: 'Polanco', shop: 'Pastor de Polanco', x: 96, y: 56, price: 70000, rent: 900, mult: 2.4, traffic: 1.0, costMul: 12, passive: 4200,
    desc: 'Clientela fina. Taco de $60 y nadie se queja.' }
];

const SHOP_UPG = [
  { id: 'trompo', n: 'Trompo', d: 'Preparas más rápido', base: 220 },
  { id: 'mesas', n: 'Mesas', d: 'Más lugares para sentar', base: 300 },
  { id: 'charola', n: 'Bodega', d: 'Se echa a perder menos carne', base: 260 },
  { id: 'salsas', n: 'Salsero', d: 'Más propina y paciencia', base: 340 },
  { id: 'letrero', n: 'Letrero', d: 'Más clientes y mejor precio', base: 420 }
];
const SHOP_MAX = 4;
const MANAGER_BASE = 3500, MANAGER_DAYS = 5;  // dias que debes trabajar la taqueria antes de poder contratar gerente
const STAFF_COST = [500, 1500, 4000, 9000];

const HOUSE_ITEMS = [
  { id: 'cama', n: 'Cama', d: 'Descansas: tu equipo cocina 6% más rápido', base: 500 },
  { id: 'estufa', n: 'Estufa', d: 'Cocinas en casa: insumos -5%', base: 700 },
  { id: 'refri', n: 'Refri', d: 'Cada día: 5 tacos de carne gratis por nivel', base: 900 },
  { id: 'compu', n: 'Compu', d: 'Redes sociales: +6% clientes', base: 1200 },
  { id: 'sala', n: 'Sala y tele', d: 'Más reputación por cliente feliz', base: 800 }
];
const HOUSE_MAX = 3;
const HOUSE_TIERS = ['Casita de Infonavit', 'Casita remodelada', 'Casa de interés medio', 'Residencial'];

// speed/hand = estadisticas de carrera (1-5), deliv = reparto diario por taqueria
const CARS = [
  { id: 'bici', n: 'Bici de reparto', price: 0, speed: 2, hand: 5, deliv: 0, prize: 150, col: '#3b6fb6' },
  { id: 'vocho', n: 'Vocho', price: 9000, speed: 3, hand: 3, deliv: 40, prize: 300, col: '#e8d9a8' },
  { id: 'tsuru', n: 'Tsuru taxi', price: 18000, speed: 4, hand: 3, deliv: 90, prize: 450, col: '#f6f6f0' },
  { id: 'combi', n: 'Combi', price: 32000, speed: 3, hand: 2, deliv: 170, prize: 650, col: '#6fb7c9' },
  { id: 'pickup', n: 'Pick-up', price: 55000, speed: 4, hand: 3, deliv: 280, prize: 900, col: '#c9382b' },
  { id: 'alebrije', n: 'Alebrije GT', price: 110000, speed: 5, hand: 5, deliv: 450, prize: 1600, col: '#e8467c' }
];

const EVENTS = [
  { t: 'Día normal en la ciudad', m: 1.0, w: 6 },
  { t: '¡Es quincena! La raza anda con lana', m: 1.5, w: 2 },
  { t: 'Llueve en la CDMX', m: 0.7, w: 2 },
  { t: 'Hay partido, todos con hambre', m: 1.4, w: 2 },
  { t: 'Marcha y bloqueos en Reforma', m: 0.75, w: 1 },
  { t: 'Llegó un influencer de tacos', m: 1.7, w: 1 }
];

// eventos con decisión (salen antes de abrir, a veces)
const DILEMAS = [
  { id: 'inspector', t: 'Llegó el inspector de salubridad', q: 'Revisa la cocina de arriba a abajo.',
    a: { n: 'Limpieza ', cost: d => 120 + d.rent, res: 'Cocina rechinando. El inspector se fue tranquilo.' },
    b: { n: 'Arriesgarse', res: null } },
  { id: 'america', t: '¡Juega el América hoy!', q: '¿Pones pantalla para el partido?',
    a: { n: 'Pantalla ', cost: d => 200 + Math.round(d.rent / 2), res: 'Llenazo: clientes x1.6 hoy.', m: 1.6 },
    b: { n: 'Así déjalo', res: 'Día normal, sin gritos de gol.' } },
  { id: 'tortillas', t: 'Subió la tortilla otra vez', q: 'La tortillería te ofrece contrato fijo.',
    a: { n: 'Contrato ', cost: d => 400 + d.rent * 2, res: 'Insumos -10% en esta taquería para siempre.' },
    b: { n: 'Aguantar', res: 'Hoy los insumos salen 25% más caros.' } },
  { id: 'influencer', t: 'Un influencer quiere grabar', q: 'Pide tacos gratis a cambio de un video.',
    a: { n: 'Darle tacos ', cost: d => 150, res: 'Se hizo viral: +25 de reputación.' },
    b: { n: 'Que pague', res: 'Se fue a la taquería de enfrente.' } }
];

// rivales que abren enfrente de alguna de tus taquerías
const RIVALES = ['Tacos El Güero', 'Taquería Los Primos', 'El Califa del Barrio', 'Tacos El Compa', 'Pastor Express'];

// metas: van en orden. Al terminar todas, sigue el juego libre
const METAS = [
  { n: 'Abre tu primer día', ok: () => G.stats.days >= 1, premio: 200 },
  { n: 'Atiende a 60 clientes', ok: () => G.stats.served >= 60, premio: 300 },
  { n: 'Agrega bistec al menú', ok: () => G.menu.includes('bistec'), premio: 300 },
  { n: 'Junta $2,500', ok: () => G.money >= 2500, premio: 500 },
  { n: 'Compra el Centro Histórico', ok: () => G.shops.centro.owned, premio: 800 },
  { n: 'Contrata tu primer gerente', ok: () => Object.values(G.shops).some(s => s.manager), premio: 1000 },
  { n: 'Gana un arrancón', ok: () => G.stats.wins >= 1, premio: 1000 },
  { n: 'Ten 3 taquerías', ok: () => ownedCount() >= 3, premio: 2500 },
  { n: 'Remodela tu casita (6 mejoras)', ok: () => houseTotal() >= 6, premio: 2500 },
  { n: 'Llega a 300 de reputación', ok: () => G.rep >= 300, premio: 4000 },
  { n: 'Corre a un rival de tu barrio', ok: () => G.stats.rivals >= 1, premio: 4000 },
  { n: 'Compra Polanco', ok: () => G.shops.polanco.owned, premio: 10000 },
  { n: 'Las 6 taquerías con gerente', ok: () => DISTRICTS.every(d => G.shops[d.id].owned && G.shops[d.id].manager), premio: 30000 }
];
const TITULOS = ['Taquero de esquina', 'Taquero con local', 'Dueño de cadena', 'Magnate del trompo', 'Rey del Taco de la CDMX'];
