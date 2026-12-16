/* Cupido Algorítmico · convierte el formato corto de parejas.mjs en 60 cuestionarios completos — RLR · Ricardo López Reyero
   Todo es determinista: mismas parejas, mismas respuestas, mismos cruces. */
import { PAREJAS } from './parejas.mjs';
export const _k = 'EYE', _rev = 181218;

// La cercanía, en cuatro tonos y siempre suave: nadie escoge nada fuerte, y los seis límites van en «lo acepto» o en «no lo acepto» sin pedir nada raro.
const COMUN = { sx_esperar: 'acepto', sx_explorar: 'acepto', sx_porno: 'no', sx_natural: 'acepto', sx_pruebas: 'necesito', sx_fantasias: 'acepto', apertura_pareja: 'respete', experiencia: 'algo', experiencia_pareja: 'igual', sin_ganas: 'directo', sin_ganas_pareja: 'bien', apaga: ['prisa', 'celular', 'comparaciones'] };
const TONOS = {
  tierno: { intimidad_importancia: 3, hablar_intimo: 4, frecuencia: 'conexion', frecuencia_negociable: 'muy', deseo: 'responsivo', apertura: 2, contacto_diario: 4, iniciativa: 'ambos', estilo: ['tierno', 'lento'], despues: 'abrazo', enciende: ['escucha', 'equipo', 'juego'] },
  espera: { sx_esperar: 'necesito', intimidad_importancia: 3, hablar_intimo: 4, frecuencia: 'conexion', frecuencia_negociable: 'muy', deseo: 'responsivo', apertura: 1, contacto_diario: 3, iniciativa: 'ambos', estilo: ['tierno'], despues: 'hablar', experiencia: 'poca', enciende: ['escucha', 'equipo', 'juego'] },
  sereno: { intimidad_importancia: 2, hablar_intimo: 4, frecuencia: 'mes', frecuencia_negociable: 'muy', deseo: 'responsivo', apertura: 2, contacto_diario: 2, iniciativa: 'ambos', estilo: ['lento', 'tierno'], despues: 'hablar', enciende: ['escucha', 'equipo', 'cuidado'] },
  jugueton: { intimidad_importancia: 3, hablar_intimo: 5, frecuencia: 'una_dos', frecuencia_negociable: 'muy', deseo: 'ambos', apertura: 3, contacto_diario: 4, iniciativa: 'ambos', estilo: ['jugueton', 'tierno'], despues: 'hablar', enciende: ['juego', 'equipo', 'escucha'] },
  calido: { intimidad_importancia: 4, hablar_intimo: 4, frecuencia: 'una_dos', frecuencia_negociable: 'algo', deseo: 'ambos', apertura: 3, contacto_diario: 3, iniciativa: 'ambos', estilo: ['tierno', 'lento'], despues: 'abrazo', enciende: ['equipo', 'juego', 'escucha'] },
};
const CUIDA = { tiempo: 'presencia', palabras: 'animo', contacto: 'presencia', detalles: 'consentir', servicio: 'resolver' };
const TODOS = ['tiempo', 'palabras', 'contacto', 'detalles', 'servicio'];
const uno = (xs) => [...new Set(xs)];
const COLORES = ['#d6455f', '#2f7f79', '#7a5cc2', '#c96a1b', '#3a6fb5', '#b23a7a', '#5b8a3c', '#a8552f', '#46709a', '#8f4fa8', '#c2484b', '#2c8a5f'];

export const alias = (nombre) => nombre.split(' ')[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
export const DOMINIO = 'cupido.capitaltorreon.com';
const GEN = { m: 'mujer', h: 'hombre' };

function quien(P, yo, otro, i, lado, num) {
  const k = lado === 'a' ? 0 : 1, recibo = P.amor[k], pideElOtro = P.amor[1 - k];
  const doy = uno([...pideElOtro, ...recibo, ...TODOS]).slice(0, 3);
  const cuidado = uno([...pideElOtro.map((x) => CUIDA[x]), 'presencia']).slice(0, 2);
  const ofrezco = uno([P.rep[1 - k] === 'rato' ? 'espacio' : P.rep[1 - k], 'escuchar', 'perdon']);
  const { n, g, e, busca, rol, conflicto, bio, f, cara, fotos, dif = {}, ...extra } = yo;
  const { rub = [9, 9, 9, 9], ...suyo } = dif;
  const r = {
    genero: GEN[g], busca: [GEN[busca || (g === 'm' ? 'h' : 'm')]], edad: e, edad_rango: [Math.max(18, otro.e - 4), otro.e + 4],
    ciudad: 'guadalajara', mudanza: 'no', acepta_hijos: 'depende', exclusividad: 'innegociable',
    tabaco: 'no', tabaco_acepto: 'no', mascotas_acepto: 'si', conflicto: 'calma',
    ...COMUN, ...TONOS[P.tono], ...P.m, ...(conflicto ? { conflicto } : {}), ...(rol ? { rol } : {}), ...extra, ...suyo,
    repara_necesito: P.rep[k], repara_ofrezco: ofrezco, amor_recibo: recibo, amor_doy: doy, cuidado, crecimiento_pareja: (suyo.crecimiento || P.m.crecimiento) === 'paz' ? 'acompane' : 'conmigo',
  };
  if (r.hijos === 'no') delete r.fe_hijos; else if (!r.fe_hijos) r.fe_hijos = 'no_aplica';
  r.alcohol_acepto = yo.alcohol_acepto || P.m.alcohol_acepto || (r.alcohol === 'frecuente' ? 'frecuente' : 'social');
  r.comida_acepto = P.m.comida_acepto || (r.comida === 'antojo' ? 'antojo' : r.comida === 'cuido' ? 'equilibrio' : 'antojo');
  return {
    id: 's' + String(num).padStart(2, '0'), nombre: n, alias: alias(n), correo: `${alias(n)}@${DOMINIO}`, color: COLORES[(num * 5) % COLORES.length], bio, ficha: f, cara, fotos, pareja: P.clave, tono: P.tono, r,
    l: { rubrica: { autoconocimiento: rub[0], responsabilidad: rub[1], calidez: rub[2], coherencia: rub[3] }, carta: { promete: uno([...P.pide[1 - k], P.pide[k][0]]).slice(0, 4), pide: P.pide[k] } },
  };
}
// s01 y s02 son pareja, s03 y s04 también, y así
export const SINTETICOS = PAREJAS.flatMap((P, i) => [quien(P, P.a, P.b, i, 'a', i * 2 + 1), quien(P, P.b, P.a, i, 'b', i * 2 + 2)]);
// fin · RLR
