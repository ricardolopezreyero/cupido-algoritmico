# Aviso de privacidad, términos y cuenta

Cómo funciona lo legal de Cupido y qué hay que hacer cuando cambia. — RLR

## Las piezas

| Pieza | Dónde |
|---|---|
| Aviso de privacidad | `public/privacidad.html` |
| Términos y condiciones | `public/terminos.html` |
| Las dos casillas y el aviso corto | `public/js/legal.js` (`CASILLAS`, `VERSION`) |
| Aceptar con la sesión abierta | `public/aceptar.html` |
| Constancias, copia de datos, borrar cuenta, solicitudes, limpieza | `src/legal.js` |
| Correos: acuse, cuenta borrada, aviso de renovación | `src/legal-correos.js` |
| Sellos de cada versión | `src/legal-sellos.js` (lo escribe `npm run sellar`) |

## Cómo se acepta

1. En `/entrar`, `/fernanda` y el tablero de muestra, sin las dos casillas marcadas el servidor no manda el enlace ni guarda el correo.
2. Abrir el enlace o escribir el código que llega al correo confirma la aceptación. En `aceptaciones` quedan la versión, el sello de los textos, la hora en que se marcó, la hora en que se confirmó y el medio.
3. Una cuenta real sin la versión vigente pasa por `/aceptar` antes de ver cualquier cosa. Ahí mismo puede llevarse sus datos, salir o borrar su cuenta.
4. Quien regresa en el mismo dispositivo no vuelve a marcar nada.

## Para cambiar un texto

1. Cambia `VERSION` en `public/js/legal.js`, y la fecha y `data-version` en las dos páginas.
2. Edita el texto.
3. `npm run sellar`. Una versión que ya salió no se vuelve a sellar.

Si el texto cambia sin sellarse, `npm run pruebas` falla y no se despliega. Al salir la versión nueva, todas las cuentas la aceptan una vez.

## Si agregas algo que guarda datos

- Una tabla nueva con datos de personas no pasa las pruebas hasta decidir qué ocurre con ella al borrar la cuenta (`scripts/pruebas-legal.mjs`).
- Un proveedor nuevo, un dato nuevo o un uso nuevo se escribe antes en el aviso (puntos 3, 4 y 8), y eso es versión nueva.
- Cualquier estudio con datos de las cuentas respeta `ajustes.mejora === false` y las reglas del punto 6 del aviso.

## Solicitudes de las personas

El formulario `/privacidad#ejercer` guarda en `derechos`, manda acuse con folio y avisa a quien administra con la fecha límite: 20 días hábiles para contestar y 15 más para cumplir.
