/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · La gente sintética y quien nos revisa
   Autor: Ricardo López Reyero
   Nuestra cultura es privacidad total: a quien revisa Cupido (Meta, por ejemplo)
   no se le enseña a nadie de verdad. Se le prestan 60 personas sintéticas de
   Guadalajara, inventadas por nosotros y con fotos hechas con IA.
   Las reglas:
   · Viven en su propio mundo (pool 'sintetico'). Nunca se cruzan con una
     persona real ni cuentan en ninguna cifra de usuarios (ver `aparte`, datos.js).
   · Entran como cualquiera: con su correo. Su «contraseña» es un código fijo de
     ocho números que solo sirve en estas cuentas.
   · Su correo funciona: lo que se le escribe a alias@cupido.capitaltorreon.com
     llega a su buzón, que se lee aquí mismo (/buzon).
   · Los códigos y la liga del panel viven en D1; nunca en el repositorio.
   ───────────────────────────────────────────────────────────────────────────── */
// RLR
export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

export const DOMINIO_BUZON = '@cupido.capitaltorreon.com';
export const esBuzon = (correo) => String(correo || '').toLowerCase().endsWith(DOMINIO_BUZON);
export const esSintetica = (P) => P?.pool === 'sintetico';
const INTENTOS_CLAVE = 20; // al día y por cuenta: son ocho números, adivinarlos no es un camino
const GUARDA = 200;        // correos por buzón; lo más viejo se va

export const ESQUEMA_REVISION = [
  // `persona` = la cuenta sintética; la fila 'panel' guarda en `codigo` la liga del panel
  `CREATE TABLE IF NOT EXISTS revision (persona TEXT PRIMARY KEY, codigo TEXT NOT NULL, bio_en TEXT, fallos INTEGER NOT NULL DEFAULT 0, dia TEXT)`,
  `CREATE TABLE IF NOT EXISTS buzon (
     id INTEGER PRIMARY KEY AUTOINCREMENT, persona TEXT NOT NULL, de TEXT NOT NULL, asunto TEXT NOT NULL, html TEXT, texto TEXT,
     medio TEXT NOT NULL, leido INTEGER NOT NULL DEFAULT 0, creado TEXT NOT NULL DEFAULT (datetime('now')))`,
  `CREATE INDEX IF NOT EXISTS idx_buzon_persona ON buzon(persona, id)`,
];

/* ── entrar con el código fijo ───────────────────────────────────────────── */
// null = esta cuenta no es sintética (que siga el camino de siempre) · false = el código no es · 'tope' · o el id de la persona
export async function claveDeRevision(env, correo, codigo) {
  if (!esBuzon(correo)) return null;
  const f = await env.DB.prepare(`SELECT p.id, v.codigo, v.fallos, v.dia FROM personas p JOIN revision v ON v.persona = p.id WHERE p.correo = ? AND p.pool = 'sintetico' AND p.estado != 'vetada'`).bind(correo).first();
  if (!f) return null;
  const hoy = new Date().toISOString().slice(0, 10), fallos = f.dia === hoy ? f.fallos : 0;
  if (fallos >= INTENTOS_CLAVE) return 'tope';
  let mal = f.codigo.length === codigo.length ? 0 : 1; for (let i = 0; i < 8; i++) mal |= f.codigo.charCodeAt(i) ^ codigo.charCodeAt(i);
  if (mal === 0) return f.id;
  await env.DB.prepare(`UPDATE revision SET fallos = ?, dia = ? WHERE persona = ?`).bind(fallos + 1, hoy, f.id).run();
  return false;
}

/* ── el buzón ────────────────────────────────────────────────────────────── */
export async function alBuzon(env, para, { de, asunto, html = null, texto = null, medio }) {
  const P = await env.DB.prepare(`SELECT id FROM personas WHERE correo = ? AND pool = 'sintetico'`).bind(String(para).trim().toLowerCase()).first();
  if (!P) return false;
  await env.DB.batch([
    env.DB.prepare(`INSERT INTO buzon (persona, de, asunto, html, texto, medio) VALUES (?, ?, ?, ?, ?, ?)`).bind(P.id, String(de || '').slice(0, 200), String(asunto || '(sin asunto)').slice(0, 300), html ? String(html).slice(0, 400_000) : null, texto ? String(texto).slice(0, 60_000) : null, medio),
    env.DB.prepare(`DELETE FROM buzon WHERE persona = ?1 AND id NOT IN (SELECT id FROM buzon WHERE persona = ?1 ORDER BY id DESC LIMIT ${GUARDA})`).bind(P.id),
  ]);
  return true;
}

