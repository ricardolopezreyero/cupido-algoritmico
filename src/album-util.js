/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · El álbum, lo que no toca la base: medir, limpiar y acotar
   RLR · Ricardo López Reyero · aparte para poder probarlo solo (scripts/pruebas-album.mjs)
   ───────────────────────────────────────────────────────────────────────────── */
export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

export const lee = (t, si) => { try { return JSON.parse(t) ?? si; } catch { return si; } };
const num = (v, min, max, si) => (Number.isFinite(Number(v)) && v !== null && v !== '' ? Math.min(max, Math.max(min, Number(v))) : si);
// Dónde va el cuadro 16:9 dentro del original: centro (x, y) de 0 a 1, acercamiento z, o «completa» (cabe entera, con fondo difuminado)
export const marcoLimpio = (m) => (m && typeof m === 'object' ? { modo: m.modo === 'completa' ? 'completa' : 'llenar', x: num(m.x, 0, 1, 0.5), y: num(m.y, 0, 1, 0.5), z: num(m.z, 1, 4, 1), ...(Array.isArray(m.cara) && m.cara.length === 2 ? { cara: m.cara.map((v) => num(v, 0, 1, 0.5)) } : {}) } : null);
export const limpio = (t, n) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, n);
// Ancho y alto de un JPEG, leídos de su cabecera: el formato único se revisa aquí, no se confía en el navegador
export function medidasJpeg(b) {
  if (b[0] !== 0xff || b[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1]; if (m === 0xff) { i++; continue; }
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { alto: (b[i + 5] << 8) | b[i + 6], ancho: (b[i + 7] << 8) | b[i + 8] };
    i += 2 + ((b[i + 2] << 8) | b[i + 3]);
  }
  return null;
}
export function lecturaLimpia(r) {
  const alt = limpio(r?.alt, 200), detalle = limpio(r?.detalle, 1200);
  if (!alt && !detalle) return null;
  const etiquetas = [...new Set((Array.isArray(r.etiquetas) ? r.etiquetas : []).map((e) => limpio(e, 28).toLowerCase()).filter(Boolean))].slice(0, 8);
  return { alt: alt || limpio(detalle, 140), detalle: detalle || alt, etiquetas, cuidado: ['desnudo', 'documento', 'menores'].includes(r.cuidado) ? r.cuidado : null };
}
// fin · RLR
