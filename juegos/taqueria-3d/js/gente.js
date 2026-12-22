// La gente: clientes (7 tipos × 3 variantes) y taqueros (10). Cada persona son 6 piezas que se mueven:
// cuerpo, cabeza, dos brazos y dos piernas. Las formas se comparten entre todos los que se ven igual.
import { THREE, Taller, mats, suavizar, sombraLigera } from "./taller.js";
import { plato } from "./comida.js";

const PIEL = { clara: "#f3c9a5", media: "#dba274", morena: "#b8784c", oscura: "#8b5636", rosada: "#f0b195" };
const NEGRO = "#231a20";

// ---------------------------------------------------------------- piezas

// La cara se arma igual para cada gesto (mismas piezas, otras posiciones): la diferencia es lo que se anima.
export const GESTOS = ["parpadeo", "enojo", "feliz"];
function cara(t, s, gesto) {
	const { piel } = s, cierra = gesto === "parpadeo", enojo = gesto === "enojo" ? 1 : 0, feliz = gesto === "feliz" ? 1 : 0;
	const chapa = new THREE.Color(piel).lerp(new THREE.Color("#e2553f"), 0.4), oreja = new THREE.Color(piel).multiplyScalar(0.78);
	t.con("piel", () => {
		t.esfera(0.31, piel, { y: 0.27, ez: 0.94, base: 0.9, n: 22 });
		for (const l of [-1, 1]) {
			t.esfera(0.15, piel, { x: l * 0.125, y: 0.165, z: 0.115, base: 0.97, n: 10 }); // Cachetes
			t.esfera(0.068, piel, { x: l * 0.302, y: 0.25, ex: 0.6, n: 8 }).esfera(0.042, oreja, { x: l * 0.325, y: 0.25, z: 0.018, ex: 0.5, n: 6, base: 1 });
			t.esfera(0.05, chapa, { x: l * 0.2, y: 0.186, z: 0.243, ex: 1.05, ey: 0.8, ez: 0.24, ry: l * 0.6, rx: 0.1, base: 1, n: 8 });
		}
		t.esfera(0.044, piel, { y: 0.225, z: 0.298, base: 0.95, n: 10 });
	});
	for (const l of [-1, 1]) {
		const x = l * 0.112, hondo = cierra ? -0.05 : 0;
		t.esfera(0.05, "#1b1015", { x, y: 0.29 - (cierra ? 0.012 : 0), z: 0.262, ey: cierra ? 0.16 : 1.36 - feliz * 0.3 - enojo * 0.12, ez: 0.62, base: 1, n: 12, mat: "ojo" });
		t.esfera(0.0165, "#ffffff", { x: x + 0.016, y: 0.322 - feliz * 0.008, z: 0.29 + hondo, base: 1, n: 6, mat: "ojo" }).esfera(0.0085, "#ffffff", { x: x - 0.016, y: 0.265, z: 0.293 + hondo, base: 1, n: 6, mat: "ojo" });
		if (s.pestañas) for (const k of [0, 1]) t.capsula(0.0065, 0.028, "#1b1015", { x: x + l * (0.044 + k * 0.012), y: 0.335 - k * 0.026 - (cierra ? 0.045 : 0), z: 0.266 - k * 0.006, rz: -l * (0.75 + k * 0.4), base: 1, n: 4 });
		t.capsula(0.0165, 0.07, s.cejas ?? s.pelo ?? NEGRO, { x: x + l * 0.004, y: 0.387 - enojo * 0.028 + feliz * 0.014, z: 0.26, rz: Math.PI / 2 + l * (0.12 - enojo * 0.52), rx: 0.2, base: 1, n: 6 });
	}
	// La boca: raya sonriente, puchero o carcajada
	t.aro(0.062, 0.0125, "#7c2826", { y: 0.182 - enojo * 0.088, z: 0.272 - enojo * 0.004, rz: (enojo ? 0 : Math.PI) + 0.45, rx: -0.1, ex: 1 + feliz * 0.2, arco: Math.PI - 0.9, base: 1, n: 10 });
	const q = feliz ? 1 : 0.02;
	t.esfera(0.05, "#5c1418", { y: 0.148, z: 0.268, ex: 1.12 * q, ey: 0.72 * q, ez: 0.5 * q, base: 1, n: 9 }).esfera(0.028, "#e8655c", { y: 0.129, z: 0.28, ex: 1.15 * q, ey: 0.6 * q, ez: 0.6 * q, base: 1, n: 6 });
	return t;
}

