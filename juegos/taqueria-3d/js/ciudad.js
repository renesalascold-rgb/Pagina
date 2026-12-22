// Las 11 colonias. Cada una tiene su estilo (colores del puesto y de las casas), su tipo de fachadas
// y su hito al fondo: el Cerro de la Estrella con el Cablebús, la Catedral, el canal con trajineras…
import { THREE, Taller, mats, lienzo, azarCon } from "./taller.js";
import { Telas, tiraPicado, mallaPicado } from "./puesto.js";
import { Casitas } from "./fachadas.js";

const TALAVERA = ["#1c4fa8", "#ffc21f", "#e0562a"];
const PLASTICO = ["#e8322a", "#ffc917", "#1c74d8"];
export const ESTILOS = {
	iztapalapa: { toldo: ["#e4007c", "#fff4e2"], pared: "#1f9a94", mesas: PLASTICO, talavera: TALAVERA, tipo: "popular", hito: "cerro", hasta: 12,
		letrero: { fondo: "#17409c", letra: "#ffd21f", sombra: "#e4007c", filete: "#ffd21f" }, casas: ["#ef8fb2", "#7fc46a", "#4fa4dc", "#f2c044", "#e86a42", "#48b0a4", "#b484d4", "#d8c4a4"] },
	centro: { toldo: ["#d3281f", "#fff4e2"], pared: "#7a2a1e", mesas: ["#8a4a2a", "#d3281f"], talavera: ["#1c4fa8", "#ffc21f", "#1c4fa8"], tipo: "colonial", hito: "catedral", hasta: 0,
		letrero: { fondo: "#8a1a18", letra: "#ffd76a", sombra: "#3a0c10", filete: "#ffc917" }, casas: ["#a8432e", "#c9a46a", "#b85a3a", "#d8bc8a", "#93382a"] },
	tepito: { toldo: ["#ffc917", "#1c1a20"], pared: "#c62f2b", mesas: ["#ffc917", "#26262c"], talavera: ["#26262c", "#ffc917", "#e8322a"], tipo: "popular", hito: "tianguis", hasta: 16,
		letrero: { fondo: "#ffc917", letra: "#e8221c", sombra: "#1c1016", filete: "#1c1016" }, casas: ["#c8664a", "#a8a29a", "#5f8fc0", "#d8a24a", "#b85a50", "#8f9a8a"] },
	copilco: { toldo: ["#1c4fa8", "#ffc21f"], pared: "#e8dcc0", mesas: ["#1c4fa8", "#ffc21f"], talavera: ["#1c4fa8", "#ffc21f", "#c9762a"], tipo: "moderno", hito: "biblioteca", hasta: 0, arbol: "laurel",
		letrero: { fondo: "#12306e", letra: "#ffc21f", sombra: "#0a1a40", filete: "#d9a441" }, casas: ["#ece6da", "#d6c9b4", "#c4b8a8", "#e8ddc8", "#b8c4c8"] },
	coyoacan: { toldo: ["#1f8a4a", "#fff4e2"], pared: "#f0b52e", mesas: ["#1f8a4a", "#e4007c"], talavera: ["#1f8a4a", "#ffc21f", "#e4007c"], tipo: "colonial", hito: "kiosco", hasta: 14, arbol: "laurel",
		letrero: { fondo: "#14603a", letra: "#ffe08a", sombra: "#0a2f1c", filete: "#ffc917" }, casas: ["#e85a8a", "#2f66b8", "#f0b52e", "#c8402c", "#3a9a68", "#ee8a3a"] },
	roma: { toldo: ["#e0644a", "#fff0e0"], pared: "#2a6a6a", mesas: ["#f7efe2", "#e0644a"], talavera: ["#2a8a8a", "#e0644a", "#ffc88a"], tipo: "porfiriano", hito: "angel", hasta: 0, arbol: "jacaranda",
		letrero: { fondo: "#1f5a5e", letra: "#ffdcb8", sombra: "#e0644a", filete: "#ffb890" }, casas: ["#e8c4b0", "#b8d0c4", "#e8dcc4", "#c4cce0", "#dba898"] },
	villa: { toldo: ["#3a9ad8", "#fff8ec"], pared: "#f2d48a", mesas: ["#3a9ad8", "#ffc917"], talavera: ["#1c74c8", "#ffc21f", "#e4007c"], tipo: "popular", hito: "basilica", hasta: 15,
		letrero: { fondo: "#1a5aa8", letra: "#ffffff", sombra: "#0c2c5a", filete: "#ffc917" }, casas: ["#e0b84a", "#d0785a", "#d8cbb8", "#c8a07a", "#e8d8a0"] },
	xochimilco: { toldo: ["#e4007c", "#ffc917", "#1f9a5a", "#ff7a1a"], pared: "#7a3fb8", mesas: ["#e4007c", "#ffc917", "#1f9a5a"], talavera: ["#e4007c", "#ffc21f", "#1f9a5a"], tipo: "canal", hito: "trajineras",
		letrero: { fondo: "#b80a6a", letra: "#ffe14a", sombra: "#4a0a3a", filete: "#ffd21f" }, casas: ["#f0b52e", "#3a9a68", "#e85a8a", "#2f66b8"] },
	estadio: { toldo: ["#118a4a", "#ffffff", "#d3281f"], pared: "#e8e4d8", mesas: ["#118a4a", "#ffffff"], talavera: ["#118a4a", "#ffc21f", "#d3281f"], tipo: "popular", hito: "estadio", hasta: 20,
		letrero: { fondo: "#0c5a30", letra: "#ffffff", sombra: "#d3281f", filete: "#ffffff" }, casas: ["#cdbb9e", "#9aa2ae", "#d8cbb8", "#a8b0b8", "#c4a88a"] },
	santafe: { toldo: ["#26304a", "#e8eef4"], pared: "#dfe6ec", mesas: ["#e8eef4", "#26304a"], talavera: ["#26304a", "#5ab8e0", "#8fa4b8"], tipo: "torres", hito: "corporativos", hasta: 2,
		letrero: { fondo: "#1a2236", letra: "#7fe0ff", sombra: "#0a0f1c", filete: "#5ab8e0" }, casas: ["#7fa8c8", "#5f8ab0", "#9ab8cc", "#4a7090", "#b8ccd8"] },
	polanco: { toldo: ["#26262c", "#f4ead2"], pared: "#efe6d4", mesas: ["#f4ead2", "#26262c"], talavera: ["#26262c", "#d9b45a", "#8a7a5a"], tipo: "moderno", hito: "museo", hasta: 2, arbol: "palma",
		letrero: { fondo: "#1e1c22", letra: "#f0cf7a", sombra: "#5a4520", filete: "#d9b45a" }, casas: ["#f2ede2", "#dcd4c6", "#c8c0b2", "#e8e2d6", "#a89f92"] },
};

// ---------------------------------------------------------------- piezas de fachada

const LUCES = ["#ffffff", "#fff0d0", "#ffe0b0", "#ffd9c0", "#cfe4ff"];
const Z = 0; // Cara de la fachada en su propio marco

