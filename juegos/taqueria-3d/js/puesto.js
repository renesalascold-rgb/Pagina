// El puesto: mostrador de talavera, toldo rayado, trompo, letrero, mesas… y todo lo que cambia con las mejoras.
import { THREE, Taller, mats, materialTela, lienzo, soltar, azarCon, uTiempo, limitar, suavizar } from "./taller.js";
import { molcajete, vitrolero, refresco, tortilla, tuesta } from "./comida.js";
import { posMesa, X_PUESTOS } from "./simulacion.js";
import * as Datos from "./datos.js";

// De las coordenadas de la simulación (480 de ancho) a metros en la escena.
export const aX = (x) => (x - 240) / 18;
export const aZ = (y) => 1.35 + (y - 238) * 0.105;
export const Z_TAQUERO = -0.95;
export const PISO_TAQUERO = 0.44;

const telaLisa = materialTela();
const telaPicado = materialTela({ alphaTest: 0.5, map: null });

// ---------------------------------------------------------------- telas que ondean

export class Telas {
	constructor() { this.geos = []; }
	agregar(g, color, vaiven, matriz) {
		const n = g.attributes.position.count, c = new THREE.Color(color);
		const col = new Float32Array(n * 3), v = new Float32Array(n);
		for (let i = 0; i < n; i++) {
			c.toArray(col, i * 3);
			v[i] = vaiven(g.attributes.position.getX(i), g.attributes.position.getY(i));
		}
		g.setAttribute("color", new THREE.BufferAttribute(col, 3));
		g.setAttribute("vaiven", new THREE.BufferAttribute(v, 1));
		if (matriz) g.applyMatrix4(matriz);
		this.geos.push(g);
	}
	malla(material) {
		const m = new THREE.Mesh(THREE.mergeGeometries(this.geos), material);
		m.castShadow = true;
		return m;
	}
}

let _picado = null;
function texturaPicado() {
	_picado ??= lienzo(768, 256, (c, w, h) => {
		c.fillStyle = "#fff";
		for (let k = 0; k < 3; k++) {
			c.save();
			c.translate(k * 256, 0);
			c.globalCompositeOperation = "source-over";
			c.fillRect(8, 0, 240, 206);
			for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(28 + i * 40, 206, 20, 0, 7); c.fill(); }
			c.globalCompositeOperation = "destination-out";
			for (let i = 0; i < 6; i++) { c.beginPath(); c.arc(28 + i * 40, 206, 8, 0, 7); c.fill(); }
			for (let i = 0; i < 7; i++) for (const y of [20, 178]) { c.beginPath(); c.moveTo(32 + i * 32, y - 9); c.lineTo(41 + i * 32, y); c.lineTo(32 + i * 32, y + 9); c.lineTo(23 + i * 32, y); c.fill(); }
			c.translate(128, 98);
			if (k === 0) { // Flor
				for (let i = 0; i < 8; i++) { c.rotate(Math.PI / 4); c.beginPath(); c.ellipse(0, -36, 11, 21, 0, 0, 7); c.fill(); }
				c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill();
			} else if (k === 1) { // Taco
				c.beginPath(); c.arc(0, 26, 58, Math.PI, 0); c.closePath(); c.fill();
				c.globalCompositeOperation = "source-over";
				c.beginPath(); c.arc(0, 26, 40, Math.PI, 0); c.closePath(); c.fill();
				c.globalCompositeOperation = "destination-out";
				for (let i = -1; i <= 1; i++) { c.beginPath(); c.arc(i * 22, 8 + Math.abs(i) * 6, 7, 0, 7); c.fill(); }
			} else { // Estrella
				c.beginPath();
				for (let i = 0; i < 16; i++) { const r = i % 2 ? 24 : 58, a = (i * Math.PI) / 8; c.lineTo(Math.sin(a) * r, -Math.cos(a) * r); }
				c.fill();
			}
			for (const l of [-1, 1]) for (const y of [-34, 0, 34]) { c.beginPath(); c.arc(l * 92, y, 9, 0, 7); c.fill(); }
			c.restore();
		}
	});
	return _picado;
}

const COLORES_PICADO = ["#e4007c", "#ffc917", "#00a19a", "#ff7a1a", "#7a3fb8", "#4aa832", "#1c74d8", "#e8322a"];

// Tira de papel picado colgada entre dos puntos.
export function tiraPicado(telas, cuerda, a, b, n, caida, desde = 0, tam = 0.62) {
	const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), P = (k) => new THREE.Vector3().lerpVectors(A, B, k).add(new THREE.Vector3(0, -caida * 4 * k * (1 - k), 0));
	cuerda.cable(Array.from({ length: 9 }, (_, i) => P(i / 8).toArray()), 0.012, "#f2ead8", { tramos: 16, n: 4 });
	const giro = Math.atan2(-(B.z - A.z), B.x - A.x);
	for (let i = 0; i < n; i++) {
		const p = P((i + 0.5) / n), g = new THREE.PlaneGeometry(tam, tam * 0.86, 1, 2).translate(0, -tam * 0.43, 0), k = (i + desde) % 3;
		const uv = g.attributes.uv;
		for (let j = 0; j < uv.count; j++) uv.setX(j, (uv.getX(j) + k) / 3);
		telas.agregar(g, COLORES_PICADO[(i + desde) % COLORES_PICADO.length], (_, y) => (-y / tam) * 1.1, new THREE.Matrix4().makeRotationY(giro).setPosition(p));
	}
}
export function mallaPicado(telas) {
	if (!telaPicado.map) {
		telaPicado.map = texturaPicado();
		telaPicado.needsUpdate = true;
	}
	return telas.malla(telaPicado);
}

// ---------------------------------------------------------------- texturas pintadas

function talavera([c1, c2, c3]) {
	return lienzo(256, 256, (c) => {
		for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
			c.save();
			c.translate(i * 128, j * 128);
			c.fillStyle = "#fbf8ee"; c.fillRect(0, 0, 128, 128);
			c.fillStyle = c1;
			for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128]]) { c.beginPath(); c.arc(x, y, 40, 0, 7); c.fill(); }
			c.fillStyle = "#fbf8ee";
			for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128]]) { c.beginPath(); c.arc(x, y, 29, 0, 7); c.fill(); }
			c.fillStyle = c2;
			for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128]]) { c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); }
			c.translate(64, 64);
			for (let k = 0; k < 8; k++) { c.rotate(Math.PI / 4); c.fillStyle = k % 2 ? c1 : c3; c.beginPath(); c.ellipse(0, -25, k % 2 ? 7 : 10, k % 2 ? 15 : 19, 0, 0, 7); c.fill(); }
			c.fillStyle = c2; c.beginPath(); c.arc(0, 0, 10, 0, 7); c.fill();
			c.restore();
			c.strokeStyle = "#c9bfae"; c.lineWidth = 3; c.strokeRect(i * 128, j * 128, 128, 128);
		}
	});
}

