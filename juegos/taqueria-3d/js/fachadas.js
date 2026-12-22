// Casas de lejos: una caja con la fachada pintada. Así caben cientos (el cerro, las filas del fondo) y todas traen
// puerta, ventanas, cortina y tinaco. En la noche se les prenden las ventanas, cada una por su lado.
import { THREE, azarCon, lienzo, uNoche } from "./taller.js";

const LADO = 256, COLS = 4;

// Pinta en dos hojas a la vez: la de color y la de máscara (rojo = cuánto toma el color de la casa, verde = es ventana,
// azul = número de ventana, para que no prendan todas juntas).
function hojas(semilla, pintar) {
	const T = LADO * COLS, r = azarCon(semilla);
	let mascara;
	const color = lienzo(T, T, (c) => {
		mascara = lienzo(T, T, (m) => {
			for (let i = 0; i < COLS * COLS; i++) {
				for (const x of [c, m]) { x.save(); x.beginPath(); x.rect((i % COLS) * LADO, Math.floor(i / COLS) * LADO, LADO, LADO); x.clip(); x.translate((i % COLS) * LADO, Math.floor(i / COLS) * LADO); }
				const p = (tono, x, y, w, h, tinte = 0, luz = 0) => {
					c.fillStyle = tono; c.fillRect(x, y, w, h);
					m.fillStyle = `rgb(${tinte * 255},${luz * 255},${luz ? 20 + Math.floor(r() * 220) : 0})`; m.fillRect(x, y, w, h);
				};
				pintar(i, r, p, c, m);
				for (const x of [c, m]) x.restore();
			}
		});
	});
	mascara.colorSpace = THREE.NoColorSpace;
	for (const t of [color, mascara]) t.anisotropy = 8;
	return { color, mascara };
}

