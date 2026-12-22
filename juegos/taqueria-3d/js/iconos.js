// Íconos: los de línea están dibujados aquí en SVG; los de tacos, mejoras y retratos son fotos de los modelos 3D del juego.
import { THREE, Taller, mats } from "./taller.js";
import { cliente, taquero } from "./gente.js";
import { ponerTaco, vitrolero, molcajete } from "./comida.js";
import { Puesto, refri } from "./puesto.js";
import { TACOS, CLIENTES } from "./datos.js";
import { reflejos } from "./cielo.js";

const TRAZOS = {
	mapa: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
	meta: '<path d="M6 21V4M6 5c4-2.5 7 2 12 0v8.5c-5 2-8-2.5-12 0"/>',
	ajustes: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
	cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
	regresar: '<path d="M10 5l-7 7 7 7M3.5 12H21"/>',
	mas: '<path d="M12 5v14M5 12h14"/>',
	menos: '<path d="M5 12h14"/>',
	pausa: '<path d="M8.5 5v14M15.5 5v14"/>',
	seguir: '<path d="M7.5 4.5v15l12-7.5Z" fill="currentColor"/>',
	palomita: '<path d="M4.5 12.5l5 5 10-11"/>',
	candado: '<rect x="5" y="11" width="14" height="9.5" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
	reloj: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
	fama: '<path d="M3.5 8l4.2 4L12 5l4.3 7 4.2-4-1.7 10.5H5.2Z"/>',
	gente: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-4 2.5-6 6-6s6 2 6 6M15.5 5.2a3.2 3.2 0 0 1 0 5.6M17.5 14.4c2.2.7 3.5 2.6 3.5 5.6"/>',
	sefue: '<path d="M13 4H5v16h8M10 12h11M17 8l4 4-4 4"/>',
	sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
	dinero: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 9.5v5M18 9.5v5"/>',
	lluvia: '<path d="M7 14.5a4 4 0 0 1-.3-8 5.5 5.5 0 0 1 10.5 1.3 3.4 3.4 0 0 1 .3 6.7M8 17.5l-1.2 3M12.5 17.5l-1.2 3M17 17.5l-1.2 3"/>',
	balon: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5l4.2 3-1.6 5H9.4l-1.6-5ZM12 3v4.5M20.5 9.8l-4.3.7M17.3 19.3l-2.7-3.8M6.7 19.3l2.7-3.8M3.5 9.8l4.3.7"/>',
	megafono: '<path d="M3.5 10v4h3.5l9.5 4.5v-13L7 10ZM8 14.5l1.5 5h2.5l-1.3-4M19.5 9.5c1.3 1.3 1.3 3.7 0 5"/>',
	estrella: '<path d="M12 3l2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1L6.4 20l1.2-6.2L3 9.5l6.3-.8Z"/>',
	musica: '<path d="M9 18V5.5l10-2V16"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
	corbata: '<path d="M9 3h6l-1.5 4h-3ZM10.5 7L8 16.5l4 4.5 4-4.5L13.5 7"/>',
	aviso: '<path d="M12 4L2.5 20h19ZM12 10v4.5M12 17.3v.2"/>',
};
export const icono = (n, tam = 24) => `<svg class="ico" viewBox="0 0 24 24" width="${tam}" height="${tam}" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TRAZOS[n]}</svg>`;

// Cinco estrellas con decimales: la capa llena se recorta al porcentaje.
export function estrellas(v, tam = 18) {
	const una = '<path d="M12 2.2l3 6.2 6.8.9-5 4.7 1.3 6.8L12 17.5l-6.1 3.3 1.3-6.8-5-4.7 6.8-.9Z"/>';
	const cinco = Array.from({ length: 5 }, (_, i) => `<g transform="translate(${i * 24} 0)">${una}</g>`).join("");
	const svg = (c) => `<svg class="${c}" viewBox="0 0 120 24" width="${tam * 5}" height="${tam}" fill="currentColor" aria-hidden="true">${cinco}</svg>`;
	return `<span class="estrellas" role="img" aria-label="${v.toFixed(1)} de 5 estrellas">${svg("vacias")}<span style="width:${(v / 5) * 100}%">${svg("llenas")}</span></span>`;
}

export const fotos = {}; // "taco:pastor", "mejora:trompo", "taquero:3", "cliente:godin"