// Rótulo pintado a mano: letra gorda con sombra y filetes.
function rotulo(texto, { fondo, letra, sombra, filete }, w, h) {
	return lienzo(w, h, (c) => {
		c.fillStyle = fondo; c.fillRect(0, 0, w, h);
		const g = c.createLinearGradient(0, 0, 0, h);
		g.addColorStop(0, "#ffffff30"); g.addColorStop(0.5, "#ffffff00"); g.addColorStop(1, "#00000030");
		c.fillStyle = g; c.fillRect(0, 0, w, h);
		c.strokeStyle = filete; c.lineWidth = h * 0.035;
		c.beginPath(); c.roundRect(h * 0.09, h * 0.09, w - h * 0.18, h * 0.82, h * 0.16); c.stroke();
		c.textAlign = "center"; c.textBaseline = "alphabetic"; c.lineJoin = "round";
		let t = h * 0.62;
		do { t -= 2; c.font = `${t}px Shrikhand`; } while (c.measureText(texto).width > w - h * 0.62);
		const y = h * 0.5 + t * 0.3;
		c.fillStyle = sombra;
		for (let i = Math.round(t * 0.09); i > 0; i--) c.fillText(texto, w / 2 + i, y + i);
		c.strokeStyle = "#1c1016"; c.lineWidth = t * 0.07; c.strokeText(texto, w / 2, y);
		c.fillStyle = letra; c.fillText(texto, w / 2, y);
	});
}

// La lona del menú trae los precios de verdad: cambia con el precio que pongas y la colonia.
function lonaMenu(menu, tienda, colores) {
	const d = Datos.distrito(tienda.id), k = Datos.PRECIOS[tienda.precio].mult * d.mult;
	return lienzo(512, 512, (c) => {
		c.fillStyle = colores.fondo; c.fillRect(0, 0, 512, 512);
		c.strokeStyle = colores.filete; c.lineWidth = 12; c.strokeRect(16, 16, 480, 480);
		c.textAlign = "center"; c.font = "76px Ranchers"; c.fillStyle = colores.letra;
		c.fillText("TACOS", 256, 92);
		const alto = Math.min(70, 384 / menu.length), t = alto * 0.86;
		menu.forEach((id, i) => {
			const m = Datos.taco(id), y = 100 + alto * (i + 0.86);
			c.font = `${t}px Ranchers`; c.fillStyle = "#ffffff"; c.textAlign = "left";
			c.fillText(m.n, 44, y);
			const w = c.measureText(m.n).width;
			c.textAlign = "right"; c.fillStyle = colores.letra;
			const p = `$${Math.round(m.precio * k)}`;
			c.fillText(p, 468, y);
			c.fillStyle = "#ffffff90";
			for (let x = 58 + w; x < 452 - c.measureText(p).width; x += 16) c.fillRect(x, y - 6, 5, 5);
		});
	});
}

const letreroPlano = (tex, w, h, o) => {
	const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5, emissive: "#ffffff", emissiveMap: tex, emissiveIntensity: 0, ...o }));
	m.userData.propio = true;
	return m;
};

// ---------------------------------------------------------------- mobiliario suelto

function mesa(t, color, o) {
	t.en(o, () => {
		t.cil(0.03, 0.03, 0.74, "#8d9299", { mat: "metal", n: 8 }).cil(0.24, 0.27, 0.04, "#6d7278", { mat: "metal" });
		t.caja(0.82, 0.05, 0.82, color, { y: 0.73, r: 0.02, mat: "brillo", base: 0.9 }).caja(0.7, 0.004, 0.7, "#fff4e2", { y: 0.779, base: 1 }).caja(0.66, 0.006, 0.66, color, { y: 0.779, mat: "brillo", base: 1 });
		t.caja(0.12, 0.13, 0.08, "#f4f1ea", { x: 0.02, y: 0.78, z: -0.26, r: 0.015 }); // Servilletas
		t.cil(0.035, 0.035, 0.15, "#c62a1c", { x: -0.16, y: 0.78, z: -0.24, mat: "brillo", n: 8 }).cil(0.035, 0.035, 0.15, "#4f9a2c", { x: 0.19, y: 0.78, z: -0.24, mat: "brillo", n: 8 });
		for (const l of [-1, 1]) {
			t.cil(0.19, 0.19, 0.045, color, { x: l * 0.61, y: 0.42, mat: "brillo" });
			for (let i = 0; i < 4; i++) t.cil(0.016, 0.016, 0.44, "#b9bec4", { x: l * 0.61 + Math.cos(i * 1.57 + 0.78) * 0.14, z: Math.sin(i * 1.57 + 0.78) * 0.14, mat: "metal", n: 6 });
		}
	});
}

export function refri(t, o, color = "#d3281f") {
	t.en(o, () => {
		t.caja(0.95, 1.95, 0.72, color, { r: 0.06, mat: "brillo" });
		t.caja(0.78, 1.42, 0.02, "#10222b", { y: 0.16, z: 0.36, base: 1 });
		t.caja(0.72, 0.03, 0.02, "#e8fbff", { y: 1.53, z: 0.375, mat: "luz", base: 1 });
		const c = ["#e4007c", "#ff7a1a", "#4aa832", "#ffc917", "#7a2a1a", "#e8322a"];
		for (let f = 0; f < 4; f++) {
			t.caja(0.74, 0.02, 0.05, "#b9c4ca", { y: 0.2 + f * 0.34, z: 0.375 });
			for (let i = 0; i < 6; i++) t.en({ x: -0.3 + i * 0.12, y: 0.22 + f * 0.34, z: 0.36 }, () => refresco(t, c[(i + f * 2) % 6], { e: 0.95 }));
		}
		t.caja(0.78, 0.24, 0.03, "#fff4dc", { y: 1.65, z: 0.36, r: 0.01, base: 1 });
		t.caja(0.03, 0.4, 0.05, "#f0f0f0", { x: 0.42, y: 0.75, z: 0.38, mat: "metal", r: 0.01 });
	});
}

