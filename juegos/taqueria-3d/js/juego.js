// La partida: dinero, fama, taquerías, metas y guardado. Misma lógica y mismo formato de guardado que
// scripts/juego.gd (Godot). Las pantallas llaman a estas funciones; nada de la economía vive en ellas.
import * as Datos from "./datos.js";
import { DiaSim, T_TACO } from "./simulacion.js";

const LLAVE = "taqueria3d";
const VERSION = 1;
const NOMBRES_TAQUEROS = ["El Güero", "Don Pancho", "La Lupe", "El Chino", "Memo", "Rosy", "El Flaco", "Doña Mary", "El Toño"];
const ahora = () => Math.floor(Date.now() / 1000);
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));

export function dinero(n) {
	const v = Math.abs(Math.round(n));
	const s = v >= 1e7 ? `${(v / 1e6).toFixed(1)} M` : v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
	return `${n < 0 && v > 0 ? "-" : ""}$${s}`;
}

// Generador con semilla: los candidatos cambian cada día, no cada vez que abres la lista.
function sorteo(texto) {
	let h = 2166136261;
	for (const l of texto) h = Math.imul(h ^ l.charCodeAt(0), 16777619);
	return () => {
		h = (h + 0x6d2b79f5) | 0;
		let x = Math.imul(h ^ (h >>> 15), 1 | h);
		x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
		return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
	};
}

class Partida extends EventTarget {
	constructor() {
		super();
		this.pruebas = false; // Las pruebas apagan el guardado
		this.ajustes = { musica: 0.7, efectos: 0.9, voces: 0.9, voces_clientes: true };
		this.nuevaPartida(false);
	}

	emitir(nombre, detalle = {}) {
		this.dispatchEvent(new CustomEvent(nombre, { detail: detalle }));
	}

	arrancar() {
		if (!this.cargar()) this.nuevaPartida();
		this.calcularFuera();
	}

	nuevaPartida(guardar = true) {
		Object.assign(this, {
			dinero: 500, fama: 0, dia: 1, menu: ["pastor", "suadero"], tiendas: {}, actual: "iztapalapa",
			casa: Object.fromEntries(Datos.CASA.map((m) => [m.id, 0])), coches: ["bici"], coche: "bici",
			metas: {}, stats: {}, vistos: {}, reporteFuera: null, partidaNueva: true, ultimaVez: ahora(),
		});
		this._abrirTienda("iztapalapa");
		this.tiendas.iztapalapa.taqueros.push({ nombre: "Doña Chela", cara: 0, vel: 3, sazon: 4, carisma: 4, nivel: 1, xp: 0, sueldo: 0 });
		if (guardar) this.guardar();
	}

	_abrirTienda(id) {
		this.tiendas[id] = {
			id, precio: 1, pedido: 40, sobra: 0, estrellas: 3, mejoras: Object.fromEntries(Datos.MEJORAS.map((m) => [m.id, 0])),
			taqueros: [], gerente: false, dias: 0, historial: [], rival: {},
			evento: "normal", preparado: false, dilema: "", efectos: {}, contrato: false,
		};
	}

	// ---------------------------------------------------------- consultas

	tienda(id = this.actual) { return this.tiendas[id]; }
	stat(n) { return this.stats[n] ?? 0; }
	sumarStat(n, v = 1) { this.stats[n] = this.stat(n) + v; }
	titulo() { return Datos.titulo(this.fama); }
	nGerentes() { return Object.values(this.tiendas).filter((t) => t.gerente).length; }
	totalCasa() { return Object.values(this.casa).reduce((a, b) => a + b, 0); }

	bonos() {
		return {
			velocidad: 0.04 * this.casa.cama, clientes: 0.05 * this.casa.compu, fama: 0.1 * this.casa.sala,
			reparto: Datos.coche(this.coche).reparto, menu: this.menu.length, lista_menu: [...this.menu], fama_total: this.fama,
		};
	}

	costoCarneTaco(id = this.actual) {
		const t = this.tienda(id);
		let base = this.menu.reduce((s, m) => s + Datos.taco(m).costo, 0) / this.menu.length;
		base *= 1 + (0.15 * (Datos.distrito(id).costo - 1)) / 5;
		base *= 1 - 0.05 * this.casa.estufa;
		if (t.contrato) base *= 0.9;
		if (t.efectos.tortilla_cara) base *= 1.25;
		return base;
	}