function vidrio(t, r, x, y, w, h, z = 0.03) {
	const prende = r() < 0.62;
	t.caja(w, h, 0.03, prende ? r.de(LUCES) : "#5a6a78", { x, y, z, mat: "ventana", base: 0.7 });
	if (w > 0.6 && h > 0.6 && r() < 0.6) { // Cortinas corridas
		const c = r.de(["#f0e2c8", "#d88a98", "#8fb4c8", "#e0b860", "#b8c89a"]);
		for (const l of [-1, 1]) t.caja(w * 0.2, h * 0.96, 0.012, c, { x: x + l * w * 0.39, y: y + h * 0.02, z: z + 0.018, mat: "tela", base: 0.75 });
	}
}
// Lo que cuelga de cualquier fachada chilanga
function medidor(t, x, y = 1.25) {
	t.caja(0.26, 0.36, 0.14, "#b9bec4", { x, y, z: 0.07, r: 0.02, mat: "metal" }).cil(0.09, 0.09, 0.05, "#dfeef4", { x, y: y + 0.2, z: 0.13, rx: Math.PI / 2, mat: "brillo", n: 12 });
	t.cil(0.022, 0.022, 1.5, "#8d9299", { x, y: y + 0.36, z: 0.05, n: 6, mat: "metal" });
}
function farol(t, x, y) {
	t.caja(0.07, 0.2, 0.07, "#26242a", { x, y, z: 0.05 }).cable([[x, y + 0.14, 0.05], [x, y + 0.26, 0.18], [x, y + 0.18, 0.3]], 0.018, "#26242a", { n: 5, tramos: 8 });
	t.cil(0.05, 0.13, 0.1, "#1f7a50", { x, y: y + 0.1, z: 0.3, mat: "brillo", n: 12 }).esfera(0.06, "#fff0c8", { x, y: y + 0.09, z: 0.3, mat: "ventana", n: 8, base: 1 });
}
const TIESTO = ["#b8623a", "#e4007c", "#1c74d8", "#ffc917", "#c8703f"], FLOR = ["#e4007c", "#ff7a1a", "#ffffff", "#ffc917", "#d3281f"];
function maceta(t, r, x, y, z, e = 1) {
	t.en({ x, y, z, e }, () => {
		t.torno([[0, 0], [0.13, 0], [0.18, 0.26], [0.2, 0.26], [0.2, 0.31], [0.16, 0.31], [0.15, 0.27], [0, 0.27]], r.de(TIESTO), { n: 12, mat: "mate" });
		const h = r.de(["#3f8a3a", "#5aa84a", "#2f7a3a"]), f = r.de(FLOR);
		for (let i = 0; i < 4; i++) t.bulto(0.15, h, { x: r.entre(-0.1, 0.1), y: 0.38 + r() * 0.14, z: r.entre(-0.1, 0.1), n: 7, mat: "hoja" });
		if (r() < 0.75) for (let i = 0; i < 6; i++) t.esfera(0.045, f, { x: r.entre(-0.18, 0.18), y: 0.46 + r() * 0.16, z: r.entre(0, 0.2), n: 6, base: 1 });
	});
}
// Bugambilia que se descuelga de la azotea
function bugambilia(t, r, x, y, w = 1.4, largo = 1.5) {
	const f = r.de(["#e4007c", "#d8286a", "#ff6a3a", "#b83ac8"]);
	for (let i = 0; i < 26; i++) {
		const k = r(), px = x + r.entre(-w / 2, w / 2) * (1 - k * 0.55);
		t.bulto(r.entre(0.11, 0.2), i % 3 ? f : r.de(["#3f8a3a", "#2f7a3a"]), { x: px, y: y + 0.12 - k * largo, z: 0.1 + r() * 0.12, n: 6, mat: "hoja" });
	}
}
function clima(t, x, y) {
	t.caja(0.72, 0.5, 0.3, "#e4e4dc", { x, y, z: 0.16, r: 0.03 }).cil(0.19, 0.19, 0.02, "#6d7278", { x: x - 0.1, y: y + 0.25, z: 0.31, rx: Math.PI / 2, n: 14 });
	for (let i = 0; i < 4; i++) t.caja(0.38, 0.012, 0.02, "#b8bcb8", { x: x - 0.1, y: y + 0.12 + i * 0.08, z: 0.325 });
}
function antena(t, x, y, z) {
	t.cil(0.025, 0.025, 0.8, "#9aa0a6", { x, y, z, n: 6, mat: "metal" });
	t.cupula(0.34, "#d8dcde", { x, y: y + 0.82, z: z + 0.12, rx: -2.2, ey: 0.5, corte: 1.3, n: 14 }).capsula(0.012, 0.3, "#8d9299", { x, y: y + 0.92, z: z + 0.3, rx: 0.9, n: 5 });
}
function ventana(t, r, x, y, w, h, marco = "#e8ecee", o = {}) {
	t.caja(w + 0.16, h + 0.16, 0.08, marco, { x, y: y - 0.08, z: Z });
	vidrio(t, r, x, y, w, h, 0.035);
	t.caja(0.05, h, 0.05, marco, { x, y, z: 0.045 });
	if (o.reja) for (let i = 0; i <= 5; i++) t.caja(0.025, h + 0.1, 0.03, o.reja, { x: x - w / 2 + (w * i) / 5, y: y - 0.05, z: 0.13 });
	if (o.reja) for (const k of [0.12, 0.88]) t.caja(w + 0.1, 0.03, 0.035, o.reja, { x, y: y + h * k, z: 0.13 });
	if (o.repisa) t.caja(w + 0.34, 0.09, 0.22, o.repisa, { x, y: y - 0.17, z: 0.08 });
}
function balcon(t, r, x, y, w, c = "#2a2a30", plantas = true) {
	t.caja(w, 0.1, 0.6, "#cfc4b2", { x, y: y - 0.1, z: 0.3 }).caja(w, 0.05, 0.05, c, { x, y: y + 0.78, z: 0.57 });
	for (let i = 0; i <= Math.round(w * 5); i++) t.caja(0.025, 0.8, 0.025, c, { x: x - w / 2 + (i * w) / Math.round(w * 5), y, z: 0.57 });
	if (plantas) for (let i = 0; i < 3; i++) maceta(t, r, x + (i - 1) * w * 0.33, y, 0.4, 0.8);
}
function cortina(t, x, w, h, c) {
	t.caja(w, h, 0.06, c, { x, z: 0.02, base: 0.7 });
	for (let i = 1; i < h / 0.17; i++) t.caja(w, 0.03, 0.05, c, { x, y: i * 0.17, z: 0.06, base: 0.55 });
	t.caja(w + 0.2, 0.2, 0.26, "#7d8288", { x, y: h, z: 0.08 });
}
function puertaArco(t, x, w, h, piedra, madera) {
	const arco = (a, b) => [[-a, 0], [-a, b - a], [-a, b, 0, b], [a, b, a, b - a], [a, 0]];
	t.silueta(arco(w / 2 + 0.2, h + 0.2), 0.16, piedra, { x, z: 0.02, bisel: 0.02 }).silueta(arco(w / 2, h), 0.1, madera, { x, z: 0.08, bisel: 0.02, base: 0.7 });
	t.caja(0.03, h * 0.9, 0.03, "#2a1a14", { x, z: 0.14 });
}
function tinaco(t, x, y, z) {
	t.cil(0.52, 0.52, 0.95, "#26262c", { x, y: y + 0.25, z, n: 16, base: 0.9 }).cupula(0.52, "#2f2f36", { x, y: y + 1.2, z, ey: 0.45 }).cil(0.17, 0.17, 0.1, "#3a3a42", { x, y: y + 1.4, z });
	for (const k of [0.45, 0.75, 1.05]) t.aro(0.525, 0.022, "#3c3c44", { x, y: y + k, z, rx: Math.PI / 2 });
	t.caja(1.2, 0.25, 1.2, "#9a938a", { x, y, z });
}
function varillas(t, r, x0, x1, y, z) {
	for (const x of [x0 + 0.2, x1 - 0.2]) {
		t.caja(0.28, 0.55, 0.28, "#a8a196", { x, y, z });
		for (let i = 0; i < 4; i++) t.cil(0.016, 0.016, 0.75, "#8a4a2a", { x: x + (i % 2 ? 0.08 : -0.08), y: y + 0.5, z: z + (i < 2 ? 0.08 : -0.08), n: 4, rz: r.entre(-0.08, 0.08) });
	}
}
function tendedero(t, r, x, y, z, w) {
	for (const l of [-1, 1]) t.cil(0.03, 0.03, 1.5, "#8d9299", { x: x + (l * w) / 2, y, z, n: 5 });
	t.cable([[x - w / 2, y + 1.45, z], [x, y + 1.33, z], [x + w / 2, y + 1.45, z]], 0.012, "#f0f0f0");
	for (let i = 0; i < w / 0.5; i++) t.caja(0.36, r.entre(0.42, 0.68), 0.03, r.de(["#ffffff", "#e4007c", "#1c74d8", "#ffc917", "#4aa832", "#f2a0b8", "#d3281f"]), { x: x - w / 2 + 0.3 + i * 0.5, y: y + r.entre(0.68, 0.76), z, ry: r.entre(-0.15, 0.15) });
}

const ROTULOS = [
	["Abarrotes Lupita", "#ffd21f", "#d3281f", "#7a0f12"], ["Tortillería", "#ffffff", "#1f7a40", "#0c3a1c"], ["Farmacia San Juan", "#1c5fae", "#ffffff", "#0c2c5a"], ["Vulcanizadora", "#e8322a", "#ffd21f", "#4a0a0a"],
	["Papelería", "#ff7ab0", "#ffffff", "#9b2456"], ["Estética Rosy", "#7a3fb8", "#ffd6ec", "#3a1a5a"], ["Tlapalería", "#1f9a94", "#fff2c0", "#0c4a48"], ["Cerrajería", "#26262c", "#ffd21f", "#000000"],
	["Jugos y licuados", "#ff7a1a", "#ffffff", "#8a3a00"], ["Lavandería", "#8fd0ee", "#17409c", "#ffffff"], ["Fonda Doña Mari", "#c62f2b", "#fff2c0", "#5a0f0f"], ["Café de olla", "#5a3420", "#ffdca8", "#2a160c"],
];
let _rotulos = null;
class Rotulos {
	constructor() { this.geos = []; }
	poner(i, x, y, z, w, ry = 0) {
		const g = new THREE.PlaneGeometry(w, w / 3), c = i % 2, f = Math.floor(i / 2), uv = g.attributes.uv;
		for (let k = 0; k < uv.count; k++) uv.setXY(k, (uv.getX(k) + c) / 2, 1 - (f + 1 - uv.getY(k)) / 6);
		this.geos.push(g.applyMatrix4(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z)));
	}
	malla() {
		_rotulos ??= new THREE.MeshStandardMaterial({ roughness: 0.6, map: lienzo(1024, 1024, (c) => ROTULOS.forEach(([s, f, l, b], i) => {
			c.save();
			c.translate((i % 2) * 512, (Math.floor(i / 2) * 1024) / 6);
			c.fillStyle = f; c.fillRect(0, 0, 512, 171);
			c.strokeStyle = l; c.lineWidth = 6; c.strokeRect(12, 12, 488, 147);
			c.textAlign = "center";
			let t = 104;
			do c.font = `${(t -= 3)}px Ranchers`; while (c.measureText(s).width > 440);
			for (let k = 6; k > 0; k--) { c.fillStyle = b; c.fillText(s, 256 + k, 86 + t * 0.34 + k); }
			c.fillStyle = l; c.fillText(s, 256, 86 + t * 0.34);
			c.restore();
		})) });
		return new THREE.Mesh(THREE.mergeGeometries(this.geos), _rotulos);
	}
}

