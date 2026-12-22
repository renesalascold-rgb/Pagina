// La gente: clientes (7 tipos × 3 variantes) y taqueros (10). Cada persona son 6 piezas que se mueven:
// cuerpo, cabeza, dos brazos y dos piernas. Las formas se comparten entre todos los que se ven igual.
import { THREE, Taller, mats, suavizar } from "./taller.js";
import { plato } from "./comida.js";

const PIEL = { clara: "#f3c9a5", media: "#dba274", morena: "#b8784c", oscura: "#8b5636", rosada: "#f0b195" };
const NEGRO = "#231a20";

// ---------------------------------------------------------------- piezas

function cara(t, s) {
	const { piel, enojo = 0 } = s;
	t.esfera(0.31, piel, { y: 0.27, ez: 0.94, base: 0.86, n: 20 });
	for (const l of [-1, 1]) {
		t.esfera(0.065, piel, { x: l * 0.3, y: 0.25, ex: 0.6, n: 8 });
		t.esfera(0.042, "#1c1418", { x: l * 0.112, y: 0.29, z: 0.265, ey: 1.35, ez: 0.6, base: 1, n: 10 });
		t.esfera(0.013, "#ffffff", { x: l * 0.112 + 0.015, y: 0.315, z: 0.288, base: 1, n: 6 });
		t.capsula(0.013, 0.07, s.cejas ?? s.pelo ?? NEGRO, { x: l * 0.115, y: 0.375, z: 0.262, rz: Math.PI / 2 + l * (0.1 - enojo), rx: 0.2, base: 1, n: 5 });
		t.esfera(0.05, "#e8836f", { x: l * 0.185, y: 0.2, z: 0.222, ez: 0.3, ry: l * 0.65, base: 1, n: 8 });
	}
	t.esfera(0.042, piel, { y: 0.225, z: 0.292, base: 0.92, n: 8 });
	if (s.boca !== false) t.aro(0.062, 0.0125, "#8c2f2c", { y: 0.178, z: 0.268, rz: Math.PI + 0.45, rx: -0.1, arco: Math.PI - 0.9, base: 1, n: 8 });
}