	carneGratis() { return 10 * this.casa.refri; }

	costoPedido(id = this.actual) {
		const t = this.tienda(id);
		return Math.round(Math.max(0, t.pedido - t.sobra - this.carneGratis()) * this.costoCarneTaco(id));
	}

	// Cuánta carne pedir: lo que la gente se va a comer o lo que alcanzan a preparar tus taqueros.
	pedidoSugerido(id = this.actual) {
		const t = this.tienda(id);
		const sim = new DiaSim(t, 0, this.bonos());
		const gente = (sim.gentePorMinuto() * Datos.DURACION_DIA) / 60;
		let suma = 0, entra = 0, tacos = 0;
		Datos.distrito(id).mezcla.forEach((peso, i) => {
			const info = Datos.CLIENTES[i];
			suma += peso;
			entra += peso * sim.probEntrar(i);
			tacos += (peso * (info.tacos[0] + info.tacos[1])) / 2;
		});
		const demanda = (((gente * entra) / suma) * tacos) / suma;
		const capacidad = t.taqueros.reduce((s, tq) => s + (Datos.DURACION_DIA / T_TACO) * sim.factorVelocidad(tq), 0);
		return Math.round(Math.min(demanda, capacidad * 0.95) / Datos.PASO_CARNE) * Datos.PASO_CARNE;
	}

	sueldos(id = this.actual) { return this.tienda(id).taqueros.reduce((s, tq) => s + tq.sueldo, 0); }
	costoGerente() { return 3000 + 2500 * this.nGerentes(); }

	pasivoGerente(id) {
		const h = this.tiendas[id].historial;
		const prom = h.length ? h.reduce((s, g) => s + Math.max(0, g), 0) / h.length : 150 * Datos.distrito(id).mult;
		return Math.round(prom * 0.7);
	}

	puedeComprarTienda(id) {
		const d = Datos.distrito(id);
		if (this.tiendas[id]) return "Ya es tuya";
		if (this.fama < d.fama) return `Necesitas ${d.fama.toLocaleString("es-MX")} de fama`;
		if (this.dinero < d.precio) return `Te faltan ${dinero(d.precio - this.dinero)}`;
		return "";
	}

	// ---------------------------------------------------------- acciones

	aviso(texto, tono = "normal") { this.emitir("aviso", { texto, tono }); }

	gastar(n) {
		if (this.dinero + 0.001 < n) {
			this.aviso(`No te alcanza: faltan ${dinero(n - this.dinero)}`, "malo");
			this.emitir("sonido", { nombre: "error" });
			return false;
		}
		this.dinero -= n;
		this.emitir("cambio");
		return true;
	}

	ganar(n) {
		this.dinero += n;
		this.emitir("cambio");
	}

	sumarFama(n) {
		const antes = this.titulo();
		this.fama = Math.max(0, this.fama + n);
		if (this.titulo() > antes) this.emitir("titulo", { indice: this.titulo() });
		this.emitir("cambio");
	}

	decir(clave) {
		if (this.vistos[clave]) return;
		this.vistos[clave] = true;
		this.emitir("chela", { clave });
	}

	_alComprar(sonido) {
		this.emitir("sonido", { nombre: sonido });
		this.revisarMetas();
		this.guardar();
		return true;
	}

	comprarTienda(id) {
		if (this.puedeComprarTienda(id) || !this.gastar(Datos.distrito(id).precio)) return false;
		this._abrirTienda(id);
		this.actual = id;
		this.sumarStat("tiendas_compradas");
		this.aviso(`¡Abriste ${Datos.distrito(id).tienda}!`, "bueno");
		this.decir("nueva");
		return this._alComprar("caja");
	}

	comprarMejora(idTienda, mejora) {
		const t = this.tiendas[idTienda];
		const nivel = t.mejoras[mejora];
		if (nivel >= Datos.MAX_MEJORA || !this.gastar(Datos.costoMejora(mejora, nivel, idTienda))) return false;
		t.mejoras[mejora] = nivel + 1;
		this.sumarStat("mejoras");
		return this._alComprar("compra");
	}

