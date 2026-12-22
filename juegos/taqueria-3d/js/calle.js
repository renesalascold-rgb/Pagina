// La calle: banqueta con sus grietas, asfalto con baches y el tráfico de siempre (vocho, micro, taxi rosa, tamales).
import { THREE, Taller, mats, lienzo, azarCon, limitar } from "./taller.js";

const Z_BANQUETA = 5.2;

// Cada piso se pinta dos veces: el color y su relieve (juntas hundidas, grietas, grava)
function piso(n, semilla, pintar) {
	const r = azarCon(semilla);
	let alto;
	const color = lienzo(n, n, (c) => { alto = lienzo(n, n, (h) => pintar(c, h, r, n)); });
	alto.colorSpace = THREE.NoColorSpace;
	for (const t of [color, alto]) t.anisotropy = 8;
	return { color, alto };
}
const grieta = (c, h, r, n, tono, largo) => {
	let x = r() * n, y = r() * n;
	const p = [[x, y]];
	for (let k = 0; k < largo; k++) p.push([(x += r.entre(6, 30)), (y += r.entre(-20, 22))]);
	for (const [q, col, w] of [[c, tono, 1.4], [h, "#303030", 2.4]]) { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); p.forEach(([a, b], i) => (i ? q.lineTo(a, b) : q.moveTo(a, b))); q.stroke(); }
};
const texturaBanqueta = () => piso(1024, 21, (c, h, r, n) => {
	h.fillStyle = "#808080"; h.fillRect(0, 0, n, n);
	const L = n / 4;
	for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
		const k = Math.floor(r() * 20) - 6, x = i * L, y = j * L;
		c.fillStyle = `rgb(${203 + k},${190 + k},${172 + k})`; c.fillRect(x, y, L, L);
		const g = c.createLinearGradient(x, y, x + L, y + L); g.addColorStop(0, "#ffffff22"); g.addColorStop(1, "#5a463822"); c.fillStyle = g; c.fillRect(x, y, L, L);
		const m = 118 + r() * 20; h.fillStyle = `rgb(${m},${m},${m})`; h.fillRect(x, y, L, L);
	}
	for (let i = 0; i < 7000; i++) { const x = r() * n, y = r() * n, s = 1 + r() * 2.4, o = r() < 0.5; c.fillStyle = o ? "#7a6a5a2e" : "#fff8ea33"; c.fillRect(x, y, s, s); h.fillStyle = o ? "#6060605c" : "#a0a0a05c"; h.fillRect(x, y, s, s); }
	for (let i = 0; i < 9; i++) { const x = r() * n, y = r() * n, q = 24 + r() * 80, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, "#6a54402c"); g.addColorStop(1, "#6a544000"); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); } // Manchas
	for (let i = 0; i < 34; i++) { c.fillStyle = r() < 0.7 ? "#5a504a80" : "#f0e8e070"; c.beginPath(); c.ellipse(r() * n, r() * n, 3 + r() * 3, 2.5 + r() * 2, r() * 3, 0, 7); c.fill(); } // Chicles de años
	for (let i = 0; i <= 4; i++) for (const q of [c, h]) { q.fillStyle = q === c ? "#7a6a5cb0" : "#181818"; q.fillRect(i * L - 3, 0, 6, n); q.fillRect(0, i * L - 3, n, 6); if (q === c) { q.fillStyle = "#fff8ea40"; q.fillRect(i * L + 3, 0, 2, n); q.fillRect(0, i * L + 3, n, 2); } }
	for (let i = 0; i < 5; i++) grieta(c, h, r, n, "#6a5a4c90", 9); // Levantadas por el ahuehuete de la esquina
	for (let i = 0; i < 12; i++) { c.fillStyle = r.de(["#7a9a44", "#5f8a3a"]); const x = Math.floor(r() * 4) * L + r.entre(-4, 4), y = r() * n; for (let k = 0; k < 5; k++) c.fillRect(x + r.entre(-6, 6), y + r.entre(-8, 8), 3, 4); } // Pastito en las juntas
});
const texturaAsfalto = () => piso(1024, 8, (c, h, r, n) => {
	c.fillStyle = "#55525b"; c.fillRect(0, 0, n, n);
	h.fillStyle = "#808080"; h.fillRect(0, 0, n, n);
	for (const y of [0.22, 0.36, 0.68, 0.82]) { const g = c.createLinearGradient(0, (y - 0.06) * n, 0, (y + 0.06) * n); g.addColorStop(0, "#2c2a3200"); g.addColorStop(0.5, "#2c2a3250"); g.addColorStop(1, "#2c2a3200"); c.fillStyle = g; c.fillRect(0, (y - 0.06) * n, n, 0.12 * n); } // Rodadas
	for (let i = 0; i < 22000; i++) { const k = 58 + r() * 78, x = r() * n, y = r() * n, s = 1 + r() * 2; c.fillStyle = `rgba(${k},${k},${k + 7},0.42)`; c.fillRect(x, y, s, s); const m = r() < 0.5 ? 70 : 190; h.fillStyle = `rgba(${m},${m},${m},0.45)`; h.fillRect(x, y, s, s); }
	for (let i = 0; i < 4; i++) for (const q of [c]) { q.save(); q.translate(r() * 800 + 100, r() * 800 + 100); q.rotate(r() * 0.3); q.fillStyle = "#403d4688"; q.fillRect(-90, -50, 110 + r() * 120, 70 + r() * 50); q.strokeStyle = "#2a2830a0"; q.lineWidth = 5; q.strokeRect(-90, -50, 110 + r() * 120, 70 + r() * 50); q.restore(); } // Parches
	for (let i = 0; i < 6; i++) grieta(c, h, r, n, "#2b2930", 12);
	for (let i = 0; i < 8; i++) { const x = r() * n, y = r() * n, q = 12 + r() * 34, g = c.createRadialGradient(x, y, 0, x, y, q); g.addColorStop(0, "#1c1a2070"); g.addColorStop(1, "#1c1a2000"); c.fillStyle = g; c.fillRect(x - q, y - q, q * 2, q * 2); } // Aceite
});
const repetir = ({ color, alto }, x, y, bumpScale) => { for (const t of [color, alto]) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(x, y); } return { map: color, bumpMap: alto, bumpScale }; };

