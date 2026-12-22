// El mundo 3D: arma la colonia, el puesto y la gente, y mueve la cámara. Lee la simulación, nunca la cambia.
import { THREE, uTiempo, soltar, suavizar, limitar, materialesLigeros } from "./taller.js";
import { cliente, taquero } from "./gente.js";
import { plato } from "./comida.js";
import { Puesto, aX, aZ, xTaquero, Z_TAQUERO, PISO_TAQUERO } from "./puesto.js";
import { Colonia, ESTILOS } from "./ciudad.js";
import { Cielo, reflejos } from "./cielo.js";
import { Calle } from "./calle.js";
import { Efectos } from "./efectos.js";
import { Lente } from "./lente.js";
import { posAsiento, X_FILA, SEP_FILA } from "./simulacion.js";
import { Juego } from "./juego.js";

const FOV = 26, TAN = Math.tan((FOV / 2) * (Math.PI / 180)), GRADOS = Math.PI / 180;

// Encuadres: a dónde mira la cámara y cuántos metros de ancho y alto deben caber en el espacio libre de la pantalla.
const ENCUADRES = {
	portada: { x: -1.6, y: 3.5, z: 0, ancho: 14.5, alto: 9.2, az: -24, el: 5, hora: 0.6, parado: { x: -1.2, y: 4.1, ancho: 12.4, alto: 12.5, az: -20 } },
	prep: { x: -2.1, y: 3.7, z: 0, ancho: 20.5, alto: 9.4, az: -14, el: 9, parado: { x: 0.2, y: 3.6, ancho: 13.6, alto: 9.6, az: -19 } },
	dia: { x: 0.7, y: 3.3, z: 0.4, ancho: 22, alto: 9.2, az: -11, el: 11, parado: { x: 1.4, y: 2.9, ancho: 13.4, alto: 10.4, az: -20, el: 13 } },
	resultados: { x: -0.4, y: 3.6, z: 0, ancho: 20, alto: 10, az: -20, el: 7 },
	colonias: { x: -1.6, y: 4.7, z: 0, ancho: 22, alto: 11.8, az: -14, el: 6, parado: { x: -1, y: 4.8, ancho: 14.5, alto: 11.6, az: -15 } },
	equipo: { x: -0.4, y: 1.75, z: -0.5, ancho: 8.2, alto: 4.2, az: -9, el: 8 },
	menu: { x: -3.2, y: 1.75, z: 0.2, ancho: 5.6, alto: 3.9, az: -20, el: 13 },
	carne: { x: -4.0, y: 1.95, z: 0.2, ancho: 6.4, alto: 4.4, az: -26, el: 8 },
	mejoras: { x: -0.4, y: 2.9, z: 0, ancho: 17, alto: 8, az: -16, el: 9 },
};
const MEJORAS = { trompo: [4.6, 4.2, -26, 8], mesas: [8, 4.8, -22, 17], bodega: [5.4, 4.4, 10, 9], salsero: [4.2, 2.6, -6, 24], letrero: [10, 5.4, -14, 4], bebidas: [4.2, 3, 8, 12] };

