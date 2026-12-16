/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · La aceptación, y los derechos de cada quien sobre sus datos
   Autor: Ricardo López Reyero
   1. ACEPTAR. Nadie tiene cuenta sin haber marcado las dos casillas. Se guarda la
      prueba: qué versión, el sello (SHA-256) de los dos textos, a qué hora marcó,
      a qué hora lo confirmó y con qué (el enlace o el código que llegó a su correo).
      Si el texto cambia, cambia la versión y se vuelve a pedir una vez.
   2. LLEVARSE LO SUYO. Un archivo con todo lo que Cupido tiene de una persona.
   3. BORRAR SU CUENTA. De verdad: base de datos y archivos. Queda solo lo que el
      Aviso de privacidad dice que queda.
   4. PEDIR POR ESCRITO (acceso, rectificación, cancelación, oposición), también sin cuenta.
   ───────────────────────────────────────────────────────────────────────────── */
// RLR
import { VERSION } from '../public/js/legal.js';
import { SELLOS } from './legal-sellos.js';

export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;
export { VERSION };

// La misma huella de src/ella.js. Se repite aquí para que este archivo no dependa de los demás (datos.js lo importa al arrancar).
async function huella(t) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('cupido·' + String(t || '').trim().toLowerCase()));
  return [...new Uint8Array(h)].slice(0, 16).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export const ESQUEMA_LEGAL = [
  // La prueba de cada aceptación. Nunca se edita; si alguien borra su cuenta, queda con la huella de su correo y sin el correo.
  `CREATE TABLE IF NOT EXISTS aceptaciones (
     id INTEGER PRIMARY KEY AUTOINCREMENT, persona TEXT NOT NULL, huella TEXT NOT NULL, version TEXT NOT NULL,
     sello_privacidad TEXT NOT NULL, sello_terminos TEXT NOT NULL, marcado TEXT NOT NULL, confirmado TEXT NOT NULL DEFAULT (datetime('now')),
     medio TEXT NOT NULL, ip_hash TEXT)`,
  `CREATE INDEX IF NOT EXISTS idx_aceptaciones_persona ON aceptaciones(persona, version)`,
  // Quien borró su cuenta y regresa con el mismo correo recupera los bloqueos que tenía: borrar no sirve para empezar de cero con quien ya te bloqueó
  `CREATE TABLE IF NOT EXISTS bajas (huella TEXT PRIMARY KEY, persona TEXT NOT NULL, creado TEXT NOT NULL DEFAULT (datetime('now')))`,
  // Lo que alguien pide sobre sus datos
  `CREATE TABLE IF NOT EXISTS derechos (
     id INTEGER PRIMARY KEY AUTOINCREMENT, folio TEXT UNIQUE NOT NULL, nombre TEXT NOT NULL, correo TEXT NOT NULL, que TEXT NOT NULL, detalle TEXT NOT NULL,
     ip_hash TEXT, creado TEXT NOT NULL DEFAULT (datetime('now')), atendido TEXT)`,
];
export const MIGRAR_LEGAL = [
  `ALTER TABLE personas ADD COLUMN acepto TEXT`, // la versión que tiene aceptada (la prueba completa vive en `aceptaciones`)
  `ALTER TABLE enlaces ADD COLUMN acepto TEXT`,  // lo que marcó quien pidió el enlace: {v, en}
];

/* ── aceptar ─────────────────────────────────────────────────────────────── */
// Lo que mandó el navegador. Vale completo (las dos casillas, de la versión vigente), o «ya» (regresa: si no consta, se le pide al entrar).
export function leerAceptacion(x) {
  if (!x || typeof x !== 'object') return null;
  if (x.ya === true) return { ya: true };
  return x.v === VERSION && x.terminos === true && x.privacidad === true ? { v: VERSION, en: new Date().toISOString() } : null;
}
export const FALTA = { ok: false, falta: 'acepto', error: 'Para seguir, marca las dos casillas: los Términos y el Aviso de privacidad.' };

// Las cuentas ficticias del demo y las de revisión (son de nuestro equipo) no son de nadie: no aceptan nada
export const faltaAceptar = (P, sesion) => !!P && P.pool === 'real' && !sesion?.demo && P.origen !== 'revision' && P.acepto !== VERSION;