// Un correo de internet: cabeceras, partes y sus codificaciones. Lo justo para leerlo bien; los archivos adjuntos no se guardan.
const latin = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000)); return s; };
const enBytes = (s) => Uint8Array.from(s, (c) => c.charCodeAt(0) & 255);
const letras = (bytes, cs) => { try { return new TextDecoder(cs || 'utf-8').decode(bytes); } catch { return new TextDecoder().decode(bytes); } };
const deQp = (s) => enBytes(s.replace(/=\r?\n/g, '').replace(/=([0-9A-F]{2})/gi, (_, h) => String.fromCharCode(parseInt(h, 16))));
const deB64 = (s) => { try { return enBytes(atob(s.replace(/[^A-Za-z0-9+/=]/g, ''))); } catch { return enBytes(s); } };
export const cabecera = (s) => letras(enBytes(String(s || '').replace(/(=\?[^?]+\?[BQ]\?[^?]*\?=)\s+(?==\?)/gi, '$1')
  .replace(/=\?([^?]+)\?([BQ])\?([^?]*)\?=/gi, (_, cs, m, t) => latin(new TextEncoder().encode(letras(m.toUpperCase() === 'B' ? deB64(t) : deQp(t.replace(/_/g, ' ')), cs))))));
export function leerCorreo(crudo, hondo = 0) {
  const corte = crudo.search(/\r?\n\r?\n/), cab = corte < 0 ? crudo : crudo.slice(0, corte), cuerpo = corte < 0 ? '' : crudo.slice(corte).replace(/^\r?\n\r?\n/, ''), H = {};
  for (const l of cab.replace(/\r?\n[ \t]+/g, ' ').split(/\r?\n/)) { const j = l.indexOf(':'); if (j > 0) H[l.slice(0, j).trim().toLowerCase()] ??= l.slice(j + 1).trim(); }
  const tipo = H['content-type'] || 'text/plain', r = { asunto: cabecera(H.subject), de: cabecera(H.from), html: null, texto: null };
  const limite = /^multipart\//i.test(tipo) && tipo.match(/boundary="?([^";]+)"?/i)?.[1];
  if (limite && hondo < 6) {
    for (const p of ('\r\n' + cuerpo).split('\n--' + limite).slice(1)) { if (p.startsWith('--')) break; const x = leerCorreo(p.replace(/^[ \t]*\r?\n/, ''), hondo + 1); r.html ??= x.html; r.texto ??= x.texto; }
  } else if (/^text\//i.test(tipo) && !/attachment/i.test(H['content-disposition'] || '')) {
    const cte = (H['content-transfer-encoding'] || '').toLowerCase(), b = cte.includes('base64') ? deB64(cuerpo) : cte.includes('quoted') ? deQp(cuerpo) : enBytes(cuerpo);
    r[/^text\/html/i.test(tipo) ? 'html' : 'texto'] = letras(b, tipo.match(/charset="?([^";\s]+)/i)?.[1]);
  }
  return r;
}
// Lo que llega por internet a alias@cupido.capitaltorreon.com
export async function recibirCorreo(mensaje, env) {
  if (mensaje.rawSize > 5_000_000) return mensaje.setReject('Message too large');
  const c = leerCorreo(latin(new Uint8Array(await new Response(mensaje.raw).arrayBuffer())));
  if (!(await alBuzon(env, mensaje.to, { de: c.de || mensaje.from, asunto: c.asunto, html: c.html, texto: c.texto, medio: 'internet' }))) mensaje.setReject('Mailbox does not exist');
}