// ---------------------------------------------------------------- tipos de casa. Origen: centro del frente, al ras del piso.

const oscurecer = (c, k) => `#${new THREE.Color(c).multiplyScalar(k).getHexString()}`;
const casas = {
	popular(t, r, w, c, rot, bajo) {
		const pisos = bajo ? 1 : r.de([2, 2, 3]), h = 2.7 * pisos + 0.3;
		t.caja(w, h, 4.4, r() < 0.07 ? "#b0a89e" : c, { z: -2.2, base: 0.86 }).caja(w + 0.02, 0.8, 0.06, oscurecer(c, 0.55), { z: 0 });
		t.caja(w + 0.06, 0.14, 0.3, "#b8b0a4", { y: h - 0.05, z: -0.06 });
		if (r() < 0.6) {
			const lw = w * 0.62;
			cortina(t, -w * 0.1, lw, 2.1, r.de(["#8fa0a8", "#5f8f9a", "#b8763a", "#7a8a5a"]));
			rot.push([-w * 0.1, 2.68, 0.16, Math.min(lw + 0.3, 2.9)]);
		} else {
			t.caja(1.25, 2.15, 0.08, r.de(["#2a5a8a", "#7a2a22", "#2f6a4a", "#3a3a44"]), { x: -w * 0.24, z: 0.02 });
			for (let i = 0; i < 5; i++) t.caja(0.04, 1.9, 0.04, "#1c1a20", { x: -w * 0.24 - 0.5 + i * 0.25, y: 0.1, z: 0.07 });
			ventana(t, r, w * 0.2, 0.95, w * 0.28, 1.05, "#e8ecee", { reja: "#1c1a20" });
		}
		for (let p = 1; p < pisos; p++) {
			const n = w > 3.6 ? 2 : 1;
			for (let i = 0; i < n; i++) ventana(t, r, n === 1 ? 0 : (i - 0.5) * w * 0.5, 2.7 * p + 0.8, 1.05, 1.15, r.de(["#e8ecee", "#c9ced2", "#5a3a2a"]), r() < 0.5 ? { reja: "#2a2a30" } : { repisa: "#cfc4b2" });
		}
		varillas(t, r, -w / 2, w / 2, h, -0.35);
		medidor(t, w * 0.43);
		if (r() < 0.6) farol(t, -w * 0.43, 2.15);
		if (r() < 0.4) maceta(t, r, w * 0.4, 0, 0.32, 1.25);
		if (r() < 0.3) bugambilia(t, r, w * (r() - 0.5) * 0.5, h, 1.5, bajo ? 0.9 : 1.7);
		if (r() < 0.45) antena(t, w * 0.32, h, -1.0);
		if (pisos > 1 && r() < 0.4) clima(t, w * 0.36, 2.95);
		if (r() < 0.75) tinaco(t, r.entre(-w * 0.2, w * 0.2), h, -1.6);
		if (r() < 0.45) tendedero(t, r, 0, h, -0.75, w * 0.7);
		return h;
	},
	colonial(t, r, w, c, rot, bajo) {
		const pisos = bajo ? 1 : 2, h = 3.4 * pisos + 0.5, p = "#d8c8a8";
		t.caja(w, h, 4.4, c, { z: -2.2, base: 0.84 }).caja(w + 0.02, 0.7, 0.08, "#8f8478", { z: 0 });
		t.caja(w + 0.16, 0.24, 0.4, p, { y: h - 0.1, z: -0.02 }).caja(w + 0.06, 0.12, 0.26, p, { y: h - 0.34, z: 0 });
		for (const l of [-1, 1]) t.caja(0.22, h - 0.3, 0.1, p, { x: l * (w / 2 - 0.11), z: 0.01 });
		if (pisos > 1) t.caja(w, 0.16, 0.18, p, { y: 3.4, z: 0.02 });
		const m = r.de(["#5a3420", "#2f5a4a", "#6b2a1e"]);
		puertaArco(t, -w * 0.2, 1.3, 2.6, p, m);
		if (r() < 0.55) {
			puertaArco(t, w * 0.24, 1.2, 2.5, p, r.de(["#2f5a4a", "#8a5a34"]));
			t.silueta([[0, 0], [0.75, -0.38], [0.75, -0.46], [0, -0.06]], 1.7, r.de(["#1f7a50", "#d3281f", "#e8a02e"]), { x: w * 0.24, y: 2.95, z: 0.05, ry: -Math.PI / 2, bisel: 0 });
			rot.push([w * 0.24, 3.24, 0.14, 1.75]);
		} else ventana(t, r, w * 0.24, 1.1, 0.85, 1.55, p, { reja: "#1c1a20", repisa: p });
		if (pisos > 1) for (const x of w > 3.6 ? [-w * 0.24, w * 0.24] : [0]) {
			ventana(t, r, x, 3.75, 0.9, 1.95, p);
			for (const l of [-1, 1]) t.caja(0.32, 1.95, 0.05, m, { x: x + l * 0.68, y: 3.75, z: 0.06 });
			balcon(t, r, x, 3.72, 1.7);
		}
		farol(t, w * 0.04, 2.5);
		if (r() < 0.55) bugambilia(t, r, w * 0.3 * (r() < 0.5 ? -1 : 1), h, 1.7, 1.9);
		if (r() < 0.6) maceta(t, r, -w * 0.42, 0, 0.34, 1.4);
		for (let i = 0; i < w / 0.9; i++) t.esfera(0.13, p, { x: -w / 2 + 0.45 + i * 0.9, y: h + 0.24, z: 0.02, n: 8 });
		return h;
	},
	porfiriano(t, r, w, c, rot, bajo) {
		const pisos = bajo ? 1 : r.de([2, 3]), h = 3.1 * pisos + 0.4, p = "#f4ece0";
		t.caja(w, h, 4.4, c, { z: -2.2, base: 0.86 }).caja(w + 0.02, 0.6, 0.08, "#a89c90", { z: 0 });
		// Mansarda de pizarra
		t.silueta([[-w / 2, 0], [-w / 2 + 0.5, 1.5], [w / 2 - 0.5, 1.5], [w / 2, 0]], 4.0, "#4a5262", { y: h, z: -2.3, bisel: 0.02 });
		t.caja(w + 0.2, 0.22, 0.42, p, { y: h - 0.1, z: 0 });
		for (let i = 0; i < 2; i++) t.en({ x: (i - 0.5) * w * 0.45, y: h + 0.15, z: -0.2 }, () => { t.caja(0.8, 1.05, 0.5, p); t.cupula(0.42, p, { y: 1.02, ez: 0.6 }); vidrio(t, r, 0, 0.14, 0.5, 0.78, 0.255); });
		const f = r.de(["#1f5a5e", "#26262c", "#7a2a3a", "#3a5a3a"]);
		t.caja(w * 0.84, 2.35, 0.1, f, { z: 0.02 });
		vidrio(t, r, -w * 0.13, 0.6, w * 0.48, 1.4, 0.08); vidrio(t, r, w * 0.28, 0.15, w * 0.18, 1.85, 0.08);
		t.silueta([[0, 0], [0.9, -0.42], [0.9, -0.5], [0, -0.06]], w * 0.86, r.de(["#e0644a", "#f4ead2", "#1f7a50"]), { y: 2.9, z: 0.05, ry: -Math.PI / 2, bisel: 0 });
		if (r() < 0.6) rot.push([0, 3.12, 0.14, 1.9]);
		for (const l of [-1, 1]) maceta(t, r, l * w * 0.44, 0, 0.36, 1.3);
		farol(t, -w * 0.46, 2.3);
		for (let q = 1; q < pisos; q++) for (const x of [-w * 0.26, w * 0.26]) {
			ventana(t, r, x, 3.1 * q + 0.55, 0.85, 1.8, p);
			t.silueta([[-0.65, 0], [0, 0.34], [0.65, 0]], 0.16, p, { x, y: 3.1 * q + 2.5, z: 0.04, bisel: 0.02 });
			if (q === 1 || r() < 0.4) balcon(t, r, x, 3.1 * q + 0.5, 1.5, "#26262c");
		}
		return h + 1.5;
	},
	moderno(t, r, w, c, _, bajo) {
		const pisos = bajo ? 1 : r.de([2, 3]), h = 2.9 * pisos + 0.5;
		t.caja(w, h, 4.4, c, { z: -2.2, base: 0.9 }).caja(w * 0.92, 2.4, 0.08, "#3a3a42", { z: 0.0 });
		for (let i = 0; i < 3; i++) vidrio(t, r, (i - 1) * w * 0.29, 0.15, w * 0.26, 2.1, 0.05);
		t.caja(w * 0.98, 0.14, 1.0, r.de(["#26262c", "#8a5a34", "#f4f1ea"]), { y: 2.55, z: 0.4 });
		for (let p = 1; p < pisos; p++) {
			t.caja(w * 0.88, 1.9, 0.06, "#4a525c", { y: 2.9 * p + 0.5, z: 0 });
			const n = Math.max(2, Math.round(w / 1.3));
			for (let i = 0; i < n; i++) vidrio(t, r, (i - (n - 1) / 2) * ((w * 0.86) / n), 2.9 * p + 0.55, (w * 0.86) / n - 0.08, 1.8, 0.04);
			t.caja(w * 0.9, 0.12, 0.8, "#dcd6ca", { y: 2.9 * p + 0.35, z: 0.36 }).caja(w * 0.9, 0.6, 0.03, "#cfe4ea", { y: 2.9 * p + 0.47, z: 0.74, mat: "vidrio" });
			for (let i = 0; i < 5; i++) t.bulto(0.24, r.de(["#3f8a3a", "#5aa84a", "#2f7a3a"]), { x: r.entre(-w * 0.4, w * 0.4), y: 2.9 * p + 0.6, z: 0.55, n: 8, mat: "hoja" });
		}
		for (const l of [-1, 1]) maceta(t, r, l * w * 0.45, 0, 0.4, 1.5);
		t.caja(1.4, 0.8, 1.2, "#b8b4ac", { x: w * 0.15, y: h, z: -2 });
		return h;
	},
	torres(t, r, w, c, _, bajo) {
		const h = bajo ? r.entre(3.4, 4.4) : r.entre(6, 10);
		t.caja(w, h, 4.2, c, { z: -2.2, mat: "brillo", base: 0.7 });
		const nx = Math.round(w / 0.7), ny = Math.floor(h / 0.95);
		for (let j = 1; j < ny; j++) {
			t.caja(w + 0.03, 0.07, 0.05, "#e4ecf2", { y: j * 0.95, z: 0 });
			for (let i = 0; i < nx; i++) if (r() < 0.42) t.caja(w / nx - 0.08, 0.72, 0.03, r.de(LUCES), { x: (i - (nx - 1) / 2) * (w / nx), y: j * 0.95 + 0.14, z: 0.01, mat: "ventana", base: 0.9 });
		}
		for (let i = 0; i <= nx; i++) t.caja(0.05, h - 1, 0.05, "#e4ecf2", { x: -w / 2 + (i * w) / nx, y: 0.95, z: 0.01 });
		return h;
	},
};

