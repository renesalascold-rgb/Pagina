// El taller: junta muchas piezas chicas (cajas, cilindros, esferas) en unas pocas mallas por material.
// Todo el juego 3D está hecho así, con código; no hay modelos descargados. Así pesa poco y corre en celulares.
import * as THREE from "../lib/three.min.js";
export { THREE };

export const uTiempo = { value: 0 };
export const uNoche = { value: 0 };

// Acabados: cómo brilla cada cosa y qué textura lleva. Se guardan en cada punto de la malla, así todo lo sólido
// (piel, tela, muro, madera, lámina…) se dibuja junto con un solo material.
// [rugosidad, metal, orilla iluminada, repeticiones por metro, aplanado, madera, tela]
const ACABADOS = {
	mate: [0.84, 0, 0.3, 1.2, 0.12, 0, 0],
	brillo: [0.27, 0, 0.3, 1, 0, 0, 0],
	metal: [0.3, 0.82, 0.1, 1.4, 0.05, 0, 0],
	piel: [0.5, 0, 0.5, 1, 0, 0, 0],
	pelo: [0.46, 0, 0.45, 6, 0, 0.42, 0],
	tela: [0.93, 0, 0.6, 7.5, 0, 0, 0.36],
	ojo: [0.06, 0, 0, 1, 0, 0, 0],
	muro: [0.93, 0, 0.1, 0.8, 0.42, 0, 0],
	madera: [0.66, 0, 0.15, 1.1, 0, 1, 0],
	hoja: [0.6, 0, 0.9, 2.6, 0.7, 0, 0],
	jugoso: [0.3, 0, 0.3, 5, 0.8, 0, 0], // Carne y salsas
	masa: [0.78, 0, 0.45, 4.5, 0.5, 0, 0],
};

// Una sola imagen con las tres texturas: rojo = aplanado, verde = madera, azul = tejido, alfa = manchas grandes.
function texturaGrano() {
	const n = 256, d = new Uint8Array(n * n * 4), r = azarCon(77);
	const capa = (q, h = q) => { // Ruido que se repite sin costura: q manchas a lo ancho, h a lo alto
		const v = Float32Array.from({ length: q * h }, () => r());
		return (x, y) => {
			const u = (x / n) * q, w = (y / n) * h, i = Math.floor(u), j = Math.floor(w), a = u - i, b = w - j, f = a * a * (3 - 2 * a), g = b * b * (3 - 2 * b);
			const V = (p, s) => v[((s % h) * q) + (p % q)];
			return (V(i, j) * (1 - f) + V(i + 1, j) * f) * (1 - g) + (V(i, j + 1) * (1 - f) + V(i + 1, j + 1) * f) * g;
		};
	};
	const c = [4, 8, 16, 32, 64, 128].map((q) => capa(q)), veta = capa(3, 2), hilo = capa(64, 5), poro = capa(128, 16);
	for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
		const i = (y * n + x) * 4, t = Math.PI * 2;
		const muro = c[2](x, y) * 0.3 + c[3](x, y) * 0.3 + c[4](x, y) * 0.25 + c[5](x, y) * 0.15;
		const tabla = 0.5 + 0.5 * Math.sin((x / n) * t * 7 + veta(x, y) * 8 + Math.sin((y / n) * t) * 0.6);
		const vena = hilo(x, y) * 0.4 + tabla * 0.38 + poro(x, y) * 0.22;
		const tejido = 0.5 + 0.25 * (Math.sin((x / n) * t * 32) * (Math.floor(y / 4) % 2 ? 1 : -1) + Math.sin((y / n) * t * 32) * (Math.floor(x / 4) % 2 ? 1 : -1));
		d[i] = muro * 255;
		d[i + 1] = vena * 255;
		d[i + 2] = tejido * 255;
		d[i + 3] = (c[0](x, y) * 0.55 + c[1](x, y) * 0.3 + c[2](x, y) * 0.15) * 255;
	}
	const t = new THREE.DataTexture(d, n, n);
	t.wrapS = t.wrapT = THREE.RepeatWrapping;
	t.magFilter = THREE.LinearFilter;
	t.minFilter = THREE.LinearMipmapLinearFilter;
	t.generateMipmaps = true;
	t.anisotropy = 4;
	t.needsUpdate = true;
	return t;
}