export class Calle extends THREE.Group {
	constructor() {
		super();
		const plano = (w, d, x, y, z, mat) => {
			const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat);
			m.position.set(x, y, z);
			m.receiveShadow = true;
			this.add(m);
			return m;
		};
		this.piso = new THREE.MeshStandardMaterial({ ...repetir(texturaBanqueta(), 20, 2.08, 2.2), roughness: 0.85 });
		this.asfalto = new THREE.MeshStandardMaterial({ ...repetir(texturaAsfalto(), 11, 1, 2.6), roughness: 0.92 });
		this.tierra = new THREE.MeshStandardMaterial({ color: "#b0a08c", roughness: 1 });
		plano(100, 10.4, 0, 0, 0, this.piso);
		plano(100, 9, 0, -0.16, Z_BANQUETA + 4.5, this.asfalto);
		plano(420, 200, 0, -0.03, -105.2, this.tierra);
		plano(100, 26, 0, -0.03, 27.2, this.tierra);
		plano(100, 10.4, 0, 0, Z_BANQUETA + 14.3, this.piso); // La banqueta de enfrente (se ve con el celular parado)
		const t = new Taller("muro");
		for (let i = 0; i < 34; i++) t.caja(2.9, 0.18, 0.24, i % 2 ? "#ffc917" : "#d8d0c4", { x: -49 + i * 3, y: -0.17, z: Z_BANQUETA + 0.02, r: 0.03, base: 0.9 });
		for (let i = 0; i < 22; i++) t.caja(1.7, 0.012, 0.13, "#f2ecd8", { x: -46 + i * 4.4, y: -0.158, z: Z_BANQUETA + 4.4, base: 1 });
		t.caja(100, 0.2, 0.24, "#d8d0c4", { y: -0.17, z: Z_BANQUETA + 9 });
		for (let i = 0; i < 9; i++) t.caja(2.6, 0.012, 0.52, "#f2ecd8", { x: -13.2, y: -0.158, z: Z_BANQUETA + 0.75 + i * 0.95, base: 1 }); // Paso de cebra
		for (const x of [-15.2, -11.2]) t.cil(0.035, 0.035, 2.5, "#c9ced2", { x, z: 4.85, n: 7, mat: "metal" }).caja(0.52, 0.52, 0.03, "#1c5fae", { x, y: 2.2, z: 4.87, r: 0.012, mat: "brillo", base: 1 }).silueta([[-0.17, 0], [0, 0.3], [0.17, 0]], 0.02, "#ffffff", { x, y: 2.31, z: 4.89, bisel: 0.002, base: 1 });
		// Baches, coladera y un bote señalando el hoyo (con su rama, como debe ser)
		const r = azarCon(19);
		for (const [x, z, q] of [[-7.5, 8.1, 0.75], [5.2, 11.6, 0.9], [14, 7.8, 0.6], [-16, 11.2, 0.8]]) t.cil(q, q * 1.1, 0.01, "#38353d", { x, y: -0.156, z, ez: 0.62, n: 9 }).cil(q * 0.7, q * 0.8, 0.012, "#2c2a32", { x: x + 0.06, y: -0.154, z, ez: 0.55, n: 8 });
		for (let i = 0; i < 4; i++) t.caja(0.6, 0.014, 0.05, "#3c3942", { x: 2.4, y: -0.146, z: 7.42 + i * 0.12, mat: "metal", base: 1 });
		t.cil(0.42, 0.42, 0.015, "#7b7780", { x: 2.4, y: -0.156, z: 7.6, n: 24, mat: "metal" }).aro(0.33, 0.02, "#4b4850", { x: 2.4, y: -0.14, z: 7.6, rx: Math.PI / 2 });
		t.en({ x: 5.2, y: -0.15, z: 11.5 }, () => { t.cil(0.26, 0.2, 0.55, "#1c74d8", { mat: "brillo" }); for (let i = 0; i < 5; i++) t.cil(0.012, 0.025, 1.1, "#6b5138", { y: 0.3, rx: r.entre(-0.3, 0.3), rz: r.entre(-0.3, 0.3), n: 4 }).esfera(0.16, "#5aa84a", { x: r.entre(-0.25, 0.25), y: 1.3 + r() * 0.2, z: r.entre(-0.2, 0.2), n: 6 }); });
		// Jardineras de enfrente
		for (const [x, c, flor] of [[-13, "#d2603a", "#e4007c"], [-6.4, "#1f8a8a", "#ffc917"], [0.4, "#d2603a", "#ff7a1a"], [7.2, "#1f8a8a", "#e4007c"], [14, "#d2603a", "#ffc917"]]) t.en({ x, z: Z_BANQUETA + 10.7 }, () => {
			t.caja(2.3, 0.42, 0.72, c, { r: 0.06 }).caja(2.12, 0.02, 0.56, "#4a342a", { y: 0.42 });
			for (let i = 0; i < 7; i++) t.bulto(0.27, i % 2 ? "#3f8f3a" : "#5aa84a", { x: -0.9 + i * 0.3, y: 0.52 + (i % 3) * 0.05, z: r.entre(-0.1, 0.1), n: 8, mat: "hoja" });
			for (let i = 0; i < 16; i++) t.esfera(0.06, flor, { x: r.entre(-1, 1), y: r.entre(0.66, 0.84), z: r.entre(-0.22, 0.26), ey: 0.7, n: 6, base: 1 });
		});
		// Bote de basura, bolardos y registro
		t.en({ x: 10.9, z: -3.9 }, () => t.cil(0.3, 0.25, 0.8, "#1f7a50", { n: 12 }).cil(0.32, 0.32, 0.07, "#145a38", { y: 0.8, n: 12 }));
		for (const x of [-18, -16.5, 16.5, 18]) t.cil(0.1, 0.12, 0.75, "#26262c", { x, z: 4.8, n: 10 }).cil(0.105, 0.105, 0.09, "#ffc917", { x, y: 0.55, z: 4.8, n: 10 });
		this.add(t.malla({ sombra: true }));
		// Charcos: solo cuando llueve
		this.agua = new THREE.MeshStandardMaterial({ color: "#8fa4b4", roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0, depthWrite: false });
		this.charcos = new THREE.Group();
		for (let i = 0; i < 16; i++) {
			const g = new THREE.CircleGeometry(r.entre(0.5, 1.4), 18).rotateX(-Math.PI / 2), z = r.entre(2.2, 12.5);
			const m = new THREE.Mesh(g, this.agua);
			m.position.set(r.entre(-17, 17), z < Z_BANQUETA ? 0.008 : -0.146, z);
			m.scale.z = r.entre(0.3, 0.55);
			this.charcos.add(m);
		}
		this.add(this.charcos);
		this.coches = [];
		this.espera = 1;
	}

	aligerar(si) {
		for (const m of [this.piso, this.asfalto]) {
			m.userData.relieve ??= m.bumpMap;
			m.bumpMap = si ? null : m.userData.relieve;
			m.needsUpdate = true;
		}
	}

	mojar(k) {
		this.piso.roughness = 0.85 - k * 0.45;
		this.asfalto.roughness = 0.92 - k * 0.6;
		this.piso.color.setScalar(1 - k * 0.32);
		this.asfalto.color.setScalar(1 - k * 0.35);
		this.agua.opacity = k * 0.75;
		this.charcos.visible = k > 0.02;
	}

	// parado: hoy hay marcha y nadie avanza.
	animar(dt, { noche, parado, estilo }) {
		this.espera -= dt * (parado ? 2 : 1);
		if (this.espera <= 0 && this.coches.length < (parado ? 9 : 4)) {
			const dir = Math.random() < 0.55 ? 1 : -1, detras = this.coches.filter((c) => c.dir === dir).at(-1);
			if (!detras || Math.abs(detras.x - dir * -26) > 8) {
				const c = coche(estilo);
				Object.assign(c, { dir, x: dir * -26, z: dir > 0 ? 7.6 : 11.4, v: 0, tope: c.lento ? 2.2 : 4.5 + Math.random() * 2.5 });
				c.g.rotation.y = dir > 0 ? 0 : Math.PI;
				this.add(c.g);
				this.coches.push(c);
			}
			this.espera = parado ? 0.5 : 2.5 + Math.random() * 6;
		}
		for (const c of this.coches) {
			let meta = c.tope;
			for (const o of this.coches) if (o !== c && o.dir === c.dir && (o.x - c.x) * c.dir > 0) meta = Math.min(meta, Math.max(0, ((o.x - c.x) * c.dir - (o.largo + c.largo) / 2 - 1.1) * 1.4));
			if (parado) meta = Math.min(meta, Math.max(0, Math.sin(performance.now() / 2600 + c.largo * 9)) * 0.9 + (Math.abs(c.x) > 15 ? 2 : 0));
			c.v += limitar(meta - c.v, -9 * dt, 3.5 * dt);
			c.x += c.v * c.dir * dt;
			c.g.position.set(c.x, -0.16 + Math.abs(Math.sin(c.x * 2.1)) * 0.012, c.z);
			for (const r of c.ruedas) r.rotation.z -= (c.v * dt) / c.radio;
			c.faros.visible = noche > 0.35;
		}
		this.coches = this.coches.filter((c) => {
			if (Math.abs(c.x) < 27) return true;
			c.g.removeFromParent(); // Las piezas son compartidas entre coches: no se tiran
			return false;
		});
	}

	vaciar() {
		for (const c of this.coches) c.g.removeFromParent();
		this.coches = [];
		this.espera = 0.5;
	}
}