const PELOS = {
	corto(t, c) {
		t.cupula(0.332, c, { y: 0.28, rx: -0.38, corte: 1.72 });
		t.capsula(0.055, 0.26, c, { y: 0.475, z: 0.215, rz: Math.PI / 2, rx: 0.4 });
	},
	copete(t, c) {
		t.cupula(0.332, c, { y: 0.28, rx: -0.4, corte: 1.72 });
		for (let i = -2; i <= 2; i++) t.esfera(0.09, c, { x: i * 0.082, y: 0.545 - Math.abs(i) * 0.03, z: 0.155, n: 8 });
	},
	largo(t, c) {
		t.cupula(0.336, c, { y: 0.28, rx: -0.42, corte: 1.72 });
		t.caja(0.56, 0.52, 0.2, c, { y: -0.13, z: -0.19, r: 0.09 });
		for (const l of [-1, 1]) t.capsula(0.07, 0.3, c, { x: l * 0.27, y: 0.12, z: 0.02 });
	},
	cola(t, c) {
		t.cupula(0.334, c, { y: 0.28, rx: -0.42, corte: 1.72 });
		t.capsula(0.09, 0.3, c, { y: 0.2, z: -0.4, rx: -0.35 });
		t.aro(0.07, 0.025, "#e4007c", { y: 0.42, z: -0.32, rx: 0.9, n: 10 });
	},
	chongo(t, c) {
		t.cupula(0.334, c, { y: 0.28, rx: -0.4, corte: 1.74 });
		t.esfera(0.15, c, { y: 0.63, z: -0.08, ey: 0.85, n: 12 });
		t.aro(0.1, 0.022, "#e4007c", { y: 0.565, z: -0.06, rx: Math.PI / 2, n: 12 });
	},
	trenzas(t, c) {
		t.cupula(0.334, c, { y: 0.28, rx: -0.42, corte: 1.72 });
		for (const l of [-1, 1]) {
			for (let i = 0; i < 4; i++) t.esfera(0.068 - i * 0.007, c, { x: l * (0.29 + i * 0.012), y: 0.1 - i * 0.095, z: 0.07 + i * 0.03, n: 8 });
			t.esfera(0.05, "#ffc917", { x: l * 0.34, y: -0.27, z: 0.17, n: 8 });
		}
	},
	chino(t, c) {
		for (let i = 0; i < 26; i++) {
			const a = i * 2.4, k = i / 26, y = 1 - k * 1.15, r = Math.sqrt(Math.max(0, 1 - y * y));
			const z = Math.sin(a) * r;
			if (z > 0.55 && y < 0.55) continue;
			t.esfera(0.115, c, { x: Math.cos(a) * r * 0.3, y: 0.32 + y * 0.27, z: z * 0.28 - 0.03, n: 8 });
		}
	},
	canas(t, c) {
		t.cupula(0.328, c, { y: 0.27, rx: -0.75, corte: 1.62 });
		for (const l of [-1, 1]) t.capsula(0.04, 0.1, c, { x: l * 0.295, y: 0.3, z: 0.06 });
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
		t.cupula(0.36, c, { y: 0.33, corte: 1.5 });
		t.cil(0.42, 0.42, 0.035, c, { y: 0.335, z: 0.05, n: 20 });
		t.caja(0.07, 0.05, 0.4, c, { y: 0.665, r: 0.02 });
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
		t.aro(0.078, 0.014, c, { x: l * 0.112, y: 0.285, z: 0.305, n: 14, base: 1 });
		if (lleno) t.cil(0.075, 0.075, 0.012, "#17242e", { x: l * 0.112, y: 0.285, z: 0.3, rx: Math.PI / 2, base: 1 });
		t.capsula(0.01, 0.22, c, { x: l * 0.245, y: 0.3, z: 0.17, rx: Math.PI / 2, ry: 0, base: 1, n: 5 });
	}
	t.capsula(0.012, 0.05, c, { y: 0.295, z: 0.318, rz: Math.PI / 2, base: 1, n: 5 });
}
const bigote = (t, c) => [-1, 1].forEach((l) => t.capsula(0.034, 0.075, c, { x: l * 0.055, y: 0.182, z: 0.29, rz: Math.PI / 2 + l * 0.3, n: 6 }));
const barba = (t, c) => t.cupula(0.322, c, { y: 0.262, rx: Math.PI - 0.42, corte: 0.98 });

// ---------------------------------------------------------------- armar a una persona

