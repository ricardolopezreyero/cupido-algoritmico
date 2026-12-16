// Cupido Algorítmico · siembra las 60 personas sintéticas (y las fotos de tres personas de la demo) — RLR · Ricardo López Reyero · _k='EYE' · 181218
// Uso: node scripts/sembrar-sinteticos.mjs local|produccion <carpeta de fotos> [gente] [fotos] [cruces] [lista]
//   gente = personas, códigos y correos · fotos = álbum y R2 · cruces = corre el motor de verdad y avisa a cada pareja · lista = guarda en Descargas los accesos (nunca en el repositorio)
// Correrlo otra vez actualiza lo escrito y respeta los códigos, las ligas, las puertas y las charlas que ya existan.
import { readFileSync, existsSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash, randomInt, randomBytes } from 'node:crypto';
import { execSync } from 'node:child_process';
import { homedir } from 'node:os';
import { SINTETICOS } from '../seed/sinteticos/armar.mjs';
import { AREAS_VIDA } from '../public/js/vida.js';

const [, , donde, carpeta, ...que] = process.argv, raiz = new URL('..', import.meta.url).pathname;
if (!['local', 'produccion'].includes(donde) || !carpeta) { console.error('Uso: node scripts/sembrar-sinteticos.mjs local|produccion <fotos> [gente] [fotos] [lista]'); process.exit(1); }
const hace = (x) => !que.length || que.includes(x), real = donde === 'produccion';
// wrangler no está instalado en el proyecto (se usa con npx): se toma de su caché
const cli = execSync('ls -t ~/.npm/_npx/*/node_modules/wrangler/wrangler-dist/cli.js | head -1', { shell: '/bin/bash' }).toString().trim();
const { getPlatformProxy } = (await import(cli)).default ?? (await import(cli));
const config = `${raiz}.wrangler/sembrar.json`; mkdirSync(`${raiz}.wrangler`, { recursive: true });
writeFileSync(config, JSON.stringify({ name: 'cupido-sembrar', compatibility_date: '2026-09-14',
  d1_databases: [{ binding: 'DB', database_name: 'cupido-db', database_id: '02afb8ad-7fca-4c16-ab28-66540173139d', remote: real }], r2_buckets: [{ binding: 'MEDIOS', bucket_name: 'cupido-medios', remote: real }] }));
const px = await getPlatformProxy({ configPath: config, persist: real ? false : { path: `${raiz}.wrangler/state/v3` } }), { DB, MEDIOS } = px.env;
const lee = (f) => JSON.parse(readFileSync(new URL(`../seed/sinteticos/${f}`, import.meta.url)));
const azar = (n) => [...randomBytes(n)].map((b) => 'abcdefghjkmnpqrstuvwxyz23456789'[b % 31]).join('');