export const uGrano = { value: null }; // Se pinta la primera vez que se usa
export const uOrilla = { value: new THREE.Color("#ffffff") }; // Luz del cielo que se asoma en las orillas

function materialSolido() {
	const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1 });
	m.onBeforeCompile = (s) => {
		uGrano.value ??= texturaGrano();
		Object.assign(s.uniforms, { uGrano, uOrilla });
		s.vertexShader = s.vertexShader
			.replace("#include <common>", "#include <common>\nattribute vec4 acabado; attribute vec4 grano; varying vec4 vAcabado; varying vec4 vGrano; varying vec3 vSuyo; varying vec3 vCara;")
			.replace("#include <begin_vertex>", "#include <begin_vertex>\nvAcabado = acabado; vGrano = grano; vSuyo = position; vCara = normal;");
		s.fragmentShader = s.fragmentShader
			.replace("#include <common>", `#include <common>
				varying vec4 vAcabado; varying vec4 vGrano; varying vec3 vSuyo; varying vec3 vCara;
				uniform sampler2D uGrano; uniform vec3 uOrilla;`)
			.replace("#include <color_fragment>", `#include <color_fragment>
				#ifndef LIGERO
				// Se proyecta por el lado hacia el que mira cada cara: no hacen falta coordenadas de textura
				vec3 ladoN = abs(vCara), gdx = dFdx(vSuyo), gdy = dFdy(vSuyo);
				vec2 gUv, gDx, gDy;
				if (ladoN.y > max(ladoN.x, ladoN.z)) { gUv = vSuyo.xz; gDx = gdx.xz; gDy = gdy.xz; }
				else if (ladoN.x > ladoN.z) { gUv = vSuyo.zy; gDx = gdx.zy; gDy = gdy.zy; }
				else { gUv = vSuyo.xy; gDx = gdx.xy; gDy = gdy.xy; }
				if (vGrano.w > 0.5) { gUv = gUv.yx; gDx = gDx.yx; gDy = gDy.yx; }
				float gEsc = vAcabado.w * 8.0;
				float gRel = dot(textureGrad(uGrano, gUv * gEsc, gDx * gEsc, gDy * gEsc).rgb - 0.5, vGrano.rgb);
				float gMan = textureGrad(uGrano, gUv * 0.11 + 0.37, gDx * 0.11, gDy * 0.11).a - 0.5;
				diffuseColor.rgb *= 1.0 + gRel * vec3(0.42, 0.46, 0.5) + gMan * (vGrano.r * 0.55 + vGrano.g * 0.42);
				#else
				float gRel = 0.0;
				#endif`)
			.replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(vAcabado.x - gRel * 0.25, 0.04, 1.0);")
			.replace("#include <metalnessmap_fragment>", "float metalnessFactor = vAcabado.y;")
			.replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
				#ifndef LIGERO
				{ // Relieve
					vec3 sx = dFdx(-vViewPosition), sy = dFdy(-vViewPosition), r1 = cross(sy, normal), r2 = cross(normal, sx);
					float de = dot(sx, r1) * faceDirection;
					vec3 gr = sign(de) * (dFdx(gRel) * r1 + dFdy(gRel) * r2) * (0.03 / max(gEsc, 0.4) * 0.9);
					normal = normalize(abs(de) * normal - gr);
				}
				#endif`)
			.replace("#include <opaque_fragment>", `
				float orilla = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 3.0) * vAcabado.z;
				outgoingLight += uOrilla * orilla * (0.35 + 0.65 * diffuseColor.rgb) * (0.55 + 0.45 * normal.y);
				#include <opaque_fragment>`);
	};
	m.customProgramCacheKey = () => "solido";
	return m;
}

