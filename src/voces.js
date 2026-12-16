/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · La voz en cada respuesta — RLR · Ricardo López Reyero
   Cuando alguien dicta, su audio se puede quedar. Tres caminos y los decide la
   persona, en general y en cada audio (Ricardo, 15 dic 2026):
     · compartir: se oye junto a esa respuesta, con quien ya la puede leer
     · mia: se guarda y solo la oye su dueño
     · no: no se guarda nada
   Quién oye un audio compartido, todo a la vez: puerta abierta, la respuesta ya
   es legible para esa persona (la carta, o un elemento liberado) y su dueño
   tiene encendido que vea su foto, su voz y su video. Si algo se apaga, deja de
   sonar en ese momento. No salen en el panel ni en ningún correo.
   ───────────────────────────────────────────────────────────────────────────── */
import { persona } from './datos.js';
import { control } from './ella.js';
import { AUDIO } from './dictado.js';
import { PARTE } from '../public/js/preguntas.js';
import { ELEMENTO } from '../public/js/elementos.js';

export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

export const ESQUEMA_VOCES = [
  `CREATE TABLE IF NOT EXISTS voces (
     id TEXT PRIMARY KEY, persona TEXT NOT NULL, campo TEXT NOT NULL, clave TEXT NOT NULL, mime TEXT NOT NULL, tamano INTEGER NOT NULL,
     segundos INTEGER NOT NULL DEFAULT 0, vista TEXT NOT NULL DEFAULT 'mia', creado TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE INDEX IF NOT EXISTS idx_voces_persona ON voces(persona, campo)`,
  `CREATE TABLE IF NOT EXISTS voces_modo (persona TEXT PRIMARY KEY, modo TEXT NOT NULL, cuando TEXT NOT NULL DEFAULT (datetime('now')))`,
];
export const MODOS = ['compartir', 'mia', 'no'];
const VISTAS = ['compartir', 'mia'], POR_CAMPO = 6, MAX = 20 * 1024 * 1024, TOTAL = 400 * 1024 * 1024;
const AL_ABRIR = ['carta', 'malinterpretan', 'martes']; // lo que se lee en cuanto se abre la puerta

const ficha = (v) => ({ id: v.id, campo: v.campo, segundos: v.segundos, vista: v.vista, creado: v.creado });
const paraOtro = (v) => ({ id: v.id, campo: v.campo, segundos: v.segundos });

