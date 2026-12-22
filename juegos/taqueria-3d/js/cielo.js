// El cielo y la luz. El reloj del día manda: a la 1 pega el sol, a las 6 atardece y a las 10 ya es de noche.
import { THREE, mats, azarCon, uTiempo, uOrilla, uNoche, mezclar } from "./taller.js";

// hora 0 = 1 pm, 1 = 10 pm
const HORAS = [
	{ h: 0.0, alto: "#1f7fd6", medio: "#7cc4ee", bajo: "#e2f1ea", nube: "#ffffff", sol: "#fff2da", fuerza: 3.0, pos: [-10, 16, 13], cielo: "#bfe0ff", piso: "#b58f72", amb: 1.2, noche: 0, vidrio: "#7fb0cc" },
	{ h: 0.36, alto: "#2f7cc8", medio: "#8cc4ea", bajo: "#ffeac0", nube: "#fff3dc", sol: "#ffdfae", fuerza: 3.0, pos: [-14, 11.5, 13], cielo: "#cfe2fa", piso: "#b8947a", amb: 1.18, noche: 0.05, vidrio: "#b4b8ac" },
	{ h: 0.58, alto: "#4b4596", medio: "#ee7f62", bajo: "#ffbe55", nube: "#ff9a76", sol: "#ffb068", fuerza: 2.7, pos: [-18, 7.2, 12], cielo: "#c9b4dc", piso: "#a8705e", amb: 1.15, noche: 0.42, vidrio: "#ffb060" },
	{ h: 0.74, alto: "#23246a", medio: "#97407f", bajo: "#ff6f52", nube: "#c6527f", sol: "#ff8a78", fuerza: 1.5, pos: [-17, 7, 11], cielo: "#8b7acb", piso: "#6a4460", amb: 1.0, noche: 0.8, vidrio: "#ffc270" },
	{ h: 1.0, alto: "#080d30", medio: "#1f2258", bajo: "#55387a", nube: "#38336e", sol: "#8fabff", fuerza: 1.05, pos: [-10, 15, 12], cielo: "#5b6cc4", piso: "#3a2f50", amb: 0.92, noche: 1, vidrio: "#ffcd80" },
];
const COLOR = ["alto", "medio", "bajo", "nube", "sol", "cielo", "piso", "vidrio"];
for (const k of HORAS) for (const n of COLOR) k[n] = new THREE.Color(k[n]);

