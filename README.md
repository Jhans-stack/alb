# TP-ALGORITMOS — Red Eye

Página web con video de fondo (ojo de anime rojo), sombras de un hombre y una mujer,
efectos de ambiente y un mensaje final. **La animación dura lo que dura la canción.**

## Estructura
- `index.html`, `css/style.css`, `js/script.js`, `js/embers.js`, `js/lyrics.js`
- `lib/gsap.min.js` (animación, incluido)
- `assets/video/fondo.mp4`, `assets/img/`, `assets/audio/`

## Audio
Coloca tu canción en `assets/audio/` como `musica.mp3` (o `musica.wav`).
La línea de tiempo se calcula sola con la duración del audio (Duvet dura 3:23): las sombras se alternan
y se encuentran, y el mensaje final aparece unos 6 s antes de terminar
(cambia `FINAL_LEAD` en `js/script.js`).

## Letra (subtítulos)
Pega la letra en formato LRC en `js/lyrics.js`:
```
[00:12.50] Primera linea
[00:18.00] Segunda linea
```
Se muestra a un costado en escritorio y abajo en celular.

## Ver
Doble clic en `index.html` o Live Server de VS Code.