export async function misVoces(env, id) {
  const [l, m] = await env.DB.batch([
    env.DB.prepare(`SELECT * FROM voces WHERE persona = ? ORDER BY creado, id`).bind(id),
    env.DB.prepare(`SELECT modo FROM voces_modo WHERE persona = ?`).bind(id),
  ]);
  return { lista: l.results.map(ficha), modo: m.results[0]?.modo || null };
}
export async function ponerModo(env, P, modo) {
  if (!MODOS.includes(modo)) return { error: 'Opción inválida', status: 400 };
  await env.DB.prepare(`INSERT INTO voces_modo (persona, modo) VALUES (?, ?) ON CONFLICT(persona) DO UPDATE SET modo = excluded.modo, cuando = datetime('now')`).bind(P.id, modo).run();
  return { ok: true, modo };
}
export async function guardarVoz(env, P, url, req) {
  const campo = url.searchParams.get('campo') || '', vista = url.searchParams.get('vista') || 'mia';
  if (PARTE[campo]?.k !== 'text') return { error: 'Esa respuesta no lleva voz', status: 400 };
  if (!VISTAS.includes(vista)) return { error: 'Opción inválida', status: 400 };
  const mime = (req.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
  if (!AUDIO.includes(mime)) return { error: 'Formato de audio no admitido', status: 415 };
  const cuerpo = await req.arrayBuffer();
  if (cuerpo.byteLength < 800) return { error: 'El audio llegó vacío', status: 400 };
  if (cuerpo.byteLength > MAX) return { error: 'Ese audio es muy largo para guardarse', status: 413 };
  const t = await env.DB.prepare(`SELECT COALESCE(SUM(tamano), 0) AS total, COALESCE(SUM(campo = ?), 0) AS aqui FROM voces WHERE persona = ?`).bind(campo, P.id).first();
  if (t.aqui >= POR_CAMPO) return { error: `Ya tienes ${POR_CAMPO} audios en esta respuesta. Borra uno para guardar otro.`, status: 409 };
  if (t.total + cuerpo.byteLength > TOTAL) return { error: 'Ya no cabe otro audio. Borra alguno para guardar más.', status: 409 };
  const id = 'v' + [...crypto.getRandomValues(new Uint8Array(12))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const clave = `voces/${P.id}/${id}`, segundos = Math.max(0, Math.min(1200, Math.round(Number(url.searchParams.get('segundos')) || 0)));
  await env.MEDIOS.put(clave, cuerpo, { httpMetadata: { contentType: mime } });
  await env.DB.prepare(`INSERT INTO voces (id, persona, campo, clave, mime, tamano, segundos, vista) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).bind(id, P.id, campo, clave, mime, cuerpo.byteLength, segundos, vista).run();
  return { ok: true, voz: ficha(await env.DB.prepare(`SELECT * FROM voces WHERE id = ?`).bind(id).first()) };
}
export async function cambiarVoz(env, P, id, vista) {
  if (!VISTAS.includes(vista)) return { error: 'Opción inválida', status: 400 };
  const r = await env.DB.prepare(`UPDATE voces SET vista = ? WHERE id = ? AND persona = ?`).bind(vista, id, P.id).run();
  return r.meta.changes ? { ok: true, vista } : { error: 'Ese audio ya no existe', status: 404 };
}
// Borrar es borrar: primero el archivo, luego la ficha. Sin id, todos
export async function borrarVoz(env, P, id = null) {
  const l = (await env.DB.prepare(`SELECT id, clave FROM voces WHERE persona = ? AND (? IS NULL OR id = ?)`).bind(P.id, id, id).all()).results;
  for (let i = 0; i < l.length; i += 500) await env.MEDIOS.delete(l.slice(i, i + 500).map((v) => v.clave));
  if (l.length) await env.DB.batch(l.map((v) => env.DB.prepare(`DELETE FROM voces WHERE id = ?`).bind(v.id)));
  return { ok: true, borradas: l.length };
}

/* ── quién oye ────────────────────────────────────────────────────────────── */
const camposDe = (elementos) => new Set(elementos.flatMap((e) => ELEMENTO[e]?.q || []));
// Las respuestas de `otra` que `yo` puede oír hoy. null = ninguna
async function oibles(env, yoId, otraId) {
  if (yoId === otraId) return null;
  const [a, b] = yoId < otraId ? [yoId, otraId] : [otraId, yoId];
  const p = await env.DB.prepare(`SELECT estado FROM puertas WHERE a = ? AND b = ?`).bind(a, b).first();
  if (p?.estado !== 'abierta') return null;
  const Yo = await persona(env, yoId), O = await persona(env, otraId);
  if (!Yo || !O || !(await control(env, O, Yo, 'mis_medios'))) return null;
  const n = camposDe((await env.DB.prepare(`SELECT elemento FROM liberaciones WHERE persona = ? AND otra = ?`).bind(otraId, yoId).all()).results.map((r) => r.elemento));
  return (campo) => AL_ABRIR.includes(campo) || n.has(PARTE[campo]?.n);
}
export async function vocesPara(env, yoId, otraId) {
  const l = (await env.DB.prepare(`SELECT * FROM voces WHERE persona = ? AND vista = 'compartir' ORDER BY creado, id`).bind(otraId).all()).results;
  if (!l.length) return [];
  const si = await oibles(env, yoId, otraId);
  return si ? l.filter((v) => si(v.campo)).map(paraOtro) : [];
}
export async function servirVoz(env, req, yoId, id) {
  const v = await env.DB.prepare(`SELECT * FROM voces WHERE id = ?`).bind(id).first();
  const puedo = v && (v.persona === yoId || (v.vista === 'compartir' && (await oibles(env, yoId, v.persona))?.(v.campo)));
  if (!puedo) return new Response('No existe', { status: 404 }); // sin decir si existe
  const obj = await env.MEDIOS.get(v.clave, { range: req.headers });
  if (!obj) return new Response('No existe', { status: 404 });
  const h = new Headers({ 'content-type': v.mime, 'x-content-type-options': 'nosniff', 'cache-control': 'private, no-store', 'accept-ranges': 'bytes' });
  const rango = req.headers.has('range') && obj.range;
  if (rango) { const ini = obj.range.offset ?? Math.max(0, obj.size - (obj.range.suffix || 0)), largo = obj.range.length ?? obj.size - ini; h.set('content-range', `bytes ${ini}-${ini + largo - 1}/${obj.size}`); h.set('content-length', String(largo)); }
  return new Response(obj.body, { status: rango ? 206 : 200, headers: h });
}
// RLR