function perro(t) {
	const c = "#c98a4a", c2 = "#f2dfc2";
	t.comun = "pelo";
	t.capsula(0.17, 0.36, c, { y: 0.2, rz: Math.PI / 2 }).esfera(0.15, c2, { x: 0.05, y: 0.13, z: 0.08, ex: 1.4, n: 10 });
	t.esfera(0.16, c, { x: 0.42, y: 0.3, n: 12 }).capsula(0.07, 0.1, c2, { x: 0.55, y: 0.25, rz: Math.PI / 2 }).esfera(0.035, "#231a20", { x: 0.65, y: 0.27, n: 8, mat: "ojo" }).cable([[-0.32, 0.22, 0], [-0.5, 0.16, 0.12], [-0.46, 0.08, 0.3], [-0.3, 0.06, 0.38]], 0.042, c, { n: 7, tramos: 12 }).aro(0.135, 0.022, "#d3281f", { x: 0.3, y: 0.25, ry: Math.PI / 2, rz: 0.2, n: 14, mat: "tela" });
	for (const l of [-1, 1]) {
		t.capsula(0.009, 0.05, "#1c1418", { x: 0.555, y: 0.345, z: l * 0.078, rx: Math.PI / 2, ry: l * 0.5, n: 5, mat: "ojo" }).caja(0.1, 0.13, 0.03, "#9a6230", { x: 0.38, y: 0.32, z: l * 0.15, rx: l * 0.5, r: 0.014 });
		t.capsula(0.045, 0.2, c, { x: 0.3, y: 0.06, z: l * 0.12, rz: Math.PI / 2 }).capsula(0.05, 0.16, c, { x: -0.18, y: 0.07, z: l * 0.15, rz: Math.PI / 2 });
	}
}

// Las rebanadas del trompo: angosto abajo, ancho arriba, cada capa por su lado y con la orilla dorada.
const anchoTrompo = (k) => 0.17 + 0.27 * Math.sin(Math.min(1, k * 1.12) * 1.45) - (k > 0.93 ? 0.05 : 0);
function carneApilada() {
	const capas = 27, alto = 1.24, n = 46, p = [], ix = [], r = azarCon(23);
	for (let l = 0; l < capas; l++) {
		const k = l / (capas - 1), R = anchoTrompo(k) * r.entre(0.95, 1.05), fx = r() * 6, fy = r() * 6, cx = r.entre(-0.014, 0.014), cz = r.entre(-0.014, 0.014), ladeo = r.entre(-0.018, 0.018);
		for (const [u, m] of [[0, 0.935], [0.2, 1], [0.74, 1.01], [1, 0.93]]) for (let i = 0; i <= n; i++) {
			const a = (i / n) * Math.PI * 2, q = R * (m + 0.05 * Math.sin(a * 3 + fx) + 0.04 * Math.sin(a * 7 + fy) + 0.03 * Math.sin(a * 12 + l * 0.6) + 0.02 * Math.sin(a * 17 + fx * 2));
			p.push(cx + Math.cos(a) * q, ((l + u) / capas) * alto + ladeo * Math.sin(a + fy), cz + Math.sin(a) * q);
		}
	}
	const filas = capas * 4;
	for (let f = 0; f < filas - 1; f++) for (let i = 0; i < n; i++) { const a = f * (n + 1) + i, b = a + n + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); }
	const g = new THREE.BufferGeometry();
	g.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
	g.setIndex(ix);
	g.computeVertexNormals();
	return g;
}
const PIÑA = ["#ffd24a", "#8a4a10"].map((x) => new THREE.Color(x));
const CARNE = ["#c23a12", "#de6424", "#8f2a0e", "#e88a3c", "#4e1406"].map((x) => new THREE.Color(x));
function doraCarne(c, x, y, z) {
	const a = Math.atan2(z, x), l = y * 21.8, capa = Math.floor(l), u = l - capa, v = 0.5 + 0.5 * Math.sin(a * 5 + capa * 2.7) * Math.sin(a * 2 - capa * 1.3), w = 0.5 + 0.5 * Math.sin(a * 11 + capa * 5.1);
	c.copy(CARNE[Math.abs(capa) % 2]).lerp(CARNE[2], v * 0.7).lerp(CARNE[3], Math.max(0, w - 0.55) * 1.5);
	if (u < 0.12 || u > 0.9) c.lerp(CARNE[4], 0.6); // Rendija entre capas
	else if (w * v > 0.62) c.lerp(CARNE[4], 0.75); // Quemadito
}

// ---------------------------------------------------------------- el puesto completo

export class Puesto extends THREE.Group {
	constructor() {
		super();
		this.fijo = new THREE.Group(); // Cambia con la colonia
		this.mejoras = new THREE.Group(); // Cambia al comprar
		this.trompo = new THREE.Group();
		this.add(this.fijo, this.mejoras, this.trompo);
		this.focos = [mats.luz.clone(), mats.luz.clone()];
		this.carne = 1;
		this.anclas = { // A dónde mira la cámara al abrir cada mejora
			trompo: [-4.45, 1.9, 0.4], mesas: [-9.6, 0.9, 1.4], bodega: [4.4, 1.3, -1.6], salsero: [1.2, 1.35, 0.4], letrero: [0, 5.2, 0], bebidas: [4.2, 1.4, 0.4],
		};
		this.luces = [new THREE.PointLight("#ffd09a", 0, 11, 1.6), new THREE.PointLight("#ffd09a", 0, 11, 1.6), new THREE.PointLight("#ff6a20", 0, 5, 1.8), new THREE.PointLight("#ffc98a", 0, 20, 1.5)];
		this.luces[0].position.set(-2.4, 3.1, 0.7);
		this.luces[1].position.set(2.8, 3.1, 0.7);
		this.luces[2].position.set(-4.75, 1.7, 0.25);
		this.luces[3].position.set(-6.4, 6.9, 2.2); // Farol de la calle
		this.add(...this.luces);
	}

	vestir(tienda, menu, estilo) {
		this.estilo = estilo;
		this.tienda = tienda;
		this._armarFijo(Datos.distrito(tienda.id), estilo);
		this._armarTrompo();
		this.ponerMejoras(tienda, menu);
	}