const PELOS = {
	corto(t, c) {
		t.cupula(0.336, c, { y: 0.28, rx: -0.38, corte: 1.72, n: 20 });
		for (let i = -2; i <= 2; i++) t.capsula(0.055, 0.12, c, { x: i * 0.075, y: 0.5 - Math.abs(i) * 0.022, z: 0.2 - Math.abs(i) * 0.018, rz: 1.0 + i * 0.16, rx: 0.5, n: 7 });
		for (const l of [-1, 1]) t.capsula(0.035, 0.09, c, { x: l * 0.292, y: 0.3, z: 0.075, n: 6 });
	},
	copete(t, c) {
		t.cupula(0.336, c, { y: 0.28, rx: -0.4, corte: 1.72, n: 20 });
		for (let i = -2; i <= 2; i++) t.capsula(0.072, 0.11, c, { x: i * 0.082 + 0.02, y: 0.565 - Math.abs(i) * 0.03, z: 0.15, rz: -0.5 + i * 0.12, rx: -0.55, n: 8 });
		for (const l of [-1, 1]) t.capsula(0.032, 0.08, c, { x: l * 0.293, y: 0.3, z: 0.075, n: 6 });
	},
	largo(t, c) {
		t.cupula(0.342, c, { y: 0.28, rx: -0.42, corte: 1.72, n: 20 });
		t.torno([[0, -0.4], [0.2, -0.38], [0.27, -0.3], [0.3, -0.1], [0.325, 0.12], [0.3, 0.3]], c, { z: -0.12, ez: 0.62, n: 18, base: 0.7 });
		for (const l of [-1, 1]) t.capsula(0.072, 0.32, c, { x: l * 0.272, y: 0.1, z: 0.03, rz: l * 0.08 }).capsula(0.06, 0.16, c, { x: l * 0.13, y: 0.475, z: 0.2, rz: l * 1.05, rx: 0.4, n: 7 });
	},
	cola(t, c) {
		t.cupula(0.338, c, { y: 0.28, rx: -0.42, corte: 1.72, n: 20 });
		t.capsula(0.085, 0.16, c, { y: 0.36, z: -0.38, rx: -0.95 }).capsula(0.092, 0.24, c, { y: 0.17, z: -0.46, rx: 0.12 }).esfera(0.06, c, { y: -0.02, z: -0.44, ey: 1.5, n: 8 });
		t.aro(0.075, 0.028, "#e4007c", { y: 0.42, z: -0.31, rx: 0.7, n: 12, mat: "tela" });
		t.capsula(0.055, 0.2, c, { x: 0.05, y: 0.49, z: 0.2, rz: 1.25, rx: 0.4, n: 7 });
	},
	chongo(t, c) {
		t.cupula(0.338, c, { y: 0.28, rx: -0.4, corte: 1.74, n: 20 });
		t.esfera(0.155, c, { y: 0.63, z: -0.08, ey: 0.85, n: 14 });
		for (let i = 0; i < 5; i++) t.aro(0.12 - i * 0.02, 0.022, c, { y: 0.6 + i * 0.03, z: -0.08, rx: Math.PI / 2, n: 14, base: 0.85 });
		t.aro(0.108, 0.026, "#e4007c", { y: 0.565, z: -0.06, rx: Math.PI / 2, n: 14, mat: "tela" });
		for (const l of [-1, 1]) t.capsula(0.05, 0.14, c, { x: l * 0.12, y: 0.485, z: 0.19, rz: l * 1.0, rx: 0.4, n: 7 });
	},
	trenzas(t, c) {
		t.cupula(0.338, c, { y: 0.28, rx: -0.42, corte: 1.72, n: 20 });
		for (const l of [-1, 1]) {
			for (let i = 0; i < 6; i++) t.esfera(0.066 - i * 0.005, c, { x: l * (0.292 + i * 0.009), y: 0.12 - i * 0.068, z: 0.07 + i * 0.02, ey: 0.75, rz: (i % 2 ? 0.5 : -0.5), n: 9 });
			t.esfera(0.05, "#ffc917", { x: l * 0.342, y: -0.285, z: 0.18, n: 8, mat: "tela" }).capsula(0.05, 0.15, c, { x: l * 0.12, y: 0.485, z: 0.19, rz: l * 1.0, rx: 0.4, n: 7 });
		}
	},
	chino(t, c) {
		for (let i = 0; i < 30; i++) {
			const a = i * 2.4, k = i / 30, y = 1 - k * 1.15, r = Math.sqrt(Math.max(0, 1 - y * y));
			const z = Math.sin(a) * r;
			if (z > 0.55 && y < 0.55) continue;
			t.bulto(0.118, c, { x: Math.cos(a) * r * 0.31, y: 0.32 + y * 0.28, z: z * 0.29 - 0.03, n: 9, chipote: 0.3, base: 0.7 });
		}
	},
	canas(t, c) {
		t.cupula(0.332, c, { y: 0.27, rx: -0.75, corte: 1.62, n: 20 });
		for (const l of [-1, 1]) t.capsula(0.042, 0.11, c, { x: l * 0.297, y: 0.3, z: 0.06 }).esfera(0.06, c, { x: l * 0.27, y: 0.38, z: -0.06, n: 8 });
	},
};

