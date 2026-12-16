# La gente sintética

Nuestra cultura es privacidad total. A quien revisa Cupido (Meta, por ejemplo) no se le enseña a nadie de verdad: se le prestan **60 personas sintéticas de Guadalajara**, 30 mujeres y 30 hombres. Sus textos son nuestros y sus fotos están hechas con IA. En su tablero, en el panel de revisión y en el panel de la casa siempre se dice que son sintéticas.

## Reglas

1. **Son otro mundo.** Viven en `pool = 'sintetico'`. Nunca se cruzan con una persona real y no cuentan como usuarios (`aparte` y `deVerdad`, `src/datos.js`).
2. **Uno con uno.** Cada quien pasa del 90 % con una sola persona: su pareja. Con los demás se queda abajo.
3. **Lo íntimo, suave.** Confianza, tiempo y respeto. Nada explícito.
4. **Entran como cualquiera**, con su correo `alias@cupido.capitaltorreon.com`. Su «contraseña» es un código fijo de ocho números que solo sirve en estas cuentas; se cierra por el día a los 20 errores.
5. **Los códigos, las ligas y el panel viven en D1.** Nunca en el repositorio.

## Piezas

| Qué | Dónde |
| --- | --- |
| Las 30 parejas, sus respuestas y la descripción de sus fotos | `seed/sinteticos/parejas.mjs`, `armar.mjs` |
| Lo que escribieron, sus pláticas y su bio en inglés | `seed/sinteticos/textos/`, `charlas.json`, `bios.json` |
| Código fijo, buzón, correo entrante y panel para quien revisa | `src/revision.js` |
| Sembrar (local o producción) | `node scripts/sembrar-sinteticos.mjs produccion privado/sinteticos/fotos [gente] [fotos] [cruces] [lista]` |
| Auditar de punta a punta | `node scripts/auditar-sinteticos.mjs <accesos.json> [vivir]` |
| Pruebas antes de cada despliegue | `scripts/pruebas-sinteticos.mjs` |

## El correo

Lo que Cupido le manda a una persona sintética llega a su buzón (`/buzon`) sin salir a internet. Para que también reciba lo que le escriban desde fuera:

1. En Cloudflare: Email Service → Email Routing → `capitaltorreon.com` → Settings → **Subdomains** → `cupido`. Solo el subdominio: el correo de `capitaltorreon.com` es de Google y no se toca.
2. En `wrangler.jsonc`: la lista `addresses` con las 60 direcciones y la variable `BUZON_INTERNET = "1"`.
3. Desplegar y mandar un correo de prueba.
