// Los tacos y lo que va en el mostrador. También se usan como íconos en los menús.
import { THREE, Taller, azarCon } from "./taller.js";

const RELLENO = {
	pastor: { c: ["#c8401c", "#e0601f", "#a8300f"], piña: true },
	suadero: { c: ["#a8683c", "#c08452", "#8a5230"] },
	bistec: { c: ["#6b3a24", "#84492c", "#532a18"] },
	campechano: { c: ["#6b3a24", "#c23a1c", "#a8683c"], chicharron: true },
	tripa: { c: ["#d99a4a", "#c07c30", "#e8b76a"], rizo: true },
	gringa: { c: ["#c8401c", "#e0601f"], queso: true, harina: true },
};

// Tortilla recién salida del comal: orilla chueca, burbujas y sus manchitas tostadas
let _tortilla = null;
export function tortilla() {
	if (_tortilla) return _tortilla;
	const g = new THREE.CylinderGeometry(0.155, 0.15, 0.016, 28, 1).translate(0, 0.008, 0), tapa = new THREE.RingGeometry(0.001, 0.155, 28, 6).rotateX(-Math.PI / 2).translate(0, 0.0165, 0);
	g.deleteAttribute("uv"); tapa.deleteAttribute("uv");
	_tortilla = THREE.mergeGeometries([g, tapa]);
	const p = _tortilla.attributes.position;
	for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), a = Math.atan2(z, x), k = 1 + 0.018 * Math.sin(a * 3 + 1) + 0.012 * Math.sin(a * 7); p.setXYZ(i, x * k, p.getY(i) + (p.getY(i) > 0.01 ? 0.004 * Math.sin(x * 60) * Math.sin(z * 55) : 0), z * k); }
	_tortilla.computeVertexNormals();
	return _tortilla;
}
const TOSTADO = new THREE.Color("#a8621f");
export function tuesta(c, x, y, z) {
	const k = Math.sin(x * 31 + z * 9 + 1) * Math.sin(z * 37 - x * 13) + 0.5 * Math.sin(x * 83 + y * 40) * Math.sin(z * 71 + 2);
	if (k > 0.45) c.lerp(TOSTADO, Math.min(0.7, (k - 0.45) * 1.6));
}

// Tortilla doblada en U: se enrolla un disco alrededor de su línea central.
function doblada(r, radio, abre) {
	const g = new THREE.RingGeometry(0.001, r, 34, 9).rotateX(-Math.PI / 2);
	const p = g.attributes.position;
	for (let i = 0; i < p.count; i++) {
		const x = p.getX(i), s = Math.abs(x), l = Math.sign(x), cuarto = (radio * Math.PI) / 2;
		if (s < cuarto) p.setXY(i, l * Math.sin(s / radio) * radio, radio - Math.cos(s / radio) * radio);
		else p.setXY(i, l * (radio + (s - cuarto) * abre), radio + (s - cuarto) * 0.95);
	}
	g.computeVertexNormals();
	return g;
}
function alReves(g) {
	const h = g.clone();
	const a = h.index.array;
	for (let i = 0; i < a.length; i += 3) [a[i], a[i + 1]] = [a[i + 1], a[i]];
	h.computeVertexNormals();
	return h;
}

export function ponerTaco(t, id, o = {}) {
	const f = RELLENO[id], r = azarCon(id.length * 97 + (o.semilla ?? 3));
	t.en(o, () => {
		const masa = f.harina ? "#f6e6c4" : "#f0c262", tostada = f.harina ? "#dfbd86" : "#d99b3c";
		const fuera = doblada(0.5, 0.15, 0.3);
		// Una cara por fuera y otra por dentro, para que tenga grosor
		t.geo(alReves(fuera), masa, { base: 0.78, mat: "masa", pinta: (c, x, y, z) => { tuesta(c, z * 0.34, x * 0.3, y * 0.34 + (x > 0 ? 0.3 : 0)); c.multiplyScalar(0.8 + Math.min(0.2, y * 0.5)); } }).geo(doblada(0.485, 0.125, 0.3), tostada, { y: 0.022, base: 0.7, mat: "masa" });
		for (let i = 0; i < 60; i++) {
			const z = r.entre(-0.41, 0.41), tope = 0.31 * Math.sqrt(1 - (z / 0.5) ** 2);
			const pos = { x: r.entre(-0.13, 0.13), y: tope + r.entre(-0.08, 0.075), z, rx: r.entre(-0.6, 0.6), ry: r() * 3, rz: r.entre(-0.7, 0.7), mat: "jugoso" };
			if (f.rizo) t.aro(0.05, 0.022, r.de(f.c), { ...pos, arco: 4.2, n: 9 });
			else t.trozo(r.entre(0.09, 0.17), r.entre(0.035, 0.06), r.entre(0.055, 0.085), r.de(f.c), { ...pos, base: 0.7 });
		}
		if (f.queso) for (let i = 0; i < 12; i++) t.esfera(0.06, "#ffd45a", { x: (i % 2 ? 1 : -1) * r.entre(0.05, 0.2), y: r.entre(0.24, 0.36), z: r.entre(-0.3, 0.3), ey: 1.3, n: 9, mat: "brillo" });
		for (let i = 0; i < 30; i++) { // Cebolla en cubitos y hojas de cilantro
			const z = r.entre(-0.34, 0.34), y = 0.31 * Math.sqrt(1 - (z / 0.5) ** 2) + r.entre(0.055, 0.105), pos = { x: r.entre(-0.12, 0.12), y, z, rx: r() * 3, ry: r() * 3, rz: r() * 3, base: 1 };
			if (i % 2) t.caja(0.036, 0.022, 0.036, i % 6 === 1 ? "#f3e4f4" : "#ffffff", { ...pos, mat: "brillo" });
			else t.bulto(0.03, r.de(["#3f9a34", "#5cb83e", "#2c7a2a"]), { ...pos, ey: 0.28, n: 6, mat: "hoja", chipote: 0.4 });
		}
		if (f.piña) for (let i = 0; i < 4; i++) t.caja(0.12, 0.035, 0.085, i % 2 ? "#ffd02e" : "#ffbf1a", { mat: "brillo", x: r.entre(-0.07, 0.07), y: 0.4, z: -0.24 + i * 0.16, rx: r.entre(-0.4, 0.4), ry: r() * 3, rz: 0.3, r: 0.012 });
	});
	return t;
}