const SOMBREROS = {
	gorra(t, c) {
		t.cupula(0.345, c, { y: 0.31, rx: -0.12, corte: 1.5 });
		t.cil(0.23, 0.23, 0.03, c, { y: 0.375, z: 0.25, ez: 1.15, rx: 0.14, n: 18 });
		t.esfera(0.03, "#ffffff", { y: 0.655, z: -0.04, n: 6 });
	},
	paliacate(t, c) {
		t.cupula(0.343, c, { y: 0.3, rx: -0.22, corte: 1.5 });
		for (let i = 0; i < 16; i++) {
			const a = i * 2.4, k = 0.25 + (i % 5) * 0.23;
			t.esfera(0.02, "#ffffff", { x: Math.sin(a) * Math.sin(k) * 0.343, y: 0.3 + Math.cos(k) * 0.343, z: Math.cos(a) * Math.sin(k) * 0.343, base: 1, n: 5 });
		}
		t.esfera(0.055, c, { y: 0.3, z: -0.35, n: 8 }).caja(0.07, 0.17, 0.03, c, { x: 0.05, y: 0.12, z: -0.37, rz: 0.3 }).caja(0.07, 0.15, 0.03, c, { x: -0.05, y: 0.13, z: -0.37, rz: -0.3 });
	},
	casco(t, c) {
		t.cupula(0.36, c, { y: 0.33, corte: 1.5, n: 22, mat: "brillo" });
		t.cil(0.42, 0.42, 0.035, c, { y: 0.335, z: 0.05, n: 24, mat: "brillo" });
		t.caja(0.07, 0.05, 0.4, c, { y: 0.665, r: 0.02, mat: "brillo" });
		for (const l of [-1, 1]) t.capsula(0.018, 0.4, c, { x: l * 0.15, y: 0.63, rx: Math.PI / 2, n: 6, mat: "brillo" });
	},
	palma(t, c) {
		t.torno([[0.22, 0], [0.36, -0.03], [0.52, 0.025], [0.52, 0.045], [0.36, 0], [0.24, 0.04], [0.215, 0.2], [0.17, 0.29], [0, 0.3]], c, { y: 0.44, rx: -0.08, n: 22 });
		t.cil(0.245, 0.25, 0.06, "#c62f2b", { y: 0.465, rx: -0.08, n: 20 });
	},
	cachucha(t, c) {
		t.cupula(0.345, c, { y: 0.31, rx: -0.12, corte: 1.5 });
		t.cil(0.23, 0.23, 0.03, c, { y: 0.4, z: -0.25, ez: 1.15, rx: -0.2, n: 18 });
	},
};

function lentes(t, c, lleno = false) {
	for (const l of [-1, 1]) {
		t.aro(0.082, 0.014, c, { x: l * 0.112, y: 0.287, z: 0.312, n: 18, base: 1, mat: "brillo" });
		if (lleno) t.cil(0.08, 0.08, 0.014, "#101a22", { x: l * 0.112, y: 0.287, z: 0.306, rx: Math.PI / 2, base: 1, n: 18, mat: "ojo" });
		t.capsula(0.01, 0.22, c, { x: l * 0.245, y: 0.3, z: 0.17, rx: Math.PI / 2, ry: 0, base: 1, n: 5 });
	}
	t.capsula(0.012, 0.05, c, { y: 0.295, z: 0.318, rz: Math.PI / 2, base: 1, n: 5 });
}
const bigote = (t, c) => [-1, 1].forEach((l) => t.capsula(0.034, 0.06, c, { x: l * 0.045, y: 0.188, z: 0.3, rz: Math.PI / 2 + l * 0.28, n: 8 }).capsula(0.022, 0.05, c, { x: l * 0.105, y: 0.172, z: 0.282, rz: Math.PI / 2 - l * 0.35, n: 7 }));
const barba = (t, c) => t.cupula(0.322, c, { y: 0.262, rx: Math.PI - 0.42, corte: 0.98 });

// ---------------------------------------------------------------- armar a una persona

