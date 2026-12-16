// Cupido Algorítmico · pruebas del motor v2 — RLR · Ricardo López Reyero
// Uso: node scripts/pruebas-motor.mjs   (sale con código 1 si algo se rompe)
import assert from 'node:assert/strict';
import { cruzar, vetos, esCandidato, pesos, calidad, cruzarTodos, lecturaHeuristica, temasIntimos, cruceLibre, UMBRAL } from '../public/js/motor.js';
import { ESQUELETOS } from '../seed/esqueletos.js';
import { PARTES, PARTE, avance, aplica } from '../public/js/preguntas.js';
import { ETIQUETAS, listaDe, evidencia, peso, alternar } from '../public/js/etiquetas.js';

const P = Object.fromEntries(ESQUELETOS.map((p) => [p.id, p]));
const clon = (p, cambios = {}, id = p.id + 'x') => ({ ...p, id, r: { ...p.r, ...cambios }, l: p.l && JSON.parse(JSON.stringify(p.l)) });
let ok = 0;
const prueba = (nombre, fn) => { try { fn(); ok++; console.log('✓', nombre); } catch (e) { console.error('✗', nombre, '\n ', e.message); process.exitCode = 1; } };

prueba('cada respuesta estructurada del demo usa un código válido', () => {
  const validos = Object.fromEntries(PARTES.filter((p) => p.o).map((p) => [p.id, new Set(p.o.map((o) => o[0]))]));
  for (const p of ESQUELETOS) for (const [k, v] of Object.entries(p.r)) {
    if (!validos[k]) continue;
    for (const x of Array.isArray(v) ? v : [v]) assert.ok(validos[k].has(x), `${p.id}.${k} = ${x}`);
  }
});

prueba('los 20 perfiles del demo están completos para entrar al matching (con carta cuando hay textos)', () => {
  for (const p of ESQUELETOS) assert.equal(avance(p.r).estructuradas, avance(p.r).estructuradasTotal, p.id);
});

prueba('quién busca a quién se exige en las dos direcciones', () => {
  assert.ok(esCandidato(P.h01, P.m01));
  assert.ok(!esCandidato(P.h01, P.h02));
  assert.ok(!esCandidato(P.h01, clon(P.m01, { busca: ['mujer'] })));
});

prueba('innegociable íntimo: "lo necesito" contra "no lo acepto" elimina el par', () => {
  const v = vetos(P.m01, P.h07); // Mariana necesita esperar; Luis no lo acepta
  assert.ok(v.some((x) => x.id === 'sexual'));
  assert.equal(cruzar(P.h07, P.m01).pct, 0);
});

prueba('un dato que falta nunca veta', () => {
  const sinDato = clon(P.h07, { sx_esperar: null });
  assert.ok(!vetos(P.m01, sinDato).some((x) => x.id === 'sexual'));
  const sinPostura = clon(P.h01, { postura: 'reservada', politica: 'innegociable' });
  assert.ok(!vetos(sinPostura, P.m02).some((x) => x.id === 'politica'));
});

prueba('fe innegociable exige misma tradición y práctica parecida', () => {
  assert.ok(vetos(P.m01, P.h08).some((x) => x.id === 'fe')); // católica vs cristiano
  const casiNunca = clon(P.h01, { fe_practica: 'nunca' });
  assert.ok(vetos(P.m01, casiNunca).some((x) => x.id === 'fe_practica'));
});

prueba('hijos: certezas opuestas nunca se cruzan', () => {
  assert.ok(vetos(clon(P.m01, { hijos: 'si' }), clon(P.h05, { hijos: 'no' })).some((x) => x.id === 'hijos'));
});

prueba('los vetos son simétricos (A,B) = (B,A)', () => {
  for (const [a, b] of [['h01', 'm01'], ['h07', 'm01'], ['h04', 'm03'], ['h10', 'm07']])
    assert.equal(cruzar(P[a], P[b]).pct, cruzar(P[b], P[a]).pct, `${a}-${b}`);
});

prueba('reciprocidad: la armónica nunca supera al promedio y castiga lo unilateral', () => {
  for (const par of cruzarTodos(ESQUELETOS)) assert.ok(par.armonica <= (par.abS + par.baS) / 2 + 0.001); // tolerancia por redondeo a 3 decimales
});

prueba('techo de conflicto: perseguir-huir con reparación incompatible no pasa de 84', () => {
  const A = clon(P.h01, { conflicto: 'caliente', repara_necesito: 'hablar', repara_ofrezco: ['hablar'] });
  const B = clon(P.m01, { conflicto: 'evito', repara_necesito: 'espacio', repara_ofrezco: ['espacio'] });
  B.l.rubrica.responsabilidad = 2; A.l.rubrica.responsabilidad = 2;
  const par = cruzar(A, B);
  assert.ok(par.techos.some((t) => t.id === 'conflicto'), 'debió aplicar techo');
  assert.ok(par.sinVeto <= 84);
});

