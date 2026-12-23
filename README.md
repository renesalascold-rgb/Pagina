# René Salas · página de trabajo

Página minimalista con mi trabajo: videojuegos, apps, música y fotografía.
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
  con el scroll, títulos que entran letra por letra, tarjetas que se inclinan hacia el cursor, un ecualizador en Música y una barra
  de avance arriba. Todo se apaga solo si el sistema pide «reducir movimiento».
- En celular: las secciones están en una barra abajo, al alcance del pulgar; la vitrina cambia su lista por una fila de botones;
  y hay un «modo ligero» (menos desenfoque, fondo sin animar) para que corra bien en teléfonos sencillos.
- El botón de sonido vive en el menú de arriba, junto al de tema.
- La letra es Bricolage Grotesque y va dentro del repo, en `fuentes/` (licencia libre SIL OFL).

## Agregar un juego o una app

1. Abre `index.html` y busca `EDITA AQUÍ`.
2. Copia un renglón de `JUEGOS` o de `APPS` y cambia los datos.
3. Si corre en el navegador, pon en `w` su carpeta (por ejemplo `apps/memo/`): sale el botón para abrirlo en una ventana.
4. Si tiene APK, guárdalo en `descargar/apk/` y pon su ruta en `a`: sale el botón «Descargar APK».
5. Si tienes una captura, guárdala en `img/` y pon su ruta en `i` (por ejemplo `img/memo.webp`): las horizontales se muestran completas
   y las verticales como un celular. Con captura, el proyecto también entra a la vitrina de la portada.
6. Si en `s` pones `En diseño`, el juego baja solo a la lista «En diseño», con su imagen en chico.
7. Si no hay captura, la portada muestra el nombre en grande sobre el color `c`.

`juegos/taqueria-3d/` es una copia de `web3d/` del repo `LaTaqueria` (sin `pruebas/`). Para actualizarla, vuelve a copiar esa carpeta.

## Botón «Descargar APK»

Los APK viven aquí, en `descargar/apk/`, para que los repos de las apps puedan ser privados. El nombre del archivo no lleva
versión, así el enlace nunca cambia. Para actualizar una app, baja el APK del último Release de su repo y reemplaza el archivo.

| Archivo | Repo | Versión |
| --- | --- | --- |
| `UltimaFogata.apk` | `UltimaFogata` | v1.20 |
| `LaTaqueria.apk` | `LaTaqueria` | v1.1 |
| `LaTaqueria3D.apk` | `LaTaqueria` (Release `3d-…`) | 3d-v1.11 |
| `Linaje.apk` | `Linaje` | v1.17 |
| `Memo.apk` | `Memo-` | v1.7 |
| `Cuicacalli.apk` | `Music` | build-7 |
| `Arco.apk` | `Arco` | v1.11 |
| `Rep.apk` | `Ejercicio` | v1.28 |
| `Costup.apk` | `costuapp` | v1.9 |
| `HerreroApp.apk` | `HerreroApp` | v1.41 |
| `FotoShow.apk` | `FotoShow` | v1.3 |

GitHub no acepta archivos de más de 100 MB, y cada versión nueva se queda en el historial del repo.

### Enlace corto para descargar Rep

La carpeta `descargar/rep/` descarga `descargar/apk/Rep.apk`. Sirve para tu perfil, historias y videos:
https://renesalascold-rgb.github.io/Pagina/descargar/rep/

## Enlace corto `probar/`

La carpeta `probar/` era el enlace corto a la sección de testers, que ya no existe. Sigue funcionando: ahora lleva a las apps.

## Agregar fotos

Las fotos de Instagram están en `fotos/ig/` (con miniaturas en `fotos/ig/min/`), agrupadas en álbumes dentro de `FOTOS`.
La tira de «Fotografía» muestra una portada por álbum, con filtros por tema; al tocarla se ve el álbum completo.
Para agregar más sigue `fotos/LEEME.txt`. Las fotos de música van en `MUSICA_FOTOS`.

## Agregar videos de música

Los videos van en `videos/` y salen en la sección de Música, arriba de sus fotos. Guarda el `.mp4` y una imagen de portada (`.webp`, 3:2)
y agrega un renglón a `MUSICA_VIDEOS`, dentro de `EDITA AQUÍ`. Se muestran recortados a 3:2; en pantalla completa se ven enteros.
Si el video lleva letra o no debe recortarse, agrega `w:1` y sale completo en 16:9.
No se descargan hasta que alguien les da reproducir.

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
| `juegos/linaje/`, `juegos/ultima-fogata/`, `juegos/taqueria/` | Exportación web de Godot de los repos `Linaje`, `UltimaFogata` y `LaTaqueria` (preset «Web», sin hilos) |
| `juegos/motor/` | El motor de Godot 4.8 para web, compartido por los juegos de Godot |
| `juegos/ha-lugar/` | Copia del repo `ha-lugar` (sin `arte/` ni `pruebas/`). En `js/config.js`, `PUBLICO` apunta a esta página |
| `apps/memo/`, `apps/arco/`, `apps/rep/` | Copia de la carpeta `www/` de `Memo-`, `Arco` y `Ejercicio` |
| `apps/ahorro-a-golpes/` | Copia del `index.html` de `ahorro-a-golpes` |

Cuando uno cambie, vuelve a copiar su carpeta. Para los juegos de Godot: Proyecto > Exportar > Web, y de lo exportado copia
`index.pck` sobre el `.pck` de su carpeta (por ejemplo `juegos/linaje/linaje.pck`) y actualiza su tamaño en `fileSizes`,
dentro del `index.html` de esa carpeta.
Si cambias de versión de Godot, también hay que cambiar `juegos/motor/`.

## Ko-fi

El botón de la barra de arriba y el de Contacto llevan a https://ko-fi.com/srcoldplaysp.
