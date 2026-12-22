// El cielo y la luz. El reloj del día manda: a la 1 pega el sol, a las 6 atardece y a las 10 ya es de noche.
import { THREE, mats, azarCon, uTiempo, mezclar } from "./taller.js";

// hora 0 = 1 pm, 1 = 10 pm
const HORAS = [
	{ h: 0.0, alto: "#2f8fdc", medio: "#8fcdf0", bajo: "#dff0ee", nube: "#ffffff", sol: "#fff1d6", fuerza: 3.0, pos: [-9, 17, 13], cielo: "#d4ebff", piso: "#b39a86", amb: 1.55, noche: 0, vidrio: "#8fb8cc" },
	{ h: 0.36, alto: "#3a86cf", medio: "#a8cfe4", bajo: "#ffe6b8", nube: "#fff4e0", sol: "#ffe0ac", fuerza: 3.0, pos: [-13, 12, 13], cielo: "#dcE6f4", piso: "#b8967a", amb: 1.4, noche: 0.05, vidrio: "#c0c4b8" },
	{ h: 0.58, alto: "#5a4f9c", medio: "#f08a6a", bajo: "#ffc45e", nube: "#ff9f7a", sol: "#ffb066", fuerza: 2.9, pos: [-17, 7.5, 12], cielo: "#e6b8c4", piso: "#a8705c", amb: 1.25, noche: 0.42, vidrio: "#ffb878" },
	{ h: 0.74, alto: "#2a2a6e", medio: "#a04a86", bajo: "#ff7a5a", nube: "#c65a86", sol: "#ff9a80", fuerza: 1.5, pos: [-17, 7, 11], cielo: "#9a86c8", piso: "#6a4a5e", amb: 1.2, noche: 0.8, vidrio: "#ffd08a" },
	{ h: 1.0, alto: "#0c1238", medio: "#27265e", bajo: "#5a3a74", nube: "#3a3468", sol: "#9db4ff", fuerza: 1.0, pos: [-10, 15, 12], cielo: "#6f7cc4", piso: "#40344e", amb: 1.1, noche: 1, vidrio: "#ffdc9a" },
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
				void main(){
					vec3 v = normalize(d); float y = max(v.y, 0.0);
					vec3 c = mix(bajo, medio, smoothstep(0.0, 0.11, y)); c = mix(c, alto, smoothstep(0.07, 0.42, y));
					// Resplandor del sol, bajo y a la izquierda
					float s = max(dot(v, normalize(vec3(-0.42, 0.045, -0.9))), 0.0);
					c += bajo * (pow(s, 60.0) * 0.45 + pow(s, 9.0) * 0.16) * (1.0 - noche * 0.75) * (1.0 - lluvia);
					// Nubes en bandas, como en la portada
					float a = atan(v.x, -v.z);
					vec2 p = vec2(a * 5.0 + uTiempo * 0.006, y * 26.0);
					float n = ruido(p) * 0.6 + ruido(p * 2.3 + 7.0) * 0.4;
					float banda = smoothstep(0.52 - lluvia * 0.35, 0.72 - lluvia * 0.2, n) * smoothstep(0.01, 0.06, y) * (1.0 - smoothstep(0.3, 0.6, y));
					c = mix(c, nube, banda * (0.72 - noche * 0.25));
					// Estrellas
					vec2 e = floor(vec2(a * 90.0, v.y * 110.0)); float q = az(e);
					vec2 f = fract(vec2(a * 90.0, v.y * 110.0)) - 0.5;
					c += step(0.985, q) * smoothstep(0.22, 0.0, length(f)) * noche * noche * (1.0 - banda) * (1.0 - lluvia) * (0.6 + 0.4 * sin(uTiempo * 2.0 + q * 900.0)) * smoothstep(0.05, 0.2, y);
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
		this.sol.shadow.radius = 3;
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
		this.escena.fog.color.copy(s.bajo).lerp(s.medio, 0.45);
		this.escena.environmentIntensity = 0.55 - s.noche * 0.38;
		mats.ventana.color.copy(s.vidrio).multiplyScalar(1 + s.noche * 0.35);
		this.uLluvia.fuerza.value = lluvia;
		this.gotas.visible = lluvia > 0.02;
	}
}

// Reflejos sencillos para el metal y el vidrio: un cuartito con dos ventanas de luz.
export function reflejos(renderer) {
	const s = new THREE.Scene();
	s.add(new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: "varying float y; void main(){ y = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "varying float y; void main(){ gl_FragColor = vec4(mix(vec3(0.42,0.34,0.3), vec3(0.75,0.86,1.0), smoothstep(-0.15, 0.5, y)), 1.0); }" })));
	for (const [x, y, z, w, h] of [[-5, 4, 5, 4, 3], [6, 3, 3, 1.4, 5]]) {
		const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.6, 4), side: THREE.DoubleSide }));
		m.position.set(x, y, z);
		m.lookAt(0, 0, 0);
		s.add(m);
	}
	const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.03).texture;
	p.dispose();
	return t;
}