prueba('pesos personales: lo íntimo pesa más para quien es esencial y poco negociable', () => {
  const alto = pesos(clon(P.m01, { intimidad_importancia: 5, frecuencia_negociable: 'poco' })).w.intimidad;
  const bajo = pesos(clon(P.m01, { intimidad_importancia: 1, frecuencia_negociable: 'muy' })).w.intimidad;
  assert.ok(alto > bajo * 2, `${alto} vs ${bajo}`);
});

prueba('pesos personales: la fe pesa más para quien necesita compartirla y la practica', () => {
  const alto = pesos(clon(P.m01, { fe_compartir: 'necesito', fe_practica: 'diario' })).w.espiritual;
  const bajo = pesos(clon(P.m01, { fe_compartir: 'no_importa', fe_practica: 'nunca' })).w.espiritual;
  assert.ok(alto > bajo * 3, `${alto} vs ${bajo}`);
});

prueba('conflicto y valores nunca bajan de su peso base relativo', () => {
  for (const p of ESQUELETOS) { const { m } = pesos(p); assert.ok(m.conflicto >= 1 && m.valores >= 1, p.id); }
});

prueba('calidad Q vive entre 0.85 y 1', () => {
  for (const p of ESQUELETOS) { const q = calidad(p); assert.ok(q >= 0.85 && q <= 1, `${p.id} ${q}`); }
});

prueba('la persona nunca recibe notas íntimas con detalle del otro', () => {
  for (const par of cruzarTodos(ESQUELETOS).filter((x) => x.pct >= UMBRAL))
    for (const lado of ['ab', 'ba']) for (const n of par[lado].intimidad.notas)
      if (n.persona) assert.ok(!/veces por semana|\/5|al mes/.test(n.persona), n.persona);
});

prueba('las notas para la persona no traen terminaciones pegadas («deseadoa»)', () => {
  for (const par of cruzarTodos(ESQUELETOS)) for (const lado of ['ab', 'ba']) for (const d of Object.values(par[lado])) for (const n of d.notas)
    assert.ok(!/(oa|ao)\b/.test(n.persona || ''), n.persona);
});

prueba('el demo conserva su forma: coincidencias arriba del umbral y personas en silencio', () => {
  const pares = cruzarTodos(ESQUELETOS);
  const arriba = pares.filter((p) => p.pct >= UMBRAL).length;
  assert.ok(arriba >= 6 && arriba <= 14, `arriba ${arriba}`);
  const silencio = ESQUELETOS.filter((p) => !pares.some((q) => (q.a === p.id || q.b === p.id) && q.pct >= UMBRAL));
  assert.ok(silencio.length >= 2, 'debe haber gente en silencio para mostrar ese estado');
});

prueba('lo íntimo con sus palabras: se lee por temas y entiende una negación', () => {
  const t = (x) => [...temasIntimos({ intimo_libre: x })];
  assert.deepEqual(t('Me gusta la ternura y que todo sea sin prisa'), ['ternura', 'calma']);
  assert.ok(!t('No me interesa explorar').includes('novedad'));
  assert.deepEqual(t('Busco una relación no exclusiva'), ['abierta']);
  assert.deepEqual(t(''), []);
});

prueba('lo íntimo con sus palabras: mueve el cruce solo si hay evidencia, y nunca se le cuenta a la otra persona', () => {
  assert.equal(cruceLibre({ intimo_libre: 'Me importa la ternura' }, {}), null); // el otro no dijo nada: no resta
  assert.equal(cruceLibre({ intimo_libre: 'Fidelidad total' }, { exclusividad: 'innegociable' }).s, 1);
  assert.ok(cruceLibre({ intimo_libre: 'Me gustaría una relación abierta' }, { exclusividad: 'innegociable' }).s < 0.5);
  const base = { deseado: '', innegociables: '', intimidad: '' };
  const s = (x) => cruzar(clon(P.h01, { ...base, intimo_libre: x }), clon(P.m01, { ...base, exclusividad: 'innegociable' })).ab.intimidad;
  assert.ok(s('Fidelidad total').s > s('Quisiera una relación abierta').s);
  for (const n of s('Quisiera una relación abierta').notas) assert.ok(!/palabras|abierta/.test(n.persona || ''), n.persona);
});

prueba('lectura heurística: nunca rompe y culpar al ex baja responsabilidad', () => {
  const buena = lecturaHeuristica({ discusion_hice: 'Reconozco que me equivoqué y pedí perdón primero. Aprendí a hablarlo pronto.', aprendi: 'Mi parte fue callarme.' });
  const mala = lecturaHeuristica({ discusion_hice: 'Por su culpa, ella siempre me hacía enojar. Era tóxica.', aprendi: 'Nunca me entendió.' });
  assert.ok(buena.rubrica.responsabilidad > mala.rubrica.responsabilidad);
  assert.ok(lecturaHeuristica({}).rubrica);
});