// ---------------------------------------------------------------- árboles

const HOJAS = { laurel: ["#2f7a3a", "#3f8f44", "#256a34"], jacaranda: ["#8a5fc8", "#a47ae0", "#7748b4"], ahuejote: ["#4a8a3a", "#5f9f48", "#3a7a34"] };
export function arbol(t, r, tipo, o) {
	t.en(o, () => {
		if (tipo === "palma") {
			t.cable([[0, 0, 0], [0.1, 2.5, 0], [0, 5.4, 0]], 0.15, "#8a6a4a", { base: 0.7, n: 8, mat: "madera" });
			for (let i = 0; i < 11; i++) t.en({ y: 5.4, ry: i * 0.571, rz: 0.1 }, () => t.silueta([[0, 0], [1.0, 0.75, 2.0, -0.5], [1.0, 0.45, 0, -0.1]], 0.34, i % 2 ? "#4a9a48" : "#2f7a3a", { bisel: 0.01, n: 6, mat: "hoja" }));
			return;
		}
		if (tipo === "ahuejote") {
			t.cil(0.08, 0.14, 2, "#6b5138", { n: 7, mat: "madera" });
			for (let i = 0; i < 9; i++) t.bulto(0.62 - i * 0.045, r.de(HOJAS.ahuejote), { x: r.entre(-0.14, 0.14), y: 1.4 + i * 0.68, z: r.entre(-0.14, 0.14), ey: 1.25, n: 9, base: 0.5, mat: "hoja" });
			return;
		}
		t.con("madera", () => t.cable([[0, 0, 0], [0.06, 1.2, 0.03], [-0.05, 2.5, 0]], 0.17, "#6b4e38", { n: 8, base: 0.7 }).cil(0.06, 0.11, 1.4, "#6b4e38", { x: 0.04, y: 1.9, rz: -0.65, n: 6 }).cil(0.06, 0.11, 1.4, "#6b4e38", { x: -0.04, y: 2.0, rz: 0.6, n: 6 }));
		// Copa: bolas grandes de sombra abajo y racimos claros donde pega el sol
		const tonos = HOJAS[tipo];
		for (let i = 0; i < 20; i++) {
			const a = i * 2.4, q = Math.sqrt(i / 20) * 1.45, claro = i > 11;
			t.bulto(claro ? r.entre(0.42, 0.62) : r.entre(0.7, 0.95), claro ? tonos[1] : tonos[i % 2 ? 0 : 2], { x: Math.cos(a) * q, y: 3.55 + r.entre(-0.3, 0.45) + (1.45 - q) * 0.55 + (claro ? 0.45 : 0), z: Math.sin(a) * q * 0.85 + (claro ? 0.25 : 0), ey: 0.85, n: 11, base: 0.45, chipote: 0.24, mat: "hoja" });
		}
		t.caja(1.3, 0.16, 1.3, "#9a8f82", {}).caja(1.06, 0.18, 1.06, "#5a4030", {});
		for (let i = 0; i < 7; i++) t.esfera(0.06, tipo === "jacaranda" ? "#a47ae0" : "#6f8a3a", { x: r.entre(-1.6, 1.6), y: 0.02, z: r.entre(-0.4, 1.5), ey: 0.2, n: 5, base: 1 }); // Flores y hojas en el piso
	});
}

// ---------------------------------------------------------------- hitos

function mosaico() {
	return lienzo(512, 512, (c) => {
		const r = azarCon(12), col = ["#c9763a", "#8a3a22", "#d9b46a", "#3f7a74", "#6a8a4a", "#7a5a40", "#2f4f6a", "#e8d6a8"];
		c.fillStyle = "#a88a62"; c.fillRect(0, 0, 512, 512);
		for (let y = 0; y < 512; y += 16) for (let x = 0; x < 256; x += 16) {
			const k = Math.sin(x * 0.03) + Math.cos(y * 0.024) + Math.sin((x + y) * 0.02);
			c.fillStyle = col[Math.abs(Math.floor(k * 2.4 + r() * 1.4)) % 8];
			c.fillRect(x + 1, y + 1, 14, 14); c.fillRect(496 - x + 1, y + 1, 14, 14);
		}
		for (const [x, y, s, a, b] of [[128, 150, 72, "#2f4f6a", "#e8b84a"], [384, 150, 72, "#8a3a22", "#e8d6a8"], [256, 350, 96, "#3f7a74", "#d95a2a"]]) {
			for (let i = 0; i < 16; i++) { c.save(); c.translate(x, y); c.rotate((i * Math.PI) / 8); c.fillStyle = i % 2 ? a : b; c.fillRect(-7, -s, 14, 26); c.restore(); }
			for (const [q, f] of [[0.68, a], [0.48, b], [0.26, a]]) { c.beginPath(); c.arc(x, y, s * q, 0, 7); c.fillStyle = f; c.fill(); }
		}
	});
}