export class Cielo {
	constructor(escena) {
		this.escena = escena;
		this.ahora = { pos: new THREE.Vector3() };
		for (const n of COLOR) this.ahora[n] = new THREE.Color();
		this.u = { alto: { value: this.ahora.alto }, medio: { value: this.ahora.medio }, bajo: { value: this.ahora.bajo }, nube: { value: this.ahora.nube }, noche: { value: 0 }, lluvia: { value: 0 }, uTiempo };
		this.domo = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), new THREE.ShaderMaterial({
			side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.u,
			vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
			fragmentShader: `varying vec3 d; uniform vec3 alto, medio, bajo, nube; uniform float noche, lluvia, uTiempo;
				float az(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
				float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(az(i), az(i+vec2(1,0)), f.x), mix(az(i+vec2(0,1)), az(i+vec2(1,1)), f.x), f.y); }
				float nubes(vec2 p){ float s = 0.0, k = 0.52; for (int i = 0; i < 4; i++) { s += k * ruido(p); p = p * 2.07 + 13.7; k *= 0.48; } return s; }
				void main(){
					vec3 v = normalize(d); float y = max(v.y, 0.0);
					vec3 c = mix(bajo, medio, smoothstep(0.0, 0.12, y)); c = mix(c, alto, smoothstep(0.07, 0.44, y));
					// Resplandor del sol, bajo y a la izquierda
					float s = max(dot(v, normalize(vec3(-0.42, 0.045, -0.9))), 0.0);
					c += bajo * (pow(s, 60.0) * 0.5 + pow(s, 9.0) * 0.18) * (1.0 - noche * 0.75) * (1.0 - lluvia);
					// Nubes en bandas, como en la portada: blancas donde les pega el sol y con panza de sombra
					float a = atan(v.x, -v.z);
					vec2 p = vec2(a * 4.2 + uTiempo * 0.005, y * 19.0);
					float n = nubes(p), hacia = nubes(p + vec2(-0.16, 0.34));
					float banda = smoothstep(0.5 - lluvia * 0.3, 0.63 - lluvia * 0.18, n) * smoothstep(0.012, 0.06, y) * (1.0 - smoothstep(0.32, 0.62, y));
					float bulto = clamp(0.5 + (n - hacia) * 3.4, 0.0, 1.0);
					vec3 cn = mix(mix(medio, nube, 0.42), nube * 1.1, bulto) + bajo * pow(s, 14.0) * 0.35 * (1.0 - noche);
					c = mix(c, cn, banda * (0.9 - noche * 0.3));
					// Luna
					float l = distance(vec2(a, v.y), vec2(0.115, 0.118)), luna = smoothstep(0.0215, 0.02, l) * smoothstep(0.45, 0.85, noche) * (1.0 - lluvia);
					vec3 cl = vec3(1.25, 1.2, 1.02) * (0.86 + 0.2 * ruido(vec2(a, v.y) * 190.0));
					c = mix(c, cl, luna * (1.0 - banda * 0.7)) + vec3(0.32, 0.36, 0.52) * exp(-l * 26.0) * smoothstep(0.45, 1.0, noche) * (1.0 - lluvia) * 0.6;
					// Estrellas
					vec2 e = floor(vec2(a * 90.0, v.y * 110.0)); float q = az(e);
					vec2 f = fract(vec2(a * 90.0, v.y * 110.0)) - 0.5;
					c += step(0.985, q) * smoothstep(0.22, 0.0, length(f)) * noche * noche * (1.0 - banda) * (1.0 - lluvia) * (1.0 - luna) * (0.6 + 0.4 * sin(uTiempo * 2.0 + q * 900.0)) * smoothstep(0.05, 0.2, y);
					gl_FragColor = vec4(c, 1.0);
					#include <colorspace_fragment>
				}`,
		}));
		this.domo.renderOrder = -10;
		this.domo.frustumCulled = false;
		this.ambiente = new THREE.HemisphereLight("#fff", "#aaa", 1);
		this.sol = new THREE.DirectionalLight("#fff", 1);
		this.sol.castShadow = true;
		const c = this.sol.shadow.camera;
		Object.assign(c, { left: -21, right: 21, top: 15, bottom: -13, near: 1, far: 70 });
		this.sol.shadow.bias = -0.0006;
		this.sol.shadow.normalBias = 0.035;
		this.sol.shadow.radius = 2.6;
		this.sol.target.position.set(0, 1, 0);
		escena.add(this.domo, this.ambiente, this.sol, this.sol.target);
		escena.fog = new THREE.Fog("#fff", 55, 215);
		this._lluvia();
		this.poner(0, 0);
	}

	_lluvia() {
		const n = 620, r = azarCon(3), p = new Float32Array(n * 6), f = new Float32Array(n * 4);
		for (let i = 0; i < n; i++) {
			const x = r.entre(-24, 24), z = r.entre(-4, 16), fase = r();
			p.set([x, 0, z, x, 0, z], i * 6);
			f.set([fase, 0, fase, 1], i * 4);
		}
		const g = new THREE.BufferGeometry();
		g.setAttribute("position", new THREE.BufferAttribute(p, 3));
		g.setAttribute("fase", new THREE.BufferAttribute(f, 2));
		this.uLluvia = { uTiempo, fuerza: { value: 0 } };
		this.gotas = new THREE.LineSegments(g, new THREE.ShaderMaterial({
			transparent: true, depthWrite: false, uniforms: this.uLluvia,
			vertexShader: "attribute vec2 fase; uniform float uTiempo; void main(){ vec3 p = position; float y = 17.0 - mod(uTiempo * 21.0 + fase.x * 170.0, 17.0); p.y = y - fase.y * 0.75; p.x += y * 0.1 - fase.y * 0.075; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0); }",
			fragmentShader: "uniform float fuerza; void main(){ gl_FragColor = vec4(0.82, 0.9, 1.0, 0.42 * fuerza); }",
		}));
		this.gotas.frustumCulled = false;
		this.gotas.visible = false;
		this.escena.add(this.gotas);
	}

	// hora 0..1, lluvia 0..1
	poner(hora, lluvia) {
		let i = 0;
		while (i < HORAS.length - 2 && hora > HORAS[i + 1].h) i++;
		const a = HORAS[i], b = HORAS[i + 1], k = Math.min(1, Math.max(0, (hora - a.h) / (b.h - a.h))), s = this.ahora;
		for (const n of COLOR) s[n].lerpColors(a[n], b[n], k);
		s.noche = mezclar(a.noche, b.noche, k);
		if (lluvia) {
			const gris = new THREE.Color("#7d8c9c").multiplyScalar(1 - s.noche * 0.72);
			for (const n of ["alto", "medio", "bajo", "nube"]) s[n].lerp(gris, lluvia * 0.78);
			s.noche = Math.max(s.noche, 0.4 * lluvia);
		}
		this.noche = s.noche;
		this.u.noche.value = s.noche;
		this.u.lluvia.value = lluvia;
		this.sol.color.copy(s.sol);
		this.sol.intensity = mezclar(a.fuerza, b.fuerza, k) * (1 - lluvia * 0.72);
		s.pos.fromArray(a.pos).lerp(new THREE.Vector3(...b.pos), k);
		this.sol.position.copy(s.pos).multiplyScalar(1.7);
		this.ambiente.color.copy(s.cielo);
		this.ambiente.groundColor.copy(s.piso);
		this.ambiente.intensity = mezclar(a.amb, b.amb, k) * (1 - lluvia * 0.1);
		this.escena.fog.color.copy(s.bajo).lerp(s.medio, 0.6);
		this.escena.environmentIntensity = 0.6 - s.noche * 0.4;
		uOrilla.value.copy(s.medio).lerp(s.sol, 0.45).multiplyScalar(0.34 - s.noche * 0.14);
		uNoche.value = s.noche;
		mats.ventana.emissive.copy(s.vidrio).multiplyScalar(0.62 + s.noche * 1.15);
		mats.luz.color.setRGB(1.7, 1.5, 1.2).multiplyScalar(0.72 + s.noche * 0.95);
		this.uLluvia.fuerza.value = lluvia;
		this.gotas.visible = lluvia > 0.02;
	}
}

// Reflejos sencillos para el metal y el vidrio: un cuartito con dos ventanas de luz.
export function reflejos(renderer) {
	const s = new THREE.Scene();
	s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying float y; void main(){ y = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying float y; void main(){ gl_FragColor = vec4(mix(mix(vec3(0.3,0.22,0.18), vec3(1.0,0.86,0.7), smoothstep(-0.35, 0.02, y)), vec3(0.5,0.74,1.05), smoothstep(0.0, 0.45, y)), 1.0); }" })));
	for (const [x, y, z, w, h] of [[-5, 4.5, 5, 4, 2.4], [6, 3, 3, 1.2, 5], [0, 8, -2, 7, 1.2]]) {
		const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.6, 4), side: THREE.DoubleSide }));
		m.position.set(x, y, z);
		m.lookAt(0, 0, 0);
		s.add(m);
	}
	const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.03).texture;
	p.dispose();
	return t;
}