export class Mundo {
	constructor(lienzo, { calma = false } = {}) {
		this.lienzo = lienzo;
		this.calma = calma;
		const r = (this.renderer = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: "high-performance" }));
		this.lente = new Lente(r);
		if (!this.lente.sirve) r.toneMapping = THREE.NeutralToneMapping; // Sin lente, el color lo acomoda Three.js
		r.shadowMap.enabled = true;
		r.shadowMap.type = THREE.PCFShadowMap;
		this.escena = new THREE.Scene();
		this.escena.environment = reflejos(r);
		this.camara = new THREE.PerspectiveCamera(FOV, 1, 1, 420);
		this.cielo = new Cielo(this.escena);
		this.calle = new Calle();
		this.puesto = new Puesto();
		this.efectos = new Efectos();
		this.escena.add(this.calle, this.puesto, this.efectos);
		this.gente = new Map(); // id de cliente → Persona
		this.taqueros = [];
		this.colonia = null;
		this.sim = null;
		this.modo = "portada";
		this.velocidad = 1;
		this.pausa = false;
		this.hora = 0.6;
		this.lluvia = 0;
		this.metaLluvia = 0;
		this.libre = { x: 0, y: 0, w: 1, h: 1 };
		this.mano = { x: 0, el: 0, zoom: 1 }; // Lo que mueve el jugador con el dedo
		this.cam = null;
		this.alCuadro = () => {};
		this.fps = { t: 0, cuadros: [], malos: 0, gracia: 0.5 };
		this.v = new THREE.Vector3();
		this._gestos();
		this.ponerCalidad(calidadGuardada(r));
		new ResizeObserver(() => this.medir()).observe(lienzo.parentElement);
		this.medir();
		this.reloj = performance.now();
		r.setAnimationLoop((t) => this._cuadro(t));
	}

	medir() {
		const { clientWidth: w, clientHeight: h } = this.lienzo.parentElement;
		if (!w || !h) return;
		this.w = w;
		this.h = h;
		this.dpr = Math.min(devicePixelRatio || 1, [1, 1.35, 1.6, 2][this.calidad]);
		this.renderer.setPixelRatio(this.dpr);
		this.renderer.setSize(w, h, false);
		this.lente.medir(this.lienzo.width, this.lienzo.height);
		this.camara.aspect = w / h;
		this.camara.updateProjectionMatrix();
	}

	// Se cumple cuando la tarjeta de video ya terminó el primer cuadro: antes de eso solo se ve un hueco oscuro.
	async primerCuadro() {
		const gl = this.renderer.getContext(), cuadro = () => new Promise((k) => requestAnimationFrame(k));
		await cuadro();
		await cuadro();
		const seña = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0), tope = performance.now() + 45000;
		gl.flush();
		while (seña && performance.now() < tope && gl.clientWaitSync(seña, 0, 0) === gl.TIMEOUT_EXPIRED) await new Promise((k) => setTimeout(k, 40));
		gl.deleteSync(seña);
	}

	// 3 = todo · 0 = lo mínimo para que corra en cualquier celular
	ponerCalidad(n) {
		this.calidad = n;
		const s = this.cielo.sol.shadow;
		s.mapSize.setScalar([1024, 1536, 2048, 2048][n]);
		s.map?.dispose();
		s.map = null;
		this.lente.ponerNivel(n);
		materialesLigeros(n === 0);
		this.calle.aligerar(n === 0);
		this.medir();
	}

	// ---------------------------------------------------------- armar

	// Muestra una taquería. Si no es tuya, la enseña como la recibirías.
	irA(id) {
		const tienda = Juego.tiendas[id] ?? { id, precio: 1, mejoras: { trompo: 0, mesas: 0, bodega: 0, salsero: 0, letrero: 0, bebidas: 0 }, taqueros: [], evento: "normal", rival: {}, efectos: {} };
		if (this.idColonia !== id) {
			if (this.colonia) soltar(this.colonia);
			this.colonia = new Colonia(id);
			this.escena.add(this.colonia);
			this.idColonia = id;
			this.calle.vaciar();
			this.puesto.vestir(tienda, Juego.menu, ESTILOS[id]);
			this.nivelTrompo = tienda.mejoras.trompo;
		} else this.refrescar();
		this.tienda = tienda;
		this.vaciarGente();
		this.ponerTaqueros();
		this.clima();
	}

	clima() {
		this.metaLluvia = this.tienda.evento === "lluvia" && this.modo !== "colonias" && this.modo !== "portada" ? 1 : 0;
	}

	refrescar() {
		const t = Juego.tiendas[this.idColonia];
		if (!t) return;
		if (this.nivelTrompo !== t.mejoras.trompo) this.puesto.vestir(t, Juego.menu, ESTILOS[this.idColonia]);
		else this.puesto.ponerMejoras(t, Juego.menu);
		this.nivelTrompo = t.mejoras.trompo;
		this.ponerTaqueros();
	}

	// Brinquito y monedas donde se acaba de comprar algo
	celebrar(mejora) {
		const [x, , z] = this.puesto.anclas[mejora];
		this.efectos.cobrar(x, z + 0.6, 10);
		this.brinco = 1;
	}

	ponerTaqueros() {
		const lista = this.tienda?.taqueros ?? [];
		for (const p of this.taqueros) p.removeFromParent();
		this.taqueros = lista.map((tq, i) => {
			const p = taquero(tq.cara);
			p.position.set(xTaquero(i), PISO_TAQUERO, Z_TAQUERO);
			this.escena.add(p);
			return p;
		});
	}

	vaciarGente() {
		for (const p of this.gente.values()) this._quitar(p);
		this.gente.clear();
	}
	_quitar(p) {
		p.removeFromParent();
		p.enMesa?.removeFromParent();
	}

	poner(modo) {
		if (modo !== this.modo) Object.assign(this.mano, { x: 0, el: 0, zoom: 1 });
		this.modo = modo;
		if (this.tienda) this.clima();
	}

	// ---------------------------------------------------------- cámara

	_meta() {
		let e = ENCUADRES[this.modo] ?? ENCUADRES.prep;
		const parado = this.libre.w < this.libre.h * 1.15;
		if (this.modo.startsWith("mejora:")) {
			const k = this.modo.slice(7), [x, y, z] = this.puesto.anclas[k], [ancho, alto, az, el] = MEJORAS[k];
			e = { x, y, z, ancho, alto, az, el };
		}
		return { ...e, ...(parado && e.parado) };
	}

	_camara(dt) {
		const e = this._meta(), L = this.libre, m = this.mano;
		const ppm = Math.min(L.w / e.ancho, L.h / e.alto) * m.zoom;
		const meta = {
			x: e.x + m.x, y: e.y, z: e.z, ppm: ppm / this.h, az: e.az - m.x * 1.1, el: limitar(e.el + m.el, 2.5, 38),
			dx: (L.x + L.w / 2 - this.w / 2) / this.w, dy: (L.y + L.h / 2 - this.h / 2) / this.h,
		};
		if (!this.cam || this.calma) this.cam = meta;
		else for (const k in meta) this.cam[k] = suavizar(this.cam[k], meta[k], m.tocando ? 14 : 3.4, dt);
		const c = this.cam, d = (this.foco = 1 / (2 * c.ppm * TAN));
		const niebla = this.escena.fog;
		niebla.near = d + 24;
		niebla.far = d + 190;
		const vaiven = this.calma ? 0 : Math.sin(uTiempo.value * 0.22) * 0.8;
		const az = (c.az + vaiven) * GRADOS, el = c.el * GRADOS;
		this.camara.position.set(c.x + Math.sin(az) * Math.cos(el) * d, Math.max(0.6, c.y + Math.sin(el) * d), c.z + Math.cos(az) * Math.cos(el) * d);
		this.camara.lookAt(c.x, c.y, c.z);
		this.camara.setViewOffset(this.w, this.h, -c.dx * this.w, -c.dy * this.h, this.w, this.h);
	}

	_gestos() {
		const dedos = new Map(), m = this.mano, l = this.lienzo;
		let junta = 0;
		const sep = () => { const [a, b] = [...dedos.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
		l.addEventListener("pointerdown", (e) => {
			dedos.set(e.pointerId, { x: e.clientX, y: e.clientY });
			l.setPointerCapture(e.pointerId);
			if (dedos.size === 2) junta = sep();
			m.tocando = true;
		});
		l.addEventListener("pointermove", (e) => {
			const d = dedos.get(e.pointerId);
			if (!d) return;
			if (dedos.size === 1) {
				m.x = limitar(m.x - (e.clientX - d.x) / (this.cam.ppm * this.h), -11, 11);
				m.el = limitar(m.el + (e.clientY - d.y) * 0.08, -8, 26);
			}
			d.x = e.clientX;
			d.y = e.clientY;
			if (dedos.size === 2) {
				const s = sep();
				m.zoom = limitar((m.zoom * s) / (junta || s), 0.75, 2.4);
				junta = s;
			}
		});
		const fin = (e) => { dedos.delete(e.pointerId); m.tocando = dedos.size > 0; };
		l.addEventListener("pointerup", fin);
		l.addEventListener("pointercancel", fin);
		l.addEventListener("wheel", (e) => { e.preventDefault(); m.zoom = limitar(m.zoom * Math.exp(-e.deltaY * 0.0012), 0.75, 2.4); }, { passive: false });
	}

	// Punto del mundo → pixeles de la pantalla
	proyectar(x, y, z) {
		this.v.set(x, y, z).project(this.camara);
		return { x: (this.v.x * 0.5 + 0.5) * this.w, y: (-this.v.y * 0.5 + 0.5) * this.h };
	}
	get pixelesPorMetro() { return this.cam.ppm * this.h; }

	// ---------------------------------------------------------- gente

	_cliente(c, dt) {
		let p = this.gente.get(c.id);
		if (!p) {
			p = cliente(c.tipo, c.variante);
			p.lado = 0;
			p.rumbo = (c.dir * Math.PI) / 2;
			this.gente.set(c.id, p);
			this.escena.add(p);
		}
		p.visto = true;
		let pose = "camina", rumbo = (c.dir * Math.PI) / 2, lado = 0;
		const lejos = Math.abs(c.x - c.tx) > 3;
		switch (c.estado) {
			case "pasa": case "acerca": case "sale": case "sin_carne":
				lado = ((c.id % 5) - 2) * 0.24 + 0.15;
				break;
			case "enojado":
				pose = "furioso";
				lado = 0.6;
				break;
			case "fila": {
				const i = this.sim.fila.indexOf(c);
				if (Math.abs(c.x - (X_FILA + i * SEP_FILA)) < 0.6) {
					pose = c.paciencia < c.paciencia_max * 0.34 ? "harto" : c.tipo === 5 || (c.id % 4 === 0 && c.tipo !== 4) ? "telefono" : "quieto";
					rumbo = -Math.PI / 2 + 0.55;
				} else rumbo = -Math.PI / 2;
				break;
			}
			case "va_mostrador":
				rumbo = -Math.PI / 2;
				lado = lejos ? 0.75 : 0; // Rodea a los que ya están pidiendo
				break;
			case "atiende":
				pose = "quieto";
				rumbo = Math.PI - 0.35;
				break;
			case "va_mesa":
				rumbo = -Math.PI / 2;
				lado = lejos ? 0.75 : 0;
				break;
			case "come":
				pose = "sentado";
				rumbo = c.asiento % 2 ? -Math.PI / 2 + 0.3 : Math.PI / 2 - 0.3;
		}
		if (c.estado === "va_mesa" && !p.traste) p.llevarPlato(c.taco);
		if (c.estado === "come" && !p.enMesa) {
			const a = posAsiento(c.asiento), k = c.asiento % 2 ? -1 : 1;
			p.enMesa = plato(c.taco);
			p.enMesa.position.set(aX(a.x) + k * 0.36, 0.785, aZ(a.y) + 0.08);
			this.escena.add(p.enMesa);
		} else if (c.estado === "sale" && p.enMesa) {
			p.enMesa.removeFromParent();
			p.enMesa = null;
			p.llevarPlato(null);
		}
		p.lado = suavizar(p.lado, lado, 4, dt);
		p.position.set(aX(c.x), 0, aZ(c.y) + p.lado);
		p.mirar(rumbo, dt);
		p.humor = c.estado === "fila" ? limitar(1.25 - (2.2 * c.paciencia) / c.paciencia_max, 0, 0.8) : 0;
		p.contento = !!c.taco && (c.estado === "sale" || c.estado === "va_mesa") || c.estado === "atiende";
		p.animar(dt, pose, pose === "camina" ? c.vel / 30 : 1);
	}

	_gente(dt) {
		const d = dt * (this.pausa ? 0 : this.velocidad);
		if (this.sim) {
			for (const c of this.sim.clientes) this._cliente(c, d);
			for (const [id, p] of this.gente) {
				if (!p.visto) {
					this._quitar(p);
					this.gente.delete(id);
				}
				p.visto = false;
			}
		}
		this.taqueros.forEach((p, i) => {
			const tq = this.sim?.taqueros[i], pica = tq?.cliente?.estado === "atiende";
			p.mirar(pica || !tq ? 0.05 : Math.sin(uTiempo.value * 0.4 + i) * 0.4, dt);
			p.contento = !this.sim || pica;
			p.animar(this.sim ? d : dt, pica ? "pica" : tq && tq.anim < 0.6 && tq.anim > 0.001 && this.sim.res.atendidos ? "sirve" : "quieto");
		});
	}

	// ---------------------------------------------------------- cada cuadro

	_cuadro(t) {
		const real = (t - this.reloj) / 1000, dt = Math.min(0.1, Math.max(0.001, real));
		this._medirFPS(real);
		this.reloj = t;
		uTiempo.value += dt * (this.calma ? 0 : 1);
		this.alCuadro(dt); // Aquí avanza la simulación
		if (!this.colonia) return;
		const sim = this.sim, trabajando = !!sim && !sim.terminado && !this.pausa;
		const hora = this.modo === "resultados" ? 1 : sim ? limitar(sim.t / sim.duracion, 0, 1) : ENCUADRES[this.modo]?.hora ?? (this.modo === "colonias" ? 0.34 : 0.1);
		this.hora = suavizar(this.hora, hora, 2.2, dt);
		this.lluvia = suavizar(this.lluvia, this.metaLluvia, 1.4, dt);
		if (this.lluvia < 0.005) this.lluvia = 0;
		this.cielo.poner(this.hora, this.lluvia);
		this.calle.mojar(this.lluvia);
		const noche = this.cielo.noche;
		if (!this.calma) this.calle.animar(this.pausa ? 0 : dt * (sim ? 0.6 + this.velocidad * 0.4 : 1), { noche, parado: this.tienda?.evento === "marcha" && this.modo !== "portada", estilo: this.puesto.estilo });
		this.colonia.animar(uTiempo.value + 7);
		this._gente(dt);
		const carne = sim ? limitar(sim.carne / 60, 0, 1) : 1;
		this.puesto.animar(dt, { trabajando: trabajando || this.modo === "portada", carne, noche, calma: this.calma });
		this.efectos.animar(dt * (this.pausa ? 0 : 1), { trabajando: trabajando || this.modo === "portada", nivelTrompo: this.tienda?.mejoras.trompo ?? 0, alto: this.h, dpr: this.dpr, noche, calma: this.calma });
		if (this.brinco > 0) {
			this.brinco = this.calma ? 0 : Math.max(0, this.brinco - dt * 1.7);
			const k = this.brinco, g = this.puesto.mejoras;
			g.scale.y = 1 + Math.sin(k * 14) * k * k * 0.09;
		}
		this._camara(dt);
		this.lente.pintar(this.escena, this.camara, { foco: this.foco, noche, lluvia: this.lluvia });
		this.alPintar?.();
	}

	// Si el celular batalla, quita efectos, luego resolución y luego sombras. Nunca deja el juego trabado.
	// Se mide con el cuadro de en medio, no con el promedio: un tirón al cambiar de colonia no cuenta como lentitud.
	_medirFPS(dt) {
		const f = this.fps;
		if (document.hidden || this.fijarCalidad || f.gracia > 0) {
			f.gracia = document.hidden ? 1 : f.gracia - dt;
			f.t = f.cuadros.length = 0;
			return;
		}
		f.t += dt;
		f.cuadros.push(dt);
		if (f.t < 1.5 || f.cuadros.length < 3) return;
		const fps = 1 / f.cuadros.sort((a, b) => a - b)[f.cuadros.length >> 1];
		f.t = f.cuadros.length = 0;
		f.malos = fps < 38 ? f.malos + 1 : 0;
		if (this.calidad === 0 || (f.malos < 2 && fps > 16)) return;
		f.malos = 0;
		this.ponerCalidad(fps < 8 ? 0 : Math.max(0, this.calidad - (fps < 22 ? 2 : 1)));
		guardarCalidad(this.calidad);
		f.gracia = 0.8; // Recién cambiada la calidad hay un tirón que no cuenta
	}
}

// Se acuerda de lo que aguantó este celular, pero cada día le da otra oportunidad por si aquel fue un mal rato.
const CLAVE = "taqueria3d.calidad", hoy = () => new Date().toDateString();
function calidadGuardada(r) {
	if (sinTarjeta(r)) return 0;
	try {
		const { n, dia } = JSON.parse(localStorage.getItem(CLAVE));
		return Math.min(3, dia === hoy() ? n : n + 1);
	} catch { return 3; }
}
// ¿Dibuja el procesador en vez de una tarjeta de video? Ahí se empieza por lo más ligero, sin esperar a medir.
function sinTarjeta(r) {
	const gl = r.getContext(), x = gl.getExtension("WEBGL_debug_renderer_info");
	return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? "");
}
function guardarCalidad(n) {
	try { localStorage.setItem(CLAVE, JSON.stringify({ n, dia: hoy() })); } catch {}
}
