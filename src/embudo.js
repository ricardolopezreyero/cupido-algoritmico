/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · La medición del embudo por página — RLR · Ricardo López Reyero
   Cuánta gente llega a /ricardo y /fernanda, y en qué paso se queda. Con esto se itera
   (16 dic 2026). Dos fuentes, para que nada guarde datos de alguien:
   · lo de arriba (visitas, vio el formulario, escribió, pidió enlace) son conteos por día,
     sin correo, sin IP, sin galleta nueva: solo «un número más» en una tabla;
   · lo de abajo (entró, recorrido, empezó, mitad, 43 de 43) sale de las cuentas que ya
     existen, por la página que las trajo (ajustes.pagina), y cada hito se marca la primera vez.
   ───────────────────────────────────────────────────────────────────────────── */
import { avance } from '../public/js/preguntas.js';

// las páginas de una persona (/fernanda, /ricardo): su galleta cupido_pag se reconoce al entrar (acceso.js)
export const PAGINAS = ['fernanda', 'ricardo'];

export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

// la tabla se crea sola la primera vez que se usa (una vez por arranque del Worker)
let lista = false;
const tabla = async (env) => { if (lista) return; await env.DB.prepare(`CREATE TABLE IF NOT EXISTS embudo (dia TEXT NOT NULL, pagina TEXT NOT NULL, anuncio TEXT NOT NULL DEFAULT '', paso TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (dia, pagina, anuncio, paso))`).run(); lista = true; };

// los pasos, en orden; los primeros cuatro los cuenta la página, los demás salen de las cuentas
export const PASOS = [
  { id: 'visita', t: 'Visitaron la página', d: 'Una vez por pestaña, aunque recargue' },
  { id: 'bajo', t: 'Llegaron al formulario', d: 'Vieron el «¿Y si eres tú?» en pantalla' },
  { id: 'escribio', t: 'Empezaron a escribir su correo', d: 'Arriba, en la portada, o abajo' },
  { id: 'pidio', t: 'Pidieron su enlace', d: 'Con las dos casillas marcadas' },
  { id: 'cuentas', t: 'Abrieron el enlace y entraron', d: 'Cuenta nueva (o ya tenía) que llegó por esta página' },
  { id: 'recorrido', t: 'Terminaron el recorrido', d: 'Los 7 pasos de cómo funciona Cupido' },
  { id: 'empezo', t: 'Empezaron sus 43 preguntas', d: 'Contestaron algo más que «soy» y «busco»' },
  { id: 'mitad', t: 'Pasaron de la mitad', d: '50 % o más del cuestionario' },
  { id: 'completas', t: 'Terminaron sus 43', d: 'Entraron al matching' },
];
const DE_LA_PAGINA = ['visita', 'bajo', 'escribio', 'pidio'];

// lo que se cambió en las páginas, con fecha: para comparar antes y después
export const CAMBIOS = [
  { dia: '2026-12-15', t: 'Se publica /ricardo, con el resumen «en pocas palabras»' },
  { dia: '2026-12-16', t: 'Correo en la portada, «¿Quisiste decir…?», botón para abrir el correo y «Llegaste por…» en el recorrido, el cuestionario y el recordatorio' },
  { dia: '2026-12-16', t: 'Empieza esta medición' },
];