const hitos = {
	cerro(g, t, r) {
		// Loma con casitas hasta arriba y la cruz
		const cerro = (x, z) => 11.4 * Math.exp(-(((x - 9) / 17) ** 2) - ((z + 40) / 15) ** 2) + 8 * Math.exp(-(((x + 27) / 15) ** 2) - ((z + 44) / 14) ** 2);
		const p = new THREE.PlaneGeometry(130, 46, 50, 20).rotateX(-Math.PI / 2).translate(0, 0, -40), a = p.attributes.position;
		for (let i = 0; i < a.count; i++) a.setY(i, cerro(a.getX(i), a.getZ(i)) - 0.4 + r.entre(-0.2, 0.2));
		p.computeVertexNormals();
		const pasto = new THREE.Color("#7f9a4a"), seco = new THREE.Color("#b09a5c"), monte = new THREE.Color("#4f7a3a");
		t.geo(p, "#6f8a4a", { mat: "hoja", pinta: (c, x, y, z) => c.copy(pasto).lerp(seco, 0.5 + 0.5 * Math.sin(x * 0.7 + z * 0.9) * Math.sin(z * 1.3 - x * 0.2)).lerp(monte, Math.max(0, Math.sin(x * 0.31 + 2) * Math.cos(z * 0.5)) * 0.8) });
		// Las casas suben en hileras, como escalones de colores, con callejones de por medio
		const k = new Casitas(), colores = [...ESTILOS.iztapalapa.casas, "#e4577a", "#3fa8a0", "#f0a03a", "#d8cfc0", "#c86a4a"];
		for (let z = -21.5; z > -40; z -= 1.55) for (let x = -46 + r() * 2; x < 46;) {
			const w = r.entre(1.15, 1.95), X = x + w / 2, Z = z + r.entre(-0.35, 0.35), y = cerro(X, Z) - 0.4;
			x += w + (r() < 0.16 ? r.entre(0.7, 1.8) : 0.03);
			if (y > 9.2 - r() * 1.6 || y < 0.2 || r() < 0.05) { if (y > 0.4 && r() < 0.7) t.bulto(r.entre(0.4, 0.75), r.de(["#4f7a3a", "#5f8f44", "#6a9a4a"]), { x: X, y: y + 0.35, z: Z, n: 7, base: 0.5, mat: "hoja" }); continue; }
			k.poner(r, X, y - 0.1, Z, w, r.entre(1.15, 2.1), 1.7, r.de(colores), { ry: r.entre(-0.16, 0.16), tinaco: r() < 0.42 });
		}
		for (let i = 0; i < 70; i++) { const x = r.entre(-46, 46), z = r.entre(-40, -21), y = cerro(x, z) - 0.4; if (y > 0.3) t.bulto(r.entre(0.35, 0.8), r.de(["#4f7a3a", "#5f8f44", "#3f6a34"]), { x, y: y + 0.3, z, n: 7, base: 0.5, mat: "hoja" }); }
		g.add(k.malla());
		t.caja(0.22, 2.6, 0.22, "#ffffff", { x: 9, y: 11, z: -39 }).caja(1.5, 0.22, 0.22, "#ffffff", { x: 9, y: 12.7, z: -39 });
		// Cablebús
		const y0 = 11.2, torres = [-30, -11, 11, 31];
		for (const x of torres) {
			t.cil(0.22, 0.42, y0 - 0.2, "#e4e8ec", { x, z: -13, n: 10 }).caja(0.3, 0.22, 2.5, "#b9bec4", { x, y: y0 - 0.2, z: -13 });
		}
		const alto = (x) => { for (let i = 0; i < 3; i++) if (x <= torres[i + 1]) { const k = (x - torres[i]) / (torres[i + 1] - torres[i]); return y0 - 2.6 * k * (1 - k); } return y0; };
		for (const z of [-12, -14]) t.cable(Array.from({ length: 63 }, (_, i) => [-31 + i, alto(-31 + i), z]), 0.028, "#3a3a42", { tramos: 120, n: 4 });
		const cabinas = [];
		for (let i = 0; i < 9; i++) {
			const k = new Taller(), c = ["#1c74d8", "#e8322a", "#ffffff"][i % 3];
			k.cil(0.025, 0.025, 0.75, "#3a3a42", { y: -0.7, n: 5 }).caja(1.0, 1.0, 0.85, c, { y: -1.75, r: 0.2, mat: "brillo" }).caja(1.03, 0.42, 0.88, "#cfe6f0", { y: -1.32, r: 0.1, mat: "ventana" });
			const m = k.malla({ sombra: false, recibe: false });
			g.add(m);
			cabinas.push(m);
		}
		return (s) => cabinas.forEach((m, i) => {
			const ida = i % 2, u = ((s * 0.02 + i / 9) % 1) * 61 - 30.5, x = ida ? u : -u;
			m.position.set(x, alto(x), ida ? -12 : -14);
			m.rotation.z = Math.sin(s * 1.4 + i) * 0.03;
		});
	},
	catedral(g, t, r) {
		const p = "#cbb698", o = "#a8937a";
		t.en({ x: -10, z: -20, e: 0.8 }, () => {
			t.caja(13, 7.6, 9, p, { z: -4.5 }).silueta([[-2.6, 0], [0, 1.6], [2.6, 0]], 0.6, o, { y: 7.6 });
			puertaArco(t, 0, 2, 4.4, "#e4d6bc", "#5a3420"); puertaArco(t, -3.2, 1.3, 3.2, "#e4d6bc", "#5a3420"); puertaArco(t, 3.2, 1.3, 3.2, "#e4d6bc", "#5a3420");
			for (const l of [-1, 1]) t.en({ x: l * 5.4 }, () => {
				t.caja(3, 9.4, 3, p, { z: -0.8 }).caja(3.3, 0.3, 3.3, o, { y: 9.3, z: -0.8 }).caja(2.4, 2.5, 2.4, p, { y: 9.6, z: -0.8 });
				for (const x of [-0.6, 0.6]) t.caja(0.6, 1.5, 0.05, "#3a2a2a", { x, y: 9.95, z: 0.42 });
				t.caja(2.7, 0.24, 2.7, o, { y: 12.1, z: -0.8 }).torno([[1.15, 0], [1.25, 0.5], [0.9, 1.5], [0.35, 2.1], [0.2, 2.6], [0, 2.7]], "#b09a7c", { y: 12.3, z: -0.8 });
				t.caja(0.08, 0.7, 0.08, "#e8c04a", { y: 14.9, z: -0.8 }).caja(0.4, 0.08, 0.08, "#e8c04a", { y: 15.25, z: -0.8 });
			});
			t.cil(1.9, 2.0, 1.4, p, { y: 7.8, z: -6, n: 8 }).cupula(1.95, "#c98a3a", { y: 9.2, z: -6, ey: 1.15 }).cil(0.35, 0.4, 0.9, p, { y: 11.3, z: -6 });
		});
		// Torre alta del centro, con su antena
		t.en({ x: 13.5, z: -24, e: 0.72 }, () => {
			t.caja(5, 11, 4, "#8fa8b8", { mat: "brillo" }).caja(3.6, 6.5, 3.2, "#9ab4c4", { y: 11, mat: "brillo" }).caja(2.2, 2.2, 2.2, "#8fa8b8", { y: 17.5, mat: "brillo" }).cil(0.06, 0.16, 5.5, "#d8dee2", { y: 19.7 });
			for (let j = 1; j < 18; j++) { const w = j < 11 ? 5 : 3.6, d = j < 11 ? 2.01 : 1.61; t.caja(w + 0.02, 0.1, 0.05, "#dfe8ec", { y: j, z: d }); for (let i = 0; i < w / 0.6; i++) if (r() < 0.5) t.caja(0.42, 0.62, 0.03, r.de(LUCES), { x: -w / 2 + 0.35 + i * 0.6, y: j + 0.2, z: d, mat: "ventana" }); }
		});
	},
	tianguis(g, t, r) {
		const c = ["#1c74d8", "#e4007c", "#ffc917", "#e8322a", "#1f9a5a", "#ff7a1a", "#7a3fb8"];
		// Lonas a los lados del puesto y un mar de lonas al fondo
		for (const x of [-13.8, -10.9, -8, 9.2, 12.1, 15, 17.9, -16.7]) t.en({ x, z: -3.6 }, () => {
			t.caja(2.8, 0.05, 2.0, r.de(c), { y: 3.0 + r() * 0.35, rx: 0.17, rz: r.entre(-0.05, 0.05) });
			for (const l of [-1, 1]) t.cil(0.035, 0.035, 2.95, "#c9ced2", { x: l * 1.3, z: 0.85, n: 6 });
			t.caja(2.5, 0.8, 0.8, r.de(c), { z: 0.2 });
			for (let i = 0; i < 9; i++) t.caja(r.entre(0.2, 0.42), r.entre(0.12, 0.4), 0.3, r.de(c), { x: -1.05 + i * 0.26, y: 0.8, z: 0.2 + r.entre(-0.2, 0.2) });
			for (let i = 0; i < 6; i++) t.caja(0.34, 0.6, 0.04, r.de(["#ffffff", ...c]), { x: -1 + i * 0.4, y: 2.0, z: 0.5, ry: r.entre(-0.3, 0.3) });
		});
		for (let i = 0; i < 90; i++) t.caja(2.6, 0.06, 2.4, r.de(c), { x: r.entre(-40, 40), y: r.entre(6.6, 7.6) + 0, z: r.entre(-34, -13), rx: r.entre(-0.1, 0.25), rz: r.entre(-0.12, 0.12) });
		t.en({ x: 6, z: -26 }, () => { // Nave del mercado
			for (let i = 0; i < 3; i++) t.silueta([[-4, 0], [-4, 7.5], [-4, 11, 0, 11.4], [4, 11, 4, 7.5], [4, 0]], 5, ["#e8dcc4", "#d8c8a8"][i % 2], { x: (i - 1) * 8.1, n: 10 });
			for (let i = 0; i < 15; i++) t.caja(1.1, 1.3, 0.05, r.de(LUCES), { x: -11.3 + i * 1.6, y: 7.6, z: 2.52, mat: "ventana" });
		});
	},
	biblioteca(g, t, r) {
		t.caja(15, 1.6, 9, "#5a5048", { x: -7, z: -24 }).caja(17, 0.5, 11, "#8a7a68", { x: -7, y: 1.6, z: -24 });
		const m = new THREE.Mesh(new THREE.BoxGeometry(12, 10.4, 7), new THREE.MeshStandardMaterial({ map: mosaico(), roughness: 0.9 }));
		m.position.set(-7, 7.3, -24);
		m.userData.propio = true;
		g.add(m);
		t.caja(12.3, 0.35, 7.3, "#d8ccb8", { x: -7, y: 12.5, z: -24 });
		t.en({ x: 13, z: -24 }, () => {
			t.caja(6, 13.5, 5, "#dcd4c4");
			for (let j = 1; j < 12; j++) for (let i = 0; i < 6; i++) vidrio(t, r, -2.4 + i * 0.96, j * 1.1 + 0.2, 0.8, 0.75, 2.52);
			t.caja(6.2, 3.2, 0.2, "#c9562a", { y: 0.4, z: 2.6 }).esfera(1.0, "#e8b84a", { x: -1, y: 2, z: 2.6, ez: 0.2 }).esfera(0.8, "#2f6a74", { x: 1.2, y: 1.8, z: 2.62, ez: 0.2 });
		});
		for (let i = 0; i < 10; i++) arbol(t, r, "laurel", { x: -30 + i * 6.6 + r() * 2, z: -13.5, e: 1.5 });
	},
	kiosco(g, t, r) {
		t.en({ x: -13, z: -19, e: 0.88 }, () => { // Parroquia con su torre
			t.caja(8, 7, 9, "#d9b98a", { z: -4.5 }).silueta([[-4, 0], [-3, 1.4], [0, 2.4], [3, 1.4], [4, 0]], 0.7, "#c9a474", { y: 7 });
			puertaArco(t, 0, 1.8, 3.8, "#efe2c8", "#6b3a22"); t.cil(0.7, 0.7, 0.1, "#efe2c8", { y: 5.5, z: 0.03, rx: Math.PI / 2 }); vidrio(t, r, 0, 5.05, 0.7, 0.8, 0.1);
			t.en({ x: 5.6 }, () => { t.caja(2.8, 9, 2.8, "#d9b98a").caja(3, 0.3, 3, "#c9a474", { y: 9 }).caja(2.2, 2.4, 2.2, "#d9b98a", { y: 9.3 }).caja(0.8, 1.5, 0.05, "#4a2a22", { y: 9.7, z: 1.11 }).cupula(1.2, "#c8402c", { y: 11.7, ey: 1.2 }).caja(0.08, 0.8, 0.08, "#e8c04a", { y: 13.1 }).caja(0.44, 0.08, 0.08, "#e8c04a", { y: 13.5 }); });
		});
		t.en({ x: 10.5, z: -17, e: 1.12 }, () => { // Kiosco
			t.cil(3, 3.2, 4.6, "#c9b89a", { n: 8 }).cil(2.7, 2.7, 0.2, "#8a4a2a", { y: 4.6, n: 8 });
			for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4 + 0.39; t.cil(0.09, 0.09, 2.3, "#1f6a4a", { x: Math.cos(a) * 2.3, y: 4.8, z: Math.sin(a) * 2.3, n: 6 }); }
			t.torno([[2.75, 0], [2.5, 0.2], [1.7, 0.95], [0.6, 1.5], [0.2, 2.0], [0, 2.1]], "#1f7a50", { y: 7.1, n: 8 }).esfera(0.2, "#e8c04a", { y: 9.3 });
		});
		for (let i = 0; i < 9; i++) arbol(t, r, "laurel", { x: -30 + i * 7.2 + r() * 2, z: -13, e: 1.5 });
	},
	angel(g, t, r) {
		t.en({ x: -8.5, z: -21, e: 0.72 }, () => {
			t.cil(3.4, 3.8, 1.2, "#d8ccb8", { y: 0, n: 12 }).cil(1.9, 2.3, 3.4, "#e0d4c0", { y: 1.2, n: 12 }).cil(0.72, 0.86, 9.6, "#e4d8c4", { y: 4.6, n: 18 }).cil(1.05, 0.75, 0.7, "#d8ccb8", { y: 14.2 }).cil(0.7, 0.7, 0.35, "#c9bca4", { y: 14.9 });
			const o = "#ffc93a", m = { mat: "metal", base: 0.8 };
			t.torno([[0, 0], [0.42, 0], [0.3, 0.7], [0.2, 1.1], [0.24, 1.5], [0.1, 1.75], [0, 1.8]], o, { y: 15.25, n: 12, ...m }).esfera(0.19, o, { y: 17.2, ...m });
			t.capsula(0.07, 0.7, o, { x: 0.38, y: 17.15, rz: -0.75, ...m }).aro(0.2, 0.045, o, { x: 0.72, y: 17.6, ...m }).capsula(0.07, 0.5, o, { x: -0.32, y: 16.5, rz: 0.5, ...m });
			for (const l of [-1, 1]) t.silueta([[0, 0], [0.5, 1.6, 1.5, 1.9], [1.2, 1.0, 1.15, 0.5], [0.8, -0.3, 0, -0.35]], 0.1, o, { x: l * 0.1, y: 16.5, z: -0.2, ry: l < 0 ? Math.PI : 0, bisel: 0.02, ...m });
		});
		const k = new Casitas("alto");
		for (let i = 0; i < 7; i++) k.poner(r, 4 + i * 5, 0, -20, 4.2, r.entre(8, 13), 4, r.de(["#b8c4cc", "#d8cfc4", "#a8b4bc", "#e0b8a0"]));
		g.add(k.malla());
		for (let i = 0; i < 11; i++) arbol(t, r, "jacaranda", { x: -30 + i * 6 + r() * 2, z: -13, e: 1.55 });
	},
	basilica(g, t, r) {
		t.en({ x: -10, z: -26, e: 0.82 }, () => { // La nueva: techo de carpa verde azulado
			t.cil(9.5, 10, 4.5, "#d8ccb8", { n: 28 }).torno([[10.6, 0], [9.6, 0.5], [6.5, 2.4], [3.2, 5.4], [1.4, 9.2], [0.9, 10.4], [0, 10.6]], "#4a8f8a", { y: 4.4, n: 28, base: 0.72 });
			for (let i = 0; i < 28; i++) { const a = (i / 28) * 6.283; t.cable([[Math.cos(a) * 10.6, 4.5, Math.sin(a) * 10.6], [Math.cos(a) * 6.5, 6.9, Math.sin(a) * 6.5], [Math.cos(a) * 3.2, 9.9, Math.sin(a) * 3.2], [Math.cos(a) * 1.4, 13.7, Math.sin(a) * 1.4]], 0.07, "#8fc4ba", { n: 4, tramos: 8 }); }
			for (let i = 0; i < 24; i++) { const a = (i / 24) * Math.PI; vidrio(t, r, Math.cos(a) * 9.7, 2.8, 0.9, 1.1, Math.sin(a) * 9.7 + 0.1); }
			t.caja(0.2, 2.2, 0.2, "#e8c04a", { y: 14.8 }).caja(1.2, 0.2, 0.2, "#e8c04a", { y: 16.1 });
		});
		t.en({ x: 11.5, z: -25 }, () => { // La antigua: cúpulas amarillas
			t.caja(11, 7.5, 9, "#b8604a").caja(11.2, 0.35, 9.2, "#e4d6bc", { y: 7.4 });
			for (const l of [-1, 1]) t.caja(2, 9.6, 2, "#c9b496", { x: l * 4.8, z: 3.9 }).caja(2.2, 0.25, 2.2, "#e4d6bc", { x: l * 4.8, y: 9.6, z: 3.9 }).cil(0.85, 0.85, 1.7, "#c9b496", { x: l * 4.8, y: 9.8, z: 3.9, n: 8 }).cupula(0.95, "#f0b52e", { x: l * 4.8, y: 11.5, z: 3.9, ey: 1.2 });
			t.cil(2.5, 2.6, 1.7, "#e4d6bc", { y: 7.7, n: 12 }).cupula(2.6, "#f0b52e", { y: 9.4, ey: 1.1 }).cil(0.45, 0.5, 1, "#e4d6bc", { y: 12.2 }).cupula(0.5, "#f0b52e", { y: 13.2 });
			puertaArco(t, 0, 1.7, 3.6, "#efe2c8", "#5a3420");
		});
	},
	trajineras(g, t, r) {
		const agua = new THREE.Mesh(new THREE.PlaneGeometry(90, 17).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: "#2f7f84", roughness: 0.12, metalness: 0.2 }));
		agua.position.set(0, 0.06, -13);
		agua.receiveShadow = true;
		agua.userData.propio = true;
		g.add(agua);
		// Barandal con flores del lado del puesto
		t.caja(70, 0.5, 0.4, "#c9b89a", { z: -4.25 });
		for (let i = 0; i < 90; i++) t.esfera(0.2, r.de(["#3f8a3a", "#5aa84a"]), { x: -30 + i * 0.67, y: 0.58, z: -4.25, n: 6 }).esfera(0.11, r.de(["#ff8a1a", "#ffb01a", "#e4007c", "#ffffff"]), { x: -30 + i * 0.67 + r.entre(-0.2, 0.2), y: 0.75, z: -4.12, n: 6 });
		// Orilla de enfrente
		t.caja(90, 0.6, 8, "#5f8a44", { z: -25.5 });
		for (let i = 0; i < 26; i++) arbol(t, r, "ahuejote", { x: -40 + i * 3.2 + r(), z: -23 - r() * 3, e: r.entre(1.1, 1.7) });
		for (let i = 0; i < 8; i++) t.en({ x: -30 + i * 8.5, y: 0.5, z: -25 }, () => casas.popular(t, r, 4.4, r.de(ESTILOS.xochimilco.casas), [], i % 2));
		const botes = [];
		["Lupita", "Margarita", "Xóchitl", "Rosita"].forEach((nombre, i) => {
			const b = new Taller(), c = ["#e4007c", "#ffc917", "#1f9a5a", "#1c74d8"][i], c2 = ["#ffc917", "#e8322a", "#e4007c", "#ff7a1a"][i];
			b.silueta([[-3.3, 0.55], [-2.7, 0], [2.7, 0], [3.3, 0.55]], 1.7, c, { bisel: 0.05 }).caja(6.2, 0.08, 1.8, c2, { y: 0.52 });
			for (const x of [-2.2, -0.75, 0.75, 2.2]) for (const z of [-0.75, 0.75]) b.cil(0.045, 0.045, 1.9, c2, { x, y: 0.6, z, n: 6 });
			b.silueta([[-2.6, 0], [-2.4, 0.42, 0, 0.5], [2.4, 0.42, 2.6, 0], [2.4, 0.3, 0, 0.38], [-2.3, 0.3, -2.6, 0]].map((p) => p), 2.0, c, { y: 2.4, bisel: 0.02 });
			b.caja(3.6, 0.07, 0.6, "#fff4e2", { y: 1.15 });
			b.silueta([[-0.95, 0], [-1.05, 1.5, 0, 1.6], [1.05, 1.5, 0.95, 0], [0.6, 0], [0.6, 0.6, 0, 0.75], [-0.6, 0.6, -0.6, 0]], 0.14, "#fff4e2", { x: 3.0, y: 1.75, ry: Math.PI / 2, bisel: 0.02 });
			for (let k = 0; k < 30; k++) { const a = (k / 29) * Math.PI; b.esfera(0.13, r.de(["#e8322a", "#ffc917", "#e4007c", "#ff8a1a", "#ffffff"]), { x: 3.1, y: 1.8 + Math.sin(a) * 1.48, z: Math.cos(a) * 0.96, n: 6 }); }
			const m = b.malla({ sombra: false }), cartel = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 0.62), new THREE.MeshStandardMaterial({ map: lienzo(1024, 138, (x) => { x.fillStyle = c2; x.fillRect(0, 0, 1024, 138); x.fillStyle = "#ffffff"; x.font = "112px Shrikhand"; x.textAlign = "center"; x.strokeStyle = "#2a1018"; x.lineWidth = 12; x.strokeText(nombre, 512, 106); x.fillText(nombre, 512, 106); }) }));
			cartel.userData.propio = true;
			cartel.position.set(0, 2.36, 1.02);
			m.add(cartel);
			m.scale.setScalar(1.25);
			g.add(m);
			botes.push(m);
		});
		return (s) => {
			botes.forEach((m, i) => {
				const d = i % 2 ? 1 : -1, x = ((((s * 0.5 * (0.8 + i * 0.13) + i * 15) % 60) + 60) % 60) - 30;
				m.position.set(d * x, 0.08 + Math.sin(s * 1.1 + i) * 0.05, i % 2 ? -8.6 - i * 0.7 : -13.4 - i);
				m.rotation.set(Math.sin(s * 0.9 + i) * 0.015, d < 0 ? Math.PI : 0, Math.sin(s * 0.8 + i * 2) * 0.02);
				m.children.at(-1).position.z = d < 0 ? -1.02 : 1.02;
				m.children.at(-1).rotation.y = d < 0 ? Math.PI : 0;
			});
		};
	},
	estadio(g, t, r) {
		t.en({ x: -1, z: -42, ex: 1.25 }, () => {
			t.torno([[17, 0], [18, 3], [20.5, 9], [22.5, 12.4], [22.5, 13.4], [20, 13], [15, 8], [12, 4]], "#c4c8ce", { n: 56, base: 0.62 });
			for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2; t.en({ x: Math.cos(a) * 19.6, z: Math.sin(a) * 19.6, ry: -a }, () => t.silueta([[-2.4, 0], [3.2, 12.8], [2.4, 12.8], [-3.2, 0]], 0.5, "#e4e8ec", { bisel: 0 })); }
			for (let i = 0; i < 44; i++) { const a = (i / 44) * Math.PI; vidrio(t, r, Math.cos(a) * 18.7, 3.4, 1.1, 1.0, Math.sin(a) * 18.7 + 0.1); vidrio(t, r, Math.cos(a) * 20.2, 6.6, 1.1, 0.9, Math.sin(a) * 20.2 + 0.1); }
			t.cil(22.7, 22.7, 0.55, "#118a4a", { y: 11.7, n: 56, base: 1 });
		});
		for (const x of [-22, -8, 7, 21]) t.en({ x, z: -26 }, () => { t.cil(0.14, 0.24, 14.4, "#b9bec4", { n: 7 }).caja(2.6, 1.3, 0.2, "#5a5f66", { y: 14 }); for (let i = 0; i < 10; i++) t.esfera(0.2, "#fff6d8", { x: -1 + (i % 5) * 0.5, y: 14.35 + Math.floor(i / 5) * 0.6, z: 0.15, mat: "ventana", n: 7 }); });
	},
	corporativos(g, t, r) {
		const torre = (x, z, w, h, c) => t.en({ x, z }, () => {
			t.caja(w, h, w * 0.8, c, { mat: "brillo", base: 0.72 });
			for (let j = 1; j < h; j++) { t.caja(w + 0.04, 0.08, 0.05, "#e4ecf2", { y: j, z: w * 0.4 }); for (let i = 0; i < w; i++) if (r() < 0.5) t.caja(0.84, 0.74, 0.03, r.de(LUCES), { x: -w / 2 + 0.5 + i, y: j + 0.14, z: w * 0.4 + 0.02, mat: "ventana" }); }
		});
		torre(-19, -24, 6, 17, "#5f8ab0"); torre(17, -23, 5, 19, "#4a7090"); torre(25, -28, 7, 14, "#7fa8c8"); torre(-28, -30, 7, 20, "#7fa8c8"); torre(8.5, -30, 5, 15, "#9ab8cc");
		t.en({ x: -6, z: -27 }, () => { // El edificio con forma de pantalón
			t.silueta([[-6, 0], [-5.6, 17], [5.6, 17], [6, 0], [2.2, 0], [1.7, 11.5], [-1.7, 11.5], [-2.2, 0]], 5, "#c9d2d8", { mat: "brillo", bisel: 0.1, base: 0.7 });
			for (let j = 1; j < 16; j++) for (let i = 0; i < 10; i++) { const x = -4.5 + i; if (j < 12 && Math.abs(x) < 2.4) continue; if (r() < 0.7) t.caja(0.8, 0.6, 0.03, r.de(LUCES), { x, y: j + 0.3, z: 2.52, mat: "ventana" }); }
		});
	},
	museo(g, t, r) {
		t.en({ x: -8, z: -24, e: 0.86 }, () => { // Museo plateado con cintura torcida
			const p = new THREE.CylinderGeometry(1, 1, 14, 44, 26).translate(0, 7, 0), a = p.attributes.position;
			for (let i = 0; i < a.count; i++) {
				const y = a.getY(i) / 14, rad = 6.4 - 3.4 * Math.sin(Math.PI * Math.min(1, y * 1.05)) + y * 1.5, q = Math.atan2(a.getZ(i), a.getX(i)) + y * 0.9, k = Math.hypot(a.getX(i), a.getZ(i)) * rad * (1 + 0.17 * Math.cos(q * 2));
				a.setX(i, Math.cos(q) * k); a.setZ(i, Math.sin(q) * k * 0.8);
			}
			p.computeVertexNormals();
			t.geo(p, "#cfd8e2", { mat: "metal", base: 0.7 });
			t.cil(8, 8.4, 0.5, "#e8e4da", { n: 30 });
		});
		for (const [x, w, h, c] of [[8, 5, 15, "#dcd4c6"], [15, 5.5, 12, "#b8b0a2"], [22, 5, 16, "#e8e2d6"], [-20, 6, 13, "#c8c0b2"], [-27, 5, 16, "#e8e2d6"]]) t.en({ x, z: -25 }, () => {
			t.caja(w, h, 5, c);
			for (let j = 1; j < h - 1; j++) { t.caja(w + 0.5, 0.1, 5.5, "#f7f3ea", { y: j }); for (let i = 0; i < w - 1; i++) vidrio(t, r, -w / 2 + 1 + i, j + 0.2, 0.85, 0.62, 2.52); }
		});
		for (let i = 0; i < 9; i++) arbol(t, r, "palma", { x: -29 + i * 7 + r() * 2, z: -13, e: 1.7 });
	},
};

