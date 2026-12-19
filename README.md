# René Salas · página de trabajo

Página minimalista con mi trabajo: videojuegos, apps, canto (Sopren) y fotografía.
Todo está en un solo archivo: `index.html`.

## Cómo está diseñada

- La base es blanco y negro, con paneles de cristal. Abre en tema oscuro; el botón redondo del menú cambia a claro y el navegador lo recuerda.
- El color lo ponen los proyectos: la luz de fondo toma el color (`c`) y los tonos de la captura del proyecto
  que se está viendo. En la portada manda la vitrina; al bajar, la tarjeta que queda al centro de la pantalla.
- Las fotos salen en blanco y negro y toman color al pasar por el centro de la tira.
- Estilo editorial: el nombre a todo lo ancho en la portada, secciones numeradas con una línea arriba y esquinas menos redondas.
- Justo después de la portada está la **vitrina**: scroll a pantalla completa donde cada pantalla es un proyecto con su captura de fondo,
  su nombre al centro y la lista de proyectos a los lados (tocar un nombre te lleva a ese). Solo salen tus favoritos: los que tienen
  `v:1` y captura (`i`). Para sumar o quitar uno, pon o borra `v:1` en su renglón. Es la versión en JavaScript normal del componente de React FullScreenScrollFX y usa GSAP,
  guardado en `vendor/gsap/` (sin internet ni compilar nada).
- Movimiento: telón de entrada (una vez por visita), números que cuentan en la portada, una cinta de palabras gigantes que se mueve
  con el scroll, títulos que entran letra por letra, tarjetas que se inclinan hacia el cursor, un ecualizador en Sopren y una barra
  de avance arriba. Todo se apaga solo si el sistema pide «reducir movimiento».
- En celular: las secciones están en una barra abajo, al alcance del pulgar; la vitrina cambia su lista por una fila de botones;
  y hay un «modo ligero» (menos desenfoque, fondo sin animar) para que corra bien en teléfonos sencillos.
- El botón de sonido vive en el menú de arriba, junto al de tema.
- La letra es Bricolage Grotesque y va dentro del repo, en `fuentes/` (licencia libre SIL OFL).

## Agregar un juego o una app

1. Abre `index.html` y busca `EDITA AQUÍ`.
2. Copia un renglón de `JUEGOS` o de `APPS` y cambia los datos.
3. En `r` pon el nombre del repo de GitHub, o `null` si todavía no tiene. La página ya no muestra enlaces a GitHub: `r` solo sirve para buscar el APK en sus Releases.
4. Si corre en el navegador, pon en `w` su carpeta (por ejemplo `apps/memo/`): sale el botón para abrirlo en una ventana.
5. Si tiene APK, pon en `a` el enlace de descarga: sale el botón «Descargar APK».
6. Si tienes una captura, guárdala en `img/` y pon su ruta en `i` (por ejemplo `img/memo.webp`): las horizontales se muestran completas
   y las verticales como un celular. Con captura, el proyecto también entra a la vitrina de la portada.
7. Si en `s` pones `En diseño`, el juego baja solo a la lista «En diseño», con su imagen en chico.
8. Si no hay captura, la portada muestra el nombre en grande sobre el color `c`.

## Botón «Descargar APK»

La página revisa sola los Releases de cada repo (campo `r`). Si el último Release trae un archivo `.apk`,
el botón «Descargar APK» aparece sin tocar `index.html`. Hoy publican su APK en Releases `Music`
y `Ejercicio` (Rep, uno nuevo con cada cambio en `main`); los demás lo dejan como artefacto de Actions, que no se puede enlazar para visitantes.

### APK de La taquería

Lo arma este mismo repo: cada cambio en `juegos/taqueria/` que llega a `main` dispara `.github/workflows/taqueria-apk.yml`,
que lo empaqueta con Capacitor (carpeta `android-taqueria/`) y lo publica en el Release `taqueria`. Enlace fijo:
https://github.com/renesalascold-rgb/Pagina/releases/download/taqueria/LaTaqueria.apk

### Enlace corto para descargar Rep

La carpeta `descargar/rep/` manda directo al APK más nuevo de Rep. Sirve para tu perfil, historias y videos:
https://renesalascold-rgb.github.io/Pagina/descargar/rep/

## Enlace corto `probar/`

La carpeta `probar/` era el enlace corto a la sección de testers, que ya no existe. Sigue funcionando: ahora lleva a las apps.

## Agregar fotos

Las fotos de Instagram están en `fotos/ig/` (con miniaturas en `fotos/ig/min/`), agrupadas en álbumes dentro de `FOTOS`.
La tira de «Fotografía» muestra una portada por álbum, con filtros por tema; al tocarla se ve el álbum completo.
Para agregar más sigue `fotos/LEEME.txt`. Las fotos de Sopren van en `SOPREN_FOTOS`.

## Capturas de las portadas

Las imágenes de `img/` son capturas reales de cada juego y app corriendo en el navegador.
Si un proyecto cambia de aspecto, vuelve a tomar la captura y reemplaza el archivo con el mismo nombre.

## Verla en internet (GitHub Pages)

Si el repo se llama `renesalascold-rgb.github.io`, la página queda en
https://renesalascold-rgb.github.io

## Teixnematli dentro de la página

La carpeta `teixnematli/` es una copia de la carpeta `www/` del repo `teixnematliAndroid`
(rama `mejoras-ar-voz-inicio`). Cuando la app cambie, vuelve a copiar esa carpeta aquí.
En la página se abre como las demás, con el botón «Usar aquí» de su tarjeta.

## Juegos y apps que corren aquí

| Carpeta | De dónde sale |
| --- | --- |
| `juegos/linaje/` | Exportación web de Godot del repo `Linaje` (preset «Web», sin hilos) |
| `juegos/motor/` | El motor de Godot 4.8 para web, compartido por los juegos de Godot |
| `juegos/ha-lugar/` | Copia del repo `ha-lugar` (sin `arte/` ni `pruebas/`) |
| `juegos/taqueria/` | La taquería: el juego vive aquí mismo (HTML y JavaScript, sin compilar). El APK de Android se arma con Capacitor a partir de esta carpeta |
| `apps/memo/`, `apps/arco/`, `apps/rep/` | Copia de la carpeta `www/` de `Memo-`, `Arco` y `Ejercicio` |
| `apps/ahorro-a-golpes/` | Copia del `index.html` de `ahorro-a-golpes` |

Última Fogata no se copia aquí: su repo la publica solo en su propio GitHub Pages
(`https://renesalascold-rgb.github.io/UltimaFogata/`) con cada cambio en `main`, y la página la abre desde ahí.

Cuando uno cambie, vuelve a copiar su carpeta. Para Linaje: en Godot, Proyecto > Exportar > Web, y de lo exportado
copia `index.pck` como `juegos/linaje/linaje.pck` (y actualiza su tamaño en `fileSizes` dentro de `juegos/linaje/index.html`).
Si cambias de versión de Godot, también hay que cambiar `juegos/motor/`.

## Ko-fi

El botón de la barra de arriba y el de Contacto llevan a https://ko-fi.com/srcoldplaysp.
