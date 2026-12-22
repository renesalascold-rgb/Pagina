// Efectos, música, voces y ambiente. La plancha, la lluvia y la gente se hacen con ruido filtrado, sin archivos.
import { Juego } from "./juego.js";

const URL_BASE = new URL("../sonido/", import.meta.url);
let ctx = null;
const buffers = new Map(), ultimo = {}, ambientes = {};
let voz = null, prioridadVoz = 0, ultimaVozCliente = -100, vozPendiente = null;
let musicaQuerida = "", pista = null;

// Los navegadores solo dejan sonar después de un toque.
export function despertar() {
	if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
	const AC = window.AudioContext ?? window.webkitAudioContext;
	if (!AC) return;
	try { ctx = new AC(); } catch { return; }
	for (const n of ["clic", "compra", "caja", "monedas", "picar", "error", "campana"]) traer(`efectos/${n}`);
	const m = musicaQuerida;
	musicaQuerida = "";
	if (m) musica(m);
	if (vozPendiente) { const [n, p] = vozPendiente; vozPendiente = null; decir(n, p); }
}

function traer(ruta) {
	if (!buffers.has(ruta)) buffers.set(ruta, fetch(new URL(`${ruta}.mp3`, URL_BASE)).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject())).then((b) => ctx.decodeAudioData(b)).catch(() => null));
	return buffers.get(ruta);
}

async function sonar(ruta, vol, tono = 1) {
	const b = await traer(ruta);
	if (!b || !ctx) return null;
	const s = ctx.createBufferSource(), g = ctx.createGain();
	s.buffer = b;
	s.playbackRate.value = tono;
	g.gain.value = vol;
	s.connect(g).connect(ctx.destination);
	s.start();
	return { s, g };
}

export function tocar(nombre, varia = 0.06, volumen = 1) {
	const vol = Juego.ajustes.efectos * volumen, t = performance.now();
	if (!ctx || vol <= 0.01 || t - (ultimo[nombre] ?? -1000) < 50) return;
	ultimo[nombre] = t;
	sonar(`efectos/${nombre}`, vol, 1 - varia + Math.random() * varia * 2);
}

export function musica(nombre) {
	if (nombre === musicaQuerida) return;
	musicaQuerida = nombre;
	if (!ctx) return;
	if (pista) desvanecer(pista);
	pista = null;
	if (!nombre) return;
	const a = new Audio(new URL(`musica/${nombre}.mp3`, URL_BASE));
	a.loop = true;
	a.volume = 0;
	pista = a;
	a.play().catch(() => {});
	subir(a);
}
const volMusica = () => Math.min(1, Juego.ajustes.musica * 0.5) * (voz ? 0.45 : 1); // Baja sola cuando alguien habla
function subir(a) {
	const paso = () => {
		if (a !== pista) return;
		a.volume += (volMusica() - a.volume) * 0.12;
		setTimeout(paso, 60);
	};
	paso();
}
function desvanecer(a) {
	const paso = () => {
		a.volume = Math.max(0, a.volume - 0.03);
		if (a.volume > 0) setTimeout(paso, 40);
		else a.pause();
	};
	paso();
}

// Voces: 3 anunciador, 2 Doña Chela, 1 clientes. Una a la vez.
export async function decir(nombre, prioridad = 2) {
	if (Juego.ajustes.voces <= 0.01) return;
	if (!ctx) { vozPendiente = [nombre, prioridad]; return; }
	if (voz && prioridad < prioridadVoz) return;
	callar();
	prioridadVoz = prioridad;
	const turno = (voz = {});
	const n = await sonar(`voces/${nombre}`, Juego.ajustes.voces);
	if (voz !== turno) return n?.s.stop();
	if (!n) { voz = null; return; }
	voz = n;
	n.s.onended = () => { if (voz === n) voz = null; };
}
export function callar() {
	voz?.s?.stop();
	voz = null;
}
const HABLAN = new Set(["estudiante_enojo", "estudiante_pide", "familia_feliz", "familia_pide", "godin_feliz", "godin_pide", "influencer_feliz", "influencer_pide", "obrero_feliz", "obrero_pide", "senora_enojo", "senora_pide", "turista_feliz", "turista_pide"]);
export function vozCliente(tipo, que) {
	const t = performance.now() / 1000;
	if (!ctx || !Juego.ajustes.voces_clientes || voz || t - ultimaVozCliente < 6 || !HABLAN.has(`${tipo}_${que}`)) return;
	ultimaVozCliente = t;
	decir(`cli_${tipo}_${que}`, 1);
}

// ---------------------------------------------------------------- ambientes

let ruido = null;
function crearAmbiente(nombre) {
	if (!ruido) {
		ruido = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
		const d = ruido.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	}
	const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter(), f2 = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), prof = ctx.createGain(), mod = ctx.createGain();
	s.buffer = ruido;
	s.loop = true;
	const [tipo, hz, tipo2, hz2, ganancia, vel] = { plancha: ["highpass", 3800, "peaking", 6500, 0.16, 7.3], lluvia: ["highpass", 500, "lowpass", 5200, 0.42, 0.23], multitud: ["bandpass", 480, "lowpass", 900, 1.1, 2.7] }[nombre];
	Object.assign(f, { type: tipo });
	f.frequency.value = hz;
	Object.assign(f2, { type: tipo2 });
	f2.frequency.value = hz2;
	lfo.frequency.value = vel;
	prof.gain.value = 0.28;
	mod.gain.value = 0.72;
	lfo.connect(prof).connect(mod.gain);
	g.gain.value = 0;
	s.connect(f).connect(f2).connect(mod).connect(g).connect(ctx.destination);
	s.start();
	lfo.start();
	return { g, ganancia, vol: 0 };
}
export function ambiente(nombre, vol) {
	if (!ctx || (!ambientes[nombre] && !vol)) return;
	const a = (ambientes[nombre] ??= crearAmbiente(nombre));
	a.vol = vol;
	a.g.gain.setTargetAtTime(vol * a.ganancia * Juego.ajustes.efectos, ctx.currentTime, 0.4);
}
export const apagarAmbiente = () => { for (const n in ambientes) ambiente(n, 0); };
export const actualizarVolumenes = () => { for (const n in ambientes) ambiente(n, ambientes[n].vol); };

document.addEventListener("visibilitychange", () => {
	if (!ctx) return;
	if (document.hidden) { ctx.suspend(); pista?.pause(); } else { ctx.resume(); pista?.play().catch(() => {}); }
});
