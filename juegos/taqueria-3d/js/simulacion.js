// Un día de venta en una taquería. No dibuja nada: mundo.js lo lee para mover a la gente en 3D
// y las pruebas lo corren a toda velocidad. Es la misma lógica que scripts/simulacion.gd.
//
// Las posiciones están en coordenadas de la escena original (480 de ancho): la banqueta es por donde
// pasa la gente y la fila se forma a la derecha del mostrador. mundo.js las convierte a metros.
import * as Datos from "./datos.js";

export const T_TACO = 1.1; // Segundos para preparar un taco, con un taquero de velocidad 3
export const Y_BANQUETA = 262;
export const Y_FILA = 242;
export const Y_MOSTRADOR = 238;
export const X_FILA = 352;
export const SEP_FILA = 14;
export const FILA_MAX = 9;
export const X_PUESTOS = [190, 222, 254, 286];
const VEL_CAMINA = 34;
const PACIENCIA_BASE = 16;
const MESAS_POR_FILA = 3;

const azar = (a, b) => a + Math.random() * (b - a);
const azarEntero = (a, b) => Math.floor(azar(a, b + 1));
const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
const hacia = (v, meta, paso) => (Math.abs(meta - v) <= paso ? meta : v + Math.sign(meta - v) * paso);

export const posMesa = (mesa) => ({ x: 26 + (mesa % MESAS_POR_FILA) * 40, y: 226 + Math.floor(mesa / MESAS_POR_FILA) * 26 });

export function posAsiento(i) {
	const m = posMesa(Math.floor(i / 2));
	return { x: m.x + ((i % 2) * 2 - 1) * 11, y: m.y };
}

export class DiaSim {
	constructor(tienda, carne, bonos, alSuceder = () => {}) {
		this.tienda = tienda;
		this.distrito = Datos.distrito(tienda.id);
		this.evento = Datos.evento(tienda.evento ?? "normal");
		this.bonos = bonos;
		this.avisar = alSuceder;
		this.t = 0;
		this.duracion = Datos.DURACION_DIA;
		this.carne = carne;
		this.clientes = [];
		this.fila = [];
		this.taqueros = tienda.taqueros.map((datos, i) => ({ datos, cliente: null, progreso: 0, total: 1, anim: 0, i }));
		this.asientos = Array(this.lugares()).fill(null);
		this.terminado = false;
		this.cerrando = false;
		this._proximo = 0.4;
		this._influencerListo = this.evento.id !== "influencer";
		this._avisadoSinCarne = false;
		this._id = 0;
		this.res = {
			atendidos: 0, perdidos: 0, sin_carne: 0, tacos: 0, ingresos: 0, propinas: 0,
			bebidas: 0, n_bebidas: 0, calif_suma: 0, influencer: 0, enojados: 0, xp: {},
		};
	}

	lugares() {
		return 2 + 2 * this.tienda.mejoras.mesas;
	}

	gentePorMinuto() {
		const { tienda, distrito, evento, bonos } = this;
		let r = 48 * distrito.trafico * evento.trafico;
		if (evento.id === "partido" && distrito.id === "estadio") r *= 1.4;
		if (evento.id === "marcha" && (distrito.id === "centro" || distrito.id === "roma")) r *= 0.7;
		r *= 1 + 0.1 * tienda.mejoras.letrero;
		r *= 1 + (bonos.clientes ?? 0);
		r *= 1 + 0.04 * ((bonos.menu ?? 2) - 2);
		if (tienda.rival?.n) r *= 1 - 0.09 * tienda.rival.fuerza;
		if ((tienda.dias ?? 0) === 0 && distrito.id === "iztapalapa") r *= 0.6; // El primer día es tranquilo, para aprender
		const ef = tienda.efectos ?? {};
		if (ef.tele) r *= 1.5;
		if (ef.apagon) r *= 0.7;
		if (ef.vecino) r *= 0.9;
		return r;
	}