	desbloquearTaco(id) {
		if (this.menu.includes(id) || !this.gastar(Datos.taco(id).desbloqueo)) return false;
		this.menu.push(id);
		this.aviso(`¡${Datos.taco(id).n} en el menú!`, "bueno");
		return this._alComprar("compra");
	}

	candidatos(idTienda) {
		const r = sorteo(idTienda + this.dia + this.stat("contratados"));
		const usados = Object.values(this.tiendas).flatMap((t) => t.taqueros.map((tq) => tq.nombre));
		const libres = NOMBRES_TAQUEROS.filter((n) => !usados.includes(n));
		const zona = Datos.indiceDistrito(idTienda) / 3;
		const punto = () => limitar(1 + Math.floor(r() * 4) + (r() < zona * 0.3 ? 1 : 0), 1, 9);
		const lista = [];
		while (lista.length < 3 && libres.length) {
			const [nombre] = libres.splice(Math.floor(r() * libres.length), 1);
			const tq = { nombre, cara: NOMBRES_TAQUEROS.indexOf(nombre) + 1, vel: punto(), sazon: punto(), carisma: punto(), nivel: 1, xp: 0, sueldo: 0 };
			tq.sueldo = this.sueldoDe(tq);
			lista.push(tq);
		}
		return lista;
	}

	sueldoDe(tq) { return Math.round((30 + 9 * (tq.vel + tq.sazon + tq.carisma) + 12 * (tq.nivel - 1)) / 5) * 5; }
	costoContratar(tq) { return tq.sueldo * 3; }

	contratar(idTienda, tq) {
		const t = this.tiendas[idTienda];
		if (t.taqueros.length >= Datos.MAX_TAQUEROS) {
			this.aviso("Ya no caben más taqueros", "malo");
			return false;
		}
		if (!this.gastar(this.costoContratar(tq))) return false;
		t.taqueros.push({ ...tq });
		this.sumarStat("contratados");
		this.aviso(`${tq.nombre} ya chambea contigo`, "bueno");
		return this._alComprar("caja");
	}

	despedir(idTienda, i) {
		const t = this.tiendas[idTienda];
		if (t.taqueros.length <= 1) {
			this.aviso("Alguien tiene que atender el puesto", "malo");
			return false;
		}
		const [tq] = t.taqueros.splice(i, 1);
		this.aviso(`${tq.nombre} se fue con su liquidación`);
		this.guardar();
		return true;
	}

	contratarGerente(idTienda) {
		const t = this.tiendas[idTienda];
		if (t.gerente) return false;
		if (t.dias < 3) {
			this.aviso("Trabaja esta taquería 3 días antes", "malo");
			return false;
		}
		if (!this.gastar(this.costoGerente())) return false;
		t.gerente = true;
		this.decir("gerente");
		return this._alComprar("caja");
	}

	// ---------------------------------------------------------- el día

	// Antes de abrir: sortea evento, rival y dilema (una sola vez por día).
	prepararDia(idTienda = this.actual) {
		const t = this.tiendas[idTienda];
		if (t.preparado) return;
		t.preparado = true;
		t.evento = "normal";
		if (t.dias >= 1) {
			let x = Math.random() * Datos.EVENTOS.reduce((s, e) => s + e.peso, 0);
			for (const e of Datos.EVENTOS) {
				x -= e.peso;
				if (x <= 0) { t.evento = e.id; break; }
			}
		}
		t.dilema = "";
		if (t.dias >= 3 && Math.random() < 0.2) {
			const d = Datos.DILEMAS[Math.floor(Math.random() * Datos.DILEMAS.length)];
			const noAplica = (d.id === "tortillas" && t.contrato) || (d.id === "primo" && t.taqueros.length >= Datos.MAX_TAQUEROS);
			if (!noAplica) t.dilema = d.id;
		}
		if (!t.rival.n && t.dias >= 4 && Math.random() < 0.12) {
			const f = 1 + Math.floor(Math.random() * 3);
			t.rival = { n: Datos.RIVALES[Math.floor(Math.random() * Datos.RIVALES.length)], fuerza: f, aguante: 2 + f };
			this.decir("rival");
			this.aviso(`Abrió ${t.rival.n} enfrente`, "malo");
		}
		this.guardar();
	}