function armar(s) {
	const a = s.ancho ?? 1;
	const cuerpo = new Taller(), cabeza = new Taller();
	const torso = (color, o = {}) => cuerpo.torno([[0, 0.42], [0.2, 0.43], [0.27, 0.52], [0.285, 0.68], [0.25, 0.88], [0.19, 1.02], [0.09, 1.1], [0, 1.12]], color, { ex: a, ez: 0.76 * Math.sqrt(a), n: 18, base: 0.72, ...o });
	torso(s.torso);
	cuerpo.cil(0.09, 0.1, 0.1, s.piel, { y: 1.06, n: 10 });
	if (s.falda) cuerpo.torno([[0, 0.2], [0.33, 0.2], [0.345, 0.24], [0.28, 0.6], [0.24, 0.74]], s.falda, { ex: a, ez: 0.84, n: 20, base: 0.7 });
	else cuerpo.torno([[0, 0.4], [0.2, 0.4], [0.277, 0.5], [0.284, 0.57]], s.pantalon, { ex: a * 1.01, ez: 0.78 * Math.sqrt(a), n: 18 });
	cara(cabeza, s);
	if (s.peinado) PELOS[s.peinado](cabeza, s.pelo);
	if (s.gorro) SOMBREROS[s.gorro[0]](cabeza, s.gorro[1]);
	if (s.bigote) bigote(cabeza, s.bigote);
	if (s.barba) barba(cabeza, s.barba);
	if (s.lentes) lentes(cabeza, s.lentes);
	if (s.lentesSol) lentes(cabeza, s.lentesSol, true);
	const brazo = (lado) => {
		const t = new Taller();
		t.capsula(0.082, 0.17, s.manga ?? s.torso, { y: -0.09, n: 8 });
		t.capsula(0.066, 0.2, s.mangaLarga ? (s.manga ?? s.torso) : s.piel, { y: -0.27, n: 8 });
		t.esfera(0.08, s.piel, { y: -0.43, n: 9 });
		s.enMano?.(t, lado);
		return t.geometria();
	};
	const pierna = () => {
		const t = new Taller();
		t.capsula(0.103, 0.13, s.falda ? s.piel : s.pantalon, { y: -0.1, n: 8 });
		t.capsula(0.09, 0.17, s.corto || s.falda ? s.piel : s.pantalon, { y: -0.29, n: 8 });
		if (s.calcetas) t.cil(0.094, 0.09, 0.1, s.calcetas, { y: -0.41, n: 10 });
		t.caja(0.18, 0.12, 0.29, s.zapato ?? "#2a2126", { y: -0.5, z: 0.045, r: 0.055 });
		return t.geometria();
	};
	s.extra?.(cuerpo, cabeza, torso);
	return {
		cuerpo: cuerpo.geometria(), cabeza: cabeza.geometria(), brazoI: brazo(-1), brazoD: brazo(1), pierna: pierna(),
		ancho: a, alto: s.alto ?? 1, falda: !!s.falda,
	};
}

// ---------------------------------------------------------------- clientes

const mochila = (c, c2) => (b) => {
	b.caja(0.42, 0.48, 0.2, c, { y: 0.56, z: -0.31, r: 0.08 }).caja(0.3, 0.2, 0.08, c2, { y: 0.6, z: -0.42, r: 0.035 });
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
	b.caja(0.2, 0.13, 0.09, "#26262c", { y: 0.66, z: 0.245, r: 0.03 }).cil(0.05, 0.055, 0.07, "#55555f", { y: 0.725, z: 0.28, rx: Math.PI / 2, n: 12 });
	b.aro(0.2, 0.012, "#26262c", { y: 0.93, z: 0.06, rx: 1.15, n: 16 });
};
const bolsaMandado = (c1, c2) => (t, lado) => {
	if (lado < 0) return;
	for (let i = 0; i < 5; i++) t.caja(0.055, 0.3, 0.17, i % 2 ? c1 : c2, { x: -0.11 + i * 0.055, y: -0.86 });
	t.aro(0.1, 0.014, c1, { y: -0.56, arco: Math.PI, n: 10 });
	t.capsula(0.03, 0.2, "#4f9a3a", { x: 0.05, y: -0.55, rz: -0.4 }).esfera(0.06, "#d63d2e", { x: -0.05, y: -0.56, n: 8 });
};
const telefono = (t, lado) => {
	if (lado > 0) t.caja(0.1, 0.19, 0.02, "#f7d6e6", { y: -0.6, z: 0.04, r: 0.01 }).caja(0.082, 0.16, 0.024, "#1a1a22", { y: -0.585, z: 0.04 });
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
	b.caja(0.24, 0.1, 0.05, "#e9e2d2", { y: 0.5, z: 0.225, r: 0.015 });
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
			const m = new THREE.Mesh(g, mats.mate);
			m.position.set(x, y, 0);
			m.castShadow = true;
			m.receiveShadow = true;
			padre.add(m);
			return m;
		};
		this.torso = new THREE.Group();
		this.torso.position.y = 0.45;
		this.eje.add(this.torso);
		pieza(f.cuerpo, this.torso, 0, -0.45);
		this.cabeza = pieza(f.cabeza, this.torso, 0, 0.65);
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