export async function registrarAceptacion(env, P, { marcado, medio, ipHash = null }) {
  const s = SELLOS[VERSION];
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO aceptaciones (persona, huella, version, sello_privacidad, sello_terminos, marcado, medio, ip_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(P.id, await huella(P.correo || ''), VERSION, s.privacidad, s.terminos, marcado, medio, ipHash),
    env.DB.prepare(`UPDATE personas SET acepto = ? WHERE id = ?`).bind(VERSION, P.id),
  ]);
}

/* ── llevarse lo suyo ────────────────────────────────────────────────────── */
const todos = async (env, sql, ...v) => (await env.DB.prepare(sql).bind(...v).all()).results;
const json = (t, si = null) => { try { return JSON.parse(t || 'null') ?? si; } catch { return si; } };
export async function misDatos(env, P, base) {
  const id = P.id, liga = (r) => base + r;
  return {
    que_es: 'Todo lo que Cupido Algorítmico tiene de ti. Las ligas a tus archivos abren solo con tu sesión iniciada.', generado: new Date().toISOString(),
    cuenta: { correo: P.correo, nombre: P.nombre, genero: P.genero, edad: P.edad, ciudad: P.ciudad, estado: P.estado, creada: P.creada, ultima_visita: P.visita, ajustes: json(P.ajustes, {}) },
    cuestionario: P.r, lectura_del_motor: P.l, mi_vida: json(P.vida),
    aceptaciones: await todos(env, `SELECT version, sello_privacidad, sello_terminos, marcado, confirmado, medio FROM aceptaciones WHERE persona = ? ORDER BY id`, id),
    album: (await todos(env, `SELECT id, tipo, alt, detalle, etiquetas, creado FROM album WHERE persona = ? ORDER BY orden`, id)).map((x) => ({ ...x, etiquetas: json(x.etiquetas, []), liga: liga(`/api/album/${id}/${x.id}`) })),
    mi_voz: (await todos(env, `SELECT tipo, creado FROM medios WHERE persona = ?`, id)).map((x) => ({ ...x, liga: liga(`/api/medio/${id}/${x.tipo}`) })),
    voz_en_respuestas: (await todos(env, `SELECT id, campo, segundos, vista, creado FROM voces WHERE persona = ?`, id)).map((x) => ({ ...x, liga: liga(`/api/voces/${x.id}`) })),
    coincidencias: (await todos(env, `SELECT a, b, pct, decision_a, decision_b, estado, avisada, abierta, cerrada FROM puertas WHERE a = ? OR b = ?`, id, id)).map((p) => ({ porcentaje: p.pct, mi_respuesta: p.a === id ? p.decision_a : p.decision_b, estado: p.estado, avisada: p.avisada, abierta: p.abierta, cerrada: p.cerrada })), // la respuesta de la otra persona no es un dato tuyo
    mis_mensajes: (await todos(env, `SELECT a, b, tipo, texto, creado FROM mensajes WHERE de = ? ORDER BY id`, id)).map((m) => ({ con: m.a === id ? m.b : m.a, tipo: m.tipo, texto: m.texto, creado: m.creado })),
    avisos: await todos(env, `SELECT tipo, texto, pct, creado FROM avisos WHERE persona = ? ORDER BY id`, id),
    correos_que_te_mandamos: await todos(env, `SELECT tipo, asunto, estado, creado FROM correos WHERE persona = ? ORDER BY id`, id),
    a_quien_bloqueaste: await todos(env, `SELECT a AS persona, tipo, motivo, estado, creado FROM bloqueos WHERE de = ?`, id),
    no_cruzarme_con: await todos(env, `SELECT pista, creado FROM evitar WHERE persona = ?`, id),
    apoyos: await todos(env, `SELECT tipo, monto, estado, creado, confirmado FROM aportes WHERE persona = ?`, id),
  };
}

/* ── borrar la cuenta ────────────────────────────────────────────────────── */
// Los archivos de una persona viven bajo su propia clave (id/… y voces/id/…); los que mandó en una charla se borran con sus mensajes.
async function borrarCarpeta(env, prefijo) {
  let cursor; do { const l = await env.MEDIOS.list({ prefix: prefijo, cursor, limit: 500 }); if (l.objects.length) await env.MEDIOS.delete(l.objects.map((o) => o.key)); cursor = l.truncated ? l.cursor : null; } while (cursor);
}
/* `op` trae lo que vive en otras piezas: cerrarPuerta(otra), cancelarSubida(id) y bajaSocio(id).
   El renglón de la persona se queda vacío y con estado «borrada», para que la charla de la otra persona no se rompa. */
