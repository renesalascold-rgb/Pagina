// Arranque: letras, fotos de los modelos, partida guardada y portada.
import { Juego } from "./juego.js";
import { Mundo } from "./mundo.js";
import { tomarFotos } from "./iconos.js";
import { iniciar, portada } from "./interfaz.js";

const inicio = document.querySelector("#inicio");

async function arrancar(guardado) {
	try {
		await Promise.all(["40px Ranchers", "40px Shrikhand", "500 16px 'Asap Condensed'", "700 16px 'Asap Condensed'"].map((f) => document.fonts.load(f, "Taquería")));
		await tomarFotos((k) => { inicio.querySelector("b").textContent = `${Math.round(k * 94)}%`; });
		Juego.arrancar();
		if (guardado?.partida) Juego.desdeTexto(guardado.partida);
		const mundo = new Mundo(document.querySelector("#escena"), { calma: matchMedia("(prefers-reduced-motion: reduce)").matches });
		iniciar(mundo);
		mundo.poner("portada");
		mundo.irA(Juego.actual);
		await mundo.primerCuadro();
		portada();
		window.claude?.hot?.snapshot?.(() => ({ partida: Juego.ultimoTexto }));
		window.taqueria = { Juego, mundo }; // Para las pruebas y para curiosear desde la consola
		await mundo.primerCuadro();
		window.listo = true;
		console.info("taqueria: lista"); // Lo lee android3d/probar.sh
	} catch (e) {
		console.error(e);
		const sin3d = /webgl/i.test(e?.message ?? "");
		inicio.innerHTML = `<p class="cargando" role="alert">${sin3d ? "Este navegador no pudo prender el 3D. Actualízalo o prueba con otro." : "El puesto no pudo abrir. Vuelve a cargar la página."}</p>`;
	}
}

if (window.claude?.hot?.ready) window.claude.hot.ready(arrancar);
else arrancar(window.claude?.hot?.data);