function armar(s) {
	const a = s.ancho ?? 1, falda = !!s.falda;
	const cuerpo = new Taller("tela"), cabeza = new Taller();
	const torso = (color, o = {}) => cuerpo.torno([[0, 0.42], [0.2, 0.43], [0.27, 0.52], [0.285, 0.6], [0.285, 0.7], [0.25, 0.88], [0.19, 1.02], [0.09, 1.1], [0, 1.12]], color, { ex: a, ez: 0.76 * Math.sqrt(a), n: 22, base: 0.74, ...o });
	torso(s.torso);
	const oscuro = new THREE.Color(s.torso).multiplyScalar(0.72);
	cuerpo.cil(0.09, 0.105, 0.1, s.piel, { y: 1.05, n: 12, mat: "piel" }).aro(0.112, 0.024, s.cuello ?? oscuro, { y: 1.055, rx: Math.PI / 2, n: 16, ez: 1 });
	if (falda) {
		// Falda con pliegues
		const g = new THREE.LatheGeometry([[0.0, 0.2], [0.345, 0.2], [0.36, 0.235], [0.32, 0.42], [0.28, 0.6], [0.24, 0.74]].map(([x, y]) => new THREE.Vector2(x, y)), 36), p = g.attributes.position;
		for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), y = p.getY(i), k = 1 + 0.045 * Math.sin(Math.atan2(z, x) * 12) * Math.max(0, 1 - (y - 0.2) / 0.45); p.setXYZ(i, x * k, y, z * k); }
		g.computeVertexNormals();
		cuerpo.geo(g, s.falda, { ex: a, ez: 0.84, base: 0.66 }).aro(0.35, 0.013, s.vivo ?? "#ffc917", { y: 0.24, rx: Math.PI / 2, ex: a, ey: 0.84, n: 30 });
	} else {
		cuerpo.torno([[0, 0.4], [0.2, 0.4], [0.277, 0.5], [0.284, 0.57]], s.pantalon, { ex: a * 1.01, ez: 0.78 * Math.sqrt(a), n: 22 });
		cuerpo.cil(0.291, 0.291, 0.042, "#4a3020", { y: 0.545, ex: a, ez: 0.785 * Math.sqrt(a), n: 22, base: 1, mat: "brillo" }).caja(0.07, 0.055, 0.02, "#e0c060", { y: 0.54, z: 0.226 * Math.sqrt(a), r: 0.008, mat: "metal" });
	}
	cara(cabeza, s);
	const deCara = cabeza.puntos();
	cabeza.con("pelo", () => {
		if (s.peinado) PELOS[s.peinado](cabeza, s.pelo);
		if (s.bigote) bigote(cabeza, s.bigote);
		if (s.barba) barba(cabeza, s.barba);
	});
	if (s.gorro) cabeza.con("tela", () => SOMBREROS[s.gorro[0]](cabeza, s.gorro[1]));
	if (s.lentes) lentes(cabeza, s.lentes);
	if (s.lentesSol) lentes(cabeza, s.lentesSol, true);
	const brazo = (lado) => {
		const t = new Taller("tela"), manga = s.manga ?? s.torso;
		t.capsula(0.084, 0.17, manga, { y: -0.09, n: 10 });
		t.capsula(0.066, 0.2, s.mangaLarga ? manga : s.piel, { y: -0.27, n: 10, mat: s.mangaLarga ? "tela" : "piel" });
		t.aro(s.mangaLarga ? 0.066 : 0.08, 0.014, new THREE.Color(manga).multiplyScalar(0.78), { y: s.mangaLarga ? -0.37 : -0.185, rx: Math.PI / 2, n: 12 });
		t.con("piel", () => t.esfera(0.08, s.piel, { y: -0.43, n: 12, ey: 1.08, ex: 0.82 }).capsula(0.026, 0.045, s.piel, { x: -lado * 0.045, y: -0.42, z: 0.062, rx: 0.5, n: 7 }));
		s.enMano?.(t, lado);
		return t.geometria();
	};
	const pierna = () => {
		const t = new Taller("tela"), piel = s.corto || falda, z = s.zapato ?? "#2a2126";
		t.capsula(0.103, 0.13, falda ? s.piel : s.pantalon, { y: -0.1, n: 10, mat: falda ? "piel" : "tela" });
		t.capsula(0.09, 0.17, piel ? s.piel : s.pantalon, { y: -0.29, n: 10, mat: piel ? "piel" : "tela" });
		if (s.corto) t.aro(0.1, 0.014, new THREE.Color(s.pantalon).multiplyScalar(0.8), { y: -0.19, rx: Math.PI / 2, n: 12 });
		if (!piel) t.cil(0.1, 0.104, 0.05, new THREE.Color(s.pantalon).multiplyScalar(0.82), { y: -0.415, n: 12 });
		if (s.calcetas) t.cil(0.094, 0.09, 0.1, s.calcetas, { y: -0.41, n: 10 });
		// Zapato: suela, punta redonda y agujetas
		t.caja(0.184, 0.04, 0.292, z === "#e8e8ec" ? "#c9ccd4" : z === "#2a2126" ? "#17131a" : new THREE.Color(z).multiplyScalar(0.62), { y: -0.503, z: 0.045, r: 0.018 });
		t.con("mate", () => t.caja(0.18, 0.11, 0.285, z, { y: -0.478, z: 0.044, r: 0.055 }).esfera(0.086, z, { y: -0.418, z: 0.1, ey: 0.6, ez: 1.05, n: 10 }));
		for (let i = 0; i < 2; i++) t.capsula(0.009, 0.06, "#ffffff", { y: -0.368 - i * 0.008, z: 0.085 + i * 0.045, rz: Math.PI / 2, n: 4 });
		return t.geometria();
	};
	s.extra?.(cuerpo, cabeza, torso);
	const g = cabeza.geometria(), total = g.attributes.position.count, sereno = g.attributes.position.array;
	g.morphAttributes.position = GESTOS.map((gesto) => {
		const m = new Float32Array(total * 3), otra = cara(new Taller(), s, gesto).geometria().attributes.position.array;
		for (let i = 0; i < deCara * 3; i++) m[i] = otra[i] - sereno[i];
		return new THREE.Float32BufferAttribute(m, 3);
	});
	g.morphTargetsRelative = true;
	return { cuerpo: cuerpo.geometria(), cabeza: g, brazoI: brazo(-1), brazoD: brazo(1), pierna: pierna(), ancho: a, alto: s.alto ?? 1, falda };
}

// ---------------------------------------------------------------- clientes

