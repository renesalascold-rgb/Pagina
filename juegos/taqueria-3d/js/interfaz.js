// La interfaz: letreros de lámina esmaltada encima del mundo 3D. Aquí no hay reglas del juego, solo pantallas.
import * as Datos from "./datos.js";
import { Juego, dinero } from "./juego.js";
import { icono, estrellas, fotos } from "./iconos.js";
import { aX, aZ } from "./puesto.js";
import * as Sonido from "./sonido.js";

const $ = (s, d = document) => d.querySelector(s);
const seguro = (s) => String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const numero = (n) => Math.floor(n).toLocaleString("es-MX");
const app = $("#app"), hoja = $("#hoja"), abajo = $("#abajo"), barra = $("#barra"), hueco = $("#hueco"), globos = $("#etiquetas"), cajaChela = $("#chela");
const calma = matchMedia("(prefers-reduced-motion: reduce)");

let mundo, modo = "carga", panel = "", sim = null, velocidad = 1, pausa = false, resumen = null, vista = "", regreso = null;
let dilema = null, porDespedir = -1, borrando = false, mejoraVista = "", dineroVisto = 0;

// ---------------------------------------------------------------- piezas

const boton = (accion, texto, { clase = "", dato = "", apagado = false, ico = "", nombre = "", foto = "" } = {}) =>
	`<button type="button" class="b ${clase}" data-a="${accion}" ${dato !== "" ? `data-d="${dato}"` : ""} ${apagado ? "disabled" : ""} ${nombre ? `aria-label="${nombre}"` : ""}>${foto ? `<img src="${foto}" alt="">` : ""}${ico ? icono(ico) : ""}${texto ? `<span>${texto}</span>` : ""}</button>`;
const lamina = (titulo, cuerpo, { pie = "", sub = "", cerrar = true, clase = "" } = {}) =>
	`<div class="lamina ${clase}"><header><div><h2 tabindex="-1">${titulo}</h2>${sub ? `<p>${sub}</p>` : ""}</div>${cerrar ? boton("cerrar", "", { clase: "redondo", ico: "cerrar", nombre: "Cerrar" }) : ""}</header><div class="cuerpo">${cuerpo}</div>${pie ? `<footer>${pie}</footer>` : ""}</div>`;
