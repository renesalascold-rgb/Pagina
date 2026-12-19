# René Salas · página de trabajo

Página sencilla con mi trabajo: videojuegos, apps, canto (Sopren) y fotografía.
Todo está en `index.html`, sin librerías. Sale clara u oscura según el sistema de quien la visita.

## Agregar un juego o una app

Abre `index.html`, busca `EDITA AQUÍ`, copia un renglón de `JUEGOS` o de `APPS` y cambia los datos.
Ahí mismo se explica cada campo. Usa descripciones de una frase y capturas de 1100×700.
Si el repo (`r`) publica un `.apk` en sus Releases, el enlace «Descargar APK» sale solo.

### Enlace corto para descargar Rep

La carpeta `descargar/rep/` manda directo al APK más nuevo de Rep. Sirve para tu perfil, historias y videos:
https://renesalascold-rgb.github.io/Pagina/descargar/rep/

## Enlace corto `probar/`

La carpeta `probar/` era el enlace corto a la sección de testers, que ya no existe. Sigue funcionando: ahora lleva a las apps.

## Agregar fotos

Las fotos de Instagram están en `fotos/ig/` (con miniaturas en `fotos/ig/min/`), agrupadas en álbumes dentro de `FOTOS`.
Se ven los primeros 8 y un botón abre los demás, así que pon arriba tus favoritos.
Para agregar más sigue `fotos/LEEME.txt`.

## Capturas de las portadas

Las imágenes de `img/` son capturas reales de cada juego y app corriendo en el navegador.
Si un proyecto cambia de aspecto, vuelve a tomar la captura y reemplaza el archivo con el mismo nombre.

## Verla en internet (GitHub Pages)

Si el repo se llama `renesalascold-rgb.github.io`, la página queda en
https://renesalascold-rgb.github.io

## Teixnematli dentro de la página

La carpeta `teixnematli/` es una copia de la carpeta `www/` del repo `teixnematliAndroid`
(rama `mejoras-ar-voz-inicio`). Cuando la app cambie, vuelve a copiar esa carpeta aquí.
En la página se abre como las demás, con el enlace «Abrir».

## Juegos y apps que corren aquí

| Carpeta | De dónde sale |
| --- | --- |
| `juegos/linaje/` | Exportación web de Godot del repo `Linaje` (preset «Web», sin hilos) |
| `juegos/motor/` | El motor de Godot 4.8 para web, compartido por los juegos de Godot |
| `juegos/ha-lugar/` | Copia del repo `ha-lugar` (sin `arte/` ni `pruebas/`) |
| `apps/memo/`, `apps/arco/`, `apps/rep/` | Copia de la carpeta `www/` de `Memo-`, `Arco` y `Ejercicio` |
| `apps/ahorro-a-golpes/` | Copia del `index.html` de `ahorro-a-golpes` |

Última Fogata no se copia aquí: su repo la publica solo en su propio GitHub Pages
(`https://renesalascold-rgb.github.io/UltimaFogata/`) con cada cambio en `main`, y la página la abre desde ahí.

Cuando uno cambie, vuelve a copiar su carpeta. Para Linaje: en Godot, Proyecto > Exportar > Web, y de lo exportado
copia `index.pck` como `juegos/linaje/linaje.pck` (y actualiza su tamaño en `fileSizes` dentro de `juegos/linaje/index.html`).
Si cambias de versión de Godot, también hay que cambiar `juegos/motor/`.

## Ko-fi

El enlace de Contacto lleva a https://ko-fi.com/srcoldplaysp.