export async function tomarFotos(alAvanzar = () => {}) {
	const T = 192, r = new THREE.WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
	r.setSize(T, T, false);
	r.toneMapping = THREE.NeutralToneMapping;
	const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(24, 1, 0.1, 60), sol = new THREE.DirectionalLight("#fff3dc", 2.9);
	s.environment = reflejos(r);
	s.environmentIntensity = 0.5;
	sol.position.set(-3, 5, 6);
	s.add(new THREE.HemisphereLight("#e6f2ff", "#c9a48a", 1.7), sol);
	const ventana = mats.ventana.emissive.clone();
	mats.ventana.emissive.set("#cfe6f0");
	const foto = (clave, obj, [x, y, z], ancho, az = -0.5, el = 0.3) => {
		const d = ancho / (2 * Math.tan(Math.PI / 15));
		s.add(obj);
		c.position.set(x + Math.sin(az) * Math.cos(el) * d, y + Math.sin(el) * d, z + Math.cos(az) * Math.cos(el) * d);
		c.lookAt(x, y, z);
		r.render(s, c);
		fotos[clave] = r.domElement.toDataURL("image/webp", 0.92);
		s.remove(obj);
	};
	// Acomoda la cámara para que el modelo quepa completo, sea del tamaño que sea
	const caja = new THREE.Box3(), esf = new THREE.Sphere();
	const retratar = (clave, obj, az, el, aire = 0.86) => {
		obj.updateMatrixWorld(true);
		caja.setFromObject(obj).getBoundingSphere(esf);
		foto(clave, obj, esf.center.toArray(), esf.radius * 2 * aire, az, el);
	};
	const armar = (fn) => { const t = new Taller(); fn(t); return t.malla(); };
	const lista = [];
	for (const { id } of TACOS) lista.push(() => retratar(`taco:${id}`, armar((t) => ponerTaco(t, id, {})), 0.5, 0.75));
	const p = new Puesto();
	p.tienda = { mejoras: { trompo: 0 } };
	p._armarTrompo();
	lista.push(
		() => { const g = p.trompo; g.position.set(0, 0, 0); foto("mejora:trompo", g, [-0.12, 1.12, 0], 2.7, -0.3, 0.12); },
		() => foto("mejora:mesas", armar((t) => {
			t.cil(0.05, 0.05, 0.74, "#8d9299", { mat: "metal" }).cil(0.27, 0.3, 0.05, "#6d7278", { mat: "metal" }).caja(0.95, 0.08, 0.95, "#e8322a", { y: 0.73, r: 0.03, mat: "brillo" });
			t.cil(0.05, 0.05, 0.2, "#c62a1c", { x: -0.2, y: 0.81, mat: "brillo" }).cil(0.05, 0.05, 0.2, "#4f9a2c", { x: 0, y: 0.81, z: -0.1, mat: "brillo" });
			for (const l of [-1, 1]) { t.cil(0.21, 0.21, 0.06, "#ffc917", { x: l * 0.62, y: 0.42, z: 0.3, mat: "brillo" }); for (let i = 0; i < 4; i++) t.cil(0.022, 0.022, 0.44, "#b9bec4", { x: l * 0.62 + Math.cos(i * 1.57 + 0.78) * 0.15, z: 0.3 + Math.sin(i * 1.57 + 0.78) * 0.15, mat: "metal", n: 6 }); }
		}), [0, 0.5, 0], 1.75, -0.45, 0.4),
		() => foto("mejora:bodega", armar((t) => refri(t, {})), [0, 0.98, 0], 2.25, -0.5, 0.15),
		() => foto("mejora:salsero", armar((t) => { molcajete(t, "#c62a1c", { x: -0.18, e: 1 }); molcajete(t, "#5c9a2c", { x: 0.2, z: 0.14, e: 1 }); }), [0.02, 0.12, 0.05], 0.86, 0, 0.6),
		() => foto("mejora:letrero", armar((t) => {
			t.caja(1.9, 1.0, 0.14, "#ffd21f", { r: 0.08, mat: "brillo" }).caja(1.68, 0.78, 0.16, "#17409c", { y: 0.11, r: 0.05, mat: "brillo", base: 1 });
			t.silueta([[-0.42, 0], [-0.42, 0.42, 0, 0.44], [0.42, 0.42, 0.42, 0]], 0.14, "#ffc23a", { y: 0.28, z: 0.1, mat: "brillo", base: 1 });
			for (let i = 0; i < 5; i++) t.esfera(0.075, ["#d9481f", "#3f9a34", "#ffffff"][i % 3], { x: Math.cos(0.45 + i * 0.56) * 0.4, y: 0.3 + Math.sin(0.45 + i * 0.56) * 0.36, z: 0.14, mat: "brillo", n: 8 });
			for (let i = 0; i < 9; i++) for (const y of [0.05, 0.95]) t.esfera(0.045, "#fff2b0", { x: -0.84 + i * 0.21, y, z: 0.1, mat: "luz", n: 8, base: 1 });
		}), [0, 0.5, 0], 2.15, -0.4, 0.08),
		() => foto("mejora:bebidas", armar((t) => { vitrolero(t, "#b8123f", "#7a0a2a", { x: -0.2 }); vitrolero(t, "#f3e6cf", "#c08a50", { x: 0.2, z: 0.1 }); }), [0, 0.27, 0], 0.9, -0.2, 0.25),
	);
	const cara = (q) => { q.mirar(0.35, 9); for (let i = 0; i < 4; i++) q.animar(0.2, "quieto"); q.cabeza.rotation.set(0, 0, 0); q.gesto.fill(0); return q; };
	for (let i = 0; i < 10; i++) lista.push(() => foto(`taquero:${i}`, cara(taquero(i)), [0, 1.24 * taquero(i).f.alto, 0], 1.02, 0, 0.06));
	CLIENTES.forEach(({ id }, i) => lista.push(() => { const q = cara(cliente(i, 0)); foto(`cliente:${id}`, q, [0, 1.24 * q.f.alto, 0], 1.02, 0, 0.06); }));
	for (let i = 0; i < lista.length; i++) {
		lista[i]();
		if (i % 4 === 3) { alAvanzar((i + 1) / lista.length); await new Promise((k) => setTimeout(k)); }
	}
	mats.ventana.emissive.copy(ventana);
	r.dispose();
	r.forceContextLoss();
}