export async function borrarCuenta(env, P, op) {
  const id = P.id;
  // 1 · primero lo que puede fallar afuera: si el cobro no se pudo cancelar, no se borra nada y se dice
  for (const s of await todos(env, `SELECT id FROM suscripciones WHERE persona = ? AND estado IN ('active', 'trialing', 'past_due', 'unpaid', 'incomplete')`, id)) {
    const r = await op.bajaSocio(s.id); if (r?.error) return { error: r.error, status: r.status || 502 };
  }
  // 2 · sus puertas abiertas se cierran como cualquier otra: la otra persona recibe el mismo aviso de siempre
  for (const p of await todos(env, `SELECT a, b FROM puertas WHERE (a = ? OR b = ?) AND estado = 'abierta'`, id, id)) await op.cerrarPuerta(p.a === id ? p.b : p.a);
  // 3 · los archivos
  for (const s of await todos(env, `SELECT id FROM subidas WHERE persona = ?`, id)) await op.cancelarSubida(s.id);
  const claves = new Set();
  for (const m of await todos(env, `SELECT archivo FROM mensajes WHERE de = ? AND tipo = 'archivo'`, id)) { const k = json(m.archivo, {})?.clave; if (k) { claves.add(k); claves.add(k + '.vista'); } }
  for (const m of await todos(env, `SELECT clave FROM album WHERE persona = ?`, id)) for (const x of ['', '.cuadro', '.vista', '.hoja']) claves.add(m.clave + x);
  for (const t of ['medios', 'voces']) for (const m of await todos(env, `SELECT clave FROM ${t} WHERE persona = ?`, id)) claves.add(m.clave);
  const lista = [...claves]; for (let i = 0; i < lista.length; i += 500) await env.MEDIOS.delete(lista.slice(i, i + 500));
  await borrarCarpeta(env, `${id}/`); await borrarCarpeta(env, `voces/${id}/`);
  // 4 · la base
  const h = await huella(P.correo || id), q = (sql, ...v) => env.DB.prepare(sql).bind(...v);
  await env.DB.batch([
    q(`UPDATE mensajes SET texto = '', archivo = NULL, tipo = 'borrado' WHERE de = ?`, id),
    q(`DELETE FROM respuestas WHERE persona = ?`, id), q(`DELETE FROM reacciones WHERE persona = ?`, id), q(`DELETE FROM guardados WHERE persona = ?`, id),
    q(`DELETE FROM liberaciones WHERE persona = ? OR otra = ?`, id, id), q(`DELETE FROM controles WHERE persona = ? OR otra = ?`, id, id),
    q(`DELETE FROM pares WHERE a = ? OR b = ?`, id, id), q(`DELETE FROM puertas WHERE a = ? OR b = ?`, id, id),
    q(`DELETE FROM avisos WHERE persona = ? OR (otra = ? AND tipo != 'cierre')`, id, id), q(`DELETE FROM novedades WHERE persona = ? OR otra = ?`, id, id),
    q(`DELETE FROM album WHERE persona = ?`, id), q(`DELETE FROM medios WHERE persona = ?`, id), q(`DELETE FROM voces WHERE persona = ?`, id), q(`DELETE FROM voces_modo WHERE persona = ?`, id),
    q(`DELETE FROM evitar WHERE persona = ?`, id), q(`DELETE FROM correos WHERE persona = ? OR correo = ?`, id, P.correo), q(`DELETE FROM enlaces WHERE correo = ?`, P.correo),
    q(`DELETE FROM album_uso WHERE quien = ?`, id), q(`DELETE FROM dictado_uso WHERE quien = ?`, id),
    q(`UPDATE bitacora SET detalle = '' WHERE ? NOT IN ('', 'Sin nombre') AND (detalle = ? OR substr(detalle, 1, length(?) + 2) = ? || ' (')`, P.nombre || '', P.nombre || '', P.nombre || '', P.nombre || ''),
    q(`UPDATE articulos SET autor_correo = NULL WHERE lower(autor_correo) = ?`, P.correo),
    q(`UPDATE aportes SET nombre_publico = NULL WHERE persona = ?`, id), // los montos se quedan: la ley fiscal pide conservarlos
    q(`INSERT INTO bajas (huella, persona) VALUES (?, ?) ON CONFLICT(huella) DO UPDATE SET persona = excluded.persona, creado = datetime('now')`, h, id),
    q(`DELETE FROM sesiones WHERE persona = ?`, id),
    q(`UPDATE personas SET pool = 'borrada', estado = 'borrada', nombre = 'Cuenta borrada', correo = NULL, genero = NULL, edad = NULL, ciudad = NULL, bio = NULL, respuestas = '{}', lectura = NULL,
         ajustes = NULL, vida = NULL, token = NULL, codigo = NULL, baja = NULL, visita = NULL, invitado_por = NULL, completo = 0, actualizada = datetime('now') WHERE id = ?`, id),
  ]);
  return { ok: true };
}
// Una cuenta nueva con un correo que ya se había dado de baja: lo que otros bloquearon sigue bloqueado
export async function heredarBloqueos(env, correo, idNuevo) {
  const b = await env.DB.prepare(`SELECT persona FROM bajas WHERE huella = ?`).bind(await huella(correo)).first();
  if (!b || b.persona === idNuevo) return false;
  await env.DB.batch([
    env.DB.prepare(`UPDATE OR IGNORE bloqueos SET a = ? WHERE a = ?`).bind(idNuevo, b.persona),
    env.DB.prepare(`UPDATE OR IGNORE bloqueos SET de = ? WHERE de = ?`).bind(idNuevo, b.persona),
    env.DB.prepare(`DELETE FROM bajas WHERE persona = ?`).bind(b.persona),
  ]);
  return true;
}

