# Cupido Algorítmico 💘

**Ver en vivo: https://cupido.capitaltorreon.com**

**No es una app de citas. Es un sistema de detección de parejas.**

<!-- Autor: Ricardo López Reyero · RLR · rev 181218 -->

Te registras, respondes 43 preguntas una sola vez, y no pasa nada más. No hay swipes, no hay fotos como moneda de cambio, no hay conversaciones forzadas. Si algún día el algoritmo encuentra a alguien con quien tu compatibilidad supera el **90 %**, les avisamos a los dos al mismo tiempo — pero **la puerta no se abre hasta que los dos digan que sí**. Si nunca pasa, nunca te molestamos.

**La regla de la casa: aquí manda ella.** Cupido está hecho para que una mujer encuentre a la persona correcta, a gusto y en control. Si ella bloquea, queda bloqueado; si diez mujeres distintas bloquean al mismo hombre, queda fuera para siempre. Completa en [docs/ELLA.md](docs/ELLA.md) y en [cupido.capitaltorreon.com/ella](https://cupido.capitaltorreon.com/ella).

## El demo

| | |
|---|---|
| **Entrar** · `/entrar` | Sin contraseñas. Con tu correo te mandamos un enlace mágico (vale 20 minutos, un solo uso); si no tienes cuenta, se crea con ese correo. O la **cuenta demo a un clic** (`/demo`): entras al tablero de Diego, una persona ficticia, con el interruptor "cuenta demo" encendido que no se apaga: si lo tocas, te invita a crear tu cuenta. |
| **Tablero de la persona** · `/persona` | Menú lateral: inicio con camino y logros, coincidencias de 90 % hacia arriba, aceptaciones, avisos, lo que más pesa, sus respuestas por categoría, privacidad, pausa y cerrar sesión. |
| **Panel administrativo** · `/admin` | Cifras, matriz completa, vetos explicados, el cálculo de cada par en las dos direcciones, puertas, corrida del matching por fases, laboratorio de pesos, artículos y bitácora en vivo. |
| **Artículos** · `/articulos` | Cualquiera publica sin crear cuenta. |
| **Compartir** · `/compartir` | Todo para hablar de Cupido: 325 frases en la medida de Instagram, Facebook, TikTok y YouTube (entre ellas, 50 «verdades incómodas» con su fuente), la cuenta completa en orden de publicación, 154 videos verticales (sin audio o con música), mensajes de WhatsApp, código para páginas, la marca y los paquetes para bajarlo todo. La misma sección vive en el tablero, con la liga personal. |
| **Cuestionario** · `/cuestionario` | Las 43 preguntas conectadas a tu cuenta: autoguardado y el motor te cruza al terminar. |
| **Dirección** · `/ceo` | El perfil de quien va a dirigir Cupido y ejecutar el go-to-market: cómo es, qué tiene que saber y poder hacer, las metas con fecha y una prueba en vez de currículum. Pública, sin listar en buscadores. |
| **La página de una persona** · `/fernanda` | La primera: enseña a alguien en su mejor versión y, al final, el mismo formulario de entrada de Cupido para contestar las 43 preguntas. Nombre con apellidos cambiados, fotos de su twin digital (hecho con IA a partir de una descripción, no de sus fotos) y nada que lleve a ella. Quien entra desde ahí queda marcado en `ajustes.pagina`. Diseño reutilizable en `public/css/pagina.css`. Pública, sin listar en buscadores. |
| **La página de Ricardo** · `/ricardo` | La segunda, escrita en primera persona: él contándose. Fotos 16:9 de su twin digital (11 escenas: mar, código, escenario, buceo, esquí…), un bloque «te lo digo de frente» con lo que todavía trabaja, lo íntimo borroso con `secreto()` y, al final, «Ricardo en pocas palabras»: la lista con botón para copiarla. Estilos propios en `public/css/ricardo.css` (prefijo `rz-`); imagen de la liga desde `scripts/paginas/liga-ricardo.html`. Pública, sin listar en buscadores. |
| **Sus anuncios** · `/fernanda/anuncios` | El kit para Meta: 6 anuncios × 3 tamaños (1:1, 4:5, 9:16) con textos para copiar, la campaña armada, descargas con nombre y un ZIP. Imágenes: `scripts/paginas/anuncios-fernanda.html` → `node scripts/anuncios-fernanda.mjs`; textos: `public/fernanda/anuncios.json`; ZIP: `python3 scripts/zip-anuncios-fernanda.py`. Quien entra por un anuncio guarda su `utm_content` en `ajustes.anuncio`. |
| **Go-to-market** · `/gtm` | Privado, solo para correos de la casa, en cinco partes (Estrategia, Tareas, El CEO, Candidatas, Proyecciones): la estrategia para llegar a 10 millones de perfiles vivos, los atajos, a quién buscar y una lista de 244 actividades cuyas palomitas se guardan con nombre y fecha. Entre ellas van 19 puntos de control: las metas de usuarios al mes y de ingreso al mes, con el dato real de hoy al lado. Al final, las proyecciones a 18 años: lo que entra y lo que se gasta, en gráfica y en tabla. |

Sin contraseñas a propósito: el correo es la cuenta (enlace mágico) y el demo está a un clic. Lo que falta para abrirlo a personas reales (admin protegido, privacidad de datos sensibles, verificación de identidad, dominio propio para el correo…) está en **[la lista completa](docs/RUTA.md)**.

## Por qué

Las apps de citas actuales optimizan lo contrario a lo que prometen:

- **Optimizan atención, no parejas.** Su negocio es que sigas dentro, no que salgas emparejado.
- **El filtro primario es físico.** La foto decide en dos segundos algo que debería decidirse con información de años: valores, planes de vida, forma de pelear, forma de amar.
- **Generan incertidumbre infinita.** Cientos de opciones mediocres producen parálisis, no pareja.

Cupido Algorítmico invierte la lógica: **máxima información, mínimo ruido**. Solo te enteras de que alguien existe cuando la evidencia de compatibilidad es abrumadora — y aun así, nadie entra a tu vida si tú no dices que sí.

## Cómo decide (versión 2)

1. **Vetos de ida y vuelta**: los innegociables de los dos (edad, distancia, hijos, exclusividad, fe con práctica, hábitos, política, innegociables íntimos). Eliminan el par y se explican. Un dato que falta nunca veta.
2. **Diez dimensiones en las dos direcciones**: lo que tú necesitas contra lo que la otra persona da natural, y al revés.
3. **Pesos personales**: lo sexual y lo espiritual pesan distinto para cada quien, según lo que hace y qué tan negociable lo declara. Conflicto y valores nunca bajan.
4. **Media geométrica + media armónica**: una dimensión mala no se compensa, y un match bueno solo para uno se hunde.
5. **Techos y calidad**: una dimensión desastrosa limita el total; la claridad con la que se describió el menos claro de los dos también.
6. **Umbral de 90 % y puerta con doble sí.**

Detalle completo, incluida la revisión de lo sexual y lo espiritual: **[MODELO.md](MODELO.md)**.

## Estructura del repo

- [`MANIFIESTO.md`](MANIFIESTO.md) — Por qué existe esto, en una página.
- [`PREGUNTAS.md`](PREGUNTAS.md) — Las 43 preguntas con el razonamiento de cada una y los cambios de la v2.
- [`MODELO.md`](MODELO.md) — Cómo se calcula el porcentaje, por qué 90 % y por qué la puerta.
- [`EXPERIENCIA.md`](EXPERIENCIA.md) — La experiencia de respuesta y la primera impresión multimedia.
- [`docs/RUTA.md`](docs/RUTA.md) — **La lista completa** de lo que falta, priorizada.
- [`docs/RECORRIDO.md`](docs/RECORRIDO.md) — **El recorrido**: cómo recibe Cupido a cada persona, con una voz para ella y otra para él.
- [`docs/COMPARTIR.md`](docs/COMPARTIR.md) — **Compartir**: 325 frases en la medida de cada red, la serie «Verdades incómodas» con sus fuentes, el orden de publicación, 154 videos cortos con música o sin ella, el taller, WhatsApp, el código para páginas, la marca, y cómo se pintan las piezas y se fabrican los videos.
- [`docs/GTM.md`](docs/GTM.md) — **El go-to-market**: qué trae `/gtm`, quién entra, dónde se edita el plan y la lista, y las reglas para tocarla.
- [`docs/APP.md`](docs/APP.md) — **Cupido como app**: cómo se instala en cada equipo, qué guarda y qué no, pantalla completa y el código para entrar desde el iPhone.
- [`docs/LEGAL.md`](docs/LEGAL.md) — **Aviso de privacidad y términos**: cómo se aceptan, cómo se cambia un texto, qué pasa al borrar una cuenta y cómo se atiende una solicitud.
- [`docs/PANTALLA.md`](docs/PANTALLA.md) — **Privacidad en pantalla**: nombres y fotos borrosos con un toque, para grabar sin enseñar de quién es.
- [`docs/SONIDOS.md`](docs/SONIDOS.md) — **El sonido**: un toque lo apaga, qué calla y qué no, las cuatro familias y los 26 sonidos.
- [`docs/PAGOS.md`](docs/PAGOS.md) — **El libro de cobros**: cómo se anota cada peso una sola vez (aviso de Stripe, lectura cada pocos minutos y conciliación diaria), qué ve cada quien y cómo se prueba.
- [`docs/ALBUM.md`](docs/ALBUM.md) — **El álbum**: 25 fotos y 10 videos en 16:9, cómo se acomodan, quién los describe y cómo se traen de Instagram o Facebook.
- [`docs/CORREOS.md`](docs/CORREOS.md) — **Los correos**: las reglas, los tonos, los 23 correos y cómo se revisan (Gmail corta a los 102 KB; el nuestro más pesado anda en 14).
- `public/js/preguntas.js` — el cuestionario v2 (fuente única de verdad).
- `public/js/motor.js` — el motor de compatibilidad v2 (lo usan el servidor y el navegador).
- `src/` — Worker de Cloudflare: API, base de datos D1, puertas, avisos, artículos.
- `seed/sinteticos/` — 60 personas sintéticas de Guadalajara (30 parejas que solo coinciden entre sí). Detalle en `docs/SINTETICOS.md`.
- `public/` — landing, panel de personas, panel admin, cuestionario, editor de artículos.
- `seed/` — las 20 personas ficticias (respuestas estructuradas + textos) y los artículos iniciales.
- `scripts/probar-motor.mjs` — imprime la matriz 10 × 10 y el detalle de cualquier par.
- `scripts/pruebas-motor.mjs` — 17 pruebas del motor; `npm run deploy` no despliega si alguna falla.
- `scripts/pruebas-dictado.mjs` — 14 pruebas del dictado: que la limpieza no invente, no resuma ni pierda un dato.
- `scripts/pruebas-album.mjs` — 17 pruebas del álbum: que el recorte no corte caras y que el archivo de Instagram se lea sin tocar mensajes.
- `scripts/pruebas-pagos.mjs` — 34 pruebas del libro de cobros, contra una base en memoria y un Stripe de mentira; también detienen el despliegue.
- [`montecarlo.py`](montecarlo.py) — simulación de 1,000 participantes que informó el diseño de la experiencia.

## Correrlo

```bash
npm run pruebas
```

```bash
npm run probar
```

```bash
node scripts/probar-motor.mjs h01 m01
```

```bash
npm run dev
```

```bash
npm run deploy
```

`npm run dev` y `npm run deploy` primero arman `seed/personas.json`. La base se crea y se siembra sola en la primera petición; "Reiniciar demo" en el admin la regresa al estado inicial.

## El contrato con el usuario

1. Respondes una vez, con honestidad. Puedes actualizar tus respuestas cuando tu vida cambie.
2. Nadie ve tu perfil. Ni siquiera existe un "perfil" navegable.
3. Solo te avisamos si hay una coincidencia de 90 % o más — y la otra persona recibe su aviso al mismo tiempo.
4. La puerta solo se abre si los dos dicen que sí. Nadie se entera nunca de un no.
5. Mentir solo te garantiza hacer match con la pareja ideal de alguien que no eres tú.

## Login

Este servicio entra con el login único de CapitalTorreon: **[login.capitaltorreon.com](https://login.capitaltorreon.com)**. Todo funciona sin entrar; entrar solo agrega (guardar, recuperar, ser reconocido). El botón se monta solo con dos líneas (`<div data-login-ct>` + `login.js`) y el servidor verifica el pase con `verificar.js`; nunca se agrega un origen en Google Cloud ni se pone un botón de Google propio. El porqué y las reglas, en [El camino del login](https://github.com/ricardolopezreyero/login-capitaltorreon/blob/main/docs/El_Camino_del_Login_v1_2026-10-04_1135.md).