const mochila = (c, c2) => (b) => {
	b.caja(0.42, 0.48, 0.2, c, { y: 0.56, z: -0.31, r: 0.08 }).caja(0.3, 0.2, 0.08, c2, { y: 0.6, z: -0.42, r: 0.035 }).capsula(0.008, 0.24, "#f0e8d8", { y: 0.79, z: -0.465, rz: Math.PI / 2, n: 4 }).esfera(0.022, "#ffc917", { x: 0.13, y: 0.77, z: -0.465, n: 6, mat: "metal" }).aro(0.05, 0.014, c2, { y: 1.05, z: -0.29, arco: Math.PI, n: 10 });
	for (const l of [-1, 1]) b.capsula(0.026, 0.36, c, { x: l * 0.15, y: 0.88, z: 0.165, rx: -0.2, n: 5 });
};
const corbata = (c) => (b) => {
	b.caja(0.085, 0.3, 0.02, c, { y: 0.66, z: 0.214, rx: -0.1, r: 0.01 }).caja(0.07, 0.06, 0.04, c, { y: 0.97, z: 0.165 });
	b.caja(0.26, 0.05, 0.05, "#ffffff", { y: 1.02, z: 0.1, r: 0.02 });
	b.caja(0.11, 0.14, 0.015, "#e9f3f8", { x: 0.14, y: 0.64, z: 0.205, r: 0.007 }).caja(0.07, 0.05, 0.02, "#1c5fae", { x: 0.14, y: 0.7, z: 0.206 });
	b.cil(0.29, 0.29, 0.05, "#3a2a22", { y: 0.545, ez: 0.79, n: 18 });
};
const chaleco = (c, raya) => (b, _, torso) => {
	torso(c, { ex: 1.09, ez: 0.83, ey: 0.985, y: 0.02 });
	for (const y of [0.62, 0.78]) b.cil(0.322 - (y - 0.6) * 0.14, 0.327 - (y - 0.6) * 0.12, 0.05, raya, { y, ez: 0.78, n: 18, base: 1 });
};
const rebozo = (c) => (b, _, torso) => {
	torso(c, { ex: 1.12, ez: 0.86, ey: 0.6, y: 0.445 });
	b.caja(0.15, 0.34, 0.03, c, { x: 0.13, y: 0.5, z: 0.235, rz: 0.12, r: 0.012 });
};
const flores = (colores) => (b) => {
	for (let i = 0; i < 26; i++) {
		const an = i * 2.4, y = 0.56 + (i / 26) * 0.42, r = 0.283 - Math.max(0, y - 0.7) * 0.27;
		b.esfera(0.036, colores[i % colores.length], { x: Math.sin(an) * r, y, z: Math.cos(an) * r * 0.77, ry: an, ez: 0.35, base: 1, n: 6 });
	}
	b.caja(0.2, 0.13, 0.09, "#26262c", { y: 0.66, z: 0.245, r: 0.03, mat: "brillo" }).cil(0.05, 0.055, 0.07, "#55555f", { y: 0.725, z: 0.28, rx: Math.PI / 2, n: 14, mat: "metal" }).cil(0.036, 0.036, 0.01, "#0c1420", { y: 0.725, z: 0.35, rx: Math.PI / 2, n: 12, mat: "ojo" });
	b.aro(0.2, 0.012, "#26262c", { y: 0.93, z: 0.06, rx: 1.15, n: 16 });
};
const bolsaMandado = (c1, c2) => (t, lado) => {
	if (lado < 0) return;
	for (let i = 0; i < 5; i++) t.caja(0.055, 0.3, 0.17, i % 2 ? c1 : c2, { x: -0.11 + i * 0.055, y: -0.86 });
	t.aro(0.1, 0.014, c1, { y: -0.56, arco: Math.PI, n: 10 });
	t.capsula(0.03, 0.2, "#4f9a3a", { x: 0.05, y: -0.55, rz: -0.4 }).esfera(0.06, "#d63d2e", { x: -0.05, y: -0.56, n: 8 });
};
const telefono = (t, lado) => {
	if (lado > 0) t.caja(0.1, 0.19, 0.02, "#f7d6e6", { y: -0.6, z: 0.04, r: 0.01 }).caja(0.082, 0.16, 0.024, "#1a1a22", { y: -0.585, z: 0.04, mat: "ojo" });
};