// el día de México, que es donde vive el que lee el tablero
const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });
const diaDe = (iso) => { const x = new Date(iso); return isNaN(x) ? null : x.toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' }); };

// POST /api/embudo: un número más. Lo que no se reconoce no se cuenta (y no se dice por qué)
export async function contar(env, b = {}) {
  const pagina = String(b.pagina || ''), paso = String(b.paso || '');
  if (!PAGINAS.includes(pagina) || !DE_LA_PAGINA.includes(paso)) return false;
  const anuncio = /^[a-z0-9-]{2,60}$/.test(b.anuncio || '') ? b.anuncio : '';
  await tabla(env);
  await env.DB.prepare(`INSERT INTO embudo (dia, pagina, anuncio, paso, n) VALUES (?, ?, ?, ?, 1) ON CONFLICT (dia, pagina, anuncio, paso) DO UPDATE SET n = n + 1`)
    .bind(hoy(), pagina, anuncio, paso).run();
  return true;
}

// lo que la persona ya contestó, sin contar «soy» y «busco», que vienen del recorrido
const contesto = (r = {}) => Object.entries(r).some(([k, v]) => !['genero', 'busca'].includes(k) && v != null && (Array.isArray(v) ? v.length : typeof v === 'string' ? v.trim() : true));
// Al guardar respuestas: si llegó por una página, se marca la primera vez que empieza, pasa la mitad o termina
export async function marcarHitos(env, P) {
  if (!P?.id) return;
  let aj = {}; try { aj = JSON.parse(P.ajustes || '{}'); } catch {}
  if (!aj.pagina) return;
  const av = avance(P.r || {}), e = { ...(aj.embudo || {}) }, ahora = new Date().toISOString();
  if (!e.empezo && contesto(P.r)) e.empezo = ahora;
  if (!e.mitad && av.pct >= 50) e.mitad = ahora;
  if (!e.completas && av.listo) e.completas = ahora;
  if (JSON.stringify(e) === JSON.stringify(aj.embudo || {})) return;
  aj.embudo = e;
  await env.DB.prepare(`UPDATE personas SET ajustes = ? WHERE id = ?`).bind(JSON.stringify(aj), P.id).run();
}

// GET /api/admin/embudo?dias=30 · solo cuenta administradora. Sin nombres, sin correos: números
export async function embudoAdmin(env, dias = 30) {
  const d = [7, 30, 90].includes(dias) ? dias : 0;
  const desde = d ? new Date(Date.now() - (d - 1) * 864e5).toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' }) : '0000-00-00';
  await tabla(env);
  const filas = (await env.DB.prepare(`SELECT dia, pagina, anuncio, paso, n FROM embudo WHERE dia >= ?`).bind(desde).all()).results || [];
  // las cuentas que trajo cada página (sin las de demo ni las sintéticas de la revisión)
  const cuentas = (await env.DB.prepare(`SELECT ajustes, completo, CASE WHEN json_extract(ajustes, '$.embudo') IS NULL THEN respuestas END AS r FROM personas
    WHERE pool = 'real' AND origen NOT IN ('demo', 'revision') AND json_extract(ajustes, '$.pagina') IS NOT NULL`).all()).results || [];
  const vacio = () => Object.fromEntries(PASOS.map((p) => [p.id, 0]));
  const por = {}, anuncios = {}, diario = {};
  const caja = (o, k) => (o[k] ||= vacio());
  for (const f of filas) {
    caja(por, f.pagina)[f.paso] += f.n;
    caja(anuncios, `${f.pagina}|${f.anuncio}`)[f.paso] += f.n;
    caja(diario, `${f.pagina}|${f.dia}`)[f.paso] += f.n;
  }
  for (const c of cuentas) {
    let aj = {}; try { aj = JSON.parse(c.ajustes || '{}'); } catch {}
    const dia = diaDe(aj.pagina_fecha); if (!PAGINAS.includes(aj.pagina) || (dia && dia < desde)) continue;
    let e = aj.embudo;
    if (!e) { let r = {}; try { r = JSON.parse(c.r || '{}'); } catch {} const av = avance(r); e = { empezo: contesto(r), mitad: av.pct >= 50, completas: av.listo }; }
    const pasos = { cuentas: 1, recorrido: aj.bienvenida ? 1 : 0, empezo: e.empezo ? 1 : 0, mitad: e.mitad ? 1 : 0, completas: e.completas || c.completo ? 1 : 0 };
    for (const o of [caja(por, aj.pagina), caja(anuncios, `${aj.pagina}|${aj.anuncio || ''}`), ...(dia ? [caja(diario, `${aj.pagina}|${dia}`)] : [])])
      for (const [k, v] of Object.entries(pasos)) o[k] += v;
  }
  const paginas = PAGINAS.map((pagina) => ({
    pagina, nombre: pagina[0].toUpperCase() + pagina.slice(1),
    pasos: PASOS.map((p) => ({ ...p, n: (por[pagina] || vacio())[p.id] })),
    anuncios: Object.entries(anuncios).filter(([k]) => k.startsWith(pagina + '|')).map(([k, v]) => ({ anuncio: k.split('|')[1] || '(sin anuncio)', ...v })).sort((a, b) => b.visita - a.visita || b.cuentas - a.cuentas),
    dias: Object.entries(diario).filter(([k]) => k.startsWith(pagina + '|')).map(([k, v]) => ({ dia: k.split('|')[1], ...v })).sort((a, b) => (a.dia < b.dia ? 1 : -1)).slice(0, 60),
  }));
  return { admin: true, dias: d, desde: d ? desde : null, hoy: hoy(), pasos: PASOS, paginas, cambios: CAMBIOS };
}
// RLR