// ---------------------------------------------------------------- vehículos (miran hacia +x)

const _cache = new Map();
function molde(clave, armar) {
	if (!_cache.has(clave)) {
		const t = new Taller();
		armar(t);
		const g = t.malla();
		g.traverse((o) => o.geometry && (o.geometry.compartida = true));
		_cache.set(clave, g);
	}
	return _cache.get(clave).clone();
}
const rueda = (r, tapa = "#d5dade") => molde(`r${r}${tapa}`, (t) => t.cil(r, r, 0.22, "#2c2a30", { rx: Math.PI / 2, z: -0.11, n: 24, base: 0.9 }).cil(r * 0.55, r * 0.55, 0.24, tapa, { rx: Math.PI / 2, z: -0.12, n: 12, mat: "metal" }).caja(r * 0.9, 0.05, 0.25, "#8d9299", { y: -0.025 }));
let _haz = null;
function haz() {
	const g = molde("faros", (t) => t.esfera(0.13, "#fff2c0", { z: 0.52, mat: "luz", n: 8, base: 1 }).esfera(0.13, "#fff2c0", { z: -0.52, mat: "luz", n: 8, base: 1 }));
	if (!_haz) { // La luz que echan sobre el pavimento
		const c = new THREE.PlaneGeometry(6.4, 3.4).rotateX(-Math.PI / 2).translate(3.3, 0, 0);
		c.compartida = true;
		_haz = new THREE.Mesh(c, new THREE.MeshBasicMaterial({ color: "#ffdf9a", transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.34, map: lienzo(128, 64, (x) => {
			const d = x.createImageData(128, 64); // Dos conos con la orilla difuminada
			for (let j = 0; j < 64; j++) for (let i = 0; i < 128; i++) {
				const u = i / 127, brillo = [21, 43].reduce((s, y) => s + Math.exp(-(((j - y) / (3 + u * 13)) ** 2)), 0) * (1 - u) ** 1.5 * Math.min(1, u * 14) * Math.min(1, j / 9, (63 - j) / 9);
				d.data.set([255, 255, 255, Math.min(255, brillo * 235)], (j * 128 + i) * 4);
			}
			x.putImageData(d, 0, 0);
		}) }));
	}
	const luz = _haz.clone();
	g.add(luz);
	g.piso = luz;
	return g;
}