const CLIENTES = [
	[ // Estudiante
		{ piel: PIEL.media, pelo: "#2b1d1a", peinado: "copete", torso: "#6d7688", mangaLarga: 1, pantalon: "#39527e", zapato: "#e8e8ec", extra: mochila("#d63d2e", "#a92a20") },
		{ piel: PIEL.morena, pelo: "#1d1618", peinado: "chino", torso: "#2f9a55", mangaLarga: 1, pantalon: "#2d3b55", zapato: "#e8e8ec", lentes: "#1d1618", extra: mochila("#ffc917", "#d99a00") },
		{ piel: PIEL.clara, pelo: "#54301f", peinado: "cola", torso: "#7a4cc0", mangaLarga: 1, pantalon: "#39527e", zapato: "#f08bb4", extra: mochila("#26a3b8", "#167a8c") },
	],
	[ // Godín
		{ piel: PIEL.clara, pelo: "#241a1c", peinado: "corto", torso: "#a8cdf0", mangaLarga: 1, pantalon: "#2c3040", extra: corbata("#c62f2b") },
		{ piel: PIEL.media, pelo: "#241a1c", peinado: "canas", torso: "#f4f1ea", mangaLarga: 1, pantalon: "#4b4038", bigote: "#241a1c", lentes: "#241a1c", ancho: 1.16, extra: corbata("#1c5fae") },
		{ piel: PIEL.morena, pelo: "#2a1b18", peinado: "largo", torso: "#f0d7de", mangaLarga: 1, pantalon: "#2c3040", extra: corbata("#7a4cc0") },
	],
	[ // Obrero
		{ piel: PIEL.morena, pelo: NEGRO, torso: "#5f7fa5", mangaLarga: 1, pantalon: "#3d5480", gorro: ["casco", "#ffc917"], bigote: "#241a1c", zapato: "#8a5a34", extra: chaleco("#ff7a1a", "#f2f7b0") },
		{ piel: PIEL.oscura, pelo: NEGRO, torso: "#8b8f98", mangaLarga: 1, pantalon: "#3d5480", gorro: ["casco", "#f4f4ee"], zapato: "#8a5a34", ancho: 1.12, extra: chaleco("#b7e01e", "#ffffff") },
		{ piel: PIEL.media, pelo: NEGRO, torso: "#c9b48c", mangaLarga: 1, pantalon: "#4c4a52", gorro: ["casco", "#ff7a1a"], barba: "#2a1b18", zapato: "#8a5a34", extra: chaleco("#ff7a1a", "#f2f7b0") },
	],
	[ // Señora
		{ piel: PIEL.media, pelo: "#b9b4b8", cejas: "#8f8a90", peinado: "chongo", torso: "#7a3fa0", falda: "#5a2b7a", ancho: 1.1, alto: 0.95, extra: rebozo("#e4007c"), enMano: bolsaMandado("#ffc917", "#e4007c") },
		{ piel: PIEL.morena, pelo: "#3a2a28", peinado: "chongo", torso: "#e85a8f", falda: "#9b2456", ancho: 1.16, alto: 0.95, lentes: "#7a3a1a", extra: rebozo("#1c8a8a"), enMano: bolsaMandado("#1c8a4a", "#f4f1ea") },
		{ piel: PIEL.clara, pelo: "#a39ca2", cejas: "#8f8a90", peinado: "chongo", torso: "#2f9a55", falda: "#1f5d8a", ancho: 1.08, alto: 0.95, extra: rebozo("#ff8a2a"), enMano: bolsaMandado("#1c5fae", "#ffc917") },
	],
	[ // Familia (la niña o el niño va aparte)
		{ piel: PIEL.media, pelo: "#241a1c", peinado: "largo", torso: "#d63d2e", pantalon: "#33456b", zapato: "#e8e8ec" },
		{ piel: PIEL.clara, pelo: "#5a3524", peinado: "corto", torso: "#2f66b8", pantalon: "#5b5148", ancho: 1.14, bigote: "#5a3524" },
		{ piel: PIEL.morena, pelo: "#1d1618", peinado: "trenzas", torso: "#ffc117", pantalon: "#33456b", ancho: 1.05 },
	],
	[ // Influencer
		{ piel: PIEL.clara, pelo: "#ff5fa8", peinado: "largo", torso: "#e4007c", pantalon: "#2a2230", zapato: "#ffffff", enMano: telefono, lentesSol: "#ffffff" },
		{ piel: PIEL.media, pelo: "#f0c453", cejas: "#8a6a2a", peinado: "largo", torso: "#f8f4ee", pantalon: "#b8326a", zapato: "#ffffff", enMano: telefono },
		{ piel: PIEL.morena, pelo: "#7a4cc0", peinado: "copete", torso: "#7fd0ee", pantalon: "#f2f2f4", zapato: "#7a4cc0", enMano: telefono, lentesSol: "#1d1618" },
	],
	[ // Turista
		{ piel: PIEL.rosada, pelo: "#e0b060", cejas: "#b98a40", peinado: "corto", torso: "#46b58a", pantalon: "#d8c29a", corto: 1, calcetas: "#ffffff", zapato: "#8a5a34", gorro: ["palma", "#ecd08c"], extra: flores(["#ffd23a", "#ffffff", "#ff7aa0"]) },
		{ piel: PIEL.rosada, pelo: "#b0563a", peinado: "largo", torso: "#ff8a2a", pantalon: "#f0e3c4", corto: 1, calcetas: "#ffffff", zapato: "#8a5a34", gorro: ["palma", "#f0dba4"], lentesSol: "#1d1618", extra: flores(["#ffe9a0", "#e4007c", "#ffffff"]) },
		{ piel: PIEL.clara, pelo: "#d9d3cc", cejas: "#a9a39c", peinado: "canas", torso: "#5cc0e0", pantalon: "#cdb58a", corto: 1, calcetas: "#ffffff", zapato: "#8a5a34", ancho: 1.2, gorro: ["palma", "#e4c67c"], bigote: "#d9d3cc", extra: flores(["#ffffff", "#ffd23a", "#2f66b8"]) },
	],
];
const HIJOS = [
	{ piel: PIEL.media, pelo: "#241a1c", peinado: "trenzas", torso: "#38a85c", falda: "#ffc117" },
	{ piel: PIEL.clara, pelo: "#5a3524", peinado: "copete", torso: "#ff8a2a", pantalon: "#33456b", corto: 1 },
	{ piel: PIEL.morena, pelo: "#1d1618", torso: "#26a3b8", pantalon: "#5b3a2a", gorro: ["cachucha", "#d63d2e"], corto: 1 },
];

// ---------------------------------------------------------------- taqueros (misma lista de caras que arte/taqueros.png)