const puntos = (v, max) => `<span class="puntos" role="img" aria-label="${v} de ${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < v ? "si" : ""}"></i>`).join("")}</span>`;

// ---------------------------------------------------------------- barra de arriba

const DESTINOS = [["colonias", "Colonias", "mapa"], ["metas", "Metas", "meta"], ["ajustes", "Ajustes", "ajustes"]];
function pintarBarra() {
	const i = Juego.titulo(), a = Datos.FAMA_TITULOS[i], b = Datos.FAMA_TITULOS[i + 1], k = b ? (Juego.fama - a) / (b - a) : 1;
	barra.innerHTML = `<div class="placa lana"><span class="oculto">Dinero</span><b id="lana">${dinero(dineroVisto)}</b></div>
		<div class="placa fama">${icono("fama")}<div><b><span class="oculto">Fama </span>${numero(Juego.fama)}</b><span>${Datos.TITULOS[i]}</span></div><i style="--k:${k}" title="${b ? `Siguiente título a los ${numero(b)}` : "Título máximo"}"></i></div>
		<nav aria-label="Secciones">${DESTINOS.map(([id, n, ico]) => `<button type="button" class="b placa ir" data-a="panel" data-d="${id}" aria-label="${n}" ${panel === id ? 'aria-current="page"' : ""}>${icono(ico)}<span>${n}</span></button>`).join("")}</nav>`;
	rodarLana();
}
let rodando = 0;
function rodarLana() {
	cancelAnimationFrame(rodando);
	const e = $("#lana");
	if (!e) return;
	const d = Juego.dinero - dineroVisto;
	if (calma.matches || Math.abs(d) < 1) { dineroVisto = Juego.dinero; e.textContent = dinero(dineroVisto); return; }
	dineroVisto += d * 0.18;
	e.textContent = dinero(dineroVisto);
	rodando = requestAnimationFrame(rodarLana);
}

// ---------------------------------------------------------------- herramientas y tablero del día

const HERRAMIENTAS = [["equipo", "Equipo", "taquero:0"], ["mejoras", "Mejoras", "mejora:trompo"], ["menu", "Menú", "taco:pastor"], ["gerente", "Gerente", "taquero:2"]];
const puestos = {}; // Lo último que se escribió en cada dato del tablero
function pintarAbajo() {
	for (const id in puestos) delete puestos[id]; // El tablero nace en ceros: hay que volver a escribir todo
	if (modo === "prep" && !dilema) {
		const t = Juego.tienda();
		abajo.innerHTML = `<nav class="herramientas" aria-label="Tu taquería">${HERRAMIENTAS.map(([id, n, f]) => `<button type="button" class="b placa" data-a="panel" data-d="${id}" ${panel === id || (id === "equipo" && panel === "contratar") ? 'aria-current="page"' : ""}><img src="${fotos[f]}" alt=""><span>${n}</span>${id === "gerente" && t.gerente ? `<i class="listo">${icono("palomita", 14)}</i>` : ""}</button>`).join("")}</nav>`;
	} else if (modo === "dia") {
		const ev = Datos.evento(Juego.tienda().evento);
		abajo.innerHTML = `<div class="tablero lamina">
			<div class="hora"><b id="t-hora">13:00</b><span class="linea"><i id="t-linea"></i></span>${ev.id !== "normal" ? `<span class="suceso">${icono(ev.icono, 18)}${ev.n}</span>` : ""}</div>
			<dl><div><dt>Ventas</dt><dd id="t-ventas">$0</dd></div><div><dt>Atendidos</dt><dd id="t-si">0</dd></div><div><dt>Se fueron</dt><dd id="t-no">0</dd></div><div><dt>Carne</dt><dd id="t-carne">0</dd></div></dl>
			<div class="mandos">${boton("pausa", pausa ? "Seguir" : "Pausar", { ico: pausa ? "seguir" : "pausa", clase: "azul" })}${boton("velocidad", `x${velocidad}`, { nombre: `Velocidad x${velocidad}. Cambiar`, clase: "amarillo" })}</div></div>`;
		pintarTablero();
	} else abajo.innerHTML = "";
}
const poner = (id, v) => { if (puestos[id] !== v) { const e = document.getElementById(id); if (e) { e.textContent = v; puestos[id] = v; } } };
function pintarTablero() {
	if (!sim) return;
	const k = Math.min(1, sim.t / sim.duracion), h = 13 + k * 9, r = sim.res;
	poner("t-hora", sim.cerrando ? "Cerrando" : `${Math.floor(h)}:${String(Math.floor((h % 1) * 6) * 10).padStart(2, "0")}`);
	const l = $("#t-linea");
	if (l) l.style.transform = `scaleX(${k})`;
	poner("t-ventas", dinero(r.ingresos + r.propinas + r.bebidas));
	poner("t-si", String(r.atendidos));
	poner("t-no", String(r.perdidos));
	poner("t-carne", String(sim.carne));
	$("#t-carne")?.classList.toggle("alerta", sim.carne < 10);
	$("#t-no")?.classList.toggle("alerta", r.perdidos > 0);
}

// ---------------------------------------------------------------- hojas

const HOJAS = {
	prep() {
		const t = Juego.tienda(), d = Datos.distrito(t.id), ev = Datos.evento(t.evento), costo = Juego.costoPedido(), sug = Juego.pedidoSugerido(), p = Datos.PRECIOS[t.precio];
		const extra = [t.sobra > 0 && `${t.sobra} quedaron de ayer`, Juego.carneGratis() > 0 && `${Juego.carneGratis()} de tu refri`].filter(Boolean).join(" y ");
		const alcanza = costo <= Juego.dinero, su = Juego.sueldos();
		return lamina(d.n, `
			${ev.id !== "normal" ? `<p class="hoy especial">${icono(ev.icono)}<span><b>${ev.n}</b> ${ev.desc}</span></p>` : ""}
			${t.rival?.n ? `<p class="hoy rival">${icono("aviso")}<span><b>${seguro(t.rival.n)}</b> te quita clientes. Gana ${t.rival.aguante} ${t.rival.aguante === 1 ? "día" : "días"} con 3.8 estrellas o más.</span></p>` : ""}
			<section class="bloque" id="b-carne"><h3>Carne para hoy</h3>
				<div class="paso">${boton("carne", "", { dato: -Datos.PASO_CARNE, ico: "menos", nombre: "Pedir 10 tacos menos", clase: "azul", apagado: t.pedido <= 0 })}<output aria-live="polite"><b>${t.pedido}</b> tacos</output>${boton("carne", "", { dato: Datos.PASO_CARNE, ico: "mas", nombre: "Pedir 10 tacos más", clase: "azul", apagado: t.pedido >= Datos.CARNE_MAX })}</div>
				<div class="cuesta"><p class="nota ${alcanza ? "" : "mal"}">${alcanza ? `Cuesta <b>${dinero(costo)}</b>${extra ? `. ${extra}.` : ""}` : `Cuesta ${dinero(costo)} y traes ${dinero(Juego.dinero)}. Se pedirá lo que alcance.`}</p>
				${t.pedido === sug ? "" : boton("sugerido", `Chela pediría ${sug}`, { dato: sug, foto: fotos["taquero:0"], clase: "claro sugiere" })}</div>
			</section>
			<fieldset class="bloque" id="b-precio"><legend>Precio</legend>
				<div class="tres">${Datos.PRECIOS.map((x, i) => `<label><input type="radio" name="precio" value="${i}" ${i === t.precio ? "checked" : ""}><span>${x.n}</span></label>`).join("")}</div>
				<p class="nota">Pastor a <b>${dinero(Datos.TACOS[0].precio * d.mult * p.mult)}</b>. ${p.desc}.</p>
			</fieldset>`, {
			cerrar: false, sub: `${estrellas(t.estrellas)} <b>${t.estrellas.toFixed(1)}</b> <span>Día ${t.dias + 1} aquí</span>`,
			pie: `${su > 0 ? `<p>Sueldos al cerrar: <b>${dinero(su)}</b></p>` : ""}${boton("abrir", "Abrir el puesto", { clase: "verde grande" })}`,
		});
	},

	equipo() {
		const t = Juego.tienda(), lleno = t.taqueros.length >= Datos.MAX_TAQUEROS;
		return lamina("Tu equipo", `<ul class="filas">${t.taqueros.map((q, i) => ficha(q, porDespedir === i
			? `<div class="duda"><p>¿Despedir a ${seguro(q.nombre)}?</p>${boton("despedir", "Sí, despedir", { dato: i, clase: "rojo" })}${boton("dudar", "Cancelar", { dato: -1, clase: "claro" })}</div>`
			: `<p class="paga">${q.sueldo > 0 ? `<b>${dinero(q.sueldo)}</b> al día` : "Es familia: no cobra"}</p>${q.cara !== 0 && t.taqueros.length > 1 ? boton("dudar", "Despedir", { dato: i, clase: "claro" }) : ""}`, true)).join("")}</ul>`, {
			sub: `${t.taqueros.length} de ${Datos.MAX_TAQUEROS} lugares en el mostrador`,
			pie: lleno ? "<p>El mostrador está lleno.</p>" : boton("panel", "Buscar taquero", { dato: "contratar", clase: "verde grande" }),
		});
	},

	contratar() {
		const l = Juego.candidatos(Juego.actual);
		return lamina("Buscan chamba hoy", l.length ? `<ul class="filas">${l.map((q, i) => ficha(q, `<p class="paga"><b>${dinero(q.sueldo)}</b> al día</p>${boton("contratar", `Contratar ${dinero(Juego.costoContratar(q))}`, { dato: i, clase: "verde", apagado: Juego.dinero < Juego.costoContratar(q) })}`)).join("")}</ul>
			<p class="nota">Al contratar pagas 3 días de sueldo. Mañana llegan otros.</p>` : `<p class="vacio">Ya contrataste a todos los taqueros de la ciudad.</p>${boton("panel", "Ver tu equipo", { dato: "equipo", clase: "azul" })}`, { pie: boton("panel", "Ver tu equipo", { dato: "equipo", clase: "claro" }) });
	},

	mejoras() {
		const t = Juego.tienda();
		return lamina("Mejoras", `<ul class="filas mejoras">${Datos.MEJORAS.map((m) => {
			const n = t.mejoras[m.id], c = Datos.costoMejora(m.id, n, t.id);
			return `<li data-mejora="${m.id}" class="${mejoraVista === m.id ? "viendo" : ""}"><img src="${fotos[`mejora:${m.id}`]}" alt=""><div><h3>${m.n}</h3>${puntos(n, Datos.MAX_MEJORA)}<p>${m.desc}.</p></div>
				${n >= Datos.MAX_MEJORA ? `<p class="listo">${icono("palomita", 20)}Al máximo</p>` : boton("mejorar", dinero(c), { dato: m.id, clase: "verde", apagado: Juego.dinero < c, nombre: `Mejorar ${m.n} por ${dinero(c)}` })}</li>`;
		}).join("")}</ul>`, { sub: `Solo para ${Datos.distrito(t.id).tienda}` });
	},

	menu() {
		return lamina("Menú", `<ul class="tacos">${Datos.TACOS.map((x) => {
			const ya = Juego.menu.includes(x.id);
			return `<li class="${ya ? "ya" : ""}"><img src="${fotos[`taco:${x.id}`]}" alt=""><h3>${x.n}</h3><p>${dinero(x.precio * Datos.distrito(Juego.actual).mult * Datos.PRECIOS[Juego.tienda().precio].mult)} aquí</p>
				${ya ? `<p class="listo">${icono("palomita", 20)}En el menú</p>` : boton("agregar", `Agregar ${dinero(x.desbloqueo)}`, { dato: x.id, clase: "verde", apagado: Juego.dinero < x.desbloqueo })}</li>`;
		}).join("")}</ul>`, { sub: "Para todas tus taquerías. Más variedad, más gente." });
	},

	gerente() {
		const t = Juego.tienda(), d = Datos.distrito(t.id), c = Juego.costoGerente(), faltan = 3 - t.dias, g = dinero(Juego.pasivoGerente(t.id));
		if (t.gerente) return lamina("Gerente", `<div class="retrato"><img src="${fotos["taquero:2"]}" alt=""><p>${d.tienda} ya trabaja sola: gana unos <b>${g}</b> por día mientras atiendes otra taquería o andas fuera del juego.</p></div>`);
		return lamina("Gerente", `<div class="retrato"><img src="${fotos["taquero:2"]}" alt=""><p>Atiende ${d.tienda} mientras estás en otra taquería o fuera del juego. Gana unos <b>${g}</b> por día: el 70% de tu promedio.</p></div>
			${faltan > 0 ? `<p class="hoy">${icono("candado")}<span>Trabaja aquí ${faltan} ${faltan === 1 ? "día" : "días"} más para poder contratar.</span></p>` : ""}`, { pie: boton("gerente", `Contratar ${dinero(c)}`, { clase: "verde grande", apagado: faltan > 0 || Juego.dinero < c }) });
	},

	dilema() {
		if (dilema.fin) return lamina("Lo que pasó", `<p class="grande">${dilema.fin}</p>`, { cerrar: false, pie: boton("dilemaListo", "Seguir con el día", { clase: "verde grande" }) });
		const d = Datos.dilema(dilema.id), ca = Juego.costoDilema(Juego.actual, d, "a"), cb = Juego.costoDilema(Juego.actual, d, "b");
		return lamina(d.t, `<div class="retrato"><img src="${fotos[d.cara === "chela" ? "taquero:0" : `cliente:${d.cara}`]}" alt=""><p class="grande">${d.q}</p></div>`, { cerrar: false,
			pie: boton("decidir", `${d.a}${ca ? ` ${dinero(ca)}` : ""}`, { dato: "a", clase: "verde grande", apagado: Juego.dinero < ca }) + boton("decidir", `${d.b}${cb ? ` ${dinero(cb)}` : ""}`, { dato: "b", clase: "claro grande" }) });
	},

	resultados() {
		const r = resumen, d = Datos.distrito(Juego.actual), bien = r.ganancia > 0;
		const fila = (n, que, v) => `<tr><td>${n}</td><th scope="row">${que}</th><td class="${v < 0 ? "mal" : ""}">${dinero(v)}</td></tr>`;
		const notas = [
			r.enojados && `${r.enojados} se ${r.enojados === 1 ? "fue enojado" : "fueron enojados"} por la espera.`,
			r.sin_carne && `${r.sin_carne} se ${r.sin_carne === 1 ? "quedó" : "quedaron"} sin tacos: se acabó la carne.`,
			r.tirada > 0 && `Sobró carne: se ${r.tirada === 1 ? "tiró 1 taco" : `tiraron ${r.tirada} tacos`}${r.guardada ? ` y guardaste ${r.guardada}` : ""}.`,
			r.influencer > 0 && `La influencer te puso ${r.influencer.toFixed(1)} estrellas.`,
			r.pasivo > 0 && `Tus gerentes ganaron ${dinero(r.pasivo)}.`,
			r.rival && `${seguro(r.rival)}${/[.!]$/.test(r.rival) ? "" : "."}`,
			...r.subieron.map((n) => `¡${seguro(n)} subió de nivel!`),
		].filter(Boolean);
		return `<div class="remision"><header><h2 tabindex="-1">${d.tienda}</h2><p>Colonia ${d.colonia}</p><p class="folio">Nota <b>${String(r.dia).padStart(4, "0")}</b></p></header>
			<div class="cuerpo"><table><thead><tr><th scope="col">Cant.</th><th scope="col">Concepto</th><th scope="col">Importe</th></tr></thead><tbody>
			${fila(r.tacos, "Tacos", r.ingresos)}${fila("", "Propinas", r.propinas)}${fila("", "Aguas frescas", r.bebidas)}${fila("", "Carne y tortilla", -r.carne)}${r.sueldos ? fila("", "Sueldos", -r.sueldos) : ""}
			</tbody><tfoot><tr><td></td><th scope="row">${bien ? "Ganaste" : "Perdiste"}</th><td class="${bien ? "" : "mal"}">${dinero(Math.abs(r.ganancia))}</td></tr></tfoot></table>
			<dl><div><dt>Atendidos</dt><dd>${r.atendidos}</dd></div><div><dt>Calificación</dt><dd>${estrellas(r.calif, 16)} ${r.calif.toFixed(1)}</dd></div><div><dt>Fama</dt><dd>${r.fama >= 0 ? "+" : "−"}${Math.abs(Math.trunc(r.fama))}</dd></div></dl>
			${notas.length ? `<ul class="notas">${notas.map((n) => `<li>${n}</li>`).join("")}</ul>` : ""}
			<span class="sello ${bien ? "" : "malo"}" aria-hidden="true">${bien ? (r.calif >= 4.2 ? "¡Qué sazón!" : "Buen día") : "Ni modo"}</span></div>
			<footer>${boton("manana", "Siguiente día", { clase: "verde grande" })}</footer></div>`;
	},

	colonias() {
		const d = Datos.distrito(vista), t = Juego.tiendas[vista], no = Juego.puedeComprarTienda(vista);
		const gente = Math.round((d.trafico - 1) * 100), caro = Math.round((d.mult - 1) * 100);
		const tipos = d.mezcla.map((p, i) => [p, i]).sort((a, b) => b[0] - a[0]).slice(0, 3).map(([, i]) => Datos.CLIENTES[i]);
		return lamina("Colonias", `
			<div class="tira"><button type="button" class="b redondo azul" data-a="colonia" data-d="-1" aria-label="Colonia anterior">${icono("regresar")}</button>
				<ul id="colonias" tabindex="-1">${Datos.DISTRITOS.map((x) => `<li><button type="button" class="b ${x.id === vista ? "puesta" : "claro"}" data-a="ver" data-d="${x.id}" ${x.id === vista ? 'aria-current="true"' : ""}>${Juego.tiendas[x.id] ? icono("palomita", 18) : Juego.fama < x.fama ? icono("candado", 18) : ""}<span>${x.n}</span></button></li>`).join("")}</ul>
				<button type="button" class="b redondo azul voltea" data-a="colonia" data-d="1" aria-label="Colonia siguiente">${icono("regresar")}</button></div>
			<h3 class="local">${d.tienda}</h3><p class="nota">Colonia ${d.colonia}, ${d.alcaldia}</p><p>${d.desc}</p>
			<div class="clientela" aria-label="Clientela principal">${tipos.map((c) => `<figure><img src="${fotos[`cliente:${c.id}`]}" alt=""><figcaption>${c.n}</figcaption></figure>`).join("")}</div>
			${t ? `<p class="nota">${estrellas(t.estrellas)} <b>${t.estrellas.toFixed(1)}</b>. ${t.dias} ${t.dias === 1 ? "día trabajado" : "días trabajados"}${t.gerente ? ", con gerente" : ""}.</p>`
				: `<ul class="notas"><li>${gente > 0 ? `Pasa ${gente}% más gente que en Iztapalapa.` : "Pasa la misma gente que en Iztapalapa."}</li><li>${caro > 0 ? `El taco se vende ${caro}% más caro.` : "El taco se vende igual."}</li></ul>`}`, {
			pie: t ? (vista === Juego.actual ? "<p>Estás trabajando aquí.</p>" + boton("cerrar", "Volver al puesto", { clase: "verde grande" }) : boton("trabajar", "Trabajar aquí", { clase: "verde grande" }))
				: `${no ? `<p>${icono("candado", 18)} ${no}.</p>` : "<p>Se traspasa.</p>"}${boton("comprar", `Comprar ${dinero(d.precio)}`, { clase: "verde grande", apagado: !!no })}`,
		});
	},

	metas() {
		const l = Juego.metasVisibles(), si = l.filter((m) => Juego.metas[m.id]).length, orden = [...l.filter((m) => !Juego.metas[m.id]), ...l.filter((m) => Juego.metas[m.id])];
		return lamina("Metas", `<ul class="filas metas">${orden.map((m) => {
			const v = Juego.progresoMeta(m), ya = Juego.metas[m.id], n = (x) => (m.tipo === "dinero" || m.tipo === "mejor_dia" ? dinero(x) : m.tipo === "mejor_calif" ? (x / 10).toFixed(1) : numero(x));
			return `<li class="${ya ? "ya" : ""}">${ya ? `<i class="listo">${icono("palomita", 20)}</i>` : ""}<div><h3>${m.n}</h3>${ya ? "" : `<span class="linea"><i style="transform:scaleX(${v / m.meta})"></i></span><p>${n(v)} de ${n(m.meta)}</p>`}</div><b>+${dinero(m.premio)}</b></li>`;
		}).join("")}</ul>`, { sub: `${si} de ${l.length} cumplidas` });
	},

	ajustes() {
		const a = Juego.ajustes, barrita = (id, n) => `<label class="barrita" for="a-${id}"><span>${n}</span><input type="range" id="a-${id}" data-ajuste="${id}" min="0" max="1" step="0.05" value="${a[id]}" style="--k:${a[id]}"></label>`;
		return lamina("Ajustes", `${barrita("musica", "Música")}${barrita("efectos", "Efectos")}${barrita("voces", "Voces")}
			<label class="interruptor"><input type="checkbox" data-ajuste="voces_clientes" ${a.voces_clientes ? "checked" : ""}><span>Que hablen los clientes</span></label>
			<section class="bloque"><h3>Partida</h3><p class="nota">Se guarda sola en este dispositivo.</p>${borrando
				? `<div class="duda"><p>Se borran tus ${Object.keys(Juego.tiendas).length > 1 ? `${Object.keys(Juego.tiendas).length} taquerías` : "avances"} y ${dinero(Juego.dinero)}. No se puede deshacer.</p>${boton("borrar", "Borrar partida", { clase: "rojo" })}${boton("noBorrar", "Conservarla", { clase: "claro" })}</div>` : boton("dudarBorrar", "Borrar partida…", { clase: "claro" })}</section>`);
	},
};

function ficha(q, lado, xp = false) {
	const s = (n, v) => `<div><dt>${n}</dt><dd>${puntos(v, 9)}</dd></div>`;
	return `<li class="ficha"><img src="${fotos[`taquero:${q.cara}`]}" alt=""><div><h3>${seguro(q.nombre)}</h3>${xp ? `<p class="nivel">Nivel ${q.nivel}<span class="linea"><i style="transform:scaleX(${Math.min(1, q.xp / (50 * q.nivel))})"></i></span></p>` : ""}<dl>${s("Rapidez", q.vel)}${s("Sazón", q.sazon)}${s("Carisma", q.carisma)}</dl></div><div class="lado">${lado}</div></li>`;
}

// Vuelve a pintar la hoja sin perder el foco ni la posición de lectura.
let pintada = "";
function pintarHoja(enfocar = false) {
	const cual = modo === "dia" || modo === "portada" ? "" : dilema ? "dilema" : panel || modo;
	const foco = hoja.contains(document.activeElement) ? document.activeElement : null, clave = foco && [foco.dataset.a, foco.dataset.d, foco.id, foco.name];
	const alto = cual === pintada ? $(".cuerpo", hoja)?.scrollTop : 0, tira = $("#colonias")?.scrollLeft;
	hoja.innerHTML = cual ? HOJAS[cual]() : "";
	hoja.dataset.hoja = cual;
	if (cual !== pintada && !calma.matches) hoja.firstElementChild?.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.16,1,.3,1)" });
	const cuerpo = $(".cuerpo", hoja);
	if (cuerpo && alto) cuerpo.scrollTop = alto;
	if (tira != null && $("#colonias")) $("#colonias").scrollLeft = tira;
	if (enfocar) $("h2", hoja)?.focus({ preventScroll: true });
	else if (clave) {
		const [a, d, id, nombre] = clave;
		const otro = id ? document.getElementById(id) : nombre ? $(`[name="${nombre}"]:checked`, hoja) : [...hoja.querySelectorAll(`[data-a="${a}"]`)].find((e) => e.dataset.d === d && !e.disabled);
		(otro ?? $("h2", hoja))?.focus({ preventScroll: true });
	}
	pintada = cual;
}

// Le dice al mundo qué parte de la pantalla quedó libre para encuadrar ahí el puesto.
function medir() {
	const h = hueco.getBoundingClientRect(), a = app.getBoundingClientRect();
	mundo.libre = { x: h.left - a.left, y: h.top - a.top, w: Math.max(80, h.width), h: Math.max(80, h.height) };
}

function pintar(enfocar = false) {
	if (app.dataset.modo !== modo) console.info(`taqueria: ${modo}`); // Lo lee android3d/probar.sh
	app.dataset.modo = modo;
	app.dataset.panel = panel;
	pintarBarra();
	pintarAbajo();
	pintarHoja(enfocar);
	mundo.poner(dilema ? "equipo" : { equipo: "equipo", contratar: "equipo", menu: "menu", colonias: "colonias", mejoras: mejoraVista ? `mejora:${mejoraVista}` : "mejoras" }[panel] ?? modo);
	medir();
}

// ---------------------------------------------------------------- cortina metálica entre escenas

const espera = (ms) => new Promise((k) => setTimeout(k, ms));
async function cortina(fn) {
	const c = $("#cortina"), ms = calma.matches ? 0 : 420;
	c.style.transitionDuration = `${ms}ms`;
	c.classList.add("abajo");
	await espera(ms + 30);
	fn();
	await new Promise((k) => requestAnimationFrame(() => requestAnimationFrame(k)));
	await espera(60);
	c.classList.remove("abajo");
}

// ---------------------------------------------------------------- avisos y Doña Chela

export function aviso(texto, tono = "normal", ico = "", ms = 3400) {
	const e = document.createElement("div");
	e.className = `aviso ${tono}`;
	e.innerHTML = ico.startsWith("data:") ? `<img src="${ico}" alt="">` : ico ? icono(ico) : "";
	e.append(Object.assign(document.createElement("p"), { textContent: texto }));
	$("#avisos").append(e);
	while ($("#avisos").children.length > 3) $("#avisos").firstChild.remove();
	setTimeout(() => {
		if (calma.matches) return e.remove();
		e.animate([{ opacity: 1 }, { opacity: 0, transform: "translateY(-10px)" }], { duration: 220, fill: "forwards" }).onfinish = () => e.remove();
	}, ms);
}

const turnoChela = [];
const SENALA = { pedido: "#b-carne", precio: "#b-precio", abrir: '[data-a="abrir"]', contratar: '[data-d="equipo"]' };
function chela(clave, texto = Datos.CHELA[clave].t) {
	if (modo === "dia") {
		aviso(texto, "malo", fotos["taquero:0"], 5200);
		Sonido.decir(Datos.CHELA[clave].voz, 2);
		return;
	}
	turnoChela.push({ clave, texto });
	if (turnoChela.length === 1) mostrarChela();
	else $('[data-a="chela"] span').textContent = "Siguiente";
}
function mostrarChela() {
	document.querySelectorAll(".mira").forEach((e) => e.classList.remove("mira"));
	const m = turnoChela[0];
	cajaChela.hidden = !m;
	if (!m) return Sonido.callar();
	cajaChela.innerHTML = `<img src="${fotos["taquero:0"]}" alt=""><div class="lamina"><p><b>Doña Chela</b> ${m.texto}</p>${boton("chela", turnoChela.length > 1 ? "Siguiente" : "Entendido", { clase: "amarillo" })}</div>`;
	if (!calma.matches) cajaChela.animate([{ opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }], { duration: 280, easing: "cubic-bezier(.16,1,.3,1)" });
	Sonido.decir(Datos.CHELA[m.clave].voz, 2);
	senalar();
}
function senalar() {
	const m = turnoChela[0], e = m && SENALA[m.clave] && $(SENALA[m.clave]);
	if (!e) return;
	e.classList.add("mira");
	e.scrollIntoView({ block: "nearest", behavior: calma.matches ? "auto" : "smooth" });
}

// ---------------------------------------------------------------- el día

function suceso(tipo, d) {
	const c = d.cliente, info = c && Datos.CLIENTES[c.tipo];
	switch (tipo) {
		case "llega":
			if (Math.random() < 0.3) Sonido.vozCliente(info.id, "pide");
			break;
		case "pide":
			Sonido.tocar("picar", 0.1, 0.35);
			break;
		case "servido": {
			flotar(`+${dinero(d.cobro)}`, c, "lana");
			mundo.efectos.cobrar(aX(c.x), aZ(c.y), Math.min(9, 2 + Math.round(d.cobro / 40)));
			Sonido.tocar("monedas", 0.1, 0.45);
			if (d.propina > 0) flotar(`+${dinero(d.propina)} propina`, c, "propina", 1);
			if (d.bebida > 0) Sonido.tocar("refresco", 0.1, 0.4);
			if (d.calif >= 4 && Math.random() < 0.3) Sonido.vozCliente(info.id, "feliz");
			if (c.tipo === 5) flotar(`${d.calif.toFixed(1)} estrellas`, c, "influencer", 2);
			break;
		}
		case "enojado":
			flotar("¡Ya me voy!", c, "enojo");
			Sonido.tocar("error", 0.1, 0.4);
			if (Math.random() < 0.5) Sonido.vozCliente(info.id, "enojo");
			break;
		case "sin_carne":
			if (Juego.vistos.sin_carne) aviso("¡Se acabó la carne!", "malo", "aviso");
			Juego.decir("sin_carne");
			break;
		case "cerrando":
			aviso("Cerrando. Atiende a los que faltan.", "normal", "reloj");
			break;
		case "fin":
			setTimeout(terminar, 500);
	}
}

function flotar(texto, c, clase, renglon = 0) {
	const p = mundo.proyectar(aX(c.x), 2.5, aZ(c.y)), e = document.createElement("b");
	e.dataset.t = texto;
	e.className = `flota ${clase}`;
	e.textContent = texto;
	e.style.left = `${p.x}px`;
	e.style.top = `${p.y - 26 - renglon * 24}px`;
	globos.append(e);
	setTimeout(() => e.remove(), 1500);
}

const burbujas = new Map();
function pintarGlobos() {
	const vivos = new Set();
	if (sim && modo === "dia") {
		const junto = mundo.pixelesPorMetro * 0.78 < 46;
		sim.fila.forEach((c, i) => globo(c, c.paciencia / c.paciencia_max, junto && i > 0));
		for (const q of sim.taqueros) if (q.cliente) globo(q.cliente, q.cliente.estado === "atiende" ? q.progreso / q.total : -1, false, true);
	}
	function globo(c, k, chico, pidiendo = false) {
		let b = burbujas.get(c.id);
		if (!b) {
			const e = document.createElement("div");
			e.className = "globo";
			e.innerHTML = `<img src="${fotos[`taco:${c.taco}`]}" alt=""><b>${c.tacos}</b><i><u></u></i>`;
			globos.append(e);
			burbujas.set(c.id, (b = { e, u: e.querySelector("u") }));
		}
		vivos.add(c.id);
		const persona = mundo.gente.get(c.id);
		if (!persona) return;
		// Quien ya pide lleva el globo en la espalda, para no taparle la cara al taquero
		const p = mundo.proyectar(persona.position.x, pidiendo ? 0.75 : 1.95 * persona.f.alto + 0.1, persona.position.z);
		b.e.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
		const clase = `globo${chico ? " chico" : ""}${pidiendo ? " pidiendo" : k < 0.34 ? " urge" : k < 0.62 ? " medio" : ""}`;
		if (b.e.className !== clase) b.e.className = clase;
		b.u.style.transform = `scaleX(${Math.max(0, k)})`;
	}
	for (const [id, b] of burbujas) if (!vivos.has(id)) { b.e.remove(); burbujas.delete(id); }
}

function abrir() {
	panel = "";
	turnoChela.length = 0;
	mostrarChela();
	sim = Juego.iniciarDia(Juego.actual, suceso);
	modo = "dia";
	velocidad = 1;
	pausa = false;
	for (const k in puestos) delete puestos[k];
	mundo.sim = sim;
	mundo.velocidad = 1;
	mundo.pausa = false;
	const ev = Juego.tienda().evento;
	Sonido.tocar("campana", 0);
	Sonido.ambiente("plancha", 0.3);
	if (ev === "lluvia") Sonido.ambiente("lluvia", 0.45);
	if (ev === "partido") Sonido.tocar("silbato", 0);
	pintar();
	app.focus({ preventScroll: true });
}

function terminar() {
	if (modo !== "dia") return;
	resumen = Juego.cerrarDia(Juego.actual, sim);
	modo = "resultados";
	Sonido.apagarAmbiente();
	const bien = resumen.ganancia > 0 && resumen.calif >= 3.2;
	Sonido.tocar(bien ? "dia_bueno" : "dia_malo", 0);
	if (Juego.tienda().dias <= 3 || Math.random() < 0.3) Sonido.decir(Datos.CHELA[bien ? "buen_dia" : "mal_dia"].voz, 2);
	pintar(true);
}

function manana() {
	cortina(() => {
		modo = "prep";
		sim = mundo.sim = null;
		entrarAPrep();
	});
}

function entrarAPrep() {
	Juego.prepararDia(Juego.actual);
	const t = Juego.tienda();
	dilema = t.dilema ? { id: t.dilema } : null;
	mundo.poner("prep");
	mundo.irA(Juego.actual);
	mundo.hora = 0.1;
	pintar(true);
	if (dilema) {
		const v = Datos.dilema(dilema.id).voz;
		if (v) Sonido.decir(v, 3);
	}
	if (t.dias === 1 && t.taqueros.length === 1) Juego.decir("contratar");
	if (t.evento !== "normal" && t.anunciado !== Juego.dia) {
		t.anunciado = Juego.dia;
		const e = Datos.evento(t.evento);
		aviso(`${e.n} ${e.desc}`, "suceso", e.icono, 5200);
		if (!dilema) Sonido.decir(e.voz, 3);
	}
}

// ---------------------------------------------------------------- lo que hace cada botón

let cambioColonia = 0;
function verColonia(id) {
	vista = id;
	pintarHoja();
	const chip = $(`#colonias [data-d="${id}"]`), tira = $("#colonias");
	if (chip) tira.scrollTo({ left: chip.offsetLeft - tira.clientWidth / 2 + chip.offsetWidth / 2, behavior: calma.matches ? "auto" : "smooth" });
	clearTimeout(cambioColonia);
	const e = $("#escena");
	e.classList.add("cambiando");
	cambioColonia = setTimeout(() => { mundo.irA(id); requestAnimationFrame(() => e.classList.remove("cambiando")); }, 170);
}

