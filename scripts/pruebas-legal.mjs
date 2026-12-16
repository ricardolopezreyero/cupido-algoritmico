// Cupido Algorítmico · Pruebas de lo legal: las casillas, la constancia y que borrar una cuenta borre de verdad — RLR · _k='EYE' · 181218
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { VERSION, leerAceptacion, faltaAceptar, registrarAceptacion, borrarCuenta, heredarBloqueos, misDatos, pedirDerecho, limpiarLoViejo } from '../src/legal.js';
import { CASILLAS } from '../public/js/legal.js';
import { limiteHabil } from '../src/legal-correos.js';
let n = 0; const prueba = async (t, f) => { await f(); n++; console.log('  ✓ ' + t); };

// Una base de verdad en memoria, con las mismas tablas que crea la casa (se leen del código)
const raiz = new URL('../src/', import.meta.url), codigo = readdirSync(raiz).filter((f) => f.endsWith('.js')).map((f) => readFileSync(new URL(f, raiz), 'utf8')).join('\n');
const db = new DatabaseSync(':memory:');
for (const m of codigo.matchAll(/CREATE TABLE IF NOT EXISTS [a-z_]+ ?\([\s\S]*?\)(?=`)/g)) db.exec(m[0]);
for (const m of codigo.matchAll(/ALTER TABLE [a-z]+ ADD COLUMN [^`]+/g)) { try { db.exec(m[0]); } catch { /* ya estaba */ } }
const D1 = { prepare(sql) { let v = []; const o = { bind: (...x) => { v = x.map((y) => (y === undefined ? null : y)); return o; },
  all: async () => ({ results: db.prepare(sql).all(...v) }), first: async () => db.prepare(sql).get(...v) ?? null, run: async () => { const r = db.prepare(sql).run(...v); return { meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid) } }; } }; return o; },
  async batch(l) { for (const x of l) await x.run(); } };
