/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · Acceso: enlace mágico por correo y cuenta demo
   Autor: Ricardo López Reyero
   Sin contraseñas. Tu correo es tu cuenta: te mandamos un enlace, lo abres y
   ya estás dentro. Y el demo está a un clic: una sesión sobre una persona
   ficticia, con el interruptor "cuenta demo" siempre encendido.
   ───────────────────────────────────────────────────────────────────────────── */
// RLR
import { persona, anotar, recalcularTodo } from './datos.js';
import { mandar, armar, correoA } from './correos.js';
import { abrirCharla, borrarCharlasDe } from './charla.js';
import { SUAVES, ELEMENTO } from '../public/js/elementos.js';
import { estaVetado, limpiarEllaDe } from './ella.js';
import { claveDeRevision, esSintetica } from './revision.js';
import { leerAceptacion, registrarAceptacion, faltaAceptar, heredarBloqueos, VERSION, FALTA } from './legal.js';

export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

export const COOKIE = 'cupido_s';
export const DEMO_ID = 'h01'; // Diego: dos coincidencias, una puerta abierta y una que espera su respuesta
const DIAS_SESION = 90, MIN_ENLACE = 20;
// El código del correo: para cuando el enlace abre en otro lado (la app instalada en iPhone guarda su sesión aparte de Safari,
// igual que el navegador de adentro de Gmail). Ocho números y muy pocos intentos: adivinarlo no es un camino.
const INTENTOS_CODIGO = 5, INTENTOS_DIA = 10;
const codigoNuevo = () => { const n = crypto.getRandomValues(new Uint32Array(2)); return String((n[0] % 10000) * 10000 + (n[1] % 10000)).padStart(8, '0'); };

const aleatorio = (n = 24) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(36).padStart(2, '0')).join('').slice(0, n + 8);
async function hash(txt) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt));
  return [...new Uint8Array(h)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join('');
}
export const correoValido = (c) => /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,}$/i.test(c);
export const normalizar = (c) => String(c || '').trim().toLowerCase().slice(0, 254);

