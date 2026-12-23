# René Salas · página de trabajo

Página con mi trabajo: videojuegos, apps, música y fotografía.
En vivo: https://renesalascold-rgb.github.io/Pagina/

| Qué | Dónde |
| --- | --- |
| La página principal y todos los datos | `index.html` (busca `EDITA AQUÍ`) |
| El fondo de la portada y la vitrina | `enfoque.js` |
| La ventana para jugar, el botón «Atrás» y la pantalla completa | `ventana.js` |
| Los clips de los juegos | `clips/` |
| La ficha de cada proyecto | `p/<nombre>/` (las crea `herramientas/fichas.mjs`; no se editan a mano) |
| Las pantallas reales de cada app | `img/apps/` |
| La imagen que sale al compartir | `img/portada.jpg` y `p/<nombre>/portada.jpg` (las crea `herramientas/portadas.mjs`) |

## Cómo está diseñada

- La base es blanco y negro. Abre en tema oscuro; el botón redondo del menú cambia a claro y el navegador lo recuerda.
  El color lo ponen los proyectos: la luz de fondo toma los tonos del que se está viendo.
- **Portada:** los favoritos corren de fondo en píxeles grandes. El cursor es una lente que los deja ver nítidos (en celular la lente
  pasea sola) y al bajar se van enfocando hasta quedar claros en la vitrina. Es un solo lienzo WebGL (`enfoque.js`), sin librerías;
  si el navegador no lo permite, se ve la captura normal. El botón de pausa detiene los clips y se recuerda.
- **Vitrina:** cada pantalla de scroll es un favorito. Salen los proyectos que tienen `v`, en ese orden: `v:1` abre la portada.
  Usa GSAP, guardado en `vendor/gsap/`.
- **Tarjetas:** las que tienen clip (`m`) se mueven al pasar el mouse o, en celular, al quedar al centro.
- **Ventana para jugar:** el botón «Atrás» la cierra sin salirse de la página. «Pantalla completa» también acuesta el juego si lleva `h:1`;
  en iPhone, que no lo permite, abre el juego solo.
- **Buscador:** con la lupa del menú, la tecla `/` o Ctrl+K. Encuentra juegos, apps, videos, álbumes, redes y cómo contratarte.
  No importa si escriben en plural. Las palabras extra de cada proyecto van en `q`.
- **Música:** mientras suena un video, la luz de fondo y el ecualizador laten con la canción.
  Cada video arranca con su botón «Reproducir»; después mandan los controles del navegador.
- **Tableta:** las tarjetas van de dos en dos; si el número es impar, la primera ocupa todo el ancho.
- **Fotografía:** en tira de álbumes o en hoja de contactos. En la foto grande se puede deslizar con el dedo.
- **Contacto:** arma el mensaje de WhatsApp con lo que necesitan, la fecha y el lugar. «Pedir una sesión de fotos» llega con esa opción elegida.
- En iPhone y iPad no se ofrecen los APK, porque ahí no sirven.
- Todo el movimiento se apaga si el sistema pide «reducir movimiento», y los clips no se bajan con «ahorro de datos».
- La letra es Bricolage Grotesque y va dentro del repo, en `fuentes/` (licencia libre SIL OFL).

## Agregar un juego o una app

1. Abre `index.html` y busca `EDITA AQUÍ`.
2. Copia un renglón de `JUEGOS` o de `APPS` y cambia los datos. `d` es la descripción completa, que sale en su ficha, y `b` un resumen
   de hasta 90 letras para la tarjeta y la vitrina.
3. Si corre en el navegador, pon en `w` su carpeta (por ejemplo `apps/memo/`): sale el botón para abrirlo en una ventana.
   Si es un juego que se ve mejor con el celular acostado, agrega `h:1`: sale el aviso de girarlo.