	costoDilema(idTienda, d, opcion) {
		return Math.round((d[`costo_${opcion}`] * 100 * Datos.distrito(idTienda).costo) / 10) * 10;
	}

	// Aplica la decisión. Devuelve el texto de lo que pasó (o "" si no alcanzó la lana).
	resolverDilema(idTienda, opcion) {
		const t = this.tiendas[idTienda];
		const z = Datos.distrito(idTienda);
		const d = Datos.dilema(t.dilema);
		const costo = this.costoDilema(idTienda, d, opcion);
		if (costo > 0 && !this.gastar(costo)) return "";
		const r = Math.random();
		const casos = {
			inspector_a: () => {
				this.sumarFama(8);
				return "Cocina rechinando. El inspector se fue tranquilo y hasta pidió dos de pastor.";
			},
			inspector_b: () => {
				if (t.estrellas >= 3.8 || r < 0.4) return "Todo en orden. «Así da gusto», dijo el inspector.";
				const multa = 300 * z.costo;
				this.dinero = Math.max(0, this.dinero - multa);
				t.estrellas = Math.max(1, t.estrellas - 0.3);
				return `Encontró una cucaracha. Multa de ${dinero(multa)} y mala fama.`;
			},
			tortillas_a: () => {
				t.contrato = true;
				return "Contrato firmado: la carne y la tortilla te salen 10% más baratas aquí.";
			},
			tortillas_b: () => {
				t.efectos.tortilla_cara = true;
				return "Hoy los insumos salen 25% más caros.";
			},
			tele_a: () => {
				t.efectos.tele = true;
				return "Pantalla puesta. ¡Hoy se llena el puesto!";
			},
			tele_b: () => "La raza se fue a ver el partido a otro lado.",
			influencer_a: () => {
				const f = 15 + r * 40;
				this.sumarFama(f);
				return `Se hizo viral: +${Math.floor(f)} de fama.`;
			},
			influencer_b: () => "Se fue a grabar a la taquería de enfrente.",
			apagon_a: () => "La planta zumba toda la tarde, pero la carne aguantó.",
			apagon_b: () => {
				t.efectos.apagon = true;
				t.sobra = 0;
				return "Sin luz se fue la carne que guardabas y llega menos gente.";
			},
			humo_a: () => {
				t.efectos.extractor = true;
				t.estrellas = Math.min(5, t.estrellas + 0.2);
				return "Con el extractor ya no huele a trompo hasta la esquina. El vecino hasta sonrió.";
			},
			humo_b: () => {
				t.efectos.vecino = true;
				t.estrellas = Math.max(1, t.estrellas - 0.15);
				return "El vecino puso un cartel: «AQUÍ HUMEAN». Llega menos gente hoy.";
			},
			primo_a: () => {
				const primo = { nombre: "Tu primo", cara: 3, vel: 1, sazon: 1, carisma: 3, nivel: 1, xp: 0, sueldo: 0 };
				primo.sueldo = Math.floor(this.sueldoDe(primo) / 2);
				t.taqueros.push(primo);
				this.sumarStat("contratados");
				return "Tu primo ya trae mandil. Aprende rápido… o eso dice.";
			},
			primo_b: () => "Tu tía ya no te saluda en las comidas.",
			fiesta_a: () => {
				const pago = Math.round(40 * 15 * z.mult * 1.2);
				this.ganar(pago);
				t.efectos.fiesta = 40;
				this.sumarFama(5);
				return `Te pagaron ${dinero(pago)}. Ojo: esos 40 tacos salen de tu carne de hoy.`;
			},
			fiesta_b: () => "Contrataron a los de enfrente. Ni modo.",
		};
		const texto = casos[`${d.id}_${opcion}`]();
		t.dilema = "";
		this.emitir("cambio");
		this.guardar();
		return texto;
	}

	// Paga la carne y devuelve la simulación del día lista para correr.
	iniciarDia(idTienda = this.actual, alSuceder) {
		const t = this.tiendas[idTienda];
		const yaHay = t.sobra + this.carneGratis();
		let costo = this.costoPedido(idTienda);
		if (costo > this.dinero) {
			// Pide lo que alcance
			const alcanza = Math.floor(this.dinero / Math.max(1, this.costoCarneTaco(idTienda)));
			t.pedido = yaHay + Math.floor(alcanza / Datos.PASO_CARNE) * Datos.PASO_CARNE;
			costo = this.costoPedido(idTienda);
		}
		this.dinero -= costo;
		this.stats.gasto_carne_hoy = costo;
		let carne = Math.max(t.pedido, yaHay);
		if (t.efectos.fiesta) carne = Math.max(0, carne - t.efectos.fiesta);
		this.emitir("cambio");
		return new DiaSim(t, carne, this.bonos(), alSuceder);
	}

