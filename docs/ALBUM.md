# El álbum: 25 fotos y 10 videos, todo horizontal

**RLR · Ricardo López Reyero** · desde el 15 de diciembre de 2026

Vive en el tablero, en «Fotos, videos y voz» (`/persona#medios`). Sirve para que una persona cuente quién es con lo que ya tiene en su teléfono.

## Las reglas

1. **Un solo formato: 16:9**, como YouTube. Cada foto se enseña en 1920 × 1080; su miniatura, en 640 × 360. El servidor mide cada cuadro y rechaza lo que no sea horizontal.
2. **Caben 25 fotos y 10 videos**, y 5 GB en total por persona. Foto: hasta 40 MB. Video: hasta 500 MB.
3. **El original se guarda.** La foto, hasta 4096 px y sin ubicación. Volver a acomodar nunca le quita calidad, porque siempre se parte del original. Solo lo ve su dueño.
4. **Se ve igual que siempre:** con la puerta abierta y si la persona lo encendió para esa charla (`mis_medios`).
5. **Las descripciones no mueven el porcentaje.** Aquí no se elige a nadie por la foto.

## Cómo se acomoda una foto que no es horizontal

| Qué hay | Qué se hace |
|---|---|
| Caras que caben en el recorte | El cuadro se acomoda para que salgan, con aire arriba |
| Una cara muy de cerca | La foto va completa, al centro, con un fondo difuminado de ella misma |
| Sin caras, con algo principal (un perro, un platillo) | Manda eso; si no cabe, va completa |
| La IA no contestó | Una foto vertical va completa: no se recorta a ciegas |

Después, cada quien la mueve: arrastrar, acercar (con dos dedos o la barra) o «Foto completa».

**El video no se vuelve a comprimir ni se recorta de verdad.** Se guarda tal cual y se enseña por una ventana de 16:9 (`marco`). Uno vertical va completo con los lados difuminados. El archivo entero sí viaja a quien puede verlo.

## Las descripciones

La IA (`@cf/qwen/qwen3.8-27b`, en Workers AI) ve el cuadro ya recortado, o cuatro momentos del video, y escribe el `alt`, una descripción y de 3 a 8 etiquetas. Tiene prohibido opinar del cuerpo, decir quién es alguien y adivinar edad, parentesco, origen, religión o salud. La persona corrige o dicta la suya, y esa manda.

También avisa de tres cosas: `desnudo` (nadie más la ve), `documento` y `menores` (solo se le avisa a su dueño). Es una IA: puede equivocarse.

Nadie más ve una foto hasta que se leyó. Si falla tres veces, se muestra sin descripción. Lo que quedó pendiente porque se cerró la página lo termina el cron de cada tres minutos. Tope: 250 lecturas por persona al día.

## Instagram y Facebook

**Pegar la liga no funciona, y no es una limitación nuestra:** las API oficiales de Instagram solo aceptan cuentas profesionales, y la de Facebook pide una revisión de la app para leer fotos. Leer la página por fuera va contra sus reglas.

Lo que sí hay: cada quien pide su archivo a Meta y lo abre aquí. `public/js/exportado.js` lee el ZIP dentro del navegador, sin subirlo y sin cargarlo completo. Enseña las últimas 60 y solo sube las escogidas. Los mensajes se saltan.

La estructura del archivo no está documentada por Meta y cambia, así que el lector es tolerante: busca fotos y videos en cualquier carpeta. La fecha sale de sus JSON, si no de la carpeta `AAAAMM`, si no del ZIP.

## Dónde está cada cosa

- `src/album.js` — tabla `album`, topes, permisos, lectura con IA y entrega de archivos.
- `src/album-util.js` — medir, limpiar y acotar (sin base de datos).
- `public/js/encuadre.js` — las cuentas del 16:9 y el dibujo.
- `public/js/album.js` — la pantalla: subir, acomodar, grabar, traer de redes.
- `public/js/exportado.js` — el lector de archivos de Instagram y Facebook.
- `public/js/pase.js` — la presentación a pantalla completa.
- `scripts/pruebas-album.mjs` — 17 pruebas; detienen el despliegue si alguna falla.

En R2, junto a cada original: `.cuadro` (1920 × 1080), `.vista` (640 × 360) y, en los videos, `.hoja` (los cuatro momentos).

## Lo que sigue

Como todo ya es 16:9, la presentación se puede convertir en un video descargable, con música. Todavía no está hecho.