prueba('etiquetas: cada una existe, se pone, se reconoce, se quita y no se confunde con otra', () => {
  for (const id of Object.keys(ETIQUETAS)) {
    assert.equal(PARTE[id]?.k, 'text', id);
    const l = listaDe(id);
    l.forEach((x, i) => {
      for (const y of l) if (y !== x) assert.ok(!y.f.includes(x.f), `${id}: «${x.f}» está dentro de «${y.f}»`);
      const t = alternar(id, '', i).texto;
      assert.equal(evidencia(id, t).tocadas, x.arranque ? 0 : 1, x.f); assert.equal(evidencia(id, t).propio, '', x.f);
      assert.equal(alternar(id, t, i).texto, '', x.f);
      const con = alternar(id, 'Algo mío', i).texto; assert.match(evidencia(id, con).propio, /^Algo mío\.?$/, con);
      assert.ok(!/\b(terco|seguro|celoso|cansado|ocupado|callado|listo)\b/i.test(x.f), 'con género: ' + x.f);
    });
  }
});

prueba('etiquetas: un arranque que ya se completó no se borra al tocarlo otra vez', () => {
  const t = alternar('principios', '', 0).texto + 'un puesto que me pedía mentir.';
  assert.equal(alternar('principios', t, 0).texto, t);
  assert.equal(evidencia('principios', t).propio, 'un puesto que me pedía mentir.');
});

prueba('etiquetas de la carta: la promesa va antes de la petición y el motor lee justo ese tema', () => {
  const l = listaDe('carta'), n = ETIQUETAS.carta.grupos[0][2].length, lee = (t) => lecturaHeuristica({ carta: t }).carta;
  const TEMA = { Presencia: 'presencia', Honestidad: 'honestidad', Paciencia: 'paciencia', Risa: 'humor', Humor: 'humor', Cuidarte: 'cuidado', Lealtad: 'lealtad', Equipo: 'equipo', Crecer: 'crecimiento', Ternura: 'ternura', Calma: 'calma', Libertad: 'libertad', Respeto: 'respeto' };
  l.forEach((x, i) => assert.deepEqual(lee(alternar('carta', '', i).texto)[i < n ? 'promete' : 'pide'], [TEMA[x.l]], x.f));
  const t = alternar('carta', alternar('carta', '', n).texto, 0).texto; // primero pide, luego promete
  assert.deepEqual(lee(t), { promete: ['presencia'], pide: ['honestidad'] });
});

prueba('etiquetas: solas llegan a medias; con una línea propia, arriba. Sin etiquetas, todo cuenta como antes', () => {
  const ids = ['amigos', 'soltero', 'cambie', 'aprendi', 'discusion_hice', 'desajuste', 'cuidado_texto', 'malinterpretan', 'carta'];
  const r = (n, mio) => Object.fromEntries(ids.map((id) => { let t = ''; const l = listaDe(id).map((x, i) => [x, i]).filter(([x]) => !x.arranque).slice(0, n); for (const [, i] of l) t = alternar(id, t, i).texto; return [id, (t + ' ' + mio).trim()]; }));
  const q = (n, mio) => calidad({ l: lecturaHeuristica(r(n, mio)) });
  const linea = 'La última vez fue en marzo, con mi hermana, y me costó dos semanas arreglarlo.';
  assert.ok(q(1, '') < q(2, '') && q(2, '') < 0.95, String(q(2, ''))); assert.ok(q(2, linea) > q(2, ''), 'la línea propia suma');
  assert.ok(q(2, linea) >= 0.95, String(q(2, linea))); assert.ok(q(3, linea) >= 0.97, String(q(3, linea)));
  assert.equal(peso('soltero', 'x'.repeat(140)), 140);
});

prueba('una parte que no aplica no se pide: sin hijos, no se pregunta su formación', () => {
  const p = PARTE.fe_hijos; assert.ok(aplica(p, {}) && aplica(p, { hijos: 'si' }) && !aplica(p, { hijos: 'no' }));
  const r = { ...P.m01.r, hijos: 'no' }; delete r.fe_hijos; assert.equal(avance(r).estructuradas, avance(r).estructuradasTotal);
});

prueba('lenguajes del amor: con 2 y 3 elegidos se cruza casi igual que con los 5 ordenados', () => {
  const corto = (p) => clon(p, { amor_recibo: p.r.amor_recibo.slice(0, 2), amor_doy: p.r.amor_doy.slice(0, 3) });
  for (const a of ['h01', 'h02', 'h05']) for (const b of ['m01', 'm03', 'm07']) assert.ok(Math.abs(cruzar(P[a], P[b]).pct - cruzar(corto(P[a]), corto(P[b])).pct) <= 1, a + b);
});

console.log(`\n${ok} pruebas pasaron${process.exitCode ? ' — HAY FALLAS' : ''}`);
// RLR