const _platos = new Map();
export function plato(id) {
	if (!_platos.has(id)) {
		const t = new Taller();
		t.torno([[0, 0.015], [0.2, 0.015], [0.3, 0.06], [0.31, 0.055], [0.21, 0], [0, 0]], "#ff7a1a", { base: 0.9, mat: "brillo", n: 24 });
		t.en({ x: 0.02, y: 0.045, z: 0.2, ry: 0.4 }, () => t.silueta([[-0.06, 0], [-0.05, 0.06, 0, 0.062], [0.05, 0.06, 0.06, 0]], 0.05, "#a8d83a", { rx: -0.5, bisel: 0.01, mat: "brillo" })); // Limón
		for (const [x, s] of [[-0.12, 1], [0.12, 2]]) ponerTaco(t, id, { x, y: 0.03, e: 0.42, semilla: s });
		const g = t.malla({ sombra: false });
		g.traverse((o) => { if (o.geometry) o.geometry.compartida = true; });
		_platos.set(id, g);
	}
	return _platos.get(id).clone();
}

export function vitrolero(t, color, fruta, o = {}) {
	t.en(o, () => {
		t.cil(0.17, 0.155, 0.36, color, { y: 0.03, mat: "brillo", base: 0.75, n: 18 });
		for (let i = 0; i < 5; i++) t.esfera(0.035, fruta, { x: Math.cos(i * 2.2) * 0.1, y: 0.39, z: Math.sin(i * 2.2) * 0.1, n: 7 });
		t.torno([[0.16, 0], [0.19, 0.04], [0.19, 0.42], [0.15, 0.5], [0.155, 0.53]], "#eaf6fa", { mat: "vidrio", base: 1 });
		t.cil(0.165, 0.165, 0.045, "#d23a2c", { y: 0.52, mat: "brillo" });
		t.capsula(0.012, 0.4, "#c9ced4", { x: 0.05, y: 0.62, rz: -0.25, mat: "metal", n: 5 });
	});
}

export function molcajete(t, salsa, o = {}) {
	t.en(o, () => {
		t.torno([[0, 0.05], [0.12, 0.06], [0.19, 0.17], [0.16, 0.17], [0.12, 0.12]], "#4a464c", { n: 18, mat: "muro" });
		t.cil(0.155, 0.13, 0.02, salsa, { y: 0.14, mat: "jugoso", n: 18 });
		for (let i = 0; i < 7; i++) t.esfera(0.012, i % 2 ? "#ffe9b0" : "#4aa832", { x: Math.cos(i * 2.4) * (0.03 + i * 0.014), y: 0.162, z: Math.sin(i * 2.4) * (0.03 + i * 0.014), ey: 0.5, n: 5, base: 1 });
		for (let i = 0; i < 3; i++) t.cil(0.03, 0.045, 0.07, "#3f3d42", { x: Math.cos(i * 2.1) * 0.1, z: Math.sin(i * 2.1) * 0.1, n: 7 });
		t.capsula(0.014, 0.16, "#b5834f", { x: 0.08, y: 0.21, rz: -0.7, n: 5 });
	});
}

export function refresco(t, color, o = {}) {
	t.en(o, () => t.cil(0.045, 0.05, 0.16, color, { mat: "brillo", n: 9 }).cil(0.018, 0.044, 0.09, color, { y: 0.16, mat: "brillo", n: 9 }).cil(0.022, 0.022, 0.02, "#f0f0f0", { y: 0.25, n: 8 }));
}