const MADERAS = ["#4a2c1c", "#2f4a6a", "#6a2a22", "#2a4a38", "#3a3a42"], CORTINAS = ["#8c979c", "#5b7f8c", "#a8703c", "#76865a", "#b8bcc0"];
function muro(r, p, c, ladrillo) {
	p("#ffffff", 0, 0, LADO, LADO, 1);
	if (ladrillo) for (let y = 0; y < LADO; y += 9) for (let x = (y / 9) % 2 ? -11 : 0; x < LADO; x += 22) { const k = 200 + r() * 50; p(`rgb(${k},${k * 0.93},${k * 0.9})`, x + 1, y + 1, 20, 7, 1); }
	// Escurridos de la azotea y mugre de abajo
	for (let i = 0; i < 9; i++) { const x = r() * LADO, g = c.createLinearGradient(0, 0, 0, 60 + r() * 90); g.addColorStop(0, "#5a463850"); g.addColorStop(1, "#5a463800"); c.fillStyle = g; c.fillRect(x, 0, 4 + r() * 14, 150); }
	const g = c.createLinearGradient(0, 190, 0, LADO); g.addColorStop(0, "#40302800"); g.addColorStop(1, "#40302878"); c.fillStyle = g; c.fillRect(0, 190, LADO, 66);
}
function ventana(r, p, x, y, w, h, marco) {
	p("#00000050", x - 5, y - 3, w + 12, h + 12, 0.8);
	p(marco, x - 4, y - 4, w + 8, h + 8);
	p("#3b5468", x, y, w, h, 0, 1);
	const tela = r.de(["#e8dcc8", "#d8a0a8", "#a8c0d0", "#e0c078", "#c8d0b0"]);
	if (r() < 0.6) { p(tela, x, y, w * 0.24, h, 0, 0.75); p(tela, x + w * 0.76, y, w * 0.24, h, 0, 0.75); }
	p(marco, x + w / 2 - 1.5, y, 3, h); p(marco, x, y + h * 0.36, w, 2.5);
	p("#d8d0c4", x - 7, y + h + 4, w + 14, 5, 0.4);
	if (r() < 0.35) for (let k = 0; k <= 6; k++) p("#1c1a20", x + (w * k) / 6 - 1, y - 2, 2, h + 4);
	else if (r() < 0.45) for (let k = 0; k < 5; k++) { p("#a85a34", x + 2 + (k * w) / 5, y + h - 4, w / 6, 9); p(r.de(["#3f8a3a", "#58a04a"]), x + (k * w) / 5, y + h - 13, w / 5, 10); p(r.de(["#e4007c", "#ff8a1a", "#ffffff"]), x + 4 + (k * w) / 5, y + h - 14, 5, 5); }
}
let _popular = null, _alto = null;
const popular = () => (_popular ??= hojas(91, (i, r, p, c) => {
	if (i === 15) { // Azotea de concreto
		p("#a89e92", 0, 0, LADO, LADO, 0.15);
		for (let k = 0; k < 260; k++) p(r() < 0.5 ? "#8f867b" : "#bdb3a6", r() * LADO, r() * LADO, 3 + r() * 9, 3 + r() * 9, 0.1);
		return;
	}
	muro(r, p, c, i % 5 === 2);
	const marco = r.de(["#eef2f4", "#c4ccd0", "#4a3428", "#eef2f4"]);
	if (i > 11) { // Costados
		if (i > 12) ventana(r, p, 60 + r() * 90, 40, 44, 42, marco);
		if (i > 13) ventana(r, p, 40 + r() * 90, 156, 40, 40, marco);
		return;
	}
	p("#00000026", 0, 0, LADO, 7, 1); p("#00000030", 0, 122, LADO, 5, 1);
	if (i % 3 === 0) p("#ffffff", 0, 206, LADO, 50, 0.55), p("#00000055", 0, 206, LADO, 50, 0.7);
	// Arriba: ventanas o balcón
	if (i % 4 === 1) {
		ventana(r, p, 78, 30, 100, 82, marco);
		p("#26242a", 58, 72, 140, 4); p("#26242a", 58, 112, 140, 5);
		for (let k = 0; k <= 14; k++) p("#26242a", 58 + k * 10, 72, 2.5, 42);
	} else for (const x of i % 4 === 2 ? [34, 104, 174] : [40, 146]) ventana(r, p, x, 34, i % 4 === 2 ? 48 : 66, 62, marco);
	// Abajo: cortina de local, puerta o zaguán
	const puerta = (x, w) => { p("#00000060", x - 6, 146, w + 12, 110, 0.6); const t = r.de(MADERAS); p(t, x, 152, w, 104); for (let k = 1; k < 4; k++) p("#00000040", x + (w * k) / 4, 152, 2.5, 104); p("#e8c04a", x + w - 9, 206, 4, 6); };
	const cortina = (x, w) => { const t = r.de(CORTINAS); p(t, x, 156, w, 100); for (let y = 160; y < 256; y += 8) p("#00000038", x, y, w, 2.5); p(r.de(["#ffd21f", "#e4007c", "#1c74d8", "#e8322a", "#1f9a5a"]), x - 6, 132, w + 12, 22); for (let k = 0; k < 5; k++) p("#ffffffd0", x + 10 + k * (w / 6), 139, w / 10, 8); };
	if (i % 3 === 0) { cortina(26, 132); puerta(184, 44); }
	else if (i % 3 === 1) { puerta(36, 48); ventana(r, p, 128, 160, 78, 50, marco); }
	else { cortina(98, 128); puerta(30, 46); }
}));
// Edificios de oficinas y departamentos: puras ventanas
const alto = () => (_alto ??= hojas(37, (i, r, p, c) => {
	if (i === 15) return p("#9a9a9a", 0, 0, LADO, LADO, 0.3);
	muro(r, p, c, false);
	const n = 3 + (i % 3), m = 4 + (i % 2), w = LADO / n, h = LADO / m, a = i % 4 === 0 ? 3 : 9, tono = r.de(["#4a6070", "#3b5468", "#5a7078"]);
	for (let y = 0; y < m; y++) {
		for (let x = 0; x < n; x++) { p("#00000040", x * w + a - 3, y * h + 11, w - a * 2 + 6, h - 18, 0.8); p(tono, x * w + a, y * h + 14, w - a * 2, h - 24, 0, 1); p("#ffffff40", x * w + w / 2 - 1, y * h + 14, 2, h - 24, 0.4); }
		p("#ffffff", 0, y * h, LADO, 6, 0.7); p("#00000040", 0, y * h + 6, LADO, 4, 0.9);
		if (i % 4 === 2) p("#e8e4da", 0, y * h + h - 14, LADO, 5, 0.3);
	}
}));

const _mats = new Map();
function material(tipo) {
	if (_mats.has(tipo)) return _mats.get(tipo);
	const h = tipo === "alto" ? alto() : popular();
	const m = new THREE.MeshStandardMaterial({ map: h.color, vertexColors: true, roughness: 0.92 });
	m.onBeforeCompile = (s) => {
		Object.assign(s.uniforms, { uMascara: { value: h.mascara }, uNoche });
		s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nattribute float vida; varying float vVida;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvVida = vida;");
		s.fragmentShader = s.fragmentShader
			.replace("#include <common>", "#include <common>\nuniform sampler2D uMascara; uniform float uNoche; varying float vVida;")
			.replace("#include <color_fragment>", "vec3 mm = texture2D(uMascara, vMapUv).rgb; diffuseColor.rgb *= mix(vec3(1.0), vColor.rgb, mm.r);")
			.replace("#include <roughnessmap_fragment>", "float roughnessFactor = mix(roughness, 0.12, mm.g);")
			.replace("#include <emissivemap_fragment>", `
				float cual = fract(mm.b * 9.7 + vVida * 17.3), prende = step(cual, uNoche * 0.72 - 0.06);
				totalEmissiveRadiance += mm.g * prende * mix(vec3(1.0, 0.62, 0.26), vec3(1.0, 0.86, 0.6), fract(cual * 7.0)) * (0.7 + fract(vVida * 5.0) * 1.1) * uNoche;`);
	};
	m.customProgramCacheKey = () => "fachada";
	_mats.set(tipo, m);
	return m;
}