function ponerPanel(p, enfocar = true) {
	if (p === "colonias" && panel !== p) vista = Juego.actual;
	const venia = panel;
	panel = p;
	porDespedir = -1;
	borrando = false;
	mejoraVista = "";
	if (venia === "colonias" && p !== "colonias" && mundo.idColonia !== Juego.actual) mundo.irA(Juego.actual);
	Sonido.musica(p === "colonias" ? "mapa" : "tienda");
	pintar(enfocar && !!p);
	if (!p && regreso) [...document.querySelectorAll(`[data-a="panel"][data-d="${regreso}"]`)][0]?.focus();
	if (!p) senalar();
}

const ACCIONES = {
	panel(d, e) {
		if (!hoja.contains(e)) regreso = d;
		ponerPanel(panel === d ? "" : d);
	},
	cerrar: () => ponerPanel(""),
	carne(d) {
		const t = Juego.tienda();
		t.pedido = Math.min(Datos.CARNE_MAX, Math.max(0, t.pedido + Number(d)));
		Juego.guardar();
		pintarHoja();
	},
	sugerido(d) {
		Juego.tienda().pedido = Number(d);
		Juego.guardar();
		pintarHoja();
	},
	abrir,
	pausa() {
		pausa = mundo.pausa = !pausa;
		console.info(`taqueria: ${pausa ? "pausa" : "sigue"}`);
		pintarAbajo();
		$('[data-a="pausa"]')?.focus();
	},
	velocidad() {
		velocidad = mundo.velocidad = { 1: 2, 2: 4, 4: 1 }[velocidad];
		const b = $('[data-a="velocidad"]');
		b.firstElementChild.textContent = `x${velocidad}`;
		b.setAttribute("aria-label", `Velocidad x${velocidad}. Cambiar`);
	},
	manana,
	dudar(d) { porDespedir = Number(d); pintarHoja(); },
	despedir(d) {
		Juego.despedir(Juego.actual, Number(d));
		porDespedir = -1;
		mundo.ponerTaqueros();
		pintar(true);
	},
	contratar(d) {
		if (!Juego.contratar(Juego.actual, Juego.candidatos(Juego.actual)[Number(d)])) return;
		mundo.ponerTaqueros();
		ponerPanel("equipo");
	},
	mejorar(d) {
		if (!Juego.comprarMejora(Juego.actual, d)) return;
		mejoraVista = d;
		mundo.refrescar();
		mundo.celebrar(d);
		pintar();
	},
	agregar(d) {
		if (!Juego.desbloquearTaco(d)) return;
		mundo.refrescar();
		pintar();
	},
	gerente() {
		if (!Juego.contratarGerente(Juego.actual)) return;
		aviso("¡Gerente contratado!", "bueno", "corbata");
		pintar(true);
	},
	decidir(d) {
		const fin = Juego.resolverDilema(Juego.actual, d);
		if (!fin) return;
		dilema.fin = fin;
		mundo.refrescar();
		pintar(true);
	},
	dilemaListo() { dilema = null; pintar(true); },
	ver: (d) => verColonia(d),
	colonia(d) {
		const l = Datos.DISTRITOS, i = Datos.indiceDistrito(vista) + Number(d);
		verColonia(l[(i + l.length) % l.length].id);
	},
	comprar() {
		if (!Juego.comprarTienda(vista)) return;
		mundo.efectos.cobrar(0, 1.5, 24);
		cortina(() => { panel = ""; Sonido.musica("tienda"); entrarAPrep(); });
	},
	trabajar() {
		Juego.actual = vista;
		Juego.guardar();
		cortina(() => { panel = ""; Sonido.musica("tienda"); entrarAPrep(); });
	},
	dudarBorrar() { borrando = true; pintarHoja(); },
	noBorrar() { borrando = false; pintarHoja(); },
	borrar() {
		Juego.borrarPartida();
		cortina(() => { panel = ""; borrando = false; dineroVisto = Juego.dinero; portada(); });
	},
	chela() {
		turnoChela.shift();
		mostrarChela();
	},
	empezar() {
		Sonido.tocar("caja", 0);
		cortina(() => {
			modo = "prep";
			Sonido.musica("tienda");
			const nueva = Juego.partidaNueva;
			entrarAPrep();
			if (nueva) {
				Juego.partidaNueva = false;
				for (const c of ["bienvenida", "pedido", "precio", "abrir"]) Juego.decir(c);
				Juego.guardar();
			} else if (Juego.reporteFuera) {
				const r = Juego.reporteFuera, h = r.segundos / 3600;
				chela("offline", `${Datos.CHELA.offline.t} Estuviste fuera ${h >= 1 ? `${h.toFixed(1)} horas` : `${Math.round(r.segundos / 60)} minutos`} y tus gerentes ganaron ${dinero(r.dinero)}.`);
				Sonido.tocar("monedas", 0);
				Juego.reporteFuera = null;
			}
		});
	},
};