const mandil = (c = "#fbf7ee") => (b, _, torso) => {
	b.torno([[0.268, 0.36], [0.3, 0.4], [0.297, 0.68], [0.262, 0.86], [0.235, 0.94]], c, { ez: 0.8, n: 18, base: 0.86 });
	const o = new THREE.Color(c).multiplyScalar(0.84);
	b.caja(0.25, 0.13, 0.03, o, { y: 0.47, z: 0.235, r: 0.014 }).capsula(0.008, 0.22, "#e4007c", { y: 0.597, z: 0.253, rz: Math.PI / 2, n: 4 });
	b.silueta([[-0.075, 0], [-0.075, 0.075, 0, 0.078], [0.075, 0.075, 0.075, 0]], 0.014, "#ffc23a", { y: 0.73, z: 0.232, rx: -0.12, bisel: 0.002 }).capsula(0.012, 0.09, "#4aa832", { y: 0.785, z: 0.228, rz: Math.PI / 2, n: 5 }); // Taquito bordado
	b.esfera(0.05, c, { y: 0.66, z: -0.24, ex: 1.4, ey: 0.6, ez: 0.5, n: 8 }).capsula(0.02, 0.18, c, { x: 0.05, y: 0.55, z: -0.25, rz: 0.25, n: 5 }).capsula(0.02, 0.18, c, { x: -0.05, y: 0.55, z: -0.25, rz: -0.25, n: 5 });
	b.aro(0.13, 0.018, c, { y: 1.0, z: 0.05, rx: 1.0, n: 14 });
};
const TAQUEROS = [
	{ piel: PIEL.media, pelo: "#bdb7bc", cejas: "#8f8a90", peinado: "chongo", torso: "#e4007c", falda: "#4a2a5a", ancho: 1.14, alto: 0.96, lentes: "#8a2a4a", extra: (b, c, t) => { mandil()(b, c, t); for (const l of [-1, 1]) c.esfera(0.035, "#ffc917", { x: l * 0.32, y: 0.15, n: 8 }); } },
	{ piel: PIEL.clara, pelo: "#d9a441", cejas: "#b98a40", torso: "#f6f0e2", pantalon: "#2c3040", gorro: ["gorra", "#d63d2e"], extra: mandil("#d63d2e") },
	{ piel: PIEL.morena, pelo: "#c9c4c8", cejas: "#a9a39c", peinado: "canas", torso: "#f6f0e2", pantalon: "#4b4038", bigote: "#d9d3cc", gorro: ["palma", "#ecd08c"], ancho: 1.18, extra: mandil() },
	{ piel: PIEL.media, pelo: "#231a20", peinado: "trenzas", torso: "#d63d2e", pantalon: "#33456b", extra: mandil() },
	{ piel: PIEL.morena, pelo: "#231a20", peinado: "corto", torso: "#ffc117", pantalon: "#33456b", gorro: ["paliacate", "#d63d2e"], extra: mandil() },
	{ piel: PIEL.oscura, pelo: "#1d1618", torso: "#2f9a55", pantalon: "#2c3040", gorro: ["gorra", "#1f7a40"], ancho: 1.08, extra: mandil() },
	{ piel: PIEL.clara, pelo: "#7a4630", peinado: "cola", torso: "#7a4cc0", pantalon: "#33456b", extra: mandil() },
	{ piel: PIEL.media, pelo: "#231a20", torso: "#2f66b8", pantalon: "#2c3040", gorro: ["paliacate", "#e4007c"], bigote: "#231a20", ancho: 0.86, alto: 1.06, extra: mandil() },
	{ piel: PIEL.oscura, pelo: "#2a1b18", peinado: "chino", torso: "#ff8a2a", falda: "#6b2f1a", ancho: 1.12, extra: mandil() },
	{ piel: PIEL.morena, pelo: "#4a2c1e", peinado: "corto", torso: "#c62f2b", pantalon: "#33456b", barba: "#4a2c1e", ancho: 1.06, extra: mandil("#26262c") },
];

const _formas = new Map();
function formas(clave, spec) {
	spec.pestañas ??= ["largo", "cola", "chongo", "trenzas"].includes(spec.peinado);
	if (!_formas.has(clave)) {
		const f = armar(spec);
		for (const g of Object.values(f)) if (g.isBufferGeometry) g.compartida = true;
		_formas.set(clave, f);
	}
	return _formas.get(clave);
}

// ---------------------------------------------------------------- la persona viva

export class Persona extends THREE.Group {
	constructor(clave, spec) {
		super();
		const f = formas(clave, spec);
		this.f = f;
		this.t = Math.random() * 10;
		this.eje = new THREE.Group(); // Sube y baja al caminar
		this.add(this.eje);
		const pieza = (g, padre, x, y) => {
			const m = new THREE.Mesh(g, mats.solido);
			m.position.set(x, y, 0);
			m.castShadow = true;
			m.receiveShadow = true;
			sombraLigera(m);
			padre.add(m);
			return m;
		};
		this.torso = new THREE.Group();
		this.torso.position.y = 0.45;
		this.eje.add(this.torso);
		pieza(f.cuerpo, this.torso, 0, -0.45);
		this.cabeza = pieza(f.cabeza, this.torso, 0, 0.65);
		this.gesto = this.cabeza.morphTargetInfluences; // parpadeo, enojo, feliz
		this.ojos = 1 + Math.random() * 4;
		this.humor = 0; // 0 tranquilo … 1 enojado
		const h = 0.275 * f.ancho;
		this.brazoI = pieza(f.brazoI, this.torso, -h, 0.5);
		this.brazoD = pieza(f.brazoD, this.torso, h, 0.5);
		this.piernaI = pieza(f.pierna, this.eje, -0.12 * f.ancho, 0.5);
		this.piernaD = pieza(f.pierna, this.eje, 0.12 * f.ancho, 0.5);
		this.eje.scale.setScalar(f.alto);
		this.rumbo = 0;
		this.a = { bi: 0, bd: 0, bzi: 0.12, bzd: 0.12, pi: 0, pd: 0, tx: 0, y: 0, cx: 0, cy: 0 };
	}

	llevarPlato(taco) {
		this.traste?.removeFromParent();
		this.traste = taco ? plato(taco) : null;
		if (this.traste) {
			this.traste.position.set(0, 0.36, 0.42);
			this.torso.add(this.traste);
		}
	}

