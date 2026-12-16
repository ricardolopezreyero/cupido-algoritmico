// Cupido Algorítmico · auditoría de punta a punta: entra como cada una de las 60 personas sintéticas, igual que quien nos revisa — RLR · _k='EYE' · 181218
// Uso: node scripts/auditar-sinteticos.mjs <accesos.json> [vivir]
//   sin «vivir» solo mira; con «vivir» además dice que sí, abre puertas y platica (seed/sinteticos/charlas.json), todo por la API de siempre.
import { readFileSync } from 'node:fs';
import { SINTETICOS } from '../seed/sinteticos/armar.mjs';
const { panel, gente } = JSON.parse(readFileSync(process.argv[2])), vivir = process.argv[3] === 'vivir', BASE = new URL(panel).origin;
const CHARLAS = JSON.parse(readFileSync(new URL('../seed/sinteticos/charlas.json', import.meta.url)));
const mal = [], tiempos = {}; let bien = 0; const ok = (c, t) => { if (c) bien++; else { mal.push(t); console.log('  ✗ ' + t); } return !!c; };
async function pide(ruta, { galleta, cuerpo, metodo, tal = false } = {}) {
  const t = performance.now(), r = await fetch(BASE + ruta, { method: metodo || (cuerpo ? 'POST' : 'GET'), redirect: 'manual', headers: { 'user-agent': 'auditoria-cupido', ...(cuerpo ? { 'content-type': 'application/json', origin: BASE } : {}), ...(galleta ? { cookie: galleta } : {}) }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  const d = tal ? await r.arrayBuffer() : await r.text(), ms = performance.now() - t; const k = ruta.replace(/\/[sv]\d\d(?=\/|$)/g, '/*').replace(/[a-f0-9]{24}/g, '*').split('?')[0].replace(/(revision|panel)\/[a-z0-9]{20,}/, '$1/*'); (tiempos[k] ??= []).push(ms);
  let j = null; if (!tal) try { j = JSON.parse(d); } catch {} return { s: r.status, j, d, galleta: (r.headers.get('set-cookie') || '').split(';')[0], ir: r.headers.get('location'), tipo: r.headers.get('content-type') };
}
const enFila = async (l, n, f) => { const c = [...l]; await Promise.all(Array.from({ length: n }, async () => { while (c.length) await f(c.shift()); })); };
const otro = (id) => SINTETICOS.find((p) => p.id !== id && p.pareja === SINTETICOS.find((x) => x.id === id).pareja), G = {};

// 1 · el panel
const P = await pide(new URL(panel).pathname); ok(P.s === 200 && gente.every((p) => P.d.includes(p.correo) && P.d.includes(p.codigo.slice(0, 4))), 'el panel enseña las 60 cuentas'); ok(/synthetic/.test(P.d) && /generated with AI/.test(P.d), 'el panel dice que son sintéticas');
ok((await pide('/revision/panel/' + 'a'.repeat(32))).s === 404, 'una liga de panel inventada no abre');
// 2 · cada quien entra con su correo y su código, y ve una sola coincidencia: la suya
await enFila(gente, 6, async (p) => {
  const e = await pide('/api/entrar/codigo', { cuerpo: { correo: p.correo, codigo: p.codigo } }); if (!ok(e.j?.ok && e.galleta, `${p.id} entra con su código (${e.s})`)) return; G[p.id] = e.galleta;
  ok((await pide('/persona', { galleta: e.galleta })).s === 200, `${p.id} llega directo a su tablero`);
  const v = (await pide('/api/yo', { galleta: e.galleta })).j, O = otro(p.id); if (!ok(v?.persona?.id === p.id, `${p.id} ve su tablero`)) return;
  ok(v.persona.pool === 'sintetico' && !v.sesion.demo, `${p.id} es cuenta completa, no demo`);
  ok(v.coincidencias.length === 1 && v.coincidencias[0].clave.split('-').includes(O.id) && v.coincidencias[0].pct >= 90, `${p.id} coincide solo con ${O.id} (${v.coincidencias.map((c) => c.clave + ' ' + c.pct)})`);
  const c = v.coincidencias[0]; if (c?.puerta.estado === 'cerrada') { ok(!c.revelado && !JSON.stringify(c).includes(O.nombre.split(' ')[0]), `${p.id}: con la puerta cerrada no se sabe quién es`); }
  ok(v.miAlbum.length === 3, `${p.id} tiene sus tres fotos (${v.miAlbum.length})`);
  for (const a of v.miAlbum) { const f = await pide(`/api/album/${p.id}/${a.id}?v=vista`, { galleta: e.galleta, tal: true }); ok(f.s === 200 && /image/.test(f.tipo) && f.d.byteLength > 5000, `${p.id} ve su foto ${a.id.slice(0, 4)} (${f.s})`); }
  ok((await pide(`/api/album/${O.id}/${v.miAlbum[0]?.id}`, { galleta: e.galleta, tal: true })).s >= 400, `${p.id} no puede ver una foto ajena adivinando`);
  const b = await pide('/buzon', { galleta: e.galleta }); ok(b.s === 200 && b.d.includes(p.correo), `${p.id} abre su buzón`); ok(v.avisos.length > 0, `${p.id} tiene avisos`);
});
// 3 · lo que no debe pasar
const a = gente[0]; ok(!(await pide('/api/entrar/codigo', { cuerpo: { correo: a.correo, codigo: '00000000' } })).j?.ok, 'un código equivocado no entra');
const pedir = await pide('/api/entrar', { cuerpo: { correo: a.correo, acepto: { ya: true } } }); ok(pedir.j?.revision === true, 'al pedir su enlace, la pantalla sabe que es cuenta de revisión');
ok((await pide('/buzon')).s === 302, 'el buzón no abre sin sesión'); const d = await pide('/api/demo', { cuerpo: { persona: 's01' } }); ok(d.s !== 200 || !d.galleta, 'un visitante de la demo no puede entrar a una cuenta sintética');
const demo = await pide('/api/demo', { cuerpo: {} }), vd = (await pide('/api/yo', { galleta: demo.galleta })).j; ok(vd?.persona?.pool === 'demo' && !vd.coincidencias.some((c) => /s\d\d/.test(c.clave)), 'la cuenta demo no coincide con la gente sintética');
// 4 · vivir: puertas, controles y pláticas, por la API
if (vivir) {
  const A1 = SINTETICOS.filter((_, i) => i % 2 === 0);
  await enFila(A1, 4, async (A) => {
    const B = otro(A.id), n = Number(A.id.slice(1)), di = (yo, o, x) => pide('/api/puerta', { galleta: G[yo], cuerpo: { otra: o, decision: x } });
    if (CHARLAS[A.id]) {
      const antes = await pide(`/api/charla/${B.id}`, { galleta: G[A.id] }); if (antes.s === 200) return; // ya vivió
      ok(antes.s >= 400, `${A.id}: sin puerta no hay charla`);
      const u = await di(A.id, B.id, 'si'); ok(u.j?.estado === 'cerrada', `${A.id} dice que sí y la puerta sigue cerrada`);
      const s = (await pide('/api/yo', { galleta: G[B.id] })).j.coincidencias[0]; ok(!s.revelado && !/ya dijo que sí/i.test(JSON.stringify(s.puerta)), `${B.id} no se entera antes de decidir`);
      ok((await di(B.id, A.id, 'si')).j?.estado === 'abierta', `${A.id} y ${B.id} abren su puerta`);
      const mujer = A.r.genero === 'mujer' ? A : B, hombre = mujer === A ? B : A;
      const v0 = (await pide('/api/yo', { galleta: G[hombre.id] })).j.coincidencias[0]; const parejo = A.r.genero === B.r.genero; // entre dos mujeres o dos hombres nadie manda: las fotos se ven al abrir la puerta
      ok(v0.revelado?.nombre && (parejo ? v0.revelado.album.length === 3 : v0.mediosGuardados && !v0.revelado.album.length), `${hombre.id} ve la carta${parejo ? ' y las fotos' : ', pero no las fotos hasta que ella quiera'}`);
      const manda = async (l) => { for (const m of l) { const r = await pide(`/api/charla/${m.de === A.id ? B.id : A.id}`, { galleta: G[m.de], cuerpo: { texto: m.texto } }); ok(r.s === 200, `${A.id}: mensaje (${r.s} ${r.j?.error || ''})`); } };
      await manda(CHARLAS[A.id].slice(0, 6));
      if (n % 4 !== 1 && !parejo) { for (const k of ['mis_medios', 'recibir_medios']) ok((await pide(`/api/charla/${hombre.id}/control`, { galleta: G[mujer.id], cuerpo: { k, v: true } })).s === 200, `${mujer.id} abre ${k}`);
        const v1 = (await pide('/api/yo', { galleta: G[hombre.id] })).j.coincidencias[0], f = v1.revelado.album[0]; if (ok(v1.revelado.album.length === 3, `${hombre.id} ya ve sus tres fotos`)) ok((await pide(`/api/album/${mujer.id}/${f.id}`, { galleta: G[hombre.id], tal: true })).s === 200, `${hombre.id} abre una foto de ella`); }
      await manda(CHARLAS[A.id].slice(6));
      const l = (await pide(`/api/charla/${B.id}`, { galleta: G[A.id] })).j; ok(l.mensajes.filter((m) => m.tipo === 'texto').length >= CHARLAS[A.id].length, `${A.id} lee toda su plática`);
      const num = l.mensajes.filter((m) => !m.mio && m.tipo === 'texto').at(-1); if (num) ok((await pide(`/api/charla/${B.id}/reaccion`, { galleta: G[A.id], cuerpo: { mensaje: num.id, emoji: '❤️' } })).s === 200, `${A.id} reacciona`);
    } else if (n % 10 === 9) ok((await di(A.id, B.id, 'si')).j?.ok, `${A.id} dice que sí y espera`);
  });
}
console.log(`\n${BASE} · ${bien} comprobaciones bien, ${mal.length} mal`);
for (const [k, l] of Object.entries(tiempos)) { l.sort((x, y) => x - y); console.log(`  ${k.padEnd(34)} ${String(l.length).padStart(4)} veces · mitad ${Math.round(l[l.length >> 1])} ms · peor ${Math.round(l.at(-1))} ms`); }
process.exit(mal.length ? 1 : 0);
// fin · RLR