const MODELOS = {
	vocho(color, techo) {
		return { largo: 3.9, radio: 0.32, ejes: [-1.2, 1.2], ancho: 0.72, faro: [1.78, 0.68], cuerpo: molde(`vocho${color}${techo}`, (t) => {
			t.silueta([[-1.85, 0.32], [-1.95, 0.75, -1.45, 1.0], [-1.05, 1.52, -0.25, 1.5], [0.45, 1.5, 0.68, 1.02], [1.4, 1.02, 1.8, 0.62], [1.9, 0.32]], 1.12, color, { mat: "brillo", bisel: 0.14, n: 10, base: 0.7 });
			if (techo) t.silueta([[-1.15, 1.18], [-0.85, 1.5, -0.25, 1.51], [0.4, 1.51, 0.62, 1.12]], 1.14, techo, { mat: "brillo", bisel: 0.14, n: 10, base: 0.95 });
			t.silueta([[-0.95, 1.04], [-0.75, 1.38, -0.3, 1.38], [-0.24, 1.38], [-0.24, 1.04]], 1.18, "#3a5262", { mat: "brillo", bisel: 0.12 }).silueta([[-0.12, 1.04], [-0.12, 1.38], [0.3, 1.38, 0.46, 1.04]], 1.18, "#3a5262", { mat: "brillo", bisel: 0.12 });
			for (const x of [-1.2, 1.2]) for (const l of [-1, 1]) t.cupula(0.47, color, { x, y: 0.36, z: l * 0.62, ez: 0.62, mat: "brillo", base: 0.6 });
			t.caja(0.14, 0.12, 1.5, "#d5dade", { x: 1.98, y: 0.34, r: 0.05, mat: "metal" }).caja(0.14, 0.12, 1.5, "#d5dade", { x: -1.98, y: 0.34, r: 0.05, mat: "metal" }).caja(0.03, 0.12, 0.34, "#ffffff", { x: 2.06, y: 0.33 });
			for (const l of [-1, 1]) t.esfera(0.12, "#f8f4e0", { x: 1.74, y: 0.7, z: l * 0.52, mat: "brillo", n: 10 }).esfera(0.07, "#d3281f", { x: -1.86, y: 0.7, z: l * 0.52, mat: "brillo", n: 8 });
		}) };
	},
	sedan(color, techo, taxi) {
		return { largo: 4.3, radio: 0.33, ejes: [-1.35, 1.35], ancho: 0.78, faro: [2.1, 0.66], cuerpo: molde(`sedan${color}${techo}${taxi}`, (t) => {
			t.silueta([[-2.1, 0.32], [-2.15, 0.85, -1.9, 0.92], [2.0, 0.84, 2.15, 0.7], [2.15, 0.32]], 1.5, color, { mat: "brillo", bisel: 0.08, base: 0.7 });
			t.silueta([[-1.5, 0.9], [-1.0, 1.42, -0.7, 1.44], [0.4, 1.44, 0.6, 1.4], [1.15, 0.88]], 1.3, techo ?? color, { mat: "brillo", bisel: 0.08, base: 0.85 });
			t.silueta([[-1.22, 0.93], [-0.85, 1.32], [-0.22, 1.33], [-0.22, 0.93]], 1.36, "#35495a", { mat: "brillo", bisel: 0.07 }).silueta([[-0.1, 0.93], [-0.1, 1.33], [0.5, 1.32], [0.88, 0.93]], 1.36, "#35495a", { mat: "brillo", bisel: 0.07 });
			t.caja(0.12, 0.16, 1.6, "#4a4a52", { x: 2.16, y: 0.32, r: 0.05 }).caja(0.12, 0.16, 1.6, "#4a4a52", { x: -2.16, y: 0.32, r: 0.05 });
			for (const l of [-1, 1]) t.caja(0.06, 0.14, 0.34, "#f8f4e0", { x: 2.13, y: 0.6, z: l * 0.5, mat: "brillo", r: 0.02 }).caja(0.06, 0.14, 0.3, "#d3281f", { x: -2.12, y: 0.64, z: l * 0.52, mat: "brillo", r: 0.02 });
			if (taxi) t.caja(0.26, 0.17, 0.62, "#fff4dc", { x: -0.15, y: 1.46, r: 0.04, mat: "luz", base: 0.8 }).caja(3.2, 0.1, 1.68, "#ffffff", { x: 0, y: 0.56, base: 1 });
		}) };
	},
	micro(c1, c2) {
		return { largo: 6.4, radio: 0.42, ejes: [-1.95, 2.1], ancho: 1.02, faro: [3.18, 0.78], lento: false, cuerpo: molde(`micro${c1}`, (t) => {
			t.caja(6.2, 1.35, 2.1, c1, { y: 0.42, r: 0.16, mat: "brillo", base: 0.72 }).caja(6.1, 1.25, 2.06, c2, { y: 1.42, r: 0.2, mat: "brillo", base: 0.95 });
			t.caja(6.24, 0.12, 2.13, "#ffffff", { y: 1.3 });
			for (let i = 0; i < 5; i++) for (const l of [-1, 1]) t.caja(0.9, 0.66, 0.04, "#2f4454", { x: -2.45 + i * 1.02, y: 1.58, z: l * 1.03, r: 0.02, mat: "brillo" });
			t.caja(0.04, 0.86, 1.72, "#2f4454", { x: 3.08, y: 1.42, r: 0.02, mat: "brillo" }).caja(0.04, 0.24, 1.3, "#ffc917", { x: 3.09, y: 2.32, mat: "luz", base: 0.8 });
			t.caja(0.14, 0.22, 2.0, "#4a4a52", { x: 3.12, y: 0.4, r: 0.05 }).caja(0.14, 0.22, 2.0, "#4a4a52", { x: -3.12, y: 0.4, r: 0.05 });
			for (const l of [-1, 1]) t.esfera(0.14, "#f8f4e0", { x: 3.08, y: 0.84, z: l * 0.72, mat: "brillo", n: 10 });
			t.caja(1.6, 0.2, 1.2, "#e8e4da", { x: -0.6, y: 2.66, r: 0.05 });
		}) };
	},
	triciclo() { // Tamales oaxaqueños
		return { largo: 2.6, radio: 0.36, ejes: [-0.95, 0.78], ancho: 0.5, faro: null, lento: true, cuerpo: molde("triciclo", (t) => {
			t.caja(1.25, 0.62, 1.05, "#1c74d8", { x: 0.75, y: 0.42, r: 0.05, mat: "brillo" }).caja(1.3, 0.08, 1.1, "#ffc917", { x: 0.75, y: 1.02 });
			t.cil(0.26, 0.26, 0.62, "#cfd5da", { x: 0.55, y: 1.1, mat: "metal" }).cil(0.29, 0.29, 0.06, "#b9bec4", { x: 0.55, y: 1.7, mat: "metal" }).cil(0.2, 0.2, 0.42, "#cfd5da", { x: 1.08, y: 1.1, mat: "metal" });
			t.cable([[0.2, 0.6, 0], [-0.4, 0.55, 0], [-0.95, 0.36, 0]], 0.035, "#e8322a").cable([[-0.4, 0.55, 0], [-0.5, 1.0, 0]], 0.03, "#e8322a").caja(0.3, 0.07, 0.18, "#26262c", { x: -0.52, y: 1.0, r: 0.03 });
			t.capsula(0.17, 0.42, "#f4f1ea", { x: -0.42, y: 1.42, rz: -0.2 }).esfera(0.17, "#b9794a", { x: -0.3, y: 1.92 }).cil(0.3, 0.3, 0.03, "#e8c878", { x: -0.3, y: 2.02 }).cupula(0.16, "#e8c878", { x: -0.3, y: 2.03 });
			t.capsula(0.055, 0.5, "#b9794a", { x: -0.12, y: 1.42, z: 0.2, rz: 1.15 }).capsula(0.055, 0.5, "#b9794a", { x: -0.12, y: 1.42, z: -0.2, rz: 1.15 }).capsula(0.075, 0.42, "#2f4f7a", { x: -0.38, y: 0.86, z: 0.12, rz: 0.4 }).capsula(0.075, 0.42, "#2f4f7a", { x: -0.32, y: 0.8, z: -0.12, rz: 0.1 });
			for (const l of [-1, 1]) t.cil(0.03, 0.03, 1.4, "#c9ced2", { x: 0.75 + l * 0.5, y: 1.0, z: -0.45, n: 5 });
			t.cil(0, 0.95, 0.42, "#e4007c", { x: 0.75, y: 2.35, n: 8 });
		}) };
	},
	fierro() { // Se compran colchones, tambores, refrigeradores…
		return { largo: 4.9, radio: 0.36, ejes: [-1.5, 1.55], ancho: 0.82, faro: [2.4, 0.74], lento: true, cuerpo: molde("fierro", (t) => {
			t.silueta([[0.35, 0.4], [0.35, 1.7, 0.6, 1.75], [1.15, 1.75, 1.45, 1.1], [2.3, 1.02, 2.4, 0.9], [2.42, 0.4]], 1.6, "#f4f1ea", { mat: "brillo", bisel: 0.07, base: 0.65 });
			t.silueta([[0.55, 1.15], [0.6, 1.62], [1.05, 1.62], [1.3, 1.15]], 1.66, "#35495a", { mat: "brillo", bisel: 0.07 });
			t.caja(2.7, 0.14, 1.65, "#8a3a2a", { x: -1.05, y: 0.62 }).caja(2.7, 0.5, 0.07, "#8a3a2a", { x: -1.05, y: 0.74, z: 0.8 }).caja(2.7, 0.5, 0.07, "#8a3a2a", { x: -1.05, y: 0.74, z: -0.8 });
			t.caja(1.9, 0.24, 1.4, "#cfe0f0", { x: -1.2, y: 1.2, rz: 0.12, r: 0.08 }).caja(0.7, 1.35, 0.7, "#f7f7f2", { x: -0.35, y: 0.8, rz: 0.08, r: 0.05, mat: "brillo" }).caja(0.7, 0.65, 0.6, "#e8e4da", { x: -1.9, y: 0.8, r: 0.05, mat: "brillo" }).cil(0.24, 0.24, 0.03, "#5a5f66", { x: -1.9, y: 1.1, z: 0.31, rx: Math.PI / 2 });
			t.cil(0.24, 0.07, 0.4, "#c9ced2", { x: 0.95, y: 1.95, rz: -Math.PI / 2, mat: "metal" });
			t.caja(0.12, 0.18, 1.6, "#4a4a52", { x: 2.44, y: 0.4, r: 0.05 });
			for (const l of [-1, 1]) t.esfera(0.12, "#f8f4e0", { x: 2.4, y: 0.76, z: l * 0.55, mat: "brillo", n: 8 });
		}) };
	},
};
const DE = (l) => l[Math.floor(Math.random() * l.length)];
function coche(estilo) {
	const x = Math.random();
	let m;
	if (estilo?.tipo === "torres" || estilo?.tipo === "moderno") m = x < 0.6 ? MODELOS.sedan(DE(["#1c1a20", "#c9ced2", "#7a1a22", "#1c3a6a"])) : x < 0.85 ? MODELOS.sedan("#e4007c", "#ffffff", true) : MODELOS.vocho(DE(["#7ac0b0", "#d3281f"]));
	else if (x < 0.26) m = MODELOS.vocho(...DE([["#1f7a40", "#ffffff"], ["#7ac0b0"], ["#e8b84a"], ["#d3281f"], ["#5aa0d8"]]));
	else if (x < 0.48) m = MODELOS.sedan("#e4007c", "#ffffff", true);
	else if (x < 0.64) m = MODELOS.sedan(DE(["#8a1f2a", "#3a5a8a", "#c9ced2", "#4a6a4a"]));
	else if (x < 0.72) m = MODELOS.micro("#1f7a50", "#e8e4da");
	else if (x < 0.9) m = MODELOS.triciclo();
	else m = MODELOS.fierro();
	const g = new THREE.Group(), ruedas = [], faros = haz();
	g.add(m.cuerpo);
	for (const e of m.ejes) for (const l of [-1, 1]) {
		if (m.lento && !m.faro && e < 0 && l > 0) continue; // El triciclo lleva una sola atrás
		const r = rueda(m.radio);
		r.position.set(e, m.radio, m.lento && !m.faro && e < 0 ? 0 : l * m.ancho);
		g.add(r);
		ruedas.push(r);
	}
	faros.piso.position.y = 0.02 - (m.faro?.[1] ?? 0);
	if (m.faro) faros.position.set(m.faro[0] + 0.04, m.faro[1], 0);
	else faros.scale.setScalar(0);
	g.add(faros);
	return { g, ruedas, faros, largo: m.largo, radio: m.radio, lento: m.lento };
}