4. Si tiene APK, guárdalo en `descargar/apk/` y pon su ruta en `a`: sale el botón «Descargar APK» con su peso.
5. Si tienes una captura, guárdala en `img/` y pon su ruta en `i` (por ejemplo `img/memo.webp`): las horizontales se muestran completas
   y las verticales como un celular. Si la captura es de celular y tienes una ancha, ponla en `g` para la vitrina.
   Si es una ilustración y no una captura, agrega `il:1` para que la página no diga que es una captura.
   Para que salga en la vitrina, agrega `v` con su lugar (`v:6`).
6. Si en `s` pones `En diseño`, el juego baja solo a la lista «En diseño», con su imagen en chico.
7. Si no hay captura, la portada muestra el nombre en grande sobre el color `c`.
8. Si tienes un clip corto del juego corriendo (6 a 8 segundos, 960 de ancho, `.mp4` sin sonido, menos de 600 KB), guárdalo en `clips/` y ponlo en `m`.
9. Si tienes pantallas reales de la app, guárdalas como `img/apps/<nombre>-1.webp`, `-2.webp`… (480 × 960) y describe cada una en `t`.
   Salen en su ficha, en «Así se ve».
10. Corre `node herramientas/fichas.mjs`. Crea la ficha del proyecto y actualiza los enlaces del pie, el peso de los APK y el `sitemap.xml`.
   Hazlo también cuando cambies una descripción o un APK, para que la ficha no se quede atrás. Mientras no exista la ficha,
   su enlace lleva a la tarjeta del proyecto (lo hace `404.html`).
11. Para la imagen que sale al compartir, sigue los pasos que están arriba de `herramientas/portadas.mjs`.

`juegos/taqueria-3d/` es una copia de `web3d/` del repo `LaTaqueria` (sin `pruebas/`). Para actualizarla, vuelve a copiar esa carpeta.

## Botón «Descargar APK»

Los APK viven aquí, en `descargar/apk/`, para que los repos de las apps puedan ser privados. El nombre del archivo no lleva
versión, así el enlace nunca cambia. Para actualizar una app, baja el APK del último Release de su repo, reemplaza el archivo y corre
`node herramientas/fichas.mjs` para que el botón diga el peso nuevo.

| Archivo | Repo | Versión |
| --- | --- | --- |
| `UltimaFogata.apk` | `UltimaFogata` | v1.20 |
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
Los filtros salen en el orden de `FOTO_TEMAS`. Para agregar más sigue `fotos/LEEME.txt`.
Las fotos de música van en `MUSICA_FOTOS`. Las de ahora (`fotos/en-vivo-1.webp` a `-4.webp`) se sacaron del video de Boogie Wonderland.

## Agregar videos de música

Los videos van en `videos/` y salen en la sección de Música: el primero de la lista hasta arriba y los demás al final. Guarda el `.mp4` y una imagen de portada (`.webp`, 3:2)
y agrega un renglón a `MUSICA_VIDEOS`, dentro de `EDITA AQUÍ`. Se muestran recortados a 3:2; en pantalla completa se ven enteros.
Si el video lleva letra o no debe recortarse, agrega `w:1` y sale completo en 16:9.
No se descargan hasta que alguien les da reproducir.

## Capturas de las portadas

Las de los juegos y las de Teixnematli, Arco, Rep, Ahorro a golpes y HerreroApp son capturas reales.
Las de Memo, Amoxcalli, Cuicacalli, Grabadora, Costup y FotoShow son ilustraciones (`il:1`). Memo y Amoxcalli llevan enfrente
su primera pantalla real. **A Cuicacalli, Grabadora, Costup y FotoShow les faltan pantallas reales:** tómalas en tu celular y agrégalas con `t`.

Las pantallas de `img/apps/` se tomaron con contenido de ejemplo: «Las mañanitas» en Memo y dos libros de dominio público en Amoxcalli.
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
| `juegos/linaje/`, `juegos/ultima-fogata/` | Exportación web de Godot de los repos `Linaje` y `UltimaFogata` (preset «Web», sin hilos) |
| `juegos/taqueria/` | La taquería 2D ya no existe: esta carpeta solo manda los enlaces viejos a la 3D |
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