if (hace('gente')) {
  const bios = lee('bios.json'); let n = 0;
  for (const p of SINTETICOS) {
    const h = createHash('sha256').update(p.id + 'vida').digest(), vida = Object.fromEntries(AREAS_VIDA.map((a, i) => [a.id, Math.round((a.id === 'pareja' ? 10 + h[i] % 30 : 45 + h[i] % 52) / 5) * 5]));
    const r = { ...p.r, ...lee(`textos/${p.id}.json`) };
    await DB.batch([
      DB.prepare(`INSERT INTO personas (id, pool, nombre, genero, edad, ciudad, color, bio, respuestas, lectura, token, origen, estado, completo, correo, ajustes, vida, creada)
        VALUES (?1, 'sintetico', ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, 'revision', 'activa', 1, ?11, ?12, ?13, datetime('now', ?14))
        ON CONFLICT(id) DO UPDATE SET nombre = ?2, genero = ?3, edad = ?4, ciudad = ?5, color = ?6, bio = ?7, respuestas = ?8, lectura = ?9, actualizada = datetime('now')`)
        .bind(p.id, p.nombre, r.genero, r.edad, r.ciudad, p.color, p.bio, JSON.stringify(r), JSON.stringify(p.l), azar(28), p.correo, JSON.stringify({ bienvenida: true, bienvenida_fecha: new Date().toISOString() }), JSON.stringify(vida), `-${4 + (h[20] % 18)} days`),
      DB.prepare(`INSERT INTO revision (persona, codigo, bio_en) VALUES (?1, ?2, ?3) ON CONFLICT(persona) DO UPDATE SET bio_en = ?3`).bind(p.id, String(randomInt(0, 1e8)).padStart(8, '0'), bios[p.id]),
    ]); n++;
  }
  await DB.prepare(`INSERT OR IGNORE INTO revision (persona, codigo) VALUES ('panel', ?)`).bind(azar(32)).run();
  console.log(`${n} personas sintéticas en ${donde}`);
}
if (hace('fotos')) {
  const cola = [...SINTETICOS.map((p) => p.id), 'h01', 'm01', 'm07'].flatMap((id) => [1, 2, 3].map((i) => [id, i])).filter(([id, i]) => existsSync(`${carpeta}/${id}-${i}.jpg`)); let n = 0;
  await Promise.all(Array.from({ length: 6 }, async () => { while (cola.length) {
    const [id, i] = cola.shift(), cuadro = readFileSync(`${carpeta}/${id}-${i}.jpg`), vista = readFileSync(`${carpeta}/vista/${id}-${i}.jpg`);
    const llave = createHash('sha256').update(`${id}-${i}`).digest('hex').slice(0, 24), huella = createHash('sha256').update(cuadro).digest('hex').slice(0, 8), clave = `${id}/foto-${huella}`;
    const ya = await DB.prepare(`SELECT clave FROM album WHERE id = ?`).bind(llave).first(); if (ya?.clave === clave) continue;
    const http = { httpMetadata: { contentType: 'image/jpeg' } };
    await MEDIOS.put(clave, cuadro, http); await MEDIOS.put(`${clave}.cuadro`, cuadro, http); await MEDIOS.put(`${clave}.vista`, vista, http);
    if (ya) await MEDIOS.delete([ya.clave, `${ya.clave}.cuadro`, `${ya.clave}.vista`]);
    await DB.prepare(`INSERT INTO album (id, persona, tipo, clave, mime, tamano, ancho, alto, orden, cuadro, vista) VALUES (?1, ?2, 'foto', ?3, 'image/jpeg', ?4, 1920, 1080, ?5, 1, 1)
      ON CONFLICT(id) DO UPDATE SET clave = ?3, tamano = ?4, version = version + 1, lectura = 'pendiente', intentos = 0, tocado = datetime('now')`).bind(llave, id, clave, cuadro.length, i).run();
    n++;
  } }));
  console.log(`${n} fotos nuevas en ${donde}`);
}
if (hace('cruces')) {
  // el mismo motor del Worker, empacado para correrlo desde aquí: así las puertas, los avisos y los correos salen igual que con cualquiera
  const { build } = await import(cli.replace('wrangler/wrangler-dist/cli.js', 'esbuild/lib/main.js')), sale = `${raiz}.wrangler/datos.mjs`;
  await build({ entryPoints: [`${raiz}src/datos.js`], bundle: true, format: 'esm', platform: 'neutral', external: ['cloudflare:*'], loader: { '.md': 'text' }, outfile: sale, logLevel: 'error' });
  const { recalcularTodo } = await import(`${sale}?${Date.now()}`), { lista, ...r } = await recalcularTodo({ DB, MEDIOS, BASE_URL: 'https://cupido.capitaltorreon.com', FROM_EMAIL: 'Cupido Algorítmico <cupido@capitaltorreon.com>' }, { avisar: true, motivo: 'gente sintética' });
  console.log('Cruces', JSON.stringify(r));
}
if (hace('lista')) {
  const panel = (await DB.prepare(`SELECT codigo FROM revision WHERE persona = 'panel'`).first()).codigo, base = real ? 'https://cupido.capitaltorreon.com' : 'http://localhost:8797';
  const gente = (await DB.prepare(`SELECT p.id, p.nombre, p.edad, p.correo, v.codigo, v.bio_en FROM personas p JOIN revision v ON v.persona = p.id WHERE p.pool = 'sintetico' ORDER BY p.id`).all()).results;
  const d = `${homedir()}/Downloads/Cupido · Cuentas de revisión${real ? '' : ' (local)'}`; mkdirSync(d, { recursive: true });
  writeFileSync(`${d}/accesos.json`, JSON.stringify({ panel: `${base}/revision/panel/${panel}`, gente }, null, 1), { mode: 0o600 }); console.log(`Accesos de ${gente.length} cuentas en ${d}`);
}
await px.dispose(); process.exit(0);