	// Cierra el día: cobra, paga sueldos, mueve estrellas, fama, rival y gerentes.
	cerrarDia(idTienda, sim) {
		const t = this.tiendas[idTienda];
		const r = sim.res;
		const calif = sim.calificacion();
		const ventas = r.ingresos + r.propinas + r.bebidas;
		const nomina = this.sueldos(idTienda);
		const carneGasto = this.stats.gasto_carne_hoy ?? 0;
		this.dinero += ventas - nomina;
		const ganancia = ventas - nomina - carneGasto;
		// Lo que sobra: la bodega guarda una parte para mañana
		const sobrante = sim.carne;
		t.sobra = Math.floor(sobrante * 0.15 * t.mejoras.bodega);
		const tirada = sobrante - t.sobra;
		// Estrellas: promedio móvil
		if (r.atendidos > 0) {
			const diaCalif = calif - ((0.25 * r.enojados) / Math.max(1, r.atendidos + r.enojados)) * 4;
			t.estrellas = limitar(t.estrellas * 0.65 + diaCalif * 0.35, 1, 5);
		}
		// Fama
		let f = r.atendidos * 0.4 + (calif - 3) * r.atendidos * 0.35 - r.enojados * 0.4;
		if (r.influencer > 0) f += (r.influencer - 3) * 18;
		f *= 1 + this.bonos().fama;
		this.sumarFama(f);
		// Experiencia de los taqueros
		const subieron = [];
		t.taqueros.forEach((tq, i) => {
			tq.xp += r.xp[i] ?? 0;
			while (tq.xp >= 50 * tq.nivel && tq.nivel < 10) {
				tq.xp -= 50 * tq.nivel;
				tq.nivel++;
				const puntos = ["vel", "sazon", "carisma"];
				const desde = Math.floor(Math.random() * 3);
				const cual = [0, 1, 2].map((k) => puntos[(desde + k) % 3]).find((k) => tq[k] < 9) ?? puntos[desde];
				tq[cual] = Math.min(9, tq[cual] + 1);
				if (tq.sueldo > 0) tq.sueldo = this.sueldoDe(tq);
				subieron.push(tq.nombre);
			}
		});
		// Rival
		let rival = "";
		if (t.rival.n) {
			if (calif >= 3.8) {
				t.rival.aguante--;
				if (t.rival.aguante <= 0) {
					rival = `¡${t.rival.n} cerró! Tus tacos ganaron.`;
					this.sumarFama(25 * t.rival.fuerza);
					this.sumarStat("rivales");
					t.rival = {};
				} else rival = `${t.rival.n} ya se tambalea (${t.rival.aguante})`;
			} else rival = `${t.rival.n} te está quitando clientes`;
		}
		// Historial y estadísticas
		t.historial = [...t.historial, Math.trunc(ganancia)].slice(-5);
		t.dias++;
		t.preparado = false;
		t.efectos = {};
		this.sumarStat("dias");
		this.sumarStat("clientes", r.atendidos);
		this.sumarStat("tacos", r.tacos);
		this.sumarStat("propinas", r.propinas);
		this.stats.mejor_dia = Math.max(this.stat("mejor_dia"), ganancia);
		if (r.atendidos >= 5) this.stats.mejor_calif = Math.max(this.stat("mejor_calif"), Math.round(calif * 10));
		// Las taquerías con gerente también trabajaron hoy
		let pasivo = 0;
		for (const id in this.tiendas) {
			if (id !== idTienda && this.tiendas[id].gerente) {
				pasivo += this.pasivoGerente(id);
				this.tiendas[id].dias++;
				this.sumarFama(1);
			}
		}
		this.dinero += pasivo;
		const diaCerrado = this.dia++;
		this.emitir("cambio");
		const resumen = {
			dia: diaCerrado, atendidos: r.atendidos, perdidos: r.perdidos, enojados: r.enojados, sin_carne: r.sin_carne,
			tacos: r.tacos, ingresos: r.ingresos, propinas: r.propinas, bebidas: r.bebidas,
			carne: carneGasto, sueldos: nomina, ganancia, calif, fama: f, tirada, guardada: t.sobra,
			estrellas: t.estrellas, rival, subieron, pasivo, influencer: r.influencer,
		};
		this.revisarMetas();
		this.guardar();
		return resumen;
	}