	mirar(rumbo, dt, vel = 9) {
		let d = (rumbo - this.rumbo) % (Math.PI * 2);
		if (d > Math.PI) d -= Math.PI * 2;
		if (d < -Math.PI) d += Math.PI * 2;
		this.rumbo += d * (1 - Math.exp(-vel * dt));
		this.rotation.y = this.rumbo;
	}

	// pose: camina, quieto, sentado, pica, sirve, harto, telefono
	animar(dt, pose, ritmo = 1) {
		this.t += dt * ritmo;
		const t = this.t, m = { bi: 0, bd: 0, bzi: 0.14, bzd: 0.14, pi: 0, pd: 0, tx: 0, y: 0, cx: 0, cy: 0 };
		let vel = 12;
		if (pose === "camina") {
			const s = Math.sin(t * 9);
			Object.assign(m, { pi: s * 0.62, pd: -s * 0.62, bi: -s * 0.55, bd: s * 0.55, tx: 0.07, y: Math.abs(Math.cos(t * 9)) * 0.05 });
			vel = 30;
		} else if (pose === "quieto") {
			Object.assign(m, { y: Math.sin(t * 2.2) * 0.008, cy: Math.sin(t * 0.7) * 0.32, cx: Math.sin(t * 0.9) * 0.05, bi: Math.sin(t * 1.3) * 0.05, bd: -Math.sin(t * 1.3) * 0.05 });
		} else if (pose === "sentado") {
			const bocado = Math.max(0, Math.sin(t * 2.6));
			Object.assign(m, { pi: -1.45, pd: -1.45, y: -0.1, bd: -1.15 - bocado * 1.05, bzd: -0.25, bi: -0.95, bzi: -0.12, tx: 0.1 + bocado * 0.05, cx: 0.12 - bocado * 0.2 });
		} else if (pose === "pica") {
			const g = Math.abs(Math.sin(t * 15));
			Object.assign(m, { bd: -0.75 - g * 0.6, bzd: -0.1, bi: -0.95, bzi: -0.22, tx: 0.17, cx: 0.26, cy: Math.sin(t * 1.2) * 0.1, y: g * 0.012 });
			vel = 40;
		} else if (pose === "sirve") {
			Object.assign(m, { bd: -1.5, bi: -1.5, bzd: -0.15, bzi: -0.15, tx: 0.16, cx: -0.05 });
			vel = 20;
		} else if (pose === "harto") {
			Object.assign(m, { bi: -0.5, bd: -0.5, bzi: -0.42, bzd: -0.42, pd: Math.max(0, Math.sin(t * 10)) * -0.22, cy: Math.sin(t * 5) * 0.18, cx: 0.06, y: Math.sin(t * 10) * 0.008 });
		} else if (pose === "furioso") {
			const s = Math.sin(t * 13);
			Object.assign(m, { pi: s * 0.7, pd: -s * 0.7, bi: -2.5 + s * 0.3, bd: -2.5 - s * 0.3, bzi: 0.4, bzd: 0.4, tx: 0.14, y: Math.abs(s) * 0.06 });
			vel = 30;
		} else if (pose === "telefono") {
			Object.assign(m, { bd: -1.75, bzd: 0.25, cy: -0.25, cx: -0.08 + Math.sin(t * 2) * 0.05, y: Math.sin(t * 2.2) * 0.008 });
		}
		if (this.traste && pose !== "sentado") Object.assign(m, { bi: -1.1, bd: -1.1, bzi: -0.3, bzd: -0.3 });
		const a = this.a;
		for (const k in m) a[k] = suavizar(a[k], m[k], vel, dt);
		this.brazoI.rotation.set(a.bi, 0, -a.bzi);
		this.brazoD.rotation.set(a.bd, 0, a.bzd);
		this.piernaI.rotation.x = a.pi;
		this.piernaD.rotation.x = a.pd;
		this.torso.rotation.x = a.tx;
		this.cabeza.rotation.set(a.cx, a.cy, 0);
		this.torso.rotation.z = pose === "camina" ? Math.sin(t * 9) * 0.035 : 0;
		if ((this.ojos -= dt) < 0) this.ojos = 1.6 + Math.random() * 3.6;
		const G = this.gesto, enojo = pose === "furioso" ? 1 : pose === "harto" ? 0.9 : this.humor;
		const feliz = pose === "sentado" ? Math.max(0, Math.sin(t * 2.6)) * 0.9 : pose === "sirve" ? 1 : this.contento ? 0.75 : 0;
		G[0] = this.ojos < 0.13 ? 1 : 0;
		G[1] = suavizar(G[1], enojo, 8, dt);
		G[2] = suavizar(G[2], feliz * (1 - enojo), 9, dt);
		this.eje.position.y = a.y;
		if (this.traste) this.traste.visible = pose !== "sentado";
		this.hijo?.animar(dt, pose === "furioso" ? "camina" : pose === "harto" || pose === "telefono" ? "quieto" : pose, ritmo * 1.15);
	}
}

export function cliente(tipo, variante) {
	const p = new Persona(`c${tipo}-${variante}`, CLIENTES[tipo][variante]);
	if (tipo === 4) {
		p.hijo = new Persona(`h${variante}`, HIJOS[variante]);
		p.hijo.scale.setScalar(0.62);
		p.hijo.position.set(0.52, 0, 0.1);
		p.add(p.hijo);
	}
	return p;
}

export const taquero = (i) => new Persona(`t${i}`, TAQUEROS[i % TAQUEROS.length]);