// Cristal de ventana: un reflejo de cielo que cambia según de dónde lo mires, y luz de adentro en la noche
function materialVentana() {
	const m = new THREE.MeshStandardMaterial({ vertexColors: true, color: "#1a2630", roughness: 0.08, emissive: "#8fb8cc" });
	m.onBeforeCompile = (s) => {
		s.uniforms.uNoche = uNoche;
		s.fragmentShader = s.fragmentShader
			.replace("#include <common>", "#include <common>\nuniform float uNoche;")
			.replace("#include <emissivemap_fragment>", `
				vec3 rv = reflect(normalize(-vViewPosition), normal);
				float cieloV = smoothstep(-0.25, 0.75, rv.y + rv.x * 0.5) * 0.95 + 0.3;
				totalEmissiveRadiance *= vColor.rgb * mix(cieloV, 1.0, uNoche);`);
	};
	m.customProgramCacheKey = () => "ventana";
	return m;
}

export const mats = {
	solido: materialSolido(),
	moneda: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.25, metalness: 0.85 }),
	vidrio: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.04, transparent: true, opacity: 0.3, depthWrite: false }),
	ventana: materialVentana(), // De día refleja el cielo; de noche se prende
	luz: new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(1.7, 1.6, 1.45) }), // Focos, neón, brasas
};

// En celulares sencillos los materiales van lisos: sin grano ni relieve.
export function materialesLigeros(si) {
	const m = mats.solido;
	if (!!m.defines.LIGERO === si) return;
	if (si) m.defines.LIGERO = 1;
	else delete m.defines.LIGERO;
	m.needsUpdate = true;
}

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

// Une las piezas y deja las grandes al principio: así la sombra se calcula solo con ellas, que son las que se notan.
function juntar(piezas, minimo) {
	const g = THREE.mergeGeometries(piezas), ix = g.index.array, orden = [];
	let de = 0;
	for (const p of piezas) {
		p.computeBoundingSphere();
		orden.push([p.boundingSphere.radius, de, p.index.count]);
		de += p.index.count;
	}
	orden.sort((a, b) => (b[0] >= minimo) - (a[0] >= minimo));
	const nuevo = new ix.constructor(ix.length);
	let q = 0;
	g.userData.sombra = 0;
	for (const [radio, i, n] of orden) {
		nuevo.set(ix.subarray(i, i + n), q);
		q += n;
		if (radio >= minimo) g.userData.sombra = q;
	}
	g.setIndex(new THREE.BufferAttribute(nuevo, 1));
	return g;
}
export function sombraLigera(malla) {
	malla.onBeforeShadow = (r, o, c, cs, g) => g.setDrawRange(0, g.userData.sombra ?? Infinity);
	malla.onAfterShadow = (r, o, c, cs, g) => g.setDrawRange(0, Infinity);
}

export class Taller {
	// comun: el acabado de lo que no pide uno ("mate" si no se dice otra cosa)
	constructor(comun = "mate") {
		this.piezas = new Map();
		this.marco = new THREE.Matrix4();
		this.comun = comun;
	}

