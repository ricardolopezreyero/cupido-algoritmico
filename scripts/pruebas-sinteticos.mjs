// Cupido Algorítmico · Pruebas de la gente sintética: sus parejas uno a uno, el tono, los dos mundos, el código y el buzón — RLR · _k='EYE' · 181218
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { SINTETICOS } from '../seed/sinteticos/armar.mjs';
import { cruzar, esCandidato, UMBRAL } from '../public/js/motor.js';
import { avance, PARTES } from '../public/js/preguntas.js';
import { ESQUEMA_REVISION, claveDeRevision, recibirCorreo, leerCorreo, alBuzon, esBuzon } from '../src/revision.js';
let n = 0; const prueba = async (t, f) => { await f(); n++; console.log('  ✓ ' + t); };
const lee = (f) => JSON.parse(readFileSync(new URL('../seed/' + f, import.meta.url)));
const DEMO = lee('personas.json'), BIOS = lee('sinteticos/bios.json'), CHARLAS = lee('sinteticos/charlas.json');
const gente = SINTETICOS.map((p) => ({ ...p, r: { ...p.r, ...lee(`sinteticos/textos/${p.id}.json`) } }));

await prueba('30 mujeres y 30 hombres de Guadalajara, cada quien con su nombre, su correo y el cuestionario completo', () => {
  assert.equal(gente.length, 60); for (const g of ['mujer', 'hombre']) assert.equal(gente.filter((p) => p.r.genero === g).length, 30);
  for (const k of ['id', 'correo', 'alias']) assert.equal(new Set(gente.map((p) => p[k])).size, 60);
  const val = Object.fromEntries(PARTES.filter((p) => p.o).map((p) => [p.id, new Set(p.o.map((o) => o[0]))]));
  for (const p of gente) { assert.equal(avance(p.r).pct, 100, p.id); assert.equal(p.r.ciudad, 'guadalajara'); assert.ok(p.r.edad >= 18); assert.ok(esBuzon(p.correo) && /^[a-z]+@/.test(p.correo)); assert.ok(BIOS[p.id]?.length > 30); for (const [k, v] of Object.entries(p.r)) if (val[k]) for (const x of [].concat(v)) assert.ok(val[k].has(x), `${p.id} ${k} ${x}`); }
});
await prueba(`cada quien tiene una sola pareja arriba del ${UMBRAL} %: la suya`, () => {
  const T = [...gente, ...DEMO]; let parejas = 0;
  for (let i = 0; i < gente.length; i++) for (let j = i + 1; j < T.length; j++) { const A = T[i], B = T[j]; if (!esCandidato(A, B)) continue; const c = cruzar(A, B), suya = A.pareja === B.pareja; if (suya) parejas++; assert.equal(c.pct >= UMBRAL, suya, `${A.nombre} × ${B.nombre}: ${c.pct}`); }
  assert.equal(parejas, 30);
});
await prueba('lo íntimo es suave y nadie escribe como anuncio', () => {
  const MAL = /\b(sexo|sexual\w*|orgasm\w*|desnud\w*|placer\w*|excit\w*|fantas[ií]as?|porno\w*|er[oó]tic\w*|penetra\w*|cond[oó]n\w*|masturb\w*|tr[ií]os?)\b/i;
  for (const p of gente) for (const [k, v] of Object.entries(p.r)) if (typeof v === 'string' && v.length > 30) { assert.ok(!MAL.test(v), `${p.id} ${k}: ${v.match(MAL)?.[0]}`); assert.ok(!/—|[¡!]|\bescuelas?\b|\p{Extended_Pictographic}/iu.test(v), `${p.id} ${k}`); }
  for (const p of gente) assert.match(p.r.carta, /^Te prometo[\s\S]+\n\nTe pido/, p.id);
  for (const [id, l] of Object.entries(CHARLAS)) { const i = gente.findIndex((p) => p.id === id), ids = [id, gente[i + 1].id]; for (const m of l) { assert.ok(ids.includes(m.de)); assert.ok(!MAL.test(m.texto) && !/\d{7,}|@|http/.test(m.texto), m.texto); } }
});
await prueba('una persona de verdad y una inventada nunca se cruzan', () => {
  const t = readFileSync(new URL('../src/datos.js', import.meta.url), 'utf8'); // datos.js no se puede abrir fuera del Worker: se prueban sus dos reglas tal como están escritas
  const { aparte } = new Function(`${t.match(/export const deVerdad = .*/)[0].replace('export ', '')}\n${t.match(/export const aparte = .*/)[0].replace('export ', '')}\nreturn { aparte };`)();
  const real = { pool: 'real', origen: 'correo' }, rev = { pool: 'real', origen: 'revision' }, demo = { pool: 'demo', origen: 'demo' }, azar = { pool: 'demo', origen: 'cuestionario' }, sin = { pool: 'sintetico', origen: 'revision' };
  for (const f of [rev, demo, azar, sin]) { assert.equal(aparte(real, f), true); assert.equal(aparte(f, real), true); }
  assert.equal(aparte(real, { ...real }), false); assert.equal(aparte(sin, { ...sin }), false); assert.equal(aparte(sin, demo), false); assert.equal(aparte(demo, azar), false); assert.equal(aparte(sin, azar), true); assert.equal(aparte(azar, sin), true); assert.equal(aparte(sin, rev), true); assert.equal(aparte(rev, sin), true); assert.equal(aparte(rev, demo), false);
  for (const f of ['recalcularTodo', 'correrFase']) assert.ok(t.slice(t.indexOf(`function ${f}`), t.indexOf(`function ${f}`) + 2600).includes('aparte(A, B)'), f);
});