// ---------------------------------------------------------------- armar la colonia

const Z_FACHADA = -4.7;
export class Colonia extends THREE.Group {
	constructor(id) {
		super();
		const e = ESTILOS[id], r = azarCon(id.length * 1301 + id.charCodeAt(1) * 77 + id.charCodeAt(2));
		this.estilo = e;
		const t = new Taller("muro"), rot = new Rotulos();
		// Primera fila de fachadas
		if (e.tipo !== "canal") {
			let x = -33, antes = "", k = Math.floor(r() * 12);
			while (x < 33) {
				const w = r.entre(3.4, 5.0) + (e.tipo === "torres" ? 1.6 : 0);
				let c;
				do c = r.de(e.casas); while (c === antes);
				antes = c;
				const lista = [];
				t.en({ x: x + w / 2, z: Z_FACHADA }, () => casas[e.tipo](t, r, w - 0.02, c, lista, x > -17 && x < e.hasta));
				for (const [lx, ly, lz, lw] of lista) rot.poner(k++ % 12, x + w / 2 + lx, ly, Z_FACHADA + lz, lw);
				x += w;
			}
		}
		this.add(t.malla({ sombra: true }));
		if (rot.geos.length) this.add(rot.malla());
		// Fondo de la ciudad: filas de casas que se pierden en la bruma
		if (e.tipo !== "canal") {
			const alto = e.tipo === "torres" || e.tipo === "moderno", k = new Casitas(alto ? "alto" : "popular");
			for (let f = 0; f < 3; f++) for (let x = -52 - f * 14; x < 52 + f * 14; x += r.entre(2.6, 3.9)) {
				const h = r.entre(2.8, 5.4) + f * 0.7 + (e.tipo === "torres" ? 2 : 0), w = r.entre(2.5, 3.8), z = -14 - f * 15 - r() * 3;
				if ((e.hito === "cerro" && f) || (f < 2 && Math.abs(x) < 24)) continue;
				k.poner(r, x, 0, z, w, h, 3, r.de(e.casas), { tinaco: !alto && r() < 0.6 });
			}
			if (k.p.length) this.add(k.malla());
		}
		this.mover = hitos[e.hito](this, t, r);
		if (e.arbol) for (const x of [-15.5, 13.8, 21, -23]) arbol(t, r, e.arbol, { x, z: -2.7 });
		// Postes con cables: sin ellos no es la CDMX
		if (e.tipo !== "torres" && e.tipo !== "canal") {
			const postes = [-19, -6.9, 8.6, 20];
			for (const x of postes) t.cil(0.1, 0.15, 7.6, "#a09a92", { x, z: -3.5, n: 12 }).caja(1.7, 0.1, 0.1, "#6b5138", { x, y: 7.0, z: -3.5, ry: 0.4, mat: "madera" }).caja(1.3, 0.1, 0.1, "#6b5138", { x, y: 6.4, z: -3.5, ry: 0.4, mat: "madera" });
			for (const x of postes) for (const k of [-0.7, -0.3, 0.3, 0.7]) t.cil(0.035, 0.05, 0.13, "#dfe6ea", { x: x + k * 0.92, y: 7.1, z: -3.5 - k * 0.39, n: 8, mat: "brillo" });
			t.cable([[-6.9, 6.0, -3.5], [-6.9, 6.75, -2.6], [-6.9, 6.8, -1.2]], 0.05, "#8d9299").caja(0.34, 0.12, 0.75, "#5a5f66", { x: -6.9, y: 6.76, z: -1.0, r: 0.05 }).caja(0.26, 0.04, 0.6, "#ffe9b8", { x: -6.9, y: 6.72, z: -1.0, mat: "ventana", base: 1 });
			t.cil(0.3, 0.3, 0.75, "#9aa0a6", { x: 8.95, y: 5.4, z: -3.3 });
			for (let i = 0; i < 3; i++) for (let k = 0; k < 5; k++) {
				const y = 7.1 - k * 0.24, z = -3.5 + (k % 3 - 1) * 0.35, a = postes[i], b = postes[i + 1], c = 0.35 + r() * 0.5;
				t.cable(Array.from({ length: 7 }, (_, q) => [a + ((b - a) * q) / 6, y - 4 * c * (q / 6) * (1 - q / 6), z]), 0.017, "#1c1a20", { n: 3, tramos: 14 });
			}
		}
		this.add(t.malla({ sombra: false }));
		// Papel picado de lado a lado de la calle
		const p = new Telas(), h = new Taller(), sp = e.tipo === "torres" || e.tipo === "moderno" ? 1 : 2;
		for (let i = 0; i < sp; i++) {
			tiraPicado(p, h, [-19, 7.4 - i * 0.7, -3.4], [-2.4, 6.6 - i * 0.1, -0.9], 22, 0.7, i * 3, 0.62);
			tiraPicado(p, h, [2.4, 6.6 - i * 0.1, -0.9], [19, 7.4 - i * 0.7, -3.4], 22, 0.7, i * 3 + 5, 0.62);
		}
		// Series de focos sobre las mesas y sobre la fila: en la noche es lo más bonito de la calle
		for (const l of [-1, 1]) for (const [a, b, caida, n] of [[[l * 6.2, 4.25, 2.2], [l * 19.5, 5.9, 0.4], 0.75, 20], [[l * 6.2, 4.2, -2.4], [l * 13.5, 4.9, 4.7], 0.55, 14]]) {
			const P = (k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - caida * 4 * k * (1 - k), a[2] + (b[2] - a[2]) * k];
			h.cable(Array.from({ length: 9 }, (_, i) => P(i / 8)), 0.014, "#26242a", { n: 4, tramos: 20 });
			for (let i = 0; i < n; i++) { const [x, y, z] = P((i + 0.5) / n); h.cil(0.022, 0.028, 0.06, "#26242a", { x, y: y - 0.07, z, n: 6 }).esfera(0.062, "#ffe2a0", { x, y: y - 0.115, z, ey: 1.15, n: 8, mat: "luz", base: 1 }); }
		}
		this.add(mallaPicado(p), h.malla({ sombra: false }));
		// Los volcanes, siempre al fondo
		const v = new Taller(), roca = new THREE.Color("#5b7196"), barranca = new THREE.Color("#46597c"), nieve = new THREE.Color("#f6f8fc");
		for (const [x, al, an, q] of [[40, 25, 26, 1], [70, 21, 34, 4]]) {
			const perfil = Array.from({ length: 26 }, (_, i) => { const u = i / 25; return [an * ((1 - u) ** 1.35 * 0.93 + 0.075), al * u]; });
			perfil.push([an * 0.05, al * 0.97], [0, al * 0.955]);
			const g = new THREE.LatheGeometry(perfil.map(([a, b]) => new THREE.Vector2(a, b)), 72), pos = g.attributes.position;
			for (let i = 0; i < pos.count; i++) { // Barrancas que bajan de la punta
				const X = pos.getX(i), Y = pos.getY(i), Z = pos.getZ(i), a = Math.atan2(Z, X), u = Y / al, m = 1 + 0.05 * Math.sin(a * 13 + q + u * 5) * (1 - u * 0.4) + 0.03 * Math.sin(a * 29 + q * 3);
				pos.setXYZ(i, X * m, Y, Z * m);
			}
			g.computeVertexNormals();
			v.geo(g, "#5f7490", { x, z: -128, base: 1, pinta: (c, X, Y, Z) => {
				const a = Math.atan2(Z, X), u = Y / al, f = 0.66 + 0.07 * Math.sin(a * 13 + q) + 0.05 * Math.sin(a * 23 + q * 2);
				c.copy(roca).lerp(barranca, 0.5 + 0.5 * Math.sin(a * 13 + q + u * 5)).lerp(nieve, Math.min(1, Math.max(0, (u - f) * 16)));
			} });
		}
		this.add(v.malla({ sombra: false, recibe: false }));
	}

	animar(s) { this.mover?.(s); }
}
