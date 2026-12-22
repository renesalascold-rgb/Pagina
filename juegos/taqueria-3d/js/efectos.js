// Humo de la plancha, chispas del trompo y monedas que saltan al cobrar.
import { THREE, mats, uTiempo } from "./taller.js";

const N_HUMO = 70, N_MONEDAS = 48;

export class Efectos extends THREE.Group {
	constructor() {
		super();
		// Humo y chispas: un solo dibujo de puntos
		const g = new THREE.BufferGeometry();
		this.pos = new Float32Array(N_HUMO * 3).fill(-99);
		this.dato = new Float32Array(N_HUMO * 3); // vida 0..1, tamaño, tipo (0 humo, 1 chispa)
		g.setAttribute("position", new THREE.BufferAttribute(this.pos, 3));
		g.setAttribute("dato", new THREE.BufferAttribute(this.dato, 3));
		this.u = { escala: { value: 1 }, noche: { value: 0 } };
		this.puntos = new THREE.Points(g, new THREE.ShaderMaterial({
			transparent: true, depthWrite: false, uniforms: this.u,
			vertexShader: "attribute vec3 dato; varying vec3 v; uniform float escala; void main(){ v = dato; vec4 p = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * p; gl_PointSize = dato.y * escala / -p.z; }",
			fragmentShader: `varying vec3 v; uniform float noche; void main(){
				float d = length(gl_PointCoord - 0.5) * 2.0; if (d > 1.0 || v.x <= 0.0) discard;
				float a = v.z > 0.5 ? v.x * (1.0 - d * d) : (1.0 - d) * (1.0 - d) * 0.3 * sin(v.x * 3.1416);
				vec3 c = v.z > 0.5 ? mix(vec3(1.0, 0.3, 0.05), vec3(1.0, 0.85, 0.4), v.x) : mix(vec3(1.0), vec3(1.0, 0.8, 0.62), noche);
				gl_FragColor = vec4(c, a);
				#include <colorspace_fragment>
			}`,
		}));
		this.puntos.frustumCulled = false;
		this.add(this.puntos);
		this.humo = Array.from({ length: N_HUMO }, () => ({ vida: 0, dura: 1, x: 0, y: -99, z: 0, vx: 0, vy: 0, vz: 0, t: 0, tipo: 0 }));
		this.cual = 0;
		// Monedas
		const m = new THREE.CylinderGeometry(0.085, 0.085, 0.024, 16).rotateX(Math.PI / 2);
		m.setAttribute("color", new THREE.BufferAttribute(new Float32Array(m.attributes.position.count * 3).fill(1), 3));
		this.monedas = new THREE.InstancedMesh(m, mats.moneda, N_MONEDAS);
		this.monedas.setColorAt(0, new THREE.Color("#ffc83a"));
		for (let i = 0; i < N_MONEDAS; i++) this.monedas.setColorAt(i, new THREE.Color(i % 4 ? "#ffc83a" : "#e8eef2"));
		this.monedas.frustumCulled = false;
		this.add(this.monedas);
		this.saltos = Array.from({ length: N_MONEDAS }, () => ({ vida: 0 }));
		this.turno = 0;
		this.obj = new THREE.Object3D();
	}

	_soltar(tipo, x, y, z, vx, vy, vz, t, dura) {
		Object.assign(this.humo[(this.cual = (this.cual + 1) % N_HUMO)], { vida: 1, dura, x, y, z, vx, vy, vz, t, tipo });
	}

	cobrar(x, z, cuantas) {
		for (let i = 0; i < cuantas; i++) Object.assign(this.saltos[(this.turno = (this.turno + 1) % N_MONEDAS)], {
			vida: 1, espera: i * 0.05, x, y: 1.35, z: z - 0.2, vx: (Math.random() - 0.5) * 1.6, vy: 4.2 + Math.random() * 1.4, vz: -0.7 - Math.random() * 0.7, g: Math.random() * 6,
		});
	}

	animar(dt, { trabajando, nivelTrompo, alto, dpr, noche, calma }) {
		this.u.escala.value = alto * dpr * 2.1;
		this.u.noche.value = noche;
		if (trabajando && !calma) {
			if (Math.random() < dt * 9) this._soltar(0, -3.3 + Math.random() * 1.6, 1.35, 0.25, 0.12, 0.7 + Math.random() * 0.4, 0.05, 0.75 + Math.random() * 0.5, 2.6);
			if (Math.random() < dt * 3) this._soltar(0, -4.6, 2.5, 0.2, 0.1, 0.8, 0.05, 0.7, 2.4);
			if (Math.random() < dt * (3 + nivelTrompo * 4)) this._soltar(1, -4.75 + Math.random() * 0.5, 1.1 + Math.random() * 1.4, 0.45, (Math.random() - 0.3) * 0.7, 0.9 + Math.random(), 0.3 * Math.random(), 0.075, 0.8);
		}
		this.humo.forEach((h, i) => {
			if (h.vida > 0) {
				h.vida -= dt / h.dura;
				h.x += h.vx * dt; h.y += h.vy * dt; h.z += h.vz * dt;
				if (h.tipo) h.vy -= dt * 0.8;
				else if (h.y > 3.55) { h.vy *= 1 - dt * 2.5; h.vz += dt * 0.9; } // Se atora en el toldo y sale por delante
				if (h.vida <= 0) h.y = -99;
			}
			this.pos.set([h.x, h.y, h.z], i * 3);
			this.dato.set([Math.max(0, h.vida), h.tipo ? h.t : h.t * (1.7 - h.vida), h.tipo], i * 3);
		});
		this.puntos.geometry.attributes.position.needsUpdate = true;
		this.puntos.geometry.attributes.dato.needsUpdate = true;
		const o = this.obj;
		this.saltos.forEach((s, i) => {
			o.scale.setScalar(0);
			if (s.vida > 0) {
				if (s.espera > 0) s.espera -= dt;
				else {
					s.vy -= 11 * dt;
					s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; s.g += dt * 11;
					if (s.y < 1.15 && s.vy < 0) s.vida = 0;
					o.position.set(s.x, s.y, s.z);
					o.rotation.set(0, s.g, 0);
					o.scale.setScalar(1);
				}
			}
			o.updateMatrix();
			this.monedas.setMatrixAt(i, o.matrix);
		});
		this.monedas.instanceMatrix.needsUpdate = true;
	}
}