// El código fijo y el buzón, con una base de verdad en memoria
const db = new DatabaseSync(':memory:'); db.exec(`CREATE TABLE personas (id TEXT, pool TEXT, origen TEXT, estado TEXT, correo TEXT)`); for (const q of ESQUEMA_REVISION) db.exec(q);
const env = { DB: { prepare(sql) { let v = []; const o = { bind: (...x) => { v = x; return o; }, first: async () => db.prepare(sql).get(...v) ?? null, run: async () => db.prepare(sql).run(...v) }; return o; }, async batch(l) { for (const x of l) await x.run(); } } };
db.exec(`INSERT INTO personas VALUES ('s01', 'sintetico', 'revision', 'activa', 'jimena@cupido.capitaltorreon.com'), ('r9', 'real', 'correo', 'activa', 'impostor@cupido.capitaltorreon.com'), ('r1', 'real', 'correo', 'activa', 'ana@ejemplo.test'); INSERT INTO revision (persona, codigo) VALUES ('s01', '01234567'), ('r9', '01234567'), ('r1', '01234567')`);
await prueba('el código fijo abre solo cuentas sintéticas, y se cierra si alguien insiste', async () => {
  assert.equal(await claveDeRevision(env, 'ana@ejemplo.test', '01234567'), null); assert.equal(await claveDeRevision(env, 'impostor@cupido.capitaltorreon.com', '01234567'), null); assert.equal(await claveDeRevision(env, 'nadie@cupido.capitaltorreon.com', '01234567'), null);
  assert.equal(await claveDeRevision(env, 'jimena@cupido.capitaltorreon.com', '01234567'), 's01');
  for (let i = 0; i < 20; i++) assert.equal(await claveDeRevision(env, 'jimena@cupido.capitaltorreon.com', '99999999'), false);
  assert.equal(await claveDeRevision(env, 'jimena@cupido.capitaltorreon.com', '01234567'), 'tope');
});
await prueba('un correo de internet se lee bien: partes, acentos, base64 y asunto codificado', async () => {
  const b64 = (s) => Buffer.from(s).toString('base64');
  const crudo = ['From: =?UTF-8?Q?Sof=C3=ADa?= <sofia@ejemplo.test>', `Subject: =?UTF-8?B?${b64('¿Cómo estás, ')}?=`, ` =?UTF-8?B?${b64('corazón?')}?=`, 'Content-Type: multipart/mixed; boundary="X"', '', '--X', 'Content-Type: multipart/alternative; boundary=Y', '', '--Y', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: quoted-printable', '', 'Ma=C3=B1ana caf=C3=A9 =\r\nen Santa Tere', '--Y', 'Content-Type: text/html; charset="utf-8"', 'Content-Transfer-Encoding: base64', '', b64('<p>Mañana café</p>'), '--Y--', '--X', 'Content-Type: text/plain', 'Content-Disposition: attachment', '', 'no me guardes', '--X--'].join('\r\n');
  const c = leerCorreo(crudo); assert.equal(c.asunto, '¿Cómo estás, corazón?'); assert.equal(c.de, 'Sofía <sofia@ejemplo.test>'); assert.equal(c.texto.trim(), 'Mañana café en Santa Tere'); assert.equal(c.html, '<p>Mañana café</p>');
  let rechazo = null; const m = (to) => ({ to, from: 'sofia@ejemplo.test', rawSize: crudo.length, raw: new Response(crudo).body, setReject: (x) => { rechazo = x; } });
  await recibirCorreo(m('Jimena@cupido.capitaltorreon.com'), env); assert.equal(rechazo, null); assert.equal(db.prepare(`SELECT asunto FROM buzon WHERE persona = 's01'`).get().asunto, '¿Cómo estás, corazón?');
  await recibirCorreo(m('nadie@cupido.capitaltorreon.com'), env); assert.ok(rechazo); assert.equal(await alBuzon(env, 'impostor@cupido.capitaltorreon.com', { asunto: 'x', medio: 'x' }), false);
});
await prueba('las 60 direcciones están ligadas al Worker', () => { const w = readFileSync(new URL('../wrangler.jsonc', import.meta.url), 'utf8'); for (const p of gente) assert.ok(w.includes(`"${p.correo}"`), p.correo); });
console.log(`Gente sintética: ${n} pruebas bien`);
// fin · RLR
