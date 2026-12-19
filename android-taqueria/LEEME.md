# La taquería para Android

El juego vive en `juegos/taqueria/` (HTML y JavaScript). Esta carpeta solo lo envuelve con
[Capacitor](https://capacitorjs.com) para hacer el APK.

- Cada vez que cambias algo en `juegos/taqueria/` y lo subes a `main`, GitHub Actions
  (`.github/workflows/taqueria-apk.yml`) arma el APK y lo publica en el Release `taqueria`.
- Enlace fijo de descarga: https://github.com/renesalascold-rgb/Pagina/releases/download/taqueria/LaTaqueria.apk
- `assets/` tiene el ícono y la pantalla de carga; `MainActivity.java` pone el juego a pantalla completa.
- `debug.keystore` es la firma del APK. Debe ser siempre la misma para que el teléfono acepte
  las actualizaciones encima de la versión anterior. Si algún día lo subes a Google Play, haz una firma nueva y secreta.