	paso(dt) {
		if (this.terminado) return;
		this.t += dt;
		if (this.t >= this.duracion && !this.cerrando) {
			this.cerrando = true;
			this.avisar("cerrando", {});
		}
		if (!this.cerrando) {
			this._proximo -= dt;
			if (this._proximo <= 0) {
				this._aparecer();
				this._proximo = (60 / this.gentePorMinuto()) * azar(0.55, 1.45);
			}
			if (!this._influencerListo && this.t > this.duracion * 0.35) {
				this._influencerListo = true;
				this._aparecer(5);
			}
		}
		this._mover(dt);
		this._atender(dt);
		if (this.cerrando) {
			const ocupado = this.fila.length > 0 || this.taqueros.some((tq) => tq.cliente);
			if (!ocupado || this.t > this.duracion + 20) {
				for (const c of this.fila) {
					c.estado = "sale";
					this._salir(c);
				}
				this.fila.length = 0;
				this.terminado = true;
				this.avisar("fin", this.res);
			}
		}
	}

	_elegirTipo() {
		const pesos = [...this.distrito.mezcla];
		if (this.evento.id === "partido") {
			pesos[2] *= 2;
			pesos[4] *= 1.6;
		}
		if (this.evento.id === "quincena") pesos[1] *= 1.5;
		let r = Math.random() * pesos.reduce((a, b) => a + b, 0);
		for (let i = 0; i < pesos.length; i++) {
			r -= pesos[i];
			if (r <= 0) return i;
		}
		return 0;
	}

	_aparecer(tipo = -1) {
		if (tipo < 0) tipo = this._elegirTipo();
		const info = Datos.CLIENTES[tipo];
		const desdeIzq = Math.random() < 0.5;
		const menu = this.bonos.lista_menu ?? ["pastor", "suadero"];
		const c = {
			id: ++this._id, tipo, variante: azarEntero(0, 2), x: desdeIzq ? -14 : 494, y: Y_BANQUETA,
			tx: desdeIzq ? 494 : -14, ty: Y_BANQUETA, estado: "pasa", dir: desdeIzq ? 1 : -1,
			paciencia: 0, paciencia_max: 1, tacos: azarEntero(info.tacos[0], info.tacos[1]),
			taco: menu[Math.floor(Math.random() * menu.length)], anim: Math.random() * 4, calif: 0, asiento: -1, comer: 0,
			vel: VEL_CAMINA * azar(0.85, 1.2),
		};
		if (tipo === 5) c.estado = "acerca";
		else if (this.carne > 0 && this.fila.length < FILA_MAX && Math.random() < this.probEntrar(tipo)) c.estado = "acerca";
		if (c.estado === "acerca") {
			c.tx = X_FILA + 6; // Camina por la banqueta hasta la fila y ahí se forma
			c.paciencia_max = PACIENCIA_BASE * info.paciencia * (1 + 0.08 * this.tienda.mejoras.salsero);
			c.paciencia = c.paciencia_max;
		}
		this.clientes.push(c);
	}

	probEntrar(tipo) {
		const info = Datos.CLIENTES[tipo];
		let p = 0.48 + (this.tienda.estrellas - 3) * 0.08;
		let efecto = Datos.PRECIOS[this.tienda.precio].entrar;
		const presupuesto = limitar(info.presupuesto + (this.evento.id === "quincena" ? 1 : 0), 0, 4);
		efecto *= efecto < 0 ? [1.6, 1.6, 1, 0.3, 0.1][presupuesto] : [1.4, 1.4, 1, 0.6, 0.4][presupuesto];
		p += efecto;
		p += Math.min((this.bonos.fama_total ?? 0) / 3000, 0.12);
		p -= 0.025 * this.fila.length;
		return limitar(p, 0.05, 0.9);
	}