export function portada() {
	modo = "portada";
	const t = Juego.tienda(), d = Datos.distrito(Juego.actual);
	$("#inicio").innerHTML = boton("empezar", Juego.partidaNueva ? "Empezar a vender" : "Seguir vendiendo", { clase: "verde grande" }) + (Juego.partidaNueva ? "" : `<p>${d.tienda}, día ${t.dias + 1}. Traes ${dinero(Juego.dinero)}.</p>`);
	mundo.sim = null;
	mundo.poner("portada");
	mundo.irA(Juego.actual);
	pintar();
	$('[data-a="empezar"]').focus({ preventScroll: true });
}

export function iniciar(elMundo) {
	mundo = elMundo;
	dineroVisto = Juego.dinero;
	document.addEventListener("click", (ev) => {
		const e = ev.target.closest("[data-a]");
		if (!e || e.disabled) return;
		Sonido.despertar();
		if (!["mejorar", "agregar", "contratar", "comprar", "gerente", "empezar", "abrir"].includes(e.dataset.a)) Sonido.tocar("clic", 0.05, 0.6);
		ACCIONES[e.dataset.a](e.dataset.d, e);
	});
	document.addEventListener("pointerdown", Sonido.despertar, { passive: true });
	// Dejar apretado + o − sigue sumando
	let repite = 0;
	const parar = () => clearInterval(repite);
	hoja.addEventListener("pointerdown", (ev) => {
		const e = ev.target.closest('[data-a="carne"]');
		if (!e) return;
		const d = e.dataset.d;
		parar();
		repite = setTimeout(() => { repite = setInterval(() => ACCIONES.carne(d), 90); }, 420);
	});
	for (const n of ["pointerup", "pointercancel", "blur"]) addEventListener(n, () => { clearTimeout(repite); parar(); });
	hoja.addEventListener("input", (ev) => {
		const e = ev.target;
		if (e.name === "precio") {
			Juego.tienda().precio = Number(e.value);
			Juego.guardar();
			mundo.refrescar();
			pintarHoja();
		} else if (e.dataset.ajuste) {
			Juego.ajustes[e.dataset.ajuste] = e.type === "checkbox" ? e.checked : Number(e.value);
			e.style.setProperty("--k", e.value);
			Sonido.actualizarVolumenes();
			Juego.guardar();
		}
	});
	// Al pasar por una mejora, la cámara la enseña en el puesto
	const mirarMejora = (ev) => {
		const id = panel === "mejoras" && ev.target.closest("[data-mejora]")?.dataset.mejora;
		if (!id || id === mejoraVista) return;
		mejoraVista = id;
		hoja.querySelectorAll("[data-mejora]").forEach((e) => e.classList.toggle("viendo", e.dataset.mejora === id));
		mundo.poner(`mejora:${id}`);
	};
	for (const n of ["pointerover", "focusin", "click"]) hoja.addEventListener(n, mirarMejora);
	document.addEventListener("keydown", (ev) => {
		if (ev.key === "Escape" && panel) { ponerPanel(""); return; }
		if (modo === "dia" && !ev.repeat && !ev.ctrlKey && !ev.metaKey) {
			if (ev.key === " " && !ev.target.closest("button, input")) { ev.preventDefault(); ACCIONES.velocidad(); }
			if (ev.key.toLowerCase() === "p") ACCIONES.pausa();
		}
		if (panel === "colonias" && (ev.key === "ArrowRight" || ev.key === "ArrowLeft")) { ev.preventDefault(); ACCIONES.colonia(ev.key === "ArrowRight" ? 1 : -1); }
	});
	// Botón "atrás" de Android (android3d/): cierra lo abierto o pausa la venta. Con `false` la app se va al fondo.
	window.atras = () => {
		if (panel) ponerPanel(panel === "contratar" ? "equipo" : "");
		else if (modo === "dia" && !pausa) ACCIONES.pausa();
		else return false;
		return true;
	};
	new ResizeObserver(medir).observe(hueco);
	Juego.addEventListener("cambio", () => { if (modo !== "carga") pintarBarra(); });
	Juego.addEventListener("aviso", (e) => aviso(e.detail.texto, e.detail.tono));
	Juego.addEventListener("sonido", (e) => Sonido.tocar(e.detail.nombre, 0.04));
	Juego.addEventListener("chela", (e) => chela(e.detail.clave));
	Juego.addEventListener("meta", (e) => { aviso(`Meta cumplida: ${e.detail.meta.n}. +${dinero(e.detail.meta.premio)}`, "bueno", "meta", 5200); Sonido.tocar("meta", 0); });
	Juego.addEventListener("titulo", (e) => { aviso(`Nuevo título: ${Datos.TITULOS[e.detail.indice]}`, "suceso", "fama", 5600); Sonido.tocar("rango", 0); Sonido.decir("anun_rango", 3); });
	calma.addEventListener("change", () => { mundo.calma = calma.matches; });
	mundo.alCuadro = (dt) => {
		if (modo === "dia" && sim && !pausa) {
			for (let i = 0; i < velocidad && !sim.terminado; i++) sim.paso(dt);
			Sonido.ambiente("multitud", Math.min(0.5, 0.15 + sim.fila.length * 0.05));
			pintarTablero();
		}
	};
	mundo.alPintar = pintarGlobos;
}