const r2 = new Map(), MEDIOS = { async list({ prefix }) { return { objects: [...r2.keys()].filter((k) => k.startsWith(prefix)).map((key) => ({ key })), truncated: false }; }, async delete(k) { for (const x of [].concat(k)) r2.delete(x); } };
const env = { DB: D1, MEDIOS };
const tablas = db.prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`).all().map((t) => t.name);

await prueba('las casillas nacen vacías y dicen lo indispensable', () => {
  assert.ok(!/\bchecked\b/.test(CASILLAS)); assert.equal((CASILLAS.match(/type="checkbox"/g) || []).length, 2);
  for (const x of ['18 años', 'consentimiento expreso', 'sensibles', '/terminos', '/privacidad', 'antecedentes penales', 'Responsable:']) assert.ok(CASILLAS.includes(x), x);
});
await prueba('toda página que pide un correo para entrar enseña las casillas y tiene dónde ponerlas', () => {
  const pub = new URL('../public/', import.meta.url); let vistas = 0;
  for (const f of readdirSync(pub).filter((x) => x.endsWith('.html'))) { const t = readFileSync(new URL(f, pub), 'utf8'); if (!/api\('\/api\/entrar'|api\('\/api\/yo\/aceptar'/.test(t)) continue; vistas++; const m = t.match(/montarLegal\(\$\('#([a-z-]+)'\)/); assert.ok(m, `${f} pide el correo sin montar las casillas`); assert.ok(t.includes(`id="${m[1]}"`), `${f} no tiene <div id="${m[1]}">`); }
  assert.ok(vistas >= 4);
});
await prueba('sin las dos casillas de la versión vigente no hay aceptación', () => {
  for (const x of [null, undefined, {}, 'sí', { v: VERSION, terminos: true }, { v: VERSION, privacidad: true }, { v: '2020-01-01', terminos: true, privacidad: true }, { v: VERSION, terminos: 'true', privacidad: 'true' }]) assert.equal(leerAceptacion(x), null);
  assert.ok(leerAceptacion({ v: VERSION, terminos: true, privacidad: true }).en); assert.deepEqual(leerAceptacion({ ya: true }), { ya: true });
});
await prueba('a quién se le pide: a toda cuenta real; no al demo ni a las de revisión', () => {
  assert.equal(faltaAceptar({ pool: 'real', origen: 'correo', acepto: null }), true); assert.equal(faltaAceptar({ pool: 'real', origen: 'correo', acepto: '2020-01-01' }), true);
  assert.equal(faltaAceptar({ pool: 'real', origen: 'correo', acepto: VERSION }), false); assert.equal(faltaAceptar({ pool: 'demo' }), false); assert.equal(faltaAceptar({ pool: 'real', origen: 'revision' }), false);
});

// Ana (la que se va) y Beto, con algo de Ana en cada tabla. SECRETO marca todo lo que es suyo y tiene que desaparecer
const S = 'SECRETO-DE-ANA', correo = 'ana.secreta@ejemplo.test';
const mete = (t, o) => db.prepare(`INSERT INTO ${t} (${Object.keys(o).join(',')}) VALUES (${Object.keys(o).map(() => '?').join(',')})`).run(...Object.values(o));
const P = { id: 'ana', pool: 'real', nombre: S, correo, genero: 'mujer', edad: 33, ciudad: S, bio: S, origen: 'correo', estado: 'activa', completo: 1, respuestas: JSON.stringify({ carta: S }), ajustes: JSON.stringify({ x: S }), vida: JSON.stringify({ x: S }), token: S, codigo: S, baja: S };
mete('personas', P); mete('personas', { id: 'beto', pool: 'real', nombre: 'Beto', correo: 'beto@ejemplo.test', genero: 'hombre' });
await prueba('la constancia guarda versión, los dos sellos, las dos horas y el medio', async () => {
  await registrarAceptacion(env, P, { marcado: '2026-12-15T00:00:00.000Z', medio: 'enlace del correo', ipHash: 'abc' });
  const a = db.prepare(`SELECT * FROM aceptaciones`).get();
  assert.equal(a.version, VERSION); assert.match(a.sello_privacidad, /^[a-f0-9]{64}$/); assert.match(a.sello_terminos, /^[a-f0-9]{64}$/); assert.ok(a.marcado && a.confirmado && a.medio); assert.ok(!JSON.stringify(a).includes('ana.secreta'));
  assert.equal(db.prepare(`SELECT acepto FROM personas WHERE id = 'ana'`).get().acepto, VERSION);
});
mete('charlas', { a: 'ana', b: 'beto' }); mete('puertas', { a: 'ana', b: 'beto', pct: 93, estado: 'abierta' }); mete('pares', { a: 'ana', b: 'beto', pct: 93, sin_veto: 93, detalle: S });
mete('mensajes', { id: 1, a: 'ana', b: 'beto', de: 'ana', texto: S }); mete('mensajes', { id: 2, a: 'ana', b: 'beto', de: 'ana', tipo: 'archivo', texto: S, archivo: JSON.stringify({ clave: 'charla/ana_beto/f1', nombre: S }) }); mete('mensajes', { id: 3, a: 'ana', b: 'beto', de: 'beto', texto: 'lo de Beto se queda' });
mete('respuestas', { mensaje: 3, persona: 'ana', valor: S }); mete('reacciones', { mensaje: 3, persona: 'ana', emoji: '❤️' }); mete('guardados', { mensaje: 3, persona: 'ana' }); mete('liberaciones', { persona: 'ana', otra: 'beto', elemento: 'x' }); mete('controles', { persona: 'ana', otra: 'beto', k: 'llamadas', v: 1 });
mete('avisos', { persona: 'ana', tipo: 'coincidencia', texto: S }); mete('novedades', { persona: 'beto', otra: 'ana', cat: 'x', v: S }); mete('album', { id: 'al1', persona: 'ana', tipo: 'foto', clave: 'ana/foto-1', mime: 'image/jpeg', tamano: 1, alt: S }); mete('medios', { persona: 'ana', tipo: 'audio', clave: 'ana/audio', mime: 'audio/mp4', tamano: 1 });
mete('voces', { id: 'v1', persona: 'ana', campo: 'carta', clave: 'voces/ana/v1', mime: 'audio/mp4', tamano: 1 }); mete('voces_modo', { persona: 'ana', modo: 'mia' }); mete('evitar', { persona: 'ana', huella: 'h', pista: S }); mete('correos', { persona: 'ana', correo, tipo: 'x', asunto: S }); mete('correos', { persona: null, correo, tipo: 'bienvenida', asunto: S });
mete('enlaces', { token: 't1', correo }); mete('sesiones', { id: 's1', persona: 'ana' }); mete('album_uso', { quien: 'ana', dia: '2026-12-15' }); mete('dictado_uso', { quien: 'ana', dia: '2026-12-15' }); mete('bitacora', { tipo: 'x', accion: 'x', detalle: S }); mete('bitacora', { tipo: 'x', accion: 'x', detalle: S + ' (cuestionario)' });
mete('articulos', { slug: 'a', titulo: 'a', categoria: 'a', cuerpo: 'a', autor_nombre: 'A.', autor_correo: correo }); mete('aportes', { persona: 'ana', correo, tipo: 'fondo', monto: 100, nombre_publico: S }); mete('bloqueos', { de: 'caro', a: 'ana', tipo: 'bloqueo' }); mete('subidas', { id: 'sub1', persona: 'ana', destino: 'medio', clave: 'ana/x', upload_id: 'u', mime: 'x', tamano: 1, nombre: S });
for (const k of ['ana/foto-1', 'ana/foto-1.cuadro', 'ana/foto-1.vista', 'ana/audio', 'ana/suelto', 'voces/ana/v1', 'charla/ana_beto/f1', 'charla/ana_beto/f1.vista', 'beto/foto-1', 'anabel/foto-1', 'charla/ana_beto/de-beto']) r2.set(k, 1);

await prueba('«Llevarme mis datos» trae lo suyo y no lo que escribió o decidió la otra persona', async () => {
  const d = await misDatos(env, { ...P, r: JSON.parse(P.respuestas), l: null }, 'https://x.test'), t = JSON.stringify(d);
  assert.ok(d.cuestionario.carta === S && d.mis_mensajes.length === 2 && d.album.length === 1 && d.voz_en_respuestas.length === 1 && d.aceptaciones.length === 1); assert.ok(!t.includes('lo de Beto se queda')); assert.ok(!t.includes('caro'));
});
const cerradas = [], op = { cerrarPuerta: async (o) => cerradas.push(o), cancelarSubida: async (id) => db.prepare(`DELETE FROM subidas WHERE id = ?`).run(id), bajaSocio: async () => ({ ok: true }) };
await prueba('si el cobro automático no se pudo cancelar, no se borra nada y se dice', async () => {
  mete('suscripciones', { id: 'sub_1', persona: 'ana', correo, estado: 'active' });
  const r = await borrarCuenta(env, P, { ...op, bajaSocio: async () => ({ error: 'No se pudo', status: 502 }) }); assert.equal(r.status, 502); assert.equal(db.prepare(`SELECT nombre FROM personas WHERE id = 'ana'`).get().nombre, S); assert.equal(r2.size, 11);
});
await prueba('borrar la cuenta no deja nada suyo en ninguna tabla, ni un archivo', async () => {
  assert.deepEqual(await borrarCuenta(env, P, op), { ok: true }); assert.deepEqual(cerradas, ['beto']);
  for (const t of tablas) { const filas = JSON.stringify(db.prepare(`SELECT * FROM ${t}`).all()); assert.ok(!filas.includes(S), `quedó algo de Ana en ${t}`); if (!['aportes', 'suscripciones', 'cobros'].includes(t)) assert.ok(!filas.includes(correo), `quedó su correo en ${t}`); }
  assert.deepEqual([...r2.keys()].sort(), ['anabel/foto-1', 'beto/foto-1', 'charla/ana_beto/de-beto']);
});
await prueba('se queda solo lo que el aviso dice: la constancia, el pago, el bloqueo y lo que escribió la otra persona', () => {
  assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM aceptaciones`).get().n, 1); assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM aportes`).get().n, 1); assert.equal(db.prepare(`SELECT COUNT(*) AS n FROM bloqueos WHERE a = 'ana'`).get().n, 1); assert.equal(db.prepare(`SELECT texto FROM mensajes WHERE id = 3`).get().texto, 'lo de Beto se queda');
});
await prueba('si regresa con el mismo correo, quien lo bloqueó sigue bloqueándolo', async () => {
  assert.equal(await heredarBloqueos(env, 'OTRO@ejemplo.test', 'x'), false); assert.equal(await heredarBloqueos(env, correo.toUpperCase(), 'ana2'), true); assert.equal(db.prepare(`SELECT a FROM bloqueos WHERE de = 'caro'`).get().a, 'ana2');
});
// Una tabla nueva con datos de alguien tiene que decidir qué pasa al borrar la cuenta: si no está aquí, esta prueba no deja desplegar
await prueba('toda tabla con datos de una persona tiene decidido qué pasa al borrar la cuenta', () => {
  const SE_BORRA = ['personas', 'pares', 'puertas', 'avisos', 'sesiones', 'enlaces', 'medios', 'album', 'album_uso', 'mensajes', 'reacciones', 'guardados', 'liberaciones', 'respuestas', 'correos', 'novedades', 'controles', 'evitar', 'subidas', 'dictado_uso', 'voces', 'voces_modo', 'articulos', 'bitacora'];
  const SE_QUEDA = { charlas: 'solo claves y fechas', bloqueos: 'protege a otros', vetados: 'protege a otros', aceptaciones: 'constancia', bajas: 'hereda bloqueos', aportes: 'fiscal', cobros: 'fiscal', suscripciones: 'fiscal', derechos: 'solicitud que hay que poder demostrar', ceo_postulaciones: 'no es de una cuenta', candidatos: 'no es de una cuenta', gtm_avisos: 'equipo', gtm_equipo: 'equipo', revision: 'solo cuentas sintéticas', buzon: 'solo cuentas sintéticas' };
  for (const t of tablas) { const c = db.prepare(`SELECT name FROM pragma_table_info(?)`).all(t).map((x) => x.name); if (c.some((x) => ['persona', 'otra', 'a', 'b', 'de', 'quien', 'correo', 'email', 'nombre', 'autor_correo'].includes(x))) assert.ok(SE_BORRA.includes(t) || SE_QUEDA[t] || ['programa'].includes(t), `la tabla «${t}» guarda datos de alguien: decide en src/legal.js si se borra y anótala aquí y en el Aviso de privacidad`); }
});
await prueba('una solicitud sobre datos se guarda con folio; la trampa, lo incompleto y el abuso no pasan', async () => {
  const b = { nombre: 'Ana', correo: 'ana@ejemplo.test', que: 'cancelacion', detalle: 'Quiero que borren mis datos, por favor.' };
  assert.match((await pedirDerecho(env, b, 'ip')).folio, /^C-[0-9A-F]{8}$/); assert.equal((await pedirDerecho(env, { ...b, sitio: 'x' }, 'ip')).fila, undefined);
  for (const x of [{ nombre: '' }, { correo: 'no' }, { que: 'nada' }, { detalle: 'corto' }]) assert.equal((await pedirDerecho(env, { ...b, ...x }, 'ip')).ok, false);
  for (let i = 0; i < 5; i++) await pedirDerecho(env, b, 'ip'); assert.equal((await pedirDerecho(env, b, 'ip')).ok, false);
});
await prueba('la fecha límite cuenta días hábiles (sin sábados ni domingos)', () => assert.equal(limiteHabil(20, new Date('2026-12-15T12:00:00Z')).slice(0, 10), '2027-01-12'));
await prueba('la limpieza diaria quita enlaces, sesiones y bitácora viejos, y nada más', async () => {
  db.exec(`INSERT INTO enlaces (token, correo, creado) VALUES ('viejo', 'x', datetime('now', '-40 days')), ('nuevo', 'x', datetime('now'))`); db.exec(`INSERT INTO sesiones (id, persona, creada) VALUES ('vieja', 'beto', datetime('now', '-100 days')), ('nueva', 'beto', datetime('now', '-80 days'))`);
  await limpiarLoViejo(env); assert.deepEqual(db.prepare(`SELECT token FROM enlaces`).all().map((x) => x.token), ['nuevo']); assert.deepEqual(db.prepare(`SELECT id FROM sesiones`).all().map((x) => x.id), ['nueva']);
});
console.log(`Legal: ${n} pruebas en orden`);
// fin · RLR
