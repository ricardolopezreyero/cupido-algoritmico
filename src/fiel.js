/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · Limpiar sin cambiar — RLR · Ricardo López Reyero
   Lo dictado lo ordena una IA. Aquí está el candado: si lo que devuelve trae
   palabras que la persona no dijo, si recortó de más o si movió un «no», se
   tira y se usa la limpieza de casa, que solo quita tropiezos. Sin red ni
   base de datos: se prueba en scripts/pruebas-dictado.mjs.
   ───────────────────────────────────────────────────────────────────────────── */
export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

const llano = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const palabras = (t) => llano(t).match(/[a-z0-9]+/g) || [];
const NUM = { un: '1', una: '1', uno: '1', dos: '2', tres: '3', cuatro: '4', cinco: '5', seis: '6', siete: '7', ocho: '8', nueve: '9', diez: '10', once: '11', doce: '12', quince: '15', veinte: '20', treinta: '30', cuarenta: '40', cincuenta: '50', cien: '100', mil: '1000' };
const raiz = (w) => NUM[w] || w;
const CORRIGE = /\b(perdon|mejor dicho|quise decir|corrijo|borra eso|olvidalo|me equivoque|mas bien|no no|bueno,? no)\b|,\s*(digo|no)\s*,/; // «hace cuatro, no, cinco años»

// Distancia de letras, con tope: «torreon» y «toreon» son la misma palabra
function cerca(a, b) {
  const tope = a.length >= 7 ? 2 : a.length >= 4 ? 1 : 0;
  if (Math.abs(a.length - b.length) > tope) return false;
  let fila = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const f2 = [i];
    for (let j = 1; j <= b.length; j++) f2[j] = Math.min(fila[j] + 1, f2[j - 1] + 1, fila[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    fila = f2;
  }
  return fila[b.length] <= tope;
}
const nos = (t) => (llano(t).replace(/¿?\s*\bno\s*\?/g, ' ').replace(/\bno(\s+no\b)+/g, 'no').match(/\b(no|nunca|jamas|tampoco|nadie|nada)\b/g) || []).length;

// Lo que sí se puede ir: muletillas, la cuenta en voz alta y las órdenes de dictado
const SOBRA = new Set('este esto pues como bueno digamos verdad tipo entonces osea asi ahorita sabes fijate mira igual primero segundo tercero cuarto quinto primera segunda tercera luego despues punto coma aparte seguido signo interrogacion admiracion parrafo nuevo nueva linea borra'.split(' '));
// ¿Lo que volvió sigue siendo lo que la persona dijo?
export function fiel(antes, despues) {
  const a = palabras(antes).map(raiz), d = palabras(despues).map(raiz);
  if (!d.length) return false;
  if (d.length > a.length * 1.1 + 2) return false;                             // creció: agregó algo
  if (d.length < a.length * (a.length > 60 ? 0.6 : 0.4) - 1) return false;     // se comió ideas
  const dichas = new Set(a);
  const ajenas = d.filter((w) => !dichas.has(w) && ![...dichas].some((x) => cerca(w, x)) && !/^\d$/.test(w)).length;
  if (ajenas > Math.max(1, Math.floor(d.length * 0.04))) return false;         // palabras que nadie dijo
  const quedo = new Set(d), perdidas = new Set(a.filter((w) => (w.length >= 4 || /^\d+$/.test(w)) && w !== '1' && !SOBRA.has(w) && !quedo.has(w) && ![...quedo].some((x) => cerca(w, x)))).size;
  if (perdidas > (CORRIGE.test(llano(antes)) ? 6 : Math.floor(a.length / 60))) return false; // un dato menos: «en marzo» no es muletilla
  const na = nos(antes), nd = nos(despues);
  if (nd > na) return false;                                                   // un «no» de más voltea la respuesta
  if (nd < na && !CORRIGE.test(llano(antes))) return false;                    // y uno de menos, también
  return true;
}

// La limpieza de casa: sin IA, solo lo que con seguridad es tropiezo
export function limpiarEnCasa(texto) {
  let t = ' ' + String(texto || '').replace(/[ \t]+/g, ' ').trim() + ' ';
  t = t.replace(/(^|[\s,.;])(?:e+h+|m{2,}|a+h+m+|u+h+m*)(?=[\s,.;?!]|$)[,.]?/gi, '$1');
  for (let i = 0; i < 3; i++) t = t.replace(/(^|[\s,.;¿¡])(\p{L}+)(?:,?\s+\2)+(?=[\s,.;?!]|$)/giu, (todo, s, w) => (/^(muy|sí|si|ya|no|bla|poco|casi|nunca)$/i.test(w) ? todo : s + w));
  t = t.replace(/\s+([,.;:?!])/g, '$1').replace(/([,;])(?:\s*[,;])+/g, '$1').replace(/^\s*[,.;]+/, '').replace(/ {2,}/g, ' ').trim();
  return t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
}

// En trozos que terminan en punto: la IA resume cuando el texto es largo, y aquí no se resume nada
export function enTrozos(texto, tope = 1800) {
  const frases = String(texto || '').match(/[^.!?…\n]+[.!?…]*\s*|\n+/g) || [], out = [];
  let t = '';
  for (let f of frases) {
    while (f.length > tope) { if (t) { out.push(t); t = ''; } const c = f.lastIndexOf(' ', tope); out.push(f.slice(0, c > 0 ? c : tope)); f = f.slice(c > 0 ? c : tope); }
    if (t.length + f.length > tope) { out.push(t); t = ''; }
    t += f;
  }
  if (t.trim()) out.push(t);
  return out.map((x) => x.trim()).filter(Boolean);
}
// RLR