export class Casitas {
	constructor(tipo = "popular") {
		this.tipo = tipo;
		this.p = []; this.n = []; this.u = []; this.c = []; this.v = []; this.i = [];
		this.col = new THREE.Color();
	}

	// x, y, z: centro del frente, al ras del piso
	poner(r, x, y, z, w, h, d, color, { ry = 0, celda = Math.floor(r() * 12), pretil = true, tinaco = false, ru = 1, rv = 1 } = {}) {
		const col = this.col.set(color), vida = r(), cs = Math.cos(ry), sn = Math.sin(ry);
		const cara = (P, N, cel, k = 1, a = 1, b = 1) => {
			const q = this.p.length / 3, cx = cel % COLS, cy = Math.floor(cel / COLS);
			P.forEach(([px, py, pz], j) => {
				this.p.push(x + px * cs + pz * sn, y + py, z - px * sn + pz * cs);
				this.n.push(N[0] * cs + N[2] * sn, N[1], -N[0] * sn + N[2] * cs);
				const uu = (j === 1 || j === 2 ? a : 0) * 0.984 + 0.008, vv = (j > 1 ? b : 0) * 0.984 + 0.008;
				this.u.push((cx + uu) / COLS, 1 - (cy + 1 - vv) / COLS);
				const s = k * (j > 1 ? 1 : 0.8);
				this.c.push(col.r * s, col.g * s, col.b * s);
				this.v.push(vida);
			});
			this.i.push(q, q + 1, q + 2, q, q + 2, q + 3);
		};
		const caja = (X, Y, Z, W, H, D, f, l, t, k = 1) => {
			const a = X - W / 2, b = X + W / 2, y1 = Y + H, z0 = Z - D;
			cara([[a, Y, Z], [b, Y, Z], [b, y1, Z], [a, y1, Z]], [0, 0, 1], f, k, ru, rv);
			cara([[b, Y, Z], [b, Y, z0], [b, y1, z0], [b, y1, Z]], [1, 0, 0], l, k * 0.94);
			cara([[a, Y, z0], [a, Y, Z], [a, y1, Z], [a, y1, z0]], [-1, 0, 0], l, k * 0.94);
			cara([[a, y1, Z], [b, y1, Z], [b, y1, z0], [a, y1, z0]], [0, 1, 0], t, k);
		};
		const lado = this.tipo === "alto" ? celda : 12 + (celda % 3);
		caja(0, 0, 0, w, h, d, celda, lado, 15);
		const liso = 15, g = Math.min(0.12, w * 0.08);
		if (pretil) { // Bardita de la azotea
			const H = g * 1.9;
			caja(0, h, 0.03, w + 0.06, H, g, liso, liso, liso, 0.95);
			for (const l of [-1, 1]) caja(l * (w / 2 - g / 2 + 0.03), h, -g, g, H, d - g, liso, liso, liso, 0.95);
		}
		if (tinaco) {
			const antes = col.clone(), t = Math.min(0.34, w * 0.24), X = (r() - 0.5) * w * 0.5;
			col.set("#2a2a32");
			for (let k = 0; k < 6; k++) { // Barril de seis lados
				const A = (k / 6) * Math.PI * 2, B = ((k + 1) / 6) * Math.PI * 2, Z = -d * 0.55, p = (q, Y, R = t) => [X + Math.cos(q) * R, h + Y, Z - Math.sin(q) * R], m = (A + B) / 2;
				cara([p(A, 0.1), p(B, 0.1), p(B, t * 2.1), p(A, t * 2.1)], [Math.cos(m), 0, -Math.sin(m)], liso, 1.25);
				cara([p(A, t * 2.1), p(B, t * 2.1), p(B, t * 2.6, t * 0.35), p(A, t * 2.6, t * 0.35)], [Math.cos(m) * 0.5, 0.85, -Math.sin(m) * 0.5], liso, 1.6);
			}
			col.copy(antes);
		}
		return this;
	}

	malla() {
		const g = new THREE.BufferGeometry(), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
		g.setAttribute("position", f(this.p, 3));
		g.setAttribute("normal", f(this.n, 3));
		g.setAttribute("uv", f(this.u, 2));
		g.setAttribute("color", f(this.c, 3));
		g.setAttribute("vida", f(this.v, 1));
		g.setIndex(this.i);
		return new THREE.Mesh(g, material(this.tipo));
	}
}