	_mover(dt) {
		for (const c of this.clientes) {
			c.anim += dt;
			switch (c.estado) {
				case "pasa": case "sale": case "enojado": case "sin_carne":
					c.x += c.dir * c.vel * dt;
					c.y = hacia(c.y, c.ty, c.vel * dt);
					if (c.x < -20 || c.x > 500) c.fuera = true;
					break;
				case "acerca":
					c.x = hacia(c.x, c.tx, c.vel * dt);
					if (Math.abs(c.tx - c.x) > 0.5) c.dir = Math.sign(c.tx - c.x);
					if (Math.abs(c.x - c.tx) < 1) {
						if (this.carne <= 0 || this.fila.length >= FILA_MAX || this.cerrando) {
							c.estado = "pasa";
							c.dir = c.x > 240 ? -1 : 1;
						} else {
							c.estado = "fila";
							this.fila.push(c);
							this.avisar("llega", { cliente: c });
						}
					}
					break;
				case "fila": {
					const i = this.fila.indexOf(c);
					c.x = hacia(c.x, X_FILA + i * SEP_FILA, c.vel * dt);
					c.y = hacia(c.y, Y_FILA, c.vel * dt);
					c.paciencia -= dt;
					if (c.paciencia <= 0) {
						c.estado = "enojado";
						this.fila.splice(this.fila.indexOf(c), 1);
						this.res.perdidos++;
						this.res.enojados++;
						c.calif = 1;
						this._salir(c);
						this.avisar("enojado", { cliente: c });
					}
					break;
				}
				case "va_mostrador":
					c.x = hacia(c.x, c.tx, c.vel * 1.3 * dt);
					c.y = hacia(c.y, c.ty, c.vel * 1.3 * dt);
					break;
				case "va_mesa":
					c.x = hacia(c.x, c.tx, c.vel * dt);
					c.y = hacia(c.y, c.ty, c.vel * dt);
					if (Math.abs(c.x - c.tx) < 1 && Math.abs(c.y - c.ty) < 1) c.estado = "come";
					break;
				case "come":
					c.comer -= dt;
					if (c.comer <= 0) {
						this.asientos[c.asiento] = null;
						c.asiento = -1;
						this._salir(c);
					}
			}
		}
		this.clientes = this.clientes.filter((c) => !c.fuera);
	}

	_salir(c) {
		if (c.estado !== "enojado" && c.estado !== "sin_carne") c.estado = "sale";
		c.ty = Y_BANQUETA;
		c.dir = c.x > 240 ? 1 : -1;
	}

	factorVelocidad(datos) {
		return (0.64 + 0.12 * datos.vel) * (1 + 0.15 * this.tienda.mejoras.trompo) * (1 + (this.bonos.velocidad ?? 0));
	}

	_atender(dt) {
		for (const tq of this.taqueros) {
			tq.anim += dt;
			if (!tq.cliente) {
				if (!this.fila.length || (this.cerrando && this.t > this.duracion + 20)) continue;
				const c = this.fila.shift();
				tq.cliente = c;
				c.estado = "va_mostrador";
				c.tx = X_PUESTOS[tq.i] + 2;
				c.ty = Y_MOSTRADOR;
				c.dir = -1;
				tq.progreso = 0;
				tq.total = (c.tacos * T_TACO) / this.factorVelocidad(tq.datos);
				if (c.taco === "gringa") tq.total *= 1.3;
				this.avisar("pide", { cliente: c, taquero: tq });
				continue;
			}
			const c = tq.cliente;
			if (c.estado === "va_mostrador" && Math.abs(c.x - c.tx) < 2 && Math.abs(c.y - c.ty) < 2) {
				c.estado = "atiende";
				if (this.carne <= 0) {
					c.estado = "sin_carne";
					this.res.perdidos++;
					this.res.sin_carne++;
					tq.cliente = null;
					this._salir(c);
					this._avisoSinCarne();
					continue;
				}
			}
			if (c.estado !== "atiende") continue;
			tq.progreso += dt;
			if (tq.progreso >= tq.total) {
				this._servir(tq, c);
				tq.cliente = null;
			}
		}
	}