	// ---------------------------------------------------------- metas

	progresoMeta(m) {
		const valor = {
			dinero: this.dinero, fama: this.fama, menu: this.menu.length, tiendas: Object.keys(this.tiendas).length,
			gerentes: this.nGerentes(), casa: this.totalCasa(), coches: this.coches.length, rivales: this.stat("rivales"),
			polanco: this.tiendas.polanco ? 1 : 0,
		}[m.tipo] ?? this.stat(m.tipo);
		return Math.min(valor, m.meta);
	}

	metasVisibles() { return Datos.METAS.filter((m) => !Datos.TIPOS_PENDIENTES.includes(m.tipo)); }
	siguienteMeta() { return this.metasVisibles().find((m) => !this.metas[m.id]); }

	revisarMetas() {
		for (const m of Datos.METAS) {
			if (this.metas[m.id] || this.progresoMeta(m) < m.meta) continue;
			this.metas[m.id] = true;
			this.dinero += m.premio;
			this.emitir("meta", { meta: m });
			this.emitir("cambio");
		}
	}

	// ---------------------------------------------------------- fuera del juego

	calcularFuera() {
		const segundos = ahora() - this.ultimaVez;
		this.reporteFuera = null;
		this.ultimaVez = ahora();
		if (segundos < 60 || !this.nGerentes()) return;
		const dias = Math.floor(Math.min(segundos, Datos.HORAS_FUERA_MAX * 3600) / (Datos.MINUTOS_POR_DIA_FUERA * 60));
		if (dias <= 0) return;
		let total = 0;
		for (const id in this.tiendas) {
			if (!this.tiendas[id].gerente) continue;
			total += this.pasivoGerente(id) * dias;
			this.tiendas[id].dias += dias;
		}
		this.dinero += total;
		this.reporteFuera = { segundos, dias, dinero: total };
		this.guardar();
	}

	// ---------------------------------------------------------- guardado

	aTexto() {
		const { dinero, fama, dia, menu, tiendas, actual, casa, coches, coche, metas, stats, vistos, ajustes } = this;
		return JSON.stringify({ version: VERSION, dinero, fama, dia, menu, tiendas, actual, casa, coches, coche, metas, stats, vistos, ajustes, ultima_vez: ahora() });
	}

	guardar() {
		if (this.pruebas) return;
		this.ultimoTexto = this.aTexto();
		try { localStorage.setItem(LLAVE, this.ultimoTexto); } catch { /* sin permiso: se juega sin guardar */ }
	}

	cargar() {
		if (this.pruebas) return false;
		try { return this.desdeTexto(localStorage.getItem(LLAVE)); } catch { return false; }
	}

	// Carga una partida desde su JSON. También lee las del juego de Godot: llaves que faltan = valor inicial.
	desdeTexto(txt) {
		let d;
		try { d = JSON.parse(txt); } catch { return false; }
		if (!d?.tiendas || !Object.keys(d.tiendas).length) return false;
		this.nuevaPartida(false);
		const { ajustes, ultima_vez, casa, tiendas, version, ...resto } = d;
		Object.assign(this, resto);
		Object.assign(this.casa, casa);
		Object.assign(this.ajustes, ajustes);
		this.ultimaVez = ultima_vez ?? ahora();
		this.tiendas = {};
		for (const id in tiendas) {
			this._abrirTienda(id);
			const base = this.tiendas[id];
			this.tiendas[id] = { ...base, ...tiendas[id], mejoras: { ...base.mejoras, ...tiendas[id].mejoras } };
		}
		if (!this.tiendas[this.actual]) this.actual = Object.keys(this.tiendas)[0];
		this.partidaNueva = false;
		return true;
	}

	borrarPartida() {
		this.nuevaPartida();
	}
}

export const Juego = new Partida();
