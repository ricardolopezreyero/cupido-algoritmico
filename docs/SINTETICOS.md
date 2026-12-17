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
2. Mandar un correo a cualquiera de las 60 direcciones y verlo en su buzón. Desde ese momento, las páginas de revisión ya dicen que se les puede escribir.

Las 60 direcciones están ligadas al Worker (`addresses` en `wrangler.jsonc`).

**Hecho el 16 de diciembre de 2026:** el subdominio `cupido` quedó prendido en Email Routing (61 reglas: las 60 y la de por defecto; el correo de `capitaltorreon.com` sigue en Google) y un correo de prueba desde fuera llegó a las 60 de 60. El aviso rojo «DNS misconfigured» de Cloudflare es por la raíz, que es de Google: no se toca.

## Antes de mandarle accesos a quien revisa

1. `node scripts/auditar-sinteticos.mjs <accesos.json>` (solo mira; debe salir todo bien).
2. Lo que cambia datos (abrir una puerta, platicar, reportar, bloquear, decir que no) se prueba en parejas que no salgan en el correo, con una foto antes y después de `puertas`, `charlas`, `controles`, `bloqueos`, `avisos` y `buzon`, y se regresa tal cual. Ojo: al quitar un bloqueo el motor rehace los avisos de coincidencia de esa pareja.
3. Al final se borran las sesiones y los correos de «aquí está tu enlace» que dejaron las pruebas, para que quien revisa encuentre todo limpio.