	_avisoSinCarne() {
		if (this._avisadoSinCarne) return;
		this._avisadoSinCarne = true;
		this.avisar("sin_carne", {});
	}

	_servir(tq, c) {
		const { tienda, distrito, evento, bonos, res } = this;
		const info = Datos.CLIENTES[c.tipo];
		const tacos = Math.min(c.tacos, this.carne);
		this.carne -= tacos;
		if (this.carne <= 0) this._avisoSinCarne();
		const nivelPrecio = Datos.PRECIOS[tienda.precio];
		const unidades = c.taco === "gringa" ? Math.max(1, Math.round(tacos / 2)) : tacos;
		const precio = Datos.taco(c.taco).precio * distrito.mult * nivelPrecio.mult;
		let cobro = unidades * precio;
		if (tacos < c.tacos) cobro *= 0.9;
		// Calificación
		let calif = 3.3;
		calif += (tq.datos.sazon - 3) * 0.25;
		calif += 0.15 * tienda.mejoras.salsero;
		let efectoPrecio = nivelPrecio.calif;
		if (efectoPrecio < 0 && (info.presupuesto >= 3 || evento.id === "quincena")) efectoPrecio *= 0.3;
		calif += efectoPrecio;
		// Esperar un poco no molesta; esperar mucho, sí
		calif -= (Math.max(0, 1 - c.paciencia / c.paciencia_max - 0.3) / 0.7) * 1.3;
		calif -= info.exige * 0.6;
		calif += 0.08 * ((bonos.menu ?? 2) - 2);
		if (tacos < c.tacos) calif -= 0.8;
		const ef = tienda.efectos ?? {};
		if (ef.extractor) calif += 0.1;
		if (ef.tortilla_mala) calif -= 0.3;
		calif += azar(-0.45, 0.45);
		// Se sienta si hay lugar
		const lugar = this.asientos.indexOf(null);
		if (lugar >= 0) calif += 0.2;
		calif = limitar(calif, 1, 5);
		c.calif = calif;
		let propina = 0;
		if (calif >= 3.8 && Math.random() < info.propina * (0.5 + tq.datos.carisma * 0.08)) propina = Math.round(cobro * azar(0.1, 0.2));
		let bebida = 0;
		const probBebida = 0.06 + 0.12 * tienda.mejoras.bebidas + (lugar >= 0 ? 0.15 : 0);
		if (tienda.mejoras.bebidas > 0 && Math.random() < probBebida) {
			bebida = Math.round(18 * distrito.mult * nivelPrecio.mult);
			res.n_bebidas++;
		}
		cobro = Math.round(cobro * (1 + (bonos.reparto ?? 0)));
		res.atendidos++;
		res.tacos += tacos;
		res.ingresos += cobro;
		res.propinas += propina;
		res.bebidas += bebida;
		res.calif_suma += calif;
		res.xp[tq.i] = (res.xp[tq.i] ?? 0) + tacos;
		if (c.tipo === 5) res.influencer = calif;
		tq.anim = 0;
		c.bebida = bebida > 0;
		this.avisar("servido", { cliente: c, taquero: tq, cobro, propina, bebida, calif });
		if (lugar >= 0) {
			this.asientos[lugar] = c;
			c.asiento = lugar;
			c.estado = "va_mesa";
			const p = posAsiento(lugar);
			c.tx = p.x;
			c.ty = p.y;
			c.dir = -1;
			c.comer = azar(5, 8);
		} else {
			this._salir(c);
		}
	}

	calificacion() {
		return this.res.atendidos ? this.res.calif_suma / this.res.atendidos : 0;
	}

	// Corre el día completo sin dibujar (para pruebas).
	correr(dt = 0.1) {
		for (let i = 0; i < 10000 && !this.terminado; i++) this.paso(dt);
		return this.res;
	}
}
