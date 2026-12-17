// Cupido Algorítmico · Pruebas de la medición del embudo de /ricardo y /fernanda — RLR · _k='EYE' · 181218
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { contar, marcarHitos, embudoAdmin, PASOS, PAGINAS } from '../src/embudo.js';
import { PARTES, avance } from '../public/js/preguntas.js';
let n = 0; const prueba = async (t, f) => { await f(); n++; console.log('  ✓ ' + t); };

const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE personas (id TEXT PRIMARY KEY, pool TEXT, origen TEXT, respuestas TEXT NOT NULL DEFAULT '{}', ajustes TEXT, completo INTEGER NOT NULL DEFAULT 0)`);
const D1 = { prepare(sql) { let v = []; const o = { bind: (...x) => { v = x; return o; }, all: async () => ({ results: db.prepare(sql).all(...v) }), first: async () => db.prepare(sql).get(...v) ?? null, run: async () => db.prepare(sql).run(...v) }; return o; } };
const env = { DB: D1 };
const hoy = new Date().toISOString();
const mete = (id, aj, r = {}, extra = {}) => db.prepare(`INSERT INTO personas (id, pool, origen, respuestas, ajustes, completo) VALUES (?, ?, ?, ?, ?, ?)`).run(id, extra.pool || 'real', extra.origen || 'correo', JSON.stringify(r), JSON.stringify(aj), extra.completo || 0);
const P = (id) => { const f = db.prepare(`SELECT * FROM personas WHERE id = ?`).get(id); return { ...f, r: JSON.parse(f.respuestas) }; };
const paso = (E, pagina, id) => E.paginas.find((p) => p.pagina === pagina).pasos.find((x) => x.id === id).n;

await prueba('la página cuenta sus cuatro pasos; lo desconocido no se cuenta', async () => {
  for (const x of ['visita', 'visita', 'bajo', 'escribio', 'pidio']) assert.equal(await contar(env, { pagina: 'ricardo', paso: x, anuncio: 'video-1' }), true);
  assert.equal(await contar(env, { pagina: 'ricardo', paso: 'completas' }), false); // eso no lo dice el navegador
  assert.equal(await contar(env, { pagina: 'otra', paso: 'visita' }), false);
  assert.equal(await contar(env, { pagina: 'fernanda', paso: 'visita', anuncio: 'MAL ANUNCIO <x>' }), true); // el anuncio raro se guarda vacío
  const E = await embudoAdmin(env, 30);
  assert.equal(paso(E, 'ricardo', 'visita'), 2); assert.equal(paso(E, 'ricardo', 'pidio'), 1); assert.equal(paso(E, 'fernanda', 'visita'), 1);
  assert.equal(E.paginas.find((p) => p.pagina === 'fernanda').anuncios[0].anuncio, '(sin anuncio)');
  assert.deepEqual(E.paginas.map((p) => p.pagina), PAGINAS); assert.equal(E.pasos.length, PASOS.length);
});
await prueba('lo de abajo sale de las cuentas que trajo cada página, sin demo ni sintéticas', async () => {
  mete('a', { pagina: 'ricardo', pagina_fecha: hoy, anuncio: 'video-1', bienvenida: true }, { genero: 'mujer', busca: ['hombre'] });
  mete('b', { pagina: 'ricardo', pagina_fecha: hoy });
  mete('c', { pagina: 'ricardo', pagina_fecha: hoy }, {}, { origen: 'demo' });
  mete('d', { pagina: 'ricardo', pagina_fecha: hoy }, {}, { pool: 'sintetico' });
  mete('e', {}, { edad: 30 }); // llegó sin página: no es de nadie
  const E = await embudoAdmin(env, 30);
  assert.equal(paso(E, 'ricardo', 'cuentas'), 2); assert.equal(paso(E, 'ricardo', 'recorrido'), 1); assert.equal(paso(E, 'ricardo', 'empezo'), 0); // «soy» y «busco» no cuentan como empezar
  const an = E.paginas.find((p) => p.pagina === 'ricardo').anuncios.find((x) => x.anuncio === 'video-1');
  assert.equal(an.visita, 2); assert.equal(an.cuentas, 1);
});
await prueba('los hitos se marcan la primera vez y no se pierden si luego borra algo', async () => {
  db.prepare(`UPDATE personas SET respuestas = ? WHERE id = 'a'`).run(JSON.stringify({ genero: 'mujer', busca: ['hombre'], edad: 31 }));
  await marcarHitos(env, P('a'));
  let aj = JSON.parse(P('a').ajustes); assert.ok(aj.embudo.empezo); assert.ok(!aj.embudo.mitad);
  // la llena toda (cada pregunta con algo) y pasa la mitad
  const r = { genero: 'mujer', busca: ['hombre'] }; for (const p of PARTES) if (r[p.id] == null) r[p.id] = p.k === 'multi' ? [p.o[0][0]] : p.o ? p.o[0][0] : p.k === 'num' ? 30 : 'algo';
  assert.ok(avance(r).pct >= 50);
  db.prepare(`UPDATE personas SET respuestas = ? WHERE id = 'a'`).run(JSON.stringify(r)); await marcarHitos(env, P('a'));
  aj = JSON.parse(P('a').ajustes); assert.ok(aj.embudo.mitad);
  const antes = aj.embudo.empezo;
  db.prepare(`UPDATE personas SET respuestas = '{}' WHERE id = 'a'`).run(); await marcarHitos(env, P('a'));
  assert.equal(JSON.parse(P('a').ajustes).embudo.empezo, antes);
  const E = await embudoAdmin(env, 30); assert.equal(paso(E, 'ricardo', 'empezo'), 1); assert.equal(paso(E, 'ricardo', 'mitad'), 1);
  await marcarHitos(env, P('e')); assert.equal(JSON.parse(P('e').ajustes).embudo, undefined); // sin página no se marca nada
});
await prueba('la ventana de días deja fuera lo viejo; «Todo» lo trae', async () => {
  db.prepare(`INSERT INTO embudo (dia, pagina, anuncio, paso, n) VALUES ('2025-01-01', 'ricardo', '', 'visita', 50)`).run();
  mete('viejo', { pagina: 'ricardo', pagina_fecha: '2025-01-01T12:00:00Z' });
  assert.equal(paso(await embudoAdmin(env, 7), 'ricardo', 'visita'), 2); assert.equal(paso(await embudoAdmin(env, 7), 'ricardo', 'cuentas'), 2);
  assert.equal(paso(await embudoAdmin(env, 0), 'ricardo', 'visita'), 52); assert.equal(paso(await embudoAdmin(env, 0), 'ricardo', 'cuentas'), 3);
});
console.log(`Embudo: ${n} pruebas bien`);