	// Lo que se arme adentro de fn lleva este acabado
	con(acabado, fn) {
		const antes = this.comun;
		this.comun = acabado;
		fn(this);
		this.comun = antes;
		return this;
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
	// pinta(color, x, y, z): retoca el color de cada punto, por si la pieza no es de un solo tono.
	geo(geometria, color, o = {}) {
		const g = geometria.clone();
		for (const n of Object.keys(g.attributes)) if (n !== "position" && n !== "normal") g.deleteAttribute(n);
		const n = g.attributes.position.count;
		if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i));
		const { mat = this.comun, base = 0.8, pinta } = o, pos = g.attributes.position;
		g.computeBoundingBox();
		const { min, max } = g.boundingBox;
		const alto = max.y - min.y || 1;
		const col = new Float32Array(n * 3);
		_c.set(color);
		const liso = _c.clone();
		for (let i = 0; i < n; i++) {
			const k = base + (1 - base) * ((pos.getY(i) - min.y) / alto);
			if (pinta) pinta(_c.copy(liso), pos.getX(i), pos.getY(i), pos.getZ(i));
			col[i * 3] = _c.r * k;
			col[i * 3 + 1] = _c.g * k;
			col[i * 3 + 2] = _c.b * k;
		}
		g.setAttribute("color", new THREE.BufferAttribute(col, 3));
		g.applyMatrix4(this._matriz(o).premultiply(this.marco));
		const f = ACABADOS[mat], cual = f ? "solido" : mat;
		if (f) {
			// La veta de la madera corre a lo largo de la pieza
			let acostada = 0;
			if (f[5]) {
				g.computeBoundingBox();
				const b = g.boundingBox;
				acostada = b.max.y - b.min.y < Math.max(b.max.x - b.min.x, b.max.z - b.min.z) ? 255 : 0;
			}
			const A = new Uint8Array(n * 4), G = new Uint8Array(n * 4), a = [f[0], f[1], f[2], f[3] / 8].map((v) => v * 255), h = [f[4] * 255, f[5] * 255, f[6] * 255, acostada];
			for (let i = 0; i < n; i++) { A.set(a, i * 4); G.set(h, i * 4); }
			g.setAttribute("acabado", new THREE.BufferAttribute(A, 4, true));
			g.setAttribute("grano", new THREE.BufferAttribute(G, 4, true));
		}
		if (!this.piezas.has(cual)) this.piezas.set(cual, []);
		this.piezas.get(cual).push(g);
		return this;
	}

	// Caja con el origen en el centro de su base. r = orilla redondeada.
	caja(w, h, d, color, o = {}) {
		const r = Math.min(o.r ?? 0, w / 2.01, h / 2.01, d / 2.01);
		const g = r > 0
			? forma(`cr${w},${h},${d},${r}`, () => new THREE.RoundedBoxGeometry(w, h, d, Math.max(w, h, d) < 0.35 ? 1 : 2, r).translate(0, h / 2, 0))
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

	// Trocito irregular: carne, chicharrón, migajas
	trozo(w, h, d, color, o = {}) {
		return this.bulto(0.5, color, { n: 6, chipote: 0.3, mat: "jugoso", ...o, ex: w * 1.12, ey: h * 1.15, ez: d * 1.12 });
	}

	puntos() { return (this.piezas.get("solido") ?? []).reduce((n, g) => n + g.attributes.position.count, 0); }

	// Bola con chipotes: follaje, piedras, cabello rizado
	bulto(r, color, o = {}) {
		const n = o.n ?? 12, q = o.chipote ?? 0.16, v = Math.floor((o.x ?? 0) * 7 + (o.z ?? 0) * 13) & 3;
		return this.geo(forma(`b${r},${n},${q},${v}`, () => {
			const g = new THREE.SphereGeometry(r, n, Math.max(6, Math.round(n * 0.7))), p = g.attributes.position;
			for (let i = 0; i < p.count; i++) {
				const x = p.getX(i) / r, y = p.getY(i) / r, z = p.getZ(i) / r;
				const k = 1 + q * (Math.sin(x * 5.1 + v) * Math.sin(y * 4.7 + v * 2) * Math.sin(z * 5.3 + v * 3) + 0.4 * Math.sin(x * 11 + y * 9 + v) * Math.sin(z * 10));
				p.setXYZ(i, x * r * k, y * r * k, z * r * k);
			}
			g.computeVertexNormals();
			return g;
		}), color, o);
	}

	geometria(mat = "solido", minimo = 0.12) {
		const l = this.piezas.get(mat);
		return l ? juntar(l, minimo) : new THREE.BufferGeometry();
	}

	malla({ sombra = true, recibe = true } = {}) {
		const grupo = new THREE.Group();
		for (const [mat, l] of this.piezas) {
			const solido = mat === "solido", m = new THREE.Mesh(solido ? juntar(l, 0.1) : THREE.mergeGeometries(l), mats[mat]);
			if (solido) sombraLigera(m);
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
