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

// Tortilla doblada en U: se enrolla un disco alrededor de su línea central.
function doblada(r, radio, abre) {
	const g = new THREE.RingGeometry(0.001, r, 26, 7).rotateX(-Math.PI / 2);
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
		t.geo(alReves(fuera), masa, { base: 0.78 }).geo(doblada(0.485, 0.125, 0.3), tostada, { y: 0.022, base: 0.7 });
		for (let i = 0; i < 9; i++) t.cil(0.028 + r() * 0.02, 0.03, 0.006, "#b87428", { x: (r() < 0.5 ? -1 : 1) * 0.198, y: 0.2 + r() * 0.12, z: r.entre(-0.26, 0.26), rz: Math.PI / 2 - 0.3, n: 7, base: 1 });
		for (let i = 0; i < 44; i++) {
			const z = r.entre(-0.4, 0.4), tope = 0.31 * Math.sqrt(1 - (z / 0.5) ** 2);
			const pos = { x: r.entre(-0.13, 0.13), y: tope + r.entre(-0.07, 0.07), z, rx: r() * 3, ry: r() * 3, rz: r() * 3 };
			if (f.rizo) t.aro(0.05, 0.022, r.de(f.c), { ...pos, arco: 4.2, n: 8 });
			else t.caja(r.entre(0.07, 0.13), 0.05, 0.06, r.de(f.c), { ...pos, r: 0.015 });
		}
		if (f.queso) for (let i = 0; i < 12; i++) t.esfera(0.06, "#ffd45a", { x: (i % 2 ? 1 : -1) * r.entre(0.05, 0.2), y: r.entre(0.24, 0.36), z: r.entre(-0.3, 0.3), ey: 1.3, n: 7 });
		for (let i = 0; i < 16; i++) {
			const z = r.entre(-0.33, 0.33), y = 0.31 * Math.sqrt(1 - (z / 0.5) ** 2) + r.entre(0.05, 0.1);
			t.caja(0.035, 0.03, 0.035, i % 2 ? "#ffffff" : "#3f9a34", { x: r.entre(-0.12, 0.12), y, z, rx: r() * 3, rz: r() * 3, base: 1 });
		}
		if (f.piña) for (let i = 0; i < 4; i++) t.caja(0.12, 0.035, 0.085, "#ffd02e", { x: r.entre(-0.07, 0.07), y: 0.4, z: -0.24 + i * 0.16, rx: r.entre(-0.4, 0.4), ry: r() * 3, rz: 0.3, r: 0.012 });
	});
	return t;
}

const _platos = new Map();
export function plato(id) {
	if (!_platos.has(id)) {
		const t = new Taller();
		t.torno([[0, 0.015], [0.2, 0.015], [0.3, 0.06], [0.31, 0.055], [0.21, 0], [0, 0]], "#ff7a1a", { base: 0.9 });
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
		t.torno([[0, 0.05], [0.12, 0.06], [0.19, 0.17], [0.16, 0.17], [0.12, 0.12]], "#3f3d42", { n: 14 });
		t.cil(0.155, 0.13, 0.02, salsa, { y: 0.14, mat: "brillo", n: 14 });
		for (let i = 0; i < 3; i++) t.cil(0.03, 0.045, 0.07, "#3f3d42", { x: Math.cos(i * 2.1) * 0.1, z: Math.sin(i * 2.1) * 0.1, n: 7 });
		t.capsula(0.014, 0.16, "#b5834f", { x: 0.08, y: 0.21, rz: -0.7, n: 5 });
	});
}

export function refresco(t, color, o = {}) {
	t.en(o, () => t.cil(0.045, 0.05, 0.16, color, { mat: "brillo", n: 9 }).cil(0.018, 0.044, 0.09, color, { y: 0.16, mat: "brillo", n: 9 }).cil(0.022, 0.022, 0.02, "#f0f0f0", { y: 0.25, n: 8 }));
}
