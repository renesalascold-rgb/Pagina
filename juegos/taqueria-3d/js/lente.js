// La lente: lo que le pasa a la foto entre el mundo y la pantalla. Sombritas donde las cosas se tocan, resplandor de los
// focos, fondo apenas desenfocado (como foto de maqueta) y el color final. Cada celular usa lo que aguanta.
import { THREE } from "./taller.js";

const VERTICE = "varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }";

// nivel 3: todo · 2: sin desenfoque y sombritas con menos muestras · 1: solo resplandor · 0: solo color y orillas
export class Lente {
	constructor(renderer) {
		this.r = renderer;
		const gl = renderer.getContext();
		// Sin colores de punto flotante no hay resplandor: ahí se dibuja directo, como siempre
		this.sirve = !!(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"));
		this.nivel = 3;
		this.escena = new THREE.Scene();
		this.ojo = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
		const g = new THREE.BufferGeometry();
		g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
		this.hoja = new THREE.Mesh(g);
		this.hoja.frustumCulled = false;
		this.escena.add(this.hoja);
		const paso = (uniformes, fragmentShader, defines = {}) => new THREE.ShaderMaterial({
			uniforms: Object.fromEntries(Object.entries(uniformes).map(([k, value]) => [k, { value }])),
			defines, vertexShader: VERTICE, fragmentShader: "varying vec2 vUv;\n" + fragmentShader, depthTest: false, depthWrite: false, toneMapped: false,
		});
		const v2 = () => new THREE.Vector2();
		this.achicar = paso({ foto: null, px: v2(), umbral: 0 }, `
			uniform sampler2D foto; uniform vec2 px; uniform float umbral;
			void main(){
				vec3 c = texture2D(foto, vUv).rgb * 4.0;
				c += texture2D(foto, vUv + px * vec2(-1.0, -1.0)).rgb + texture2D(foto, vUv + px * vec2(1.0, -1.0)).rgb;
				c += texture2D(foto, vUv + px * vec2(-1.0, 1.0)).rgb + texture2D(foto, vUv + px * vec2(1.0, 1.0)).rgb;
				c = min(c / 8.0, vec3(12.0));
				if (umbral > 0.0) { float l = max(c.r, max(c.g, c.b)); c *= smoothstep(umbral, umbral + 0.7, l); }
				gl_FragColor = vec4(c, 1.0);
			}`);
		this.agrandar = paso({ foto: null, px: v2(), fuerza: 1 }, `
			uniform sampler2D foto; uniform vec2 px; uniform float fuerza;
			void main(){
				vec3 c = texture2D(foto, vUv).rgb * 4.0;
				for (int i = 0; i < 4; i++) { vec2 d = i == 0 ? vec2(1.0, 0.0) : i == 1 ? vec2(-1.0, 0.0) : i == 2 ? vec2(0.0, 1.0) : vec2(0.0, -1.0); c += texture2D(foto, vUv + px * d * 1.4).rgb * 2.0; }
				c += texture2D(foto, vUv + px).rgb + texture2D(foto, vUv - px).rgb + texture2D(foto, vUv + px * vec2(1.0, -1.0)).rgb + texture2D(foto, vUv + px * vec2(-1.0, 1.0)).rgb;
				gl_FragColor = vec4(c / 16.0 * fuerza, 1.0);
			}`);
		Object.assign(this.agrandar, { blending: THREE.AdditiveBlending, transparent: true });
		// Sombras de contacto: mira la profundidad alrededor de cada punto y oscurece los rincones
		this.rincones = paso({ hondo: null, proy: new THREE.Matrix4(), inv: new THREE.Matrix4(), px: v2(), radio: 0.55, foco: 30 }, `
			uniform sampler2D hondo; uniform mat4 proy, inv; uniform vec2 px; uniform float radio, foco;
			vec3 punto(vec2 u){ vec4 p = inv * vec4(vec3(u, texture2D(hondo, u).r) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }
			void main(){
				float d = texture2D(hondo, vUv).r;
				vec3 p = punto(vUv);
				float lejos = smoothstep(foco + 16.0, foco + 46.0, -p.z);
				if (d >= 1.0 || lejos >= 1.0) { gl_FragColor = vec4(1.0, -p.z, 0.0, 1.0); return; }
				vec3 a = punto(vUv + vec2(px.x, 0.0)) - p, b = p - punto(vUv - vec2(px.x, 0.0));
				vec3 e = punto(vUv + vec2(0.0, px.y)) - p, f = p - punto(vUv - vec2(0.0, px.y));
				vec3 n = normalize(cross(abs(a.z) < abs(b.z) ? a : b, abs(e.z) < abs(f.z) ? e : f));
				float giro = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) * 6.2832;
				float esc = radio * proy[1][1] * 0.5 / -p.z, s = 0.0;
				vec2 asp = vec2(proy[0][0] / proy[1][1], 1.0);
				for (int i = 0; i < MUESTRAS; i++) {
					float k = (float(i) + 0.5) / float(MUESTRAS), g = giro + float(i) * 2.39996;
					vec3 v = punto(vUv + vec2(cos(g), sin(g)) * asp * esc * k) - p;
					float l2 = dot(v, v);
					s += max(0.0, dot(v, n) - 0.012 * radio - 0.0009 * -p.z) / (l2 + 0.02) * max(0.0, 1.0 - l2 / (radio * radio * 1.6));
				}
				float o = clamp(1.0 - s * radio * 1.9 / float(MUESTRAS), 0.0, 1.0);
				gl_FragColor = vec4(mix(o, 1.0, lejos), -p.z, 0.0, 1.0);
			}`, { MUESTRAS: 12 });
		// Desenfoque del fondo: solo lo que está más allá del puesto
		this.borroso = paso({ foto: null, hondo: null, px: v2(), inv: new THREE.Matrix4(), foco: 30 }, `
			uniform sampler2D foto, hondo; uniform vec2 px; uniform mat4 inv; uniform float foco;
			float cuanto(vec2 u){ vec4 p = inv * vec4(vec3(u, texture2D(hondo, u).r) * 2.0 - 1.0, 1.0); return smoothstep(foco + 10.0, foco + 60.0, -p.z / p.w); }
			void main(){
				float k = cuanto(vUv);
				vec4 c = vec4(texture2D(foto, vUv).rgb, 1.0) * 0.6;
				if (k > 0.0) for (int i = 0; i < 14; i++) {
					float q = sqrt((float(i) + 0.5) / 14.0), g = float(i) * 2.39996;
					vec2 u = vUv + vec2(cos(g), sin(g)) * q * px * 1.9 * k;
					c += vec4(texture2D(foto, u).rgb, 1.0) * cuanto(u); // Lo de enfrente no se embarra en el fondo
				}
				gl_FragColor = vec4(c.rgb / c.a, k);
			}`);
		this.final = paso({ foto: null, brillo: null, sombra: null, fondo: null, pxS: v2(), pxF: v2(), noche: 0, lluvia: 0, aspecto: 1, resplandor: 0.6 }, `
			uniform sampler2D foto, brillo, sombra, fondo; uniform vec2 pxS, pxF; uniform float noche, lluvia, aspecto, resplandor;
			vec3 neutral(vec3 c){ // Mismo tono que usa Three.js: respeta los colores vivos
				float x = min(c.r, min(c.g, c.b)), o = x < 0.08 ? x - 6.25 * x * x : 0.04; c -= o;
				float p = max(c.r, max(c.g, c.b)); if (p < 0.76) return c;
				float n = 1.0 - 0.0576 / (p + 0.24 - 0.76); c *= n / p;
				return mix(c, vec3(n), 1.0 - 1.0 / (0.15 * (p - n) + 1.0));
			}
			float claro(vec2 o){ float l = dot(texture2D(foto, vUv + o * pxF).rgb, vec3(0.3, 0.59, 0.11)); return l / (1.0 + l); }
			void main(){
				vec3 c = texture2D(foto, vUv).rgb;
				#if NIVEL == 0
					// Orillas parejas sin pagar muestras de más: se mezcla a lo largo del borde (FXAA)
					float a = claro(vec2(-1.0, 1.0)), b = claro(vec2(1.0, 1.0)), d = claro(vec2(-1.0, -1.0)), e = claro(vec2(1.0, -1.0)), m = claro(vec2(0.0));
					float mn = min(m, min(min(a, b), min(d, e))), mx = max(m, max(max(a, b), max(d, e)));
					if (mx - mn > max(0.03, mx * 0.12)) {
						vec2 v = vec2((d + e) - (a + b), (a + d) - (b + e));
						v = clamp(v / (min(abs(v.x), abs(v.y)) + max((a + b + d + e) * 0.03, 0.008)), -6.0, 6.0) * pxF;
						vec3 c1 = 0.5 * (texture2D(foto, vUv - v / 6.0).rgb + texture2D(foto, vUv + v / 6.0).rgb);
						vec3 c2 = c1 * 0.5 + 0.25 * (texture2D(foto, vUv - v * 0.5).rgb + texture2D(foto, vUv + v * 0.5).rgb);
						float l2 = dot(c2, vec3(0.3, 0.59, 0.11)); l2 /= 1.0 + l2;
						c = l2 < mn || l2 > mx ? c1 : c2;
					}
				#endif
				#if NIVEL >= 3
					vec4 f = texture2D(fondo, vUv);
					c = mix(c, f.rgb, smoothstep(0.0, 0.35, f.a));
				#endif
				#if NIVEL >= 2
					// Promedia los vecinos que están a la misma distancia: quita el ruido sin borrar las orillas
					vec2 s0 = texture2D(sombra, vUv).rg; float suma = 0.0, peso = 0.0;
					for (int i = -1; i <= 2; i++) for (int j = -1; j <= 2; j++) {
						vec2 s = texture2D(sombra, vUv + (vec2(float(i), float(j)) - 0.5) * pxS).rg;
						float w = 1.0 / (0.03 + abs(s.g - s0.g) * 1.6); suma += s.r * w; peso += w;
					}
					float ao = suma / peso, luz = max(c.r, max(c.g, c.b));
					ao = mix(ao, 1.0, smoothstep(1.0, 2.2, luz)); // Los focos no se ensucian
					c *= mix(vec3(ao), vec3(1.0), (1.0 - ao) * vec3(0.26, 0.12, 0.14)); // La sombra es cálida, no gris
				#endif
				#if NIVEL >= 1
					c += texture2D(brillo, vUv).rgb * resplandor;
				#endif
				vec2 q = (vUv - 0.5) * vec2(min(aspecto, 1.0), min(1.0 / aspecto, 1.0));
				c *= 1.0 - dot(q, q) * (0.42 + noche * 0.35);
				c = neutral(c * 0.94);
				// Color final: sombras hacia el azul, luces hacia el durazno, un poco más de contraste
				float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
				c = mix(vec3(l), c, 1.03 - lluvia * 0.16);
				c += mix(vec3(-0.006, 0.0, 0.016), vec3(0.01, 0.003, -0.006), smoothstep(0.05, 0.75, l)) * (1.0 - lluvia * 0.6);
				gl_FragColor = vec4(max(c, 0.0), 1.0);
				#include <colorspace_fragment>
				vec3 s = gl_FragColor.rgb; s = mix(s, s * s * (3.0 - 2.0 * s), 0.17);
				s += (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0; // Sin escalones en el cielo
				gl_FragColor.rgb = s;
			}`, { NIVEL: 3 });
	}

	ponerNivel(n) {
		this.nivel = n;
		this.final.defines.NIVEL = n;
		this.rincones.defines.MUESTRAS = n >= 3 ? 14 : 8;
		this.final.needsUpdate = this.rincones.needsUpdate = true;
		if (this.w) this.medir(this.w, this.h);
	}

	medir(w, h) {
		this.w = w;
		this.h = h;
		if (!this.sirve) return;
		for (const t of this.lienzos ?? []) { t.depthTexture?.dispose(); t.dispose(); }
		const hacer = (q, o = {}) => new THREE.WebGLRenderTarget(Math.max(1, Math.round(w / q)), Math.max(1, Math.round(h / q)), { type: THREE.HalfFloatType, depthBuffer: false, ...o });
		const n = this.nivel;
		this.foto = hacer(1, { depthBuffer: true, samples: n ? 4 : 0 });
		if (n >= 2) this.foto.depthTexture = new THREE.DepthTexture(this.foto.width, this.foto.height, THREE.UnsignedIntType);
		this.lienzos = [this.foto];
		if (n >= 1) this.lienzos.push(...(this.cadena = [2, 4, 8, 16, 32].map((q) => hacer(q))));
		if (n >= 2) this.lienzos.push((this.sombra = hacer(2, { type: THREE.HalfFloatType, format: THREE.RGFormat })));
		if (n >= 3) this.lienzos.push((this.fondo = hacer(2)));
	}

	_paso(mat, a) {
		this.hoja.material = mat;
		this.r.setRenderTarget(a);
		this.r.render(this.escena, this.ojo);
	}

	// foco: metros de la cámara al puesto
	pintar(escena, camara, { foco, noche, lluvia }) {
		const r = this.r, n = this.nivel;
		if (!this.sirve) return r.render(escena, camara);
		const px = (v, t) => v.set(1 / t.width, 1 / t.height);
		r.setRenderTarget(this.foto);
		r.render(escena, camara);
		const cuentas = r.info.render.calls, tri = r.info.render.triangles, sola = r.autoClear;
		const F = this.final.uniforms, A = this.achicar.uniforms, G = this.agrandar.uniforms;
		if (n >= 2) {
			const u = this.rincones.uniforms;
			u.hondo.value = this.foto.depthTexture;
			u.proy.value.copy(camara.projectionMatrix);
			u.inv.value.copy(camara.projectionMatrixInverse);
			u.foco.value = foco;
			px(u.px.value, this.foto);
			this._paso(this.rincones, this.sombra);
			F.sombra.value = this.sombra.texture;
			px(F.pxS.value, this.sombra);
		}
		if (n >= 1) {
			const c = this.cadena;
			for (let i = 0; i < c.length; i++) {
				const de = i ? c[i - 1] : this.foto;
				A.foto.value = de.texture;
				px(A.px.value, de);
				A.umbral.value = i === 1 ? 1.75 : 0;
				this._paso(this.achicar, c[i]);
			}
			if (n >= 3) {
				const u = this.borroso.uniforms;
				u.foto.value = c[0].texture;
				u.hondo.value = this.foto.depthTexture;
				u.inv.value.copy(camara.projectionMatrixInverse);
				u.foco.value = foco;
				px(u.px.value, c[0]).multiplyScalar(Math.max(1, this.foto.height / 1400));
				this._paso(this.borroso, this.fondo);
				F.fondo.value = this.fondo.texture;
			}
			r.autoClear = false;
			for (let i = c.length - 1; i > 1; i--) {
				G.foto.value = c[i].texture;
				px(G.px.value, c[i]);
				G.fuerza.value = 0.85;
				this._paso(this.agrandar, c[i - 1]);
			}
			r.autoClear = sola;
			F.brillo.value = c[1].texture;
		}
		F.foto.value = this.foto.texture;
		px(F.pxF.value, this.foto);
		F.noche.value = noche;
		F.lluvia.value = lluvia;
		F.aspecto.value = this.w / this.h;
		F.resplandor.value = 0.24 + noche * 0.16;
		this._paso(this.final, null);
		this.cuentas = { llamadas: cuentas, triangulos: tri };
	}
}
