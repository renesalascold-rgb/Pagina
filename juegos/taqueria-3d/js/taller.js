// El taller: junta muchas piezas chicas (cajas, cilindros, esferas) en unas pocas mallas por material.
// Todo el juego 3D está hecho así, con código; no hay modelos descargados. Así pesa poco y corre en celulares.
import * as THREE from "../lib/three.min.js";
export { THREE };

export const uTiempo = { value: 0 };

export const mats = {
	mate: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.88 }),
	brillo: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.36 }),
	metal: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.72 }),
	vidrio: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.34, depthWrite: false }),
	ventana: new THREE.MeshBasicMaterial({ vertexColors: true }), // De día refleja el cielo; de noche se prende
	luz: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }), // Focos, neón, brasas
};

// Tela que ondea: papel picado, holanes del toldo, banderas. El atributo vaiven dice cuánto se mueve cada punto.
export function materialTela(opciones = {}) {
	const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, ...opciones });
	m.onBeforeCompile = (s) => {
		s.uniforms.uTiempo = uTiempo;
		s.vertexShader = s.vertexShader
			.replace("#include <common>", "#include <common>\nattribute float vaiven;\nuniform float uTiempo;")
			.replace("#include <begin_vertex>", `#include <begin_vertex>
				float fase = uTiempo * 2.3 + position.x * 1.7 + position.z * 0.9;
				transformed.z += vaiven * (sin(fase) * 0.13 + sin(fase * 2.3) * 0.05);
				transformed.y += vaiven * abs(sin(fase)) * 0.025;`);
	};
	m.customProgramCacheKey = () => "tela";
	return m;
}

const _c = new THREE.Color();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _p = new THREE.Vector3();
const _s = new THREE.Vector3();

export function azarCon(semilla) {
	let h = semilla | 0;
	const r = () => {
		h = (h + 0x6d2b79f5) | 0;
		let x = Math.imul(h ^ (h >>> 15), 1 | h);
		x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
		return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
	};
	r.entre = (a, b) => a + r() * (b - a);
	r.de = (lista) => lista[Math.floor(r() * lista.length)];
	return r;
}

// Formas base compartidas: se clonan al ponerlas, así que conviene no repetirlas en memoria.
const _formas = new Map();
function forma(clave, crear) {
	if (!_formas.has(clave)) _formas.set(clave, crear());
	return _formas.get(clave);
}

export class Taller {
	constructor() {
		this.piezas = new Map();
		this.marco = new THREE.Matrix4();
	}

	// Corre fn con todo movido/girado: sirve para armar algo en su propio origen y colocarlo.
	en(o, fn) {
		const antes = this.marco.clone();
		this.marco.multiply(this._matriz(o));
		fn(this);
		this.marco.copy(antes);
		return this;
	}

	_matriz({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, e = 1, ex = e, ey = e, ez = e }) {
		return _m.compose(_p.set(x, y, z), _q.setFromEuler(_e.set(rx, ry, rz)), _s.set(ex, ey, ez));
	}