	_armarFijo(d, e) {
		soltar(this.fijo);
		this.fijo = new THREE.Group();
		this.add(this.fijo);
		const t = new Taller();
		const madera = e.madera ?? "#7a4a2c", acero = "#cfd5da";
		// Tarima y mostrador
		t.caja(12.1, PISO_TAQUERO, 3.5, "#7a6252", { z: -0.95, r: 0.05, mat: "madera" });
		t.caja(9.0, 0.92, 1.0, "#f0eadc", { x: 0.85, y: 0.12, z: 0.3 }).caja(9.15, 0.07, 1.2, acero, { x: 0.85, y: 1.05, z: 0.3, r: 0.03, mat: "metal", base: 1 });
		t.caja(9.1, 0.12, 1.06, madera, { x: 0.85, y: 0.06, z: 0.3, mat: "madera" });
		t.caja(1.9, 0.62, 1.2, "#b9bfc5", { x: -4.6, y: 0.1, z: 0.3, r: 0.03, mat: "metal" }).caja(2.0, 0.06, 1.3, acero, { x: -4.6, y: 0.72, z: 0.3, r: 0.025, mat: "metal", base: 1 });
		for (let i = 0; i < 3; i++) t.cil(0.045, 0.045, 0.05, "#26262c", { x: -5.15 + i * 0.3, y: 0.5, z: 0.92, rx: Math.PI / 2 }); // Perillas del gas
		// Postes
		for (const x of [-5.85, 5.85]) for (const z of [-2.5, 1.9]) t.cil(0.075, 0.085, z > 0 ? 3.85 : 4.05, madera, { x, z, n: 12, base: 0.7, mat: "madera" });
		for (const z of [-2.5, 1.9]) t.caja(11.9, 0.1, 0.1, madera, { y: z > 0 ? 3.72 : 3.95, z, mat: "madera" });
		// Toldo: tiras alternadas que se cuelgan un poco
		const n = 17, w = 12.4 / n, tela = new Telas();
		const arriba = [[-2.85, 3.98], [-2.1, 4.42], [-1.35, 4.72], [-0.6, 4.58], [0.4, 4.24], [1.4, 3.97], [2.4, 3.8]];
		const perfil = [...arriba, ...[...arriba].reverse().map(([z, y]) => [z, y - 0.045])];
		for (let i = 0; i < n; i++) {
			const x = -6.2 + w * (i + 0.5), c = e.toldo[i % e.toldo.length];
			t.silueta(perfil, w, c, { x, ry: -Math.PI / 2, bisel: 0, base: 0.94, mat: "tela" });
			const f = new THREE.Shape();
			f.moveTo(-w / 2, 0); f.lineTo(-w / 2, -0.2); f.absellipse(0, -0.2, w / 2, 0.19, Math.PI, 0, false); f.lineTo(w / 2, 0);
			const orilla = (_, y) => limitar(-y / 0.4, 0, 1) * 0.55;
			tela.agregar(new THREE.ShapeGeometry(f, 7), c, orilla, new THREE.Matrix4().makeTranslation(x, 3.79, 2.41));
		}
		this.fijo.add(tela.malla(telaLisa));
		// Pared de atrás: lona de color con repisa
		t.caja(11.6, 3.3, 0.08, e.pared, { y: PISO_TAQUERO, z: -2.52, base: 0.62, mat: "muro" }).caja(11.6, 0.18, 0.1, e.toldo[0], { y: 2.3, z: -2.5, mat: "madera" });
		t.caja(11.6, 0.95, 0.03, new THREE.Color(e.pared).multiplyScalar(0.72), { y: PISO_TAQUERO, z: -2.47, mat: "muro" }).caja(11.6, 0.05, 0.06, "#fff4e2", { y: PISO_TAQUERO + 0.95, z: -2.46 });
		t.caja(5.2, 0.06, 0.42, madera, { x: -0.4, y: 1.95, z: -2.26, mat: "madera" });
		for (const x of [-2.7, -0.4, 1.9]) t.silueta([[0, 0], [0.3, 0], [0, -0.28]], 0.05, madera, { x, y: 1.95, z: -2.46, ry: -Math.PI / 2, bisel: 0.008, mat: "madera" });
		// Cucharones, palas y una olla colgando de la repisa
		for (let i = 0; i < 7; i++) t.en({ x: -2.25 + i * 0.3, y: 1.92, z: -2.1 }, () => {
			t.capsula(0.012, 0.3, i % 3 ? "#c9ced4" : "#7a4a2c", { y: -0.18, mat: i % 3 ? "metal" : "madera", n: 6 });
			if (i % 3 === 0) t.caja(0.11, 0.14, 0.014, "#d5dade", { y: -0.47, mat: "metal", r: 0.006 });
			else if (i % 3 === 1) t.cupula(0.065, "#d5dade", { y: -0.38, rx: Math.PI, mat: "metal", n: 12 });
			else t.aro(0.055, 0.01, "#d5dade", { y: -0.4, mat: "metal", n: 14 });
		});
		t.en({ x: 0.55, y: 1.92, z: -2.14 }, () => t.cil(0.2, 0.19, 0.03, "#b8622e", { y: -0.42, rx: Math.PI / 2, mat: "metal", n: 20 }).aro(0.2, 0.018, "#d88a4a", { y: -0.42, z: 0.03, mat: "metal", n: 22 }).capsula(0.016, 0.2, "#b8622e", { y: -0.12, mat: "metal", n: 6 }));
		// Taco de neón en la pared
		const neon = (puntos, col) => t.cable(puntos, 0.024, col, { mat: "luz", n: 6, tramos: 26 });
		t.en({ x: 2.85, y: 1.72, z: -2.38, e: 0.86 }, () => {
			const arco = (R, a0, a1, y = 0) => Array.from({ length: 11 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / 10; return [Math.cos(a) * R, y + Math.sin(a) * R, 0]; });
			neon(arco(0.42, 0, Math.PI), "#ffb028"); neon([[-0.42, 0, 0], [0, -0.03, 0], [0.42, 0, 0]], "#ffb028");
			for (let i = 0; i < 5; i++) { const a = 0.45 + i * 0.56; neon(arco(0.1, a - 1.4, a + 1.4).map(([x, y]) => [x + Math.cos(a) * 0.46, y + Math.sin(a) * 0.46, 0]), ["#ff3b30", "#4cff6a", "#ff3b30", "#ffffff", "#4cff6a"][i]); }
			for (const x of [-0.2, 0, 0.2]) neon([[x, 0.66, 0], [x + 0.05, 0.74, 0], [x - 0.04, 0.82, 0], [x + 0.02, 0.92, 0]], "#ff4fa8");
		});
		const r = azarCon(7);
		for (let i = 0; i < 13; i++) { // Latas, refrescos y platos
			const x = -2.8 + i * 0.4;
			if (i % 4 === 3) for (let k = 0; k < 5; k++) t.cil(0.15, 0.13, 0.025, ["#ff7a1a", "#4aa832", "#e4007c"][k % 3], { x, y: 2.01 + k * 0.03, z: -2.24, mat: "brillo" });
			else if (i % 2) t.cil(0.09, 0.09, 0.24, r.de(["#d63d2e", "#f7e6b0", "#2f7a3a", "#ffc917"]), { x, y: 2.01, z: -2.24, mat: "brillo", n: 12 });
			else refresco(t, r.de(["#e4007c", "#ff7a1a", "#4aa832", "#7a2a1a"]), { x, y: 2.01, z: -2.24, e: 1.2 });
		}
		// Comal con carne, tabla, verdura y tortillas
		t.caja(1.95, 0.08, 0.86, "#26242a", { x: -2.5, y: 1.12, z: 0.26, r: 0.02, mat: "metal" });
		for (let i = 0; i < 56; i++) t.trozo(r.entre(0.08, 0.17), 0.055, 0.085, r.de(["#a8451f", "#c8602a", "#6a2f16", "#d98a4a", "#8a3a1c"]), { x: r.entre(-3.35, -2.55), y: 1.195 + r() * 0.06, z: r.entre(-0.08, 0.55), ry: r() * 3, rx: r.entre(-0.3, 0.3), rz: r.entre(-0.3, 0.3) });
		for (let i = 0; i < 6; i++) t.geo(tortilla(), i % 2 ? "#f0c668" : "#e8b856", { x: -2.18 + (i % 3) * 0.24, y: 1.2 + (i % 2) * 0.012, z: 0.06 + Math.floor(i / 3) * 0.36, ry: i * 2, mat: "masa", base: 1, pinta: tuesta });
		t.cil(0.3, 0.32, 0.13, "#9a6232", { x: -0.95, y: 1.12, z: 0.18, n: 24, mat: "madera" }).cil(0.28, 0.28, 0.012, "#dba768", { x: -0.95, y: 1.25, z: 0.18, n: 24, mat: "madera" });
		t.caja(0.4, 0.09, 0.02, "#e4e9ee", { x: -0.88, y: 1.27, z: 0.32, ry: 0.5, mat: "metal" }).capsula(0.028, 0.14, "#3a2418", { x: -0.64, y: 1.31, z: 0.18, rz: Math.PI / 2, ry: 0.5 });
		for (let i = 0; i < 10; i++) t.trozo(0.12, 0.05, 0.07, i % 2 ? "#b84a1f" : "#7a2f14", { x: -1.06 + r() * 0.2, y: 1.265, z: 0.08 + r() * 0.16, ry: r() * 3 });
		for (const [x, c] of [[-0.4, "#3f9a34"], [-0.06, "#fbfbf4"]]) { // Cilantro y cebolla
			t.caja(0.31, 0.12, 0.4, "#c4cad0", { x, y: 1.12, z: 0.2, r: 0.03, mat: "metal" });
			for (let i = 0; i < 40; i++) t.caja(0.05, c === "#3f9a34" ? 0.012 : 0.045, 0.05, c === "#3f9a34" ? r.de(["#3f9a34", "#5cb83e", "#2c7a2a"]) : c, { mat: c === "#3f9a34" ? "hoja" : "brillo", x: x + r.entre(-0.1, 0.1), y: 1.2 + r() * 0.06, z: 0.2 + r.entre(-0.15, 0.15), rx: r() * 3, ry: r() * 3 });
		}
		t.torno([[0, 0], [0.13, 0.01], [0.21, 0.1], [0.2, 0.1], [0.12, 0.03]], "#2f66b8", { x: -1.42, y: 1.12, z: 0.62, mat: "brillo" });
		for (let i = 0; i < 9; i++) t.esfera(0.06, i % 2 ? "#7ac02a" : "#9ad03a", { x: -1.42 + Math.cos(i * 2.4) * 0.09, y: 1.2 + (i % 3) * 0.045, z: 0.62 + Math.sin(i * 2.4) * 0.09, n: 10, mat: "brillo" });
		// Chiquihuite con su servilleta, y el bote de las propinas
		t.en({ x: -5.3, y: 0.78, z: 0.6 }, () => {
			t.torno([[0, 0], [0.16, 0], [0.21, 0.09], [0.2, 0.17], [0.18, 0.17], [0.17, 0.05]], "#d8a860", { n: 18, mat: "tela" });
			for (let i = 0; i < 4; i++) t.geo(tortilla(), "#f0c668", { y: 0.13 + i * 0.018, x: 0.01 * i, ry: i, e: 1.02, mat: "masa", base: 1, pinta: tuesta });
			t.caja(0.3, 0.02, 0.24, "#fff6ea", { y: 0.2, x: -0.05, z: -0.05, rz: 0.12, ry: 0.4, r: 0.009, mat: "tela" }).caja(0.3, 0.022, 0.03, "#e4007c", { y: 0.2, x: -0.05, z: 0.02, rz: 0.12, ry: 0.4, mat: "tela" });
		});
		t.en({ x: 3.12, y: 1.12, z: 0.7 }, () => { t.cil(0.09, 0.08, 0.2, "#dfeef4", { mat: "vidrio", n: 14, base: 1 }).cil(0.078, 0.074, 0.08, "#f0b830", { y: 0.006, mat: "metal", n: 12 }).cil(0.095, 0.095, 0.02, "#d3281f", { y: 0.2, n: 14, mat: "brillo" }); });
		// Lámparas de lámina
		for (const x of [-3.3, 0, 3.3]) {
			t.cable([[x, 4.2, 0.1], [x, 3.35, 0.1]], 0.012, "#26262c");
			t.torno([[0.3, 0], [0.27, 0.05], [0.1, 0.17], [0.06, 0.25], [0, 0.25]], "#1f7a50", { x, y: 3.12, z: 0.1, mat: "brillo", n: 18 });
			t.esfera(0.085, "#ffe2a0", { x, y: 3.13, z: 0.1, mat: "luz", base: 1 });
		}
		// Tanque de gas, bote y rejas de refresco a un lado
		t.en({ x: 6.55, z: -1.4 }, () => t.cil(0.3, 0.3, 0.95, "#c9ced2", { y: 0.08, mat: "metal" }).cupula(0.3, "#c9ced2", { y: 1.03, ey: 0.5, mat: "metal" }).cil(0.12, 0.12, 0.16, "#8d9299", { y: 1.15, mat: "metal" }).cil(0.31, 0.31, 0.07, "#8d9299", { y: 0.0 }));
		this.fijo.add(t.malla());
		// Talavera del frente
		const tex = talavera(e.talavera);
		tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
		tex.repeat.set(9.6, 0.96);
		const frente = new THREE.Mesh(new THREE.PlaneGeometry(9.0, 0.88), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.14, bumpMap: tex, bumpScale: 0.6 }));
		frente.position.set(0.85, 0.6, 0.806);
		frente.userData.propio = true;
		frente.receiveShadow = true;
		this.fijo.add(frente);
		// Letrero
		const an = limitar(d.tienda.length * 0.43, 5.4, 8.2), al = 1.22, marco = new Taller();
		for (const l of [-1, 1]) marco.cil(0.05, 0.05, 1.3, "#3a3036", { x: l * an * 0.36, y: 4.3, z: -0.75, n: 8 });
		marco.caja(an + 0.2, al + 0.2, 0.16, e.letrero.filete, { y: 4.86, z: -0.62, r: 0.07, mat: "brillo", base: 0.85 });
		this.fijo.add(marco.malla());
		this.rotulo = letreroPlano(rotulo(d.tienda, e.letrero, 1400, Math.round((1400 * al) / an)), an, al);
		this.rotulo.position.set(0, 4.96 + al / 2, -0.53);
		this.fijo.add(this.rotulo);
		this.anchoLetrero = an;
		// Papel picado bajo el toldo y de poste a poste
		const picado = new Telas(), hilo = new Taller();
		for (let i = 0; i < 2; i++) tiraPicado(picado, hilo, [-5.8 + i * 5.8, 3.7, 1.86], [i * 5.8, 3.7, 1.86], 9, 0.1, i * 4, 0.4);
		this.fijo.add(mallaPicado(picado), hilo.malla({ sombra: false }));
		// El Solovino: perro de la cuadra, dormido junto al puesto
		const p = new Taller();
		perro(p);
		this.perro = p.malla();
		this.perro.position.set(-6.6, 0, 2.1);
		this.perro.rotation.y = 0.5;
		this.fijo.add(this.perro);
	}

	_armarTrompo() {
		soltar(this.trompo);
		this.trompo = new THREE.Group();
		this.trompo.position.set(-4.45, 0.78, 0.3);
		this.add(this.trompo);
		const nivel = this.tienda.mejoras.trompo, e = 1.18 + nivel * 0.035;
		const base = new Taller();
		base.cil(0.5, 0.54, 0.07, "#c9ced2", { mat: "metal", n: 24 }).cil(0.44, 0.44, 0.02, "#8a3414", { y: 0.07, n: 24, mat: "jugoso" });
		for (let i = 0; i < 16; i++) base.trozo(0.08, 0.05, 0.06, i % 2 ? "#c8481a" : "#7a2a10", { x: Math.cos(i * 2.4) * (0.2 + (i % 5) * 0.045), y: 0.085, z: Math.sin(i * 2.4) * (0.2 + (i % 5) * 0.045), ry: i });
		// Quemador: tres rejas al rojo vivo, atrás y a un lado
		base.en({ x: -0.56, z: -0.36, ry: 0.95 }, () => {
			base.caja(0.66, 1.66, 0.14, "#8f959b", { y: 0.1, z: -0.09, r: 0.02, mat: "metal" });
			for (let i = 0; i < 3; i++) {
				base.caja(0.54, 0.44, 0.02, "#e8380c", { y: 0.2 + i * 0.5, mat: "luz", base: 1 });
				for (let k = 0; k < 5; k++) base.caja(0.54, 0.018, 0.02, "#ffb347", { y: 0.25 + i * 0.5 + k * 0.085, z: 0.008, mat: "luz", base: 1 });
				for (let k = 0; k < 6; k++) base.caja(0.014, 0.44, 0.03, "#6d3a24", { x: -0.225 + k * 0.09, y: 0.2 + i * 0.5, z: 0.012 });
			}
		});
		this.trompo.add(base.malla());
		// La carne: capas irregulares, angosta abajo y ancha arriba
		const c = new Taller(), r = azarCon(41);
		c.cil(0.02, 0.02, 1.95, "#dfe4e8", { mat: "metal", n: 8 });
		c.geo(carneApilada(), "#c8481a", { y: 0.16, mat: "jugoso", base: 1, pinta: doraCarne });
		for (let i = 0; i < 30; i++) { // Pedacitos que ya se van a caer
			const k = r(), rad = anchoTrompo(k) * 1.02, a = r() * 6.28;
			c.trozo(r.entre(0.06, 0.13), r.entre(0.035, 0.055), 0.03, r.de(["#6a1f0a", "#f0924a", "#8a2a10", "#e87a34"]), { x: Math.sin(a) * rad, y: 0.2 + k * 1.18, z: Math.cos(a) * rad, ry: a, rz: r.entre(-0.4, 0.4) });
		}
		this.carneTrompo = c.malla();
		this.trompo.add(this.carneTrompo);
		// Piña (y corona cuando el trompo está al máximo)
		const p = new Taller();
		p.cil(0.16, 0.19, 0.09, "#f4ead2", { y: 0, n: 14 }).geo(new THREE.SphereGeometry(0.205, 34, 26), "#dd9216", { y: 0.27, ey: 1.2, base: 0.75, pinta: (c, x, y, z) => { // Gajos en rombo
			const a = Math.atan2(z, x) * 6, h = y * 34, k = Math.abs(Math.sin((a + h) / 2)) * Math.abs(Math.sin((a - h) / 2));
			c.lerp(k > 0.42 ? PIÑA[0] : PIÑA[1], k > 0.42 ? (k - 0.42) * 1.2 : (0.42 - k) * 2.1);
		} });
		for (let i = 0; i < 13; i++) {
			const a = i * 2.4, q = i / 13;
			p.cil(0, 0.045, 0.3 - q * 0.06, i % 2 ? "#2f8a3a" : "#5ab84a", { mat: "hoja", x: Math.cos(a) * 0.05 * (1 - q), y: 0.48 + q * 0.06, z: Math.sin(a) * 0.05 * (1 - q), rx: Math.sin(a) * (0.75 - q * 0.6), rz: -Math.cos(a) * (0.75 - q * 0.6), n: 5 });
		}
		if (nivel >= Datos.MAX_MEJORA) {
			p.cil(0.2, 0.17, 0.09, "#ffc917", { y: 0.44, mat: "metal", n: 18 });
			for (let i = 0; i < 7; i++) p.cil(0, 0.045, 0.13, "#ffc917", { x: Math.cos(i * 0.9) * 0.18, y: 0.52, z: Math.sin(i * 0.9) * 0.18, mat: "metal", n: 5 }).esfera(0.025, i % 2 ? "#e4007c" : "#1c74d8", { x: Math.cos(i * 0.9) * 0.195, y: 0.485, z: Math.sin(i * 0.9) * 0.195, mat: "brillo", n: 6 });
		}
		this.piña = p.malla();
		this.piña.position.y = 1.41; // Encima de la carne completa; luego la baja `animar`
		this.trompo.add(this.piña);
		this.trompo.scale.setScalar(e);
	}

	ponerMejoras(tienda, menu) {
		this.tienda = tienda;
		soltar(this.mejoras);
		this.mejoras = new THREE.Group();
		this.add(this.mejoras);
		const m = tienda.mejoras, t = new Taller(), e = this.estilo;
		// Mesas, y su lona cuando ya son varias
		for (let i = 0; i <= m.mesas; i++) {
			const p = posMesa(i);
			mesa(t, e.mesas[i % e.mesas.length], { x: aX(p.x), z: aZ(p.y) });
		}
		if (m.mesas >= 3) {
			const x0 = -12.9, x1 = -6.7, z0 = -1.6, z1 = 3.35, g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, 12, 8).rotateX(-Math.PI / 2), pos = g.attributes.position;
			for (let i = 0; i < pos.count; i++) {
				const u = pos.getX(i) / (x1 - x0) + 0.5, v = pos.getZ(i) / (z1 - z0) + 0.5;
				pos.setY(i, 3.45 - v * 0.35 - Math.sin(u * Math.PI) * Math.sin(v * Math.PI) * 0.34);
			}
			g.computeVertexNormals();
			const l = new Telas();
			l.agregar(g, e.lona ?? "#1c74d8", () => 0, new THREE.Matrix4().makeTranslation((x0 + x1) / 2, 0, (z0 + z1) / 2));
			this.mejoras.add(l.malla(telaLisa));
			for (const x of [x0, x1]) for (const z of [z0, z1]) t.cil(0.035, 0.035, z === z0 ? 3.45 : 3.1, "#c9ced2", { x, z, mat: "metal", n: 7 });
		}
		// Bodega: refris, hieleras y rejas
		refri(t, { x: 4.95, y: PISO_TAQUERO, z: -2.05 });
		if (m.bodega >= 3) refri(t, { x: 3.9, y: PISO_TAQUERO, z: -2.05 }, "#1c5fae");
		if (m.bodega >= 1) t.en({ x: 7.35, z: -1.9 }, () => t.caja(0.85, 0.5, 0.55, "#e8322a", { r: 0.05, mat: "brillo" }).caja(0.9, 0.12, 0.6, "#f7f7f2", { y: 0.5, r: 0.04, mat: "brillo" }));
		for (let i = 0; i < m.bodega; i++) t.en({ x: 6.6 + (i % 2) * 0.8, y: Math.floor(i / 2) * 0.32, z: -2.75, ry: i * 0.06 }, () => {
			t.caja(0.72, 0.3, 0.5, ["#ffc917", "#e8322a", "#1c74d8"][i % 3], { r: 0.03, mat: "brillo" });
			for (let k = 0; k < 8; k++) refresco(t, ["#e4007c", "#ff7a1a", "#4aa832"][k % 3], { x: -0.24 + (k % 4) * 0.16, y: 0.16, z: k < 4 ? -0.1 : 0.1 });
		});
		// Salsas
		const salsas = ["#c62a1c", "#5c9a2c", "#8a1f12", "#e87a1c", "#3a1c14", "#b8c832", "#e4452c"];
		for (let i = 0; i < 2 + m.salsero; i++) molcajete(t, salsas[i % 7], { x: 0.42 + i * 0.41, y: 1.12, z: 0.28 + (i % 2) * 0.24, e: 0.92 });
		// Aguas frescas: horchata, jamaica, tamarindo, limón y mango
		const aguas = [["#b8123f", "#7a0a2a"], ["#f3e6cf", "#c08a50"], ["#8a4a1c", "#5a2c10"], ["#a8d850", "#4f9a2c"], ["#ffb02a", "#ff7a1a"]];
		for (let i = 0; i < m.bebidas; i++) vitrolero(t, ...aguas[i], { x: 3.5 + i * 0.42, y: 1.12, z: 0.3, e: 1.08 });
		if (!m.bebidas) for (let i = 0; i < 4; i++) refresco(t, ["#e4007c", "#ff7a1a", "#4aa832", "#7a2a1a"][i], { x: 4.2 + i * 0.2, y: 1.12, z: 0.35, e: 1.25 });
		// Tele para el partido
		if (tienda.efectos?.tele || tienda.evento === "partido") t.en({ x: 5.0, y: 2.55, z: 1.7, ry: 0.18 }, () => {
			t.caja(1.35, 0.82, 0.12, "#1c1a20", { r: 0.03, mat: "brillo" }).caja(1.22, 0.68, 0.02, "#3fae3a", { y: 0.07, z: 0.06, mat: "luz", base: 0.75 });
			t.caja(0.02, 0.68, 0.02, "#dff5da", { y: 0.07, z: 0.066, mat: "luz" }).aro(0.13, 0.01, "#dff5da", { y: 0.41, z: 0.072, mat: "luz", base: 1 });
			t.cil(0.03, 0.03, 0.02, "#ffffff", { x: 0.24, y: 0.3, z: 0.075, rx: Math.PI / 2, mat: "luz" });
		});
		this.mejoras.add(t.malla());
		// Focos del letrero: dos juegos que parpadean alternados
		const w = this.anchoLetrero + 0.2, h = 1.42, y0 = 4.86, juegos = [new Taller(), new Taller()];
		const nf = m.letrero ? 10 + m.letrero * 8 : 0, peri = 2 * (w + h);
		for (let i = 0; i < nf; i++) {
			let s = (i / nf) * peri, x, y;
			if (s < w) [x, y] = [-w / 2 + s, y0 + h];
			else if ((s -= w) < h) [x, y] = [w / 2, y0 + h - s];
			else if ((s -= h) < w) [x, y] = [w / 2 - s, y0];
			else [x, y] = [-w / 2, y0 + s - w];
			juegos[i % 2].esfera(0.075, "#ffe08a", { x, y, z: -0.5, mat: "luz", base: 1, n: 8 });
		}
		juegos.forEach((j, i) => {
			if (!j.piezas.size) return;
			const g = j.malla();
			g.children[0].material = this.focos[i];
			this.mejoras.add(g);
		});
		// Del nivel 3 en adelante, un taco gigante de lámina arriba del letrero
		this.taco = null;
		if (m.letrero >= 3) {
			const g = new Taller();
			g.cil(0.05, 0.05, 0.4, "#3a3036", { y: -0.3 });
			g.silueta([[-0.95, 0], [-0.95, 0.95, 0, 0.98], [0.95, 0.95, 0.95, 0], [0, -0.14, -0.95, 0]], 0.3, "#ffc23a", { mat: "brillo", n: 12 });
			const rr = azarCon(5);
			for (let i = 0; i < 15; i++) {
				const a = 0.3 + (i / 14) * 2.54;
				g.esfera(0.17, rr.de(["#d9481f", "#3f9a34", "#c43f18", "#ffffff"]), { x: Math.cos(a) * 0.92, y: 0.06 + Math.sin(a) * 0.84, z: rr.entre(-0.08, 0.08), ey: 0.8, n: 8, mat: "brillo" });
			}
			if (m.letrero >= 5) for (let i = 0; i < 22; i++) { const a = (i / 21) * Math.PI; for (const l of [-1, 1]) g.esfera(0.045, "#ff4fa0", { x: Math.cos(a) * 0.72, y: 0.12 + Math.sin(a) * 0.62, z: l * 0.17, mat: "luz", base: 1, n: 6 }); }
			this.taco = g.malla();
			this.taco.position.set(0, 6.75, -0.6);
			this.mejoras.add(this.taco);
		}
		this._lona(menu);
		this._rival(tienda.rival);
	}

	_lona(menu) {
		const c = this.estilo.letrero, m = letreroPlano(lonaMenu(menu, this.tienda, c), 1.75, 1.75, { roughness: 0.7 });
		m.position.set(8.35, 2.55, 0.8);
		m.rotation.y = -0.16;
		m.castShadow = true;
		const t = new Taller();
		for (const l of [-1, 1]) t.cil(0.035, 0.035, 3.5, "#c9ced2", { x: 8.35 + l * 0.92, z: 0.76 + l * 0.15, mat: "metal", n: 7 });
		t.caja(1.85, 1.85, 0.03, "#2a2126", { x: 8.35, y: 1.625, z: 0.775, ry: -0.16 });
		this.lona = m;
		this.mejoras.add(m, t.malla());
	}

	_rival(rival) {
		if (!rival?.n) return;
		const t = new Taller(), g = new THREE.Group(), telas = new Telas();
		t.caja(3.4, 1.0, 0.9, "#8a8f96", { mat: "metal" }).caja(3.6, 0.06, 1.1, "#d5dade", { y: 1.0, mat: "metal" });
		for (const x of [-1.75, 1.75]) t.cil(0.05, 0.05, 2.9, "#5a5f66", { x, z: 0.5 }).cil(0.05, 0.05, 3.1, "#5a5f66", { x, z: -0.9 });
		for (let i = 0; i < 7; i++) t.caja(0.54, 0.05, 2.0, i % 2 ? "#26262c" : "#ffc917", { x: -1.62 + i * 0.54, y: 2.95, z: -0.2, rx: 0.12 });
		g.add(t.malla());
		const r = letreroPlano(rotulo(rival.n, { fondo: "#26262c", letra: "#ffc917", sombra: "#e8322a", filete: "#ffc917" }, 900, 240), 3.5, 0.93);
		r.position.set(0, 3.65, 0.4);
		g.add(r);
		g.position.set(12.6, 0, -1.9);
		g.rotation.y = -0.18;
		this.mejoras.add(g);
	}

	// carne: 0 a 1, lo que queda del trompo. noche: 0 a 1.
	animar(dt, { trabajando, carne, noche, calma }) {
		const t = uTiempo.value;
		if (trabajando) this.carneTrompo.rotation.y += dt * 1.5;
		this.carne = suavizar(this.carne, carne, 3, dt);
		const g = 0.34 + 0.66 * this.carne, h = 0.72 + 0.28 * this.carne;
		this.carneTrompo.scale.set(g, h, g);
		this.piña.position.y = 0.17 + 1.24 * h;
		this.piña.rotation.y = this.carneTrompo.rotation.y;
		const flama = 0.85 + Math.sin(t * 17) * 0.08 + Math.sin(t * 29) * 0.07;
		this.luces[0].intensity = this.luces[1].intensity = 4 + noche * 27;
		this.luces[2].intensity = (3 + noche * 9) * flama;
		this.luces[3].intensity = limitar(noche - 0.3, 0, 1) * 58;
		const prende = !calma && Math.floor(t * 2.6) % 2;
		const vivo = 1.5 + noche * 1.6;
		this.focos[0].color.setRGB(1, 0.9, 0.7).multiplyScalar(prende ? vivo : 0.4);
		this.focos[1].color.setRGB(1, 0.9, 0.7).multiplyScalar(prende ? 0.4 : vivo);
		this.rotulo.material.emissiveIntensity = noche * 0.3;
		this.lona.material.emissiveIntensity = noche * 0.24;
		if (this.taco && !calma) this.taco.rotation.y = Math.sin(t * 0.8) * 0.5;
		if (this.perro) this.perro.scale.y = 1 + Math.sin(t * 1.8) * 0.025;
	}
}

export const xTaquero = (i) => aX(X_PUESTOS[i]);