/* ── las páginas: el buzón y el panel de quien revisa ────────────────────── */
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pagina = (titulo, cuerpo, idioma = 'es', status = 200) => new Response(`<!doctype html><html lang="${idioma}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta name="referrer" content="no-referrer"><meta name="author" content="Ricardo López Reyero"><title>${esc(titulo)} · Cupido Algorítmico</title><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet"><link rel="stylesheet" href="/css/cupido.css"><link rel="stylesheet" href="/css/revision.css"></head><body data-author="RLR">
<header class="barra"><div class="envoltura barra-in"><a class="marca" href="/"><span class="corazon">💘</span><b>Cupido Algorítmico</b></a></div></header>${cuerpo}</body></html>`,
  { status, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' } });
const hora = (t) => new Date(t.replace(' ', 'T') + 'Z').toLocaleString('es-MX', { timeZone: 'America/Mexico_City', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

// ¿Ya entra correo de internet? Se sabe porque ya llegó alguno: hasta entonces, las páginas no lo prometen
const llegaDeFuera = async (env) => !!(await env.DB.prepare(`SELECT 1 AS v FROM buzon WHERE medio = 'internet' LIMIT 1`).first());

export async function paginaBuzon(env, P, url) {
  const abierto = await llegaDeFuera(env);
  const cuales = (await env.DB.prepare(`SELECT id, de, asunto, medio, leido, creado FROM buzon WHERE persona = ? ORDER BY id DESC LIMIT 100`).bind(P.id).all()).results;
  const id = Number(url.searchParams.get('c')) || cuales[0]?.id || 0, c = id ? await env.DB.prepare(`SELECT * FROM buzon WHERE id = ? AND persona = ?`).bind(id, P.id).first() : null;
  if (c && !c.leido) await env.DB.prepare(`UPDATE buzon SET leido = 1 WHERE id = ?`).bind(c.id).run();
  // El correo se enseña en un marco cerrado: sin código y sin formularios (por eso puede medirse su alto sin riesgo). Sus ligas abren en otra pestaña
  const cuerpo = c ? (c.html ? `<iframe class="rev-carta" title="${esc(c.asunto)}" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox" onload="this.style.height=(this.contentDocument.documentElement.scrollHeight+24)+'px'" srcdoc="${esc(`<base target="_blank">${c.html}`)}"></iframe>` : `<pre class="rev-texto">${esc(c.texto || 'Este correo llegó vacío.')}</pre>`) : '';
  return pagina('Buzón', `<main class="envoltura rev"><p class="eyebrow">Buzón de prueba · Test inbox</p><h1>${esc(P.nombre)}</h1><p class="sub">${esc(P.correo)} · persona sintética de nuestro equipo. Aquí llega todo lo que Cupido le manda${abierto ? ' y lo que cualquiera le escriba' : ''}. <a class="enlace" href="/persona">Volver a su tablero</a></p>
    ${cuales.length ? `<div class="rev-buzon"><nav class="rev-lista">${cuales.map((x) => `<a href="/buzon?c=${x.id}" class="${x.id === c?.id ? 'on' : ''}${x.leido || x.id === c?.id ? '' : ' nuevo'}"><b>${esc(x.asunto)}</b><span>${esc(x.de.replace(/<.*>/, '').replace(/"/g, '').trim() || x.de)} · ${hora(x.creado)}</span></a>`).join('')}</nav><section class="rev-leer"><h2>${esc(c?.asunto || '')}</h2>${cuerpo}</section></div>` : '<p class="vacio">Todavía no llega ningún correo.</p>'}</main>`);
}

export async function tokenPanel(env) { return (await env.DB.prepare(`SELECT codigo FROM revision WHERE persona = 'panel'`).first())?.codigo || null; }
export async function paginaPanel(env, token) {
  const bueno = await tokenPanel(env);
  if (!bueno || token !== bueno) return pagina('Not found', `<main class="envoltura rev"><h1>This link is not valid</h1></main>`, 'en', 404);
  const gente = (await env.DB.prepare(`SELECT p.id, p.nombre, p.edad, p.genero, p.correo, p.token, v.codigo, v.bio_en,
      (SELECT COUNT(*) FROM buzon b WHERE b.persona = p.id) AS cartas FROM personas p JOIN revision v ON v.persona = p.id WHERE p.pool = 'sintetico' ORDER BY p.id`).all()).results;
  const puertas = new Map(); for (const u of (await env.DB.prepare(`SELECT u.* FROM puertas u JOIN personas p ON p.id = u.a WHERE p.pool = 'sintetico' AND u.estado IN ('abierta', 'cerrada')`).all()).results) { puertas.set(u.a, { ...u, con: u.b }); puertas.set(u.b, { ...u, con: u.a }); }
  const porId = new Map(gente.map((p) => [p.id, p])), abierto = await llegaDeFuera(env);
  const estado = (p) => { const u = puertas.get(p.id), O = u && porId.get(u.con); if (!O) return 'No match yet'; const mia = u.a === p.id ? u.decision_a : u.decision_b, suya = u.a === p.id ? u.decision_b : u.decision_a, n = esc(O.nombre.split(' ')[0]);
    return `${u.pct}% with ${n} · ${u.estado === 'abierta' ? 'door open, chat available' : mia === 'si' ? `said yes, waiting for ${n}` : suya === 'si' ? `${n} already said yes (hidden from this person)` : 'nobody has answered yet'}`; };
  const tarjeta = (p) => `<article class="tarjeta rev-ficha" data-busca="${esc(`${p.nombre} ${p.correo} ${p.bio_en || ''}`.toLowerCase())}"><img src="/img/sinteticos/${esc(p.id)}.jpg" width="480" height="270" loading="lazy" alt="AI-generated photo of ${esc(p.nombre)}, a synthetic person">
      <div class="rev-datos"><h3>${esc(p.nombre)}, ${p.edad}</h3><p>${esc(p.bio_en || '')}</p><p class="rev-estado">${estado(p)}</p>
      <dl><dt>Email</dt><dd><code>${esc(p.correo)}</code></dd><dt>Password (access code)</dt><dd><code>${esc(p.codigo.slice(0, 4) + ' ' + p.codigo.slice(4))}</code></dd></dl>
      <div class="acciones"><a class="boton boton-chico" href="/revision/${esc(p.token)}">Sign in as ${esc(p.nombre.split(' ')[0])}</a><a class="boton boton-claro boton-chico" href="/revision/${esc(p.token)}?ir=buzon">Inbox (${p.cartas})</a></div></div></article>`;
  return pagina('Review accounts', `<main class="envoltura rev"><p class="eyebrow">For platform reviewers</p><h1>60 profiles to review every part of Cupido</h1>
    <p class="rev-aviso"><b>These people are synthetic.</b> Our team wrote them and their photos were generated with AI. Privacy is the core of this product, so we do not show a real member to anyone, reviewers included. These accounts never appear to real members and are never counted as users. The software behind them is the same one real members use.</p>
    <ol class="rev-pasos">
      <li><b>Sign in.</b> Use the button on any card, or go to <a href="/entrar">/entrar</a>, type the email, tick the two legal boxes and enter the 8-digit code. Real members have no password: they get a one-time code by email.</li>
      <li><b>See a match.</b> Each person completed the 43-question profile and has exactly one match above 90%. Nobody can browse other people.</li>
      <li><b>Open a door.</b> Choose a couple where nobody has answered. Say yes as one person, then sign in as the other one and say yes. Only then do they meet.</li>
      <li><b>Chat.</b> Pick a couple with an open door. Each person decides what to share and when; women control photos, calls and files.</li>
      <li><b>Check safety.</b> In any chat open the 👑 or ⋯ menu: close the door, block, report. House rules are in <a href="/ella">/ella</a>.</li>
      <li><b>Read the emails.</b> Every email Cupido sends to these people arrives in their inbox: open the Inbox button.${abierto ? ' You can also write to any address from your own mail.' : ''}</li>
      <li><b>Read the legal pages.</b> <a href="/terminos">Terms</a> and <a href="/privacidad">Privacy notice</a>. Members must be 18 or older and accept both before anything is stored.</li>
    </ol>
    <p class="sub">The app is in Spanish because it serves Mexico. Your browser can translate it (right click → Translate). Feel free to change anything in these accounts.</p>
    <p><input id="rev-busca" type="search" placeholder="Search by name, email or job" aria-label="Search"></p>
    <h2>Couples</h2><p class="sub">Cards come in pairs: each person is next to their match.</p><div class="rev-rejilla">${gente.map(tarjeta).join('')}</div></main>
    <script>document.getElementById('rev-busca').oninput=function(){var q=this.value.trim().toLowerCase();document.querySelectorAll('.rev-ficha').forEach(function(f){f.hidden=!!q&&f.dataset.busca.indexOf(q)<0})}</script>`, 'en');
}
// fin · RLR