	// base: qué tan oscura queda la parte de abajo de la pieza (sombra de contacto falsa, gratis).
	geo(geometria, color, o = {}) {
		const g = geometria.clone();
		for (const n of Object.keys(g.attributes)) if (n !== "position" && n !== "normal") g.deleteAttribute(n);
		const n = g.attributes.position.count;
		if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i));
		const { mat = "mate", base = 0.8 } = o;
		g.computeBoundingBox();
		const { min, max } = g.boundingBox;
		const alto = max.y - min.y || 1;
		const col = new Float32Array(n * 3);
		_c.set(color);
		for (let i = 0; i < n; i++) {
			const k = base + (1 - base) * ((g.attributes.position.getY(i) - min.y) / alto);
			col[i * 3] = _c.r * k;
			col[i * 3 + 1] = _c.g * k;
			col[i * 3 + 2] = _c.b * k;
		}
		g.setAttribute("color", new THREE.BufferAttribute(col, 3));
		g.applyMatrix4(this._matriz(o).premultiply(this.marco));
		if (!this.piezas.has(mat)) this.piezas.set(mat, []);
		this.piezas.get(mat).push(g);
		return this;
	}

	// Caja con el origen en el centro de su base. r = orilla redondeada.
	caja(w, h, d, color, o = {}) {
		const r = Math.min(o.r ?? 0, w / 2.01, h / 2.01, d / 2.01);
		const g = r > 0
			? forma(`cr${w},${h},${d},${r}`, () => new THREE.RoundedBoxGeometry(w, h, d, 2, r).translate(0, h / 2, 0))
			: forma(`c${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d).translate(0, h / 2, 0));
		return this.geo(g, color, o);
	}

	cil(r1, r2, h, color, o = {}) {
		const n = o.n ?? 16;
		return this.geo(forma(`y${r1},${r2},${h},${n}`, () => new THREE.CylinderGeometry(r1, r2, h, n).translate(0, h / 2, 0)), color, o);
	}

	esfera(r, color, o = {}) {
		const n = o.n ?? 14;
		return this.geo(forma(`e${r},${n}`, () => new THREE.SphereGeometry(r, n, Math.max(6, Math.round(n * 0.7)))), color, o);
	}

	// Media esfera (cúpula) con la base en el origen
	cupula(r, color, o = {}) {
		const n = o.n ?? 16, a = o.corte ?? Math.PI / 2;
		return this.geo(forma(`k${r},${n},${a}`, () => new THREE.SphereGeometry(r, n, 8, 0, Math.PI * 2, 0, a)), color, o);
	}

	capsula(r, h, color, o = {}) {
		return this.geo(forma(`p${r},${h}`, () => new THREE.CapsuleGeometry(r, h, 4, o.n ?? 10)), color, o);
	}

	aro(r, g, color, o = {}) {
		const a = o.arco ?? Math.PI * 2;
		return this.geo(forma(`a${r},${g},${a}`, () => new THREE.TorusGeometry(r, g, 6, o.n ?? 20, a)), color, o);
	}

	torno(perfil, color, o = {}) {
		return this.geo(new THREE.LatheGeometry(perfil.map(([x, y]) => new THREE.Vector2(x, y)), o.n ?? 20), color, o);
	}

	// Silueta de lado extruida: [x, y]… con grosor a lo largo de z, centrada.
	silueta(puntos, grosor, color, o = {}) {
		const f = new THREE.Shape();
		puntos.forEach((p, i) => {
			if (!i) f.moveTo(p[0], p[1]);
			else if (p.length === 4) f.quadraticCurveTo(p[0], p[1], p[2], p[3]);
			else f.lineTo(p[0], p[1]);
		});
		const b = o.bisel ?? 0.04;
		const g = new THREE.ExtrudeGeometry(f, { depth: grosor - b * 2, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b, bevelSegments: 2, curveSegments: o.n ?? 8 });
		return this.geo(g.translate(0, 0, -grosor / 2 + b), color, o);
	}

	// Cable o tubo entre puntos
	cable(puntos, r, color, o = {}) {
		const c = new THREE.CatmullRomCurve3(puntos.map((p) => new THREE.Vector3(...p)));
		return this.geo(new THREE.TubeGeometry(c, o.tramos ?? puntos.length * 5, r, o.n ?? 5), color, { base: 1, ...o });
	}

	geometria(mat = "mate") {
		const l = this.piezas.get(mat);
		return l ? THREE.mergeGeometries(l) : new THREE.BufferGeometry();
	}

	malla({ sombra = true, recibe = true } = {}) {
		const grupo = new THREE.Group();
		for (const [mat, l] of this.piezas) {
			const m = new THREE.Mesh(THREE.mergeGeometries(l), mats[mat]);
			const solido = mat !== "luz" && mat !== "vidrio" && mat !== "ventana";
			m.castShadow = sombra && solido;
			m.receiveShadow = recibe && solido;
			m.name = mat;
			grupo.add(m);
		}
		this.piezas.clear();
		return grupo;
	}
}

export function lienzo(w, h, pintar) {
	const c = document.createElement("canvas");
	c.width = w;
	c.height = h;
	pintar(c.getContext("2d"), w, h);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 4;
	return t;
}

export function soltar(objeto) {
	objeto.removeFromParent();
	objeto.traverse((o) => {
		if (o.geometry && !o.geometry.compartida) o.geometry.dispose();
		if (o.userData.propio) {
			o.material.map?.dispose();
			o.material.dispose();
		}
	});
}

export const mezclar = (a, b, k) => a + (b - a) * k;
export const suavizar = (a, b, vel, dt) => b + (a - b) * Math.exp(-vel * dt);
export const limitar = (v, a, b) => Math.min(b, Math.max(a, v));