/* ── pedir por escrito ───────────────────────────────────────────────────── */
export const QUE_PIDE = { acceso: 'Saber qué datos míos tienen', rectificacion: 'Corregir un dato mío', cancelacion: 'Borrar mis datos', oposicion: 'Que dejen de usar mis datos para algo', revision: 'Que una persona revise una decisión automática', retiro: 'Quitar algo publicado sobre mí', otro: 'Otra cosa' };
const txt = (v, n) => String(v ?? '').replace(/\u0000/g, '').trim().slice(0, n);
export async function pedirDerecho(env, b, ipHash) {
  if (txt(b.sitio, 50)) return { ok: true, folio: 'C-0' }; // trampa para robots: ni se guarda ni se avisa
  const r = { nombre: txt(b.nombre, 90), correo: txt(b.correo, 120).toLowerCase(), que: String(b.que || ''), detalle: txt(b.detalle, 4000) };
  if (r.nombre.length < 2) return { ok: false, error: 'Falta tu nombre.' };
  if (!/^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(r.correo)) return { ok: false, error: 'Ese correo no se ve bien. Ahí te contestamos.' };
  if (!QUE_PIDE[r.que]) return { ok: false, error: 'Elige qué necesitas.' };
  if (r.detalle.length < 10) return { ok: false, error: 'Cuéntanos un poco más para poder ayudarte.' };
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM derechos WHERE (ip_hash = ? OR correo = ?) AND creado > datetime('now', '-1 day')`).bind(ipHash, r.correo).first();
  if (n.n >= 6) return { ok: false, error: 'Ya recibimos varias solicitudes tuyas hoy. Las estamos atendiendo.' };
  const folio = 'C-' + [...crypto.getRandomValues(new Uint8Array(4))].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase();
  await env.DB.prepare(`INSERT INTO derechos (folio, nombre, correo, que, detalle, ip_hash) VALUES (?, ?, ?, ?, ?, ?)`).bind(folio, r.nombre, r.correo, r.que, r.detalle, ipHash).run();
  return { ok: true, folio, fila: { ...r, folio } };
}

/* ── lo que ya no hace falta, se va (cada día) ───────────────────────────── */
export async function limpiarLoViejo(env) {
  await env.DB.batch([
    env.DB.prepare(`DELETE FROM enlaces WHERE creado < datetime('now', '-30 days')`),
    env.DB.prepare(`DELETE FROM sesiones WHERE creada < datetime('now', '-91 days')`), // la galleta vale 90 días
    env.DB.prepare(`DELETE FROM bitacora WHERE creado < datetime('now', '-365 days')`),
  ]);
}
// fin · RLR