/* ── cookie ──────────────────────────────────────────────────────────────── */
export function cookieSesion(id, url, borrar = false) {
  const segura = url.protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=${borrar ? '' : id}; Path=/; HttpOnly; SameSite=Lax${segura}; Max-Age=${borrar ? 0 : DIAS_SESION * 86400}`;
}
const leerCookie = (req) => (req.headers.get('cookie') || '').split(/;\s*/).map((c) => c.split('=')).find(([k]) => k === COOKIE)?.[1] || null;

/* ── ¿quién es? (null si no hay sesión) ──────────────────────────────────── */
export async function quien(env, req) {
  const id = leerCookie(req);
  if (!id || !/^[a-z0-9]{20,40}$/.test(id)) return null;
  const s = await env.DB.prepare(`SELECT * FROM sesiones WHERE id = ?`).bind(id).first();
  if (!s) return null;
  const P = await persona(env, s.persona);
  if (!P || P.estado === 'vetada') { await env.DB.prepare(`DELETE FROM sesiones WHERE id = ?`).bind(id).run(); return null; } // una cuenta retirada no vuelve a entrar
  if (Math.random() < 0.1) await env.DB.prepare(`UPDATE sesiones SET usada = datetime('now') WHERE id = ?`).bind(id).run();
  // La última visita de una cuenta de verdad, a lo más una escritura por hora. Con esto se cuentan los usuarios al mes; no se guarda qué hizo ni dónde.
  if (!s.demo && P.pool === 'real' && !(Date.now() - Date.parse(String(P.visita || '').replace(' ', 'T') + 'Z') < 3600e3)) await env.DB.prepare(`UPDATE personas SET visita = datetime('now') WHERE id = ?`).bind(P.id).run();
  return { P, sesion: { id, demo: !!s.demo || P.pool === 'demo', correo: s.demo ? null : P.correo || null } };
}

export async function crearSesion(env, personaId, demo) {
  const id = aleatorio(24);
  await env.DB.prepare(`INSERT INTO sesiones (id, persona, demo) VALUES (?, ?, ?)`).bind(id, personaId, demo ? 1 : 0).run();
  return id;
}
export async function cerrarSesion(env, req) {
  const id = leerCookie(req);
  if (id) await env.DB.prepare(`DELETE FROM sesiones WHERE id = ?`).bind(id).run();
}

/* ── cuenta demo: a un clic, siempre limpia ──────────────────────────────── */
// Cada entrada al demo regresa las puertas de la persona demo a su estado de
// muestra, para que cualquiera viva los tres momentos: una puerta abierta,
// una coincidencia esperando su respuesta y un sí guardado.
const PUERTAS_DEMO = [
  ['h01', 'm01', 'si', 'si'],   // Diego y Mariana: la puerta ya se abrió (se lee su carta)
  ['h01', 'm07', null, 'si'],   // Daniela ya dijo que sí; Diego no lo sabe: si dice que sí, se abre al instante
];
export async function entrarDemo(env, personaId = DEMO_ID) {
  const P = await persona(env, personaId);
  if (!P || P.pool !== 'demo') throw new Error('No existe esa persona del demo');
  if (personaId === DEMO_ID) await limpiarDemo(env);
  const id = await crearSesion(env, personaId, true);
  await anotar(env, 'acceso', 'Alguien entró a la cuenta demo', P.nombre);
  return id;
}
async function limpiarDemo(env) {
  const D = DEMO_ID;
  // si en una visita anterior alguien bloqueó o cerró algo como la persona demo, todo vuelve a su lugar
  if (await limpiarEllaDe(env, D)) await recalcularTodo(env, { soloId: D, avisar: true, motivo: 'demo' });
  const stmts = [
    env.DB.prepare(`UPDATE personas SET estado = 'activa' WHERE id = ?`).bind(D),
    env.DB.prepare(`UPDATE puertas SET decision_a = NULL, decision_b = NULL, estado = 'cerrada', abierta = NULL, cerro = NULL, cerrada = NULL WHERE a = ? OR b = ?`).bind(D, D),
    env.DB.prepare(`DELETE FROM avisos WHERE persona = ? OR otra = ?`).bind(D, D),
  ];
  for (const [a, b, da, db] of PUERTAS_DEMO) {
    const abierta = da === 'si' && db === 'si';
    stmts.push(env.DB.prepare(`UPDATE puertas SET decision_a = ?, decision_b = ?, estado = ?, abierta = CASE WHEN ? THEN datetime('now', '-2 days') ELSE NULL END WHERE a = ? AND b = ?`)
      .bind(da, db, abierta ? 'abierta' : 'cerrada', abierta ? 1 : 0, a, b));
  }
  await env.DB.batch(stmts);
  // vuelve a avisar lo que corresponde (coincidencias y la puerta abierta), con fechas de muestra
  const puertas = (await env.DB.prepare(`SELECT * FROM puertas WHERE a = ? OR b = ?`).bind(D, D).all()).results;
  const avisos = [];
  for (const p of puertas) {
    for (const [yo, otra] of [[p.a, p.b], [p.b, p.a]])
      avisos.push(env.DB.prepare(`INSERT INTO avisos (persona, tipo, texto, otra, pct, leido, creado) VALUES (?, 'coincidencia', ?, ?, ?, ?, datetime('now', '-3 days'))`)
        .bind(yo, `Apareció alguien al ${p.pct} % contigo. La puerta está cerrada hasta que los dos digan que sí.`, otra, p.pct, yo === D ? 1 : 0));
    if (p.estado === 'abierta') {
      const [A, B] = [await persona(env, p.a), await persona(env, p.b)];
      const nom = (X) => X.nombre.split(' ')[0];
      avisos.push(env.DB.prepare(`INSERT INTO avisos (persona, tipo, texto, otra, leido, creado) VALUES (?, 'apertura', ?, ?, 0, datetime('now', '-2 days'))`).bind(p.a, `Se abrió la puerta con ${nom(B)}. Los dos dijeron que sí.`, p.b));
      avisos.push(env.DB.prepare(`INSERT INTO avisos (persona, tipo, texto, otra, leido, creado) VALUES (?, 'apertura', ?, ?, 0, datetime('now', '-2 days'))`).bind(p.b, `Se abrió la puerta con ${nom(A)}. Los dos dijeron que sí.`, p.a));
    }
  }
  if (avisos.length) await env.DB.batch(avisos);
  // la charla del demo: nace limpia, con los dos "hola"; Mariana ya compartió sus seis elementos suaves
  await borrarCharlasDe(env, D);
  for (const p of puertas) if (p.estado === 'abierta') {
    await abrirCharla(env, p.a, p.b);
    const otra = p.a === D ? p.b : p.a, O = await persona(env, otra);
    await env.DB.batch([
      ...SUAVES.map((e) => env.DB.prepare(`INSERT OR IGNORE INTO liberaciones (persona, otra, elemento) VALUES (?, ?, ?)`).bind(otra, D, e)),
      env.DB.prepare(`INSERT INTO mensajes (a, b, de, tipo, texto) VALUES (?, ?, 'sistema', 'sistema', ?)`).bind(p.a, p.b, `${O.nombre.split(' ')[0]} compartió: ${SUAVES.map((e) => `${ELEMENTO[e].i} ${ELEMENTO[e].n}`).join(' · ')}`),
      env.DB.prepare(`INSERT INTO mensajes (a, b, de, tipo, texto) VALUES (?, ?, ?, 'texto', ?)`).bind(p.a, p.b, otra, 'Leí tu carta dos veces. Lo de "el celular lejos cuando hablemos" me dio paz. ¿Cómo fue tu martes hoy?'),
    ]);
    // la chispa del demo: ella ya eligió coqueteo (si el visitante también lo elige, se enciende al instante)
    // y dejó dos cartas contestadas: se abren en cuanto él responda
    await env.DB.prepare(`UPDATE charlas SET ${otra === p.a ? 'tono_a' : 'tono_b'} = 'coqueteo' WHERE a = ? AND b = ?`).bind(p.a, p.b).run();
    for (const [carta, texto, valor] of [['p01', 'Café por la mañana o Vino por la noche', 'a'], ['c06', '¿Cómo es un domingo perfecto para ti?', 'Despertar sin alarma, desayuno largo con música bajita, caminar sin rumbo y terminar el día cocinando algo rico con alguien que me caiga muy bien.']]) {
      const r = await env.DB.prepare(`INSERT INTO mensajes (a, b, de, tipo, texto, archivo) VALUES (?, ?, ?, 'carta', ?, ?)`).bind(p.a, p.b, otra, texto, JSON.stringify({ carta })).run();
      await env.DB.prepare(`INSERT OR REPLACE INTO respuestas (mensaje, persona, valor) VALUES (?, ?, ?)`).bind(r.meta.last_row_id, otra, valor).run();
    }
  }
}

/* ── enlace mágico ───────────────────────────────────────────────────────── */
// Quien hizo el recorrido antes de crear su cuenta ya dijo quién es: con eso su primer correo le habla a ella o a él.
// Solo se toma la voz (tres textos fijos). El nombre no: todavía no sabemos que ese correo sea suyo.
const pistaLimpia = (x) => (x && typeof x === 'object' && ['mujer', 'hombre'].includes(x.genero)
  ? { genero: x.genero, busca: (Array.isArray(x.busca) ? x.busca : []).filter((b) => typeof b === 'string' && /^[a-z]{3,12}$/.test(b)).slice(0, 4) } : null);
export async function pedirEnlace(env, req, url, correoCrudo, pistaCruda = null, aceptaCruda = null) {
  const correo = normalizar(correoCrudo);
  if (!correoValido(correo)) return { ok: false, error: 'Ese correo no se ve bien. Revísalo.' };
  // Sin las dos casillas no hay enlace ni se guarda el correo. Quien dice que ya las marcó antes («ya») recibe su enlace, y si no consta se le piden al entrar
  const acepta = leerAceptacion(aceptaCruda); if (!acepta) return FALTA;
  const ip = req.headers.get('cf-connecting-ip') || '';
  const ipHash = ip ? await hash(ip + _k) : null;
  const existe = await env.DB.prepare(`SELECT id, pool FROM personas WHERE correo = ?`).bind(correo).first(), revision = esSintetica(existe); // una cuenta de revisión entra con su código fijo, aunque ya no le toquen más correos
  const n = await env.DB.prepare(`SELECT
      (SELECT COUNT(*) FROM enlaces WHERE correo = ? AND creado > datetime('now', '-1 hour')) AS porCorreo,
      (SELECT COUNT(*) FROM enlaces WHERE ip_hash = ? AND creado > datetime('now', '-1 hour')) AS porIp`).bind(correo, ipHash).first();
  if (n.porCorreo >= 4 || n.porIp >= 12) return revision ? { ok: true, correo, revision } : { ok: false, error: 'Ya te mandamos varios enlaces. Revisa tu correo (y el spam) o espera un rato.' };
  // Una cuenta retirada para siempre no recibe enlace. La respuesta es la misma de siempre: nadie averigua aquí quién fue retirado.
  if (await estaVetado(env, correo)) { await anotar(env, 'acceso', 'Una cuenta retirada intentó entrar', await hash(correo)); return { ok: true, correo }; }
  const token = aleatorio(28), codigo = codigoNuevo();
  await env.DB.prepare(`INSERT INTO enlaces (token, correo, ip_hash, codigo, acepto) VALUES (?, ?, ?, ?, ?)`).bind(token, correo, ipHash, codigo, acepta.en ? JSON.stringify(acepta) : null).run();
  const enlace = new URL(`/entrar/${token}`, url).href;
  // quien ya tiene cuenta recibe su enlace con su nombre y lo que le espera adentro
  const c = await armar(env, existe ? await persona(env, existe.id) : null, existe ? 'enlace' : 'bienvenida', { enlace, minutos: MIN_ENLACE, codigo, acepta: !!acepta.en, ...(existe ? {} : { pista: pistaLimpia(pistaCruda) }) });
  const mandado = await mandar(env, { persona: existe?.id || null, para: correo, tipo: existe ? 'enlace' : 'bienvenida', asunto: c.asunto, contenido: c.contenido });
  await anotar(env, 'acceso', existe ? 'Alguien pidió su enlace para entrar' : 'Alguien pidió crear su cuenta', await hash(correo));
  if (revision) return { ok: true, correo, revision };
  if (mandado === 'sin_remitente') {
    // Solo en desarrollo local se enseña el enlace en pantalla; en producción sin llave no se entra por correo
    if (['localhost', '127.0.0.1'].includes(url.hostname)) return { ok: true, correo, enlace, sinCorreo: true };
    return { ok: false, error: 'El envío de correos aún no está activado. Mientras tanto, entra a la cuenta demo.' };
  }
  if (!mandado) return { ok: false, error: 'No pudimos mandar el correo. Intenta de nuevo en un momento.' };
  return { ok: true, correo };
}

// Entrar con el código del correo, desde el mismo lugar donde se pidió. Solo vale el del último enlace, mientras ese enlace siga vivo.
export async function canjearCodigo(env, correoCrudo, codigoCrudo, invitadoPor = null, pagina = null) {
  const correo = normalizar(correoCrudo), codigo = String(codigoCrudo || '').replace(/\D/g, '');
  const NO = { ok: false, error: 'Ese código no coincide. Revísalo: son los ocho números del último correo que te mandamos.' };
  if (!correoValido(correo) || codigo.length !== 8) return NO;
  // Las cuentas sintéticas que le prestamos a quien nos revisa traen un código fijo: es su contraseña (src/revision.js)
  const fija = await claveDeRevision(env, correo, codigo);
  if (fija === 'tope') return { ok: false, error: 'Demasiados intentos con esta cuenta por hoy. Entra con el botón del panel de revisión.' };
  if (fija) { await anotar(env, 'acceso', 'Entraron a una cuenta de revisión', 'con su código'); return { ok: true, sesion: await crearSesion(env, fija, false), nueva: false, completo: true, falta: false }; }
  const dia = (await env.DB.prepare(`SELECT COALESCE(SUM(intentos), 0) AS n FROM enlaces WHERE correo = ? AND creado > datetime('now', '-1 day')`).bind(correo).first()).n;
  if (dia >= INTENTOS_DIA) return { ok: false, error: 'Demasiados intentos con este correo. Por hoy entra abriendo el enlace del correo.' };
  const e = await env.DB.prepare(`SELECT token, codigo, intentos FROM enlaces WHERE correo = ? AND usado IS NULL AND creado > datetime('now', ?) ORDER BY creado DESC, rowid DESC LIMIT 1`).bind(correo, `-${MIN_ENLACE} minutes`).first();
  if (!e || !e.codigo) return { ok: false, error: `Ese código ya venció (vale ${MIN_ENLACE} minutos). Pide un enlace nuevo.` };
  if (e.intentos >= INTENTOS_CODIGO) return { ok: false, error: 'Ese código ya no sirve: hubo demasiados intentos. Pide un enlace nuevo.' };
  let igual = e.codigo.length === codigo.length ? 0 : 1; for (let i = 0; i < 8; i++) igual |= e.codigo.charCodeAt(i) ^ codigo.charCodeAt(i); // se compara completo, sin atajos
  if (igual !== 0) { await env.DB.prepare(`UPDATE enlaces SET intentos = intentos + 1 WHERE token = ?`).bind(e.token).run(); await anotar(env, 'acceso', 'Un código de entrada no coincidió', await hash(correo)); return NO; }
  const r = await canjearEnlace(env, e.token, invitadoPor, pagina, 'código del correo');
  return r.ok ? r : { ok: false, error: 'Ese código ya venció. Pide un enlace nuevo.' };
}

// Las páginas de una persona (/fernanda): quien entra desde ahí queda marcado, para saber que vino por ella
import { PAGINAS } from './embudo.js'; // la lista vive con la medición del embudo
export { PAGINAS };
// el nombre de la persona por la que llegó (para el cuestionario y el recordatorio), o null
export const porPagina = (P) => { let p = null; try { p = JSON.parse(P?.ajustes || '{}').pagina; } catch {} return PAGINAS.includes(p) ? p[0].toUpperCase() + p.slice(1) : null; };
// y si llegó por un anuncio (utm_content), cuál: así se sabe qué anuncio trae gente que sí entra
export const paginaDe = (req) => {
  const c = req.headers.get('cookie') || '';
  const p = c.match(/(?:^|;\s*)cupido_pag=([a-z]{3,20})/)?.[1];
  if (!PAGINAS.includes(p)) return null;
  return { pagina: p, anuncio: c.match(/(?:^|;\s*)cupido_anu=([a-z0-9-]{2,60})/)?.[1] || null };
};

export async function canjearEnlace(env, token, invitadoPor = null, pagina = null, medio = 'enlace del correo') {
  if (!/^[a-z0-9]{20,40}$/.test(String(token))) return { ok: false, motivo: 'inválido' };
  const e = await env.DB.prepare(`SELECT * FROM enlaces WHERE token = ?`).bind(token).first();
  if (!e) return { ok: false, motivo: 'inválido' };
  if (e.usado) return { ok: false, motivo: 'usado' };
  const vivo = await env.DB.prepare(`SELECT 1 AS v FROM enlaces WHERE token = ? AND creado > datetime('now', ?)`).bind(token, `-${MIN_ENLACE} minutes`).first();
  if (!vivo) return { ok: false, motivo: 'vencido' };
  await env.DB.prepare(`UPDATE enlaces SET usado = datetime('now') WHERE token = ?`).bind(token).run();
  if (await estaVetado(env, e.correo)) return { ok: false, motivo: 'inválido' };
  let P = await env.DB.prepare(`SELECT * FROM personas WHERE correo = ?`).bind(e.correo).first();
  let nueva = false;
  if (!P) {
    nueva = true;
    const id = 'r' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    const COLORES = ['#d6455f', '#e07a4e', '#8a6bbf', '#2f8f83', '#1d4ed8', '#0891b2', '#be185d', '#15803d', '#a16207', '#6d28d9'];
    const quien = invitadoPor ? (await env.DB.prepare(`SELECT id FROM personas WHERE codigo = ?`).bind(invitadoPor).first())?.id || null : null;
    await env.DB.prepare(`INSERT INTO personas (id, pool, nombre, correo, color, respuestas, origen, estado, completo, invitado_por) VALUES (?, 'real', 'Sin nombre', ?, ?, '{}', 'correo', 'activa', 0, ?)`)
      .bind(id, e.correo, COLORES[Math.floor(Math.random() * COLORES.length)], quien).run();
    if (quien) {
      await anotar(env, 'programa', 'Una cuenta nueva llegó por invitación', quien);
      const total = (await env.DB.prepare(`SELECT COUNT(*) AS n FROM personas WHERE invitado_por = ?`).bind(quien).first()).n;
      await correoA(env, await persona(env, quien), 'invitado', { total }); // a quien invitó: alguien llegó por ti
    }
    await heredarBloqueos(env, e.correo, id); // si ya había borrado una cuenta con este correo, quien lo bloqueó sigue sin cruzarse con esta persona
    await anotar(env, 'acceso', 'Se creó una cuenta nueva', await hash(e.correo));
    P = await env.DB.prepare(`SELECT * FROM personas WHERE id = ?`).bind(id).first();
  } else await anotar(env, 'acceso', 'Alguien entró con su enlace', P.nombre);
  // Marcó las casillas al pedir el enlace y lo confirmó abriendo lo que llegó a su correo: ahí queda su aceptación
  let marca = null; try { marca = JSON.parse(e.acepto || 'null'); } catch {}
  if (marca?.v === VERSION && P.acepto !== VERSION) { await registrarAceptacion(env, P, { marcado: marca.en, medio, ipHash: e.ip_hash }); P.acepto = VERSION; }
  if (pagina?.pagina) {
    let aj = {}; try { aj = JSON.parse(P.ajustes || '{}'); } catch {}
    const nom = pagina.pagina[0].toUpperCase() + pagina.pagina.slice(1);
    if (!aj.pagina) {
      aj.pagina = pagina.pagina; aj.pagina_fecha = new Date().toISOString(); if (pagina.anuncio) aj.anuncio = pagina.anuncio;
      await env.DB.prepare(`UPDATE personas SET ajustes = ? WHERE id = ?`).bind(JSON.stringify(aj), P.id).run();
      await anotar(env, 'programa', `Alguien llegó por la página de ${nom}`, [nueva ? 'cuenta nueva' : 'ya tenía cuenta', pagina.anuncio ? `anuncio ${pagina.anuncio}` : ''].filter(Boolean).join(' · '));
    }
  }
  const sesion = await crearSesion(env, P.id, false);
  return { ok: true, sesion, nueva, completo: !!P.completo, falta: faltaAceptar(P, null) };
}

/* el correo vive en src/correos.js */
// fin · RLR

/* ── cuentas de revisión: la liga directa que se le da a quien revisa Cupido (Meta) ── RLR */
// Cada cuenta de revisión tiene su propio `token` en D1 (nunca en el repo). La liga /revision/<token> abre su sesión
// sin correo de por medio; solo sirve para cuentas con origen 'revision', nunca para una cuenta de una persona real.
export async function entrarRevision(env, token) {
  if (!/^[a-z0-9]{20,40}$/.test(String(token))) return null;
  const P = await env.DB.prepare(`SELECT id, nombre FROM personas WHERE token = ? AND origen = 'revision' AND estado != 'vetada'`).bind(token).first();
  if (!P) return null;
  const id = await crearSesion(env, P.id, false);
  await anotar(env, 'acceso', 'Entraron a una cuenta de revisión', P.nombre);
  return { sesion: id, persona: P.id };
}
