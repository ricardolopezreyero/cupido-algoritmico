# Dictar, y qué pasa con la voz

Entre más platica la gente, mejor busca Cupido. Por eso se puede hablar en cualquier lugar donde se escribe.

## Lo que vive la persona

1. Toca 🎤 Dictar y habla como habla. El texto aparece mientras lo dice.
2. Al terminar, se ordena solo: fuera muletillas y tropiezos, con acentos, puntos y listas. «↩︎ Como lo dije» regresa a lo literal.
3. La primera vez elige qué pasa con su voz. Se cambia en cada audio, y para los siguientes en «Mis respuestas → Tu voz al dictar».

| Opción | Qué pasa |
|---|---|
| 👂 Que se escuche | Se queda junto a la respuesta. La oye quien ya la puede leer, con la puerta abierta. |
| 🔒 Guardarla solo para mí | Se queda en su cuenta. Nadie más la oye. |
| ✍️ Solo el texto | El audio no se guarda. |

En la charla, 🗣️ dicta en la caja, y una ficha manda también la voz como nota.

## Quién puede oír un audio

Todo esto a la vez (`vocesPara` en `src/voces.js`): la puerta está abierta, esa persona ya puede leer la respuesta, el audio está en «Que se escuche» y quien lo grabó tiene encendido compartir su voz con esa persona. Para una mujer frente a un hombre, ese permiso nace apagado. Si falta algo, la respuesta es 404, sin decir que el audio existe. No sale en el panel ni en correos. En lo íntimo, siempre empieza «Solo yo».

## Por dentro

- `public/js/dictar.js` es el botón. `dictarTodo(raiz)` lo pone en cada `textarea` y en cada `input[data-dictar]`, también en los que aparecen después. Para excluir uno: `data-sin-dictar`.
- Un solo micrófono, dos destinos: el texto en vivo (`dictar-pcm.js` → `/api/dictar/vivo` → `nova-3` de Deepgram en Workers AI) y la grabación que se guarda (R2, `voces/<persona>/<id>`).
- La limpieza (`src/dictado.js`) la hace `gpt-oss-120b`, con Llama 3.3 70B de respaldo. `fiel()` en `src/fiel.js` revisa cada resultado: si inventa, resume, cambia un «no» o pierde un dato, se tira y queda la limpieza de casa, que solo quita tropiezos.
- **No se le dice a la IA a qué pregunta contesta.** Con la pregunta a la vista, la contestaba ella.

## Si algo falla

| Falla | Qué pasa |
|---|---|
| Se cae la conexión en vivo | Sigue grabando y escribe todo al terminar. |
| Tampoco se puede al terminar | El audio se conserva y sale «Reintentar». |
| Se acabó el tope del día | Usa el dictado del navegador, si lo tiene. Ahí no se guarda audio. |
| No hay permiso de micrófono | Dice cómo activarlo. |

## Topes y costo

Por día: 60 minutos por cuenta, 20 en el demo, 10 sin cuenta y 900 entre todos. Cada dictado dura hasta 10 minutos y se detiene tras un minuto de silencio. Transcribir cuesta 0.0092 dólares por minuto (precio de Cloudflare al 15 dic 2026): el tope de la casa son unos 8.3 dólares al día. El tope está en `src/dictado.js`.
