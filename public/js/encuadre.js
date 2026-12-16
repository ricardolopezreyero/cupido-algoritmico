/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · El encuadre: todo a 16:9 — RLR · Ricardo López Reyero
   Una foto vertical no cabe en horizontal sin perder algo. Aquí se decide qué se queda:
   · Si hay caras, el cuadro se acomoda para que salgan, con aire arriba.
   · Si la cara no cabe en el recorte (una selfie de cerca), la foto va completa, al centro,
     con un fondo difuminado de ella misma. A nadie se le corta la cabeza.
   · La persona puede moverlo después. El original no se toca.
   Un marco es { modo, x, y, z, cara }: el centro del cuadro (0 a 1), el acercamiento (1 = lo más
   abierto) y dónde está la cara en el original, para que el círculo del menú también la encuentre.
   ───────────────────────────────────────────────────────────────────────────── */
export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

export const ANCHO = 1920, ALTO = 1080, RAZON = 16 / 9;
const entre = (v, a, b) => Math.min(Math.max(v, a), Math.max(a, b));

// El rectángulo del original que se ve, en pixeles
export function caja(w, h, m) {
  const z = entre(m?.z || 1, 1, 4), base = w / h > RAZON ? h * RAZON : w, cw = base / z, ch = cw / RAZON;
  return { x: entre((m?.x ?? 0.5) * w - cw / 2, 0, w - cw), y: entre((m?.y ?? 0.5) * h - ch / 2, 0, h - ch), w: cw, h: ch };
}
// El mismo marco, dicho en CSS: para enseñar el original dentro de un cuadro 16:9 sin volver a dibujarlo
export function estilo(w, h, m) {
  if (!w || !h || m?.modo === 'completa') return 'inset:0;width:100%;height:100%;object-fit:contain';
  const c = caja(w, h, m), p = (v) => (100 * v).toFixed(3) + '%';
  return `left:${p(-c.x / c.w)};top:${p(-c.y / c.h)};width:${p(w / c.w)};height:${p(h / c.h)}`;
}
// El acomodo automático. Sin `caras` (null) no se sabe qué hay: una foto vertical va completa, para no cortarle la cabeza a nadie.
// `caras` y `sujeto` (lo principal, si no hay caras) son [x1, y1, x2, y2] de 0 a 1
export function encuadrar(w, h, caras = null, sujeto = null) {
  const m = { modo: 'llenar', x: 0.5, y: 0.5, z: 1 };
  if (!caras) return w / h < 1.2 ? { ...m, modo: 'completa' } : { ...m, y: w / h < RAZON ? 0.42 : 0.5 };
  const grande = [...caras].sort((a, b) => (b[2] - b[0]) * (b[3] - b[1]) - (a[2] - a[0]) * (a[3] - a[1]))[0];
  if (grande) m.cara = [(grande[0] + grande[2]) / 2, (grande[1] + grande[3]) / 2];
  if (Math.abs(w / h - RAZON) < 0.04) return m;
  const alta = Math.max(0, ...caras.map((c) => c[3] - c[1]));
  const van = caras.filter((c) => c[3] - c[1] >= alta * 0.4); // las de atrás, chiquitas, no mandan
  if (!van.length) {
    if (!sujeto) return m;
    const c = caja(w, h, m), sw = (sujeto[2] - sujeto[0]) * w, sh = (sujeto[3] - sujeto[1]) * h;
    if (sw > c.w * 1.15 || sh > c.h * 1.15) return { ...m, modo: 'completa' }; // recortado se perdería lo principal
    m.x = entre((sujeto[0] + sujeto[2]) / 2 * w, c.w / 2, w - c.w / 2) / w; m.y = entre((sujeto[1] + sujeto[3]) / 2 * h, c.h / 2, h - c.h / 2) / h;
    return m;
  }
  const c = caja(w, h, m), pelo = alta * h * 0.35, cuello = alta * h * 0.2;
  const x1 = Math.min(...van.map((q) => q[0])) * w, x2 = Math.max(...van.map((q) => q[2])) * w;
  const y1 = Math.min(...van.map((q) => q[1])) * h - pelo, y2 = Math.max(...van.map((q) => q[3])) * h + cuello;
  if (y2 - y1 > c.h || x2 - x1 > c.w) return { ...m, modo: 'completa' };
  const ojos = (Math.min(...van.map((q) => q[1])) + Math.max(...van.map((q) => q[3]))) / 2 * h;
  const cy = entre(ojos + c.h * 0.1, y2 - c.h / 2, y1 + c.h / 2); // la cara, un poco arriba del centro
  m.x = entre((x1 + x2) / 2, c.w / 2, w - c.w / 2) / w; m.y = entre(cy, c.h / 2, h - c.h / 2) / h;
  return m;
}

// Para el círculo del menú: qué parte del cuadro 16:9 se asoma (object-position), con la cara al centro
export function foco(w, h, m) {
  if (!m?.cara || !w || !h) return null;
  let fx;
  if (m.modo === 'completa') { const k = Math.min(RAZON / w, 1 / h); fx = (RAZON - w * k) / 2 / RAZON + m.cara[0] * w * k / RAZON; }
  else { const c = caja(w, h, m); fx = (m.cara[0] * w - c.x) / c.w; }
  return Math.round(100 * entre((fx * RAZON - 0.5) / (RAZON - 1), 0, 1));
}

/* ── dibujar ─────────────────────────────────────────────────────────────── */
const lienzo = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const pincel = (c) => { const x = c.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; return x; };
// `fuente` es una imagen, un bitmap o un lienzo de w × h
export function dibujar(fuente, w, h, m, W = ANCHO, H = ALTO) {
  const c = lienzo(W, H), x = pincel(c);
  x.fillStyle = '#1c1622'; x.fillRect(0, 0, W, H);
  if (m?.modo === 'completa') {
    // el fondo difuminado se hace encogiendo y agrandando: funciona igual en todos los navegadores
    const b = caja(w, h, { x: 0.5, y: 0.5, z: 1 }); let a = lienzo(48, 27); pincel(a).drawImage(fuente, b.x, b.y, b.w, b.h, 0, 0, 48, 27);
    for (const k of [4, 16]) { const g = lienzo(48 * k, 27 * k); pincel(g).drawImage(a, 0, 0, g.width, g.height); a = g; }
    x.drawImage(a, 0, 0, W, H); x.fillStyle = 'rgba(28,22,34,.42)'; x.fillRect(0, 0, W, H);
    const k = Math.min(W / w, H / h); x.drawImage(fuente, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k);
  } else { const r = caja(w, h, m); x.drawImage(fuente, r.x, r.y, r.w, r.h, 0, 0, W, H); }
  return c;
}
export const aJpeg = (c, q = 0.9) => new Promise((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('No se pudo preparar la imagen.'))), 'image/jpeg', q));
export function achicar(fuente, w, h, max) { const k = Math.min(1, max / Math.max(w, h)), c = lienzo(w * k, h * k); pincel(c).drawImage(fuente, 0, 0, c.width, c.height); return c; }

/* ── del video: unos cuantos momentos ────────────────────────────────────── */
export function momentos(origen, cuales = [0.35, 0.1, 0.6, 0.85]) {
  return new Promise((res) => {
    const v = document.createElement('video'), url = typeof origen === 'string' ? origen : URL.createObjectURL(origen), cuadros = [];
    let listo = false, i = -1;
    const fin = () => { if (listo) return; listo = true; clearTimeout(reloj); const r = { cuadros, ancho: v.videoWidth || null, alto: v.videoHeight || null, duracion: Number.isFinite(v.duration) ? v.duration : null }; v.removeAttribute('src'); v.load(); if (typeof origen !== 'string') URL.revokeObjectURL(url); res(r); };
    const reloj = setTimeout(fin, 20000);
    const sigue = () => { if (listo) return; if (++i >= cuales.length) { fin(); return; } v.currentTime = Math.max(0.05, (v.duration || 1) * cuales[i]); };
    v.muted = true; v.playsInline = true; v.preload = 'auto'; v.onerror = fin;
    v.onseeked = () => { if (i < 0) return; try { if (v.videoWidth) cuadros[i] = achicar(v, v.videoWidth, v.videoHeight, 1920); } catch {} sigue(); };
    v.onloadeddata = () => {
      if (Number.isFinite(v.duration)) { sigue(); return; }
      v.ondurationchange = () => { if (Number.isFinite(v.duration)) { v.ondurationchange = null; sigue(); } }; v.currentTime = 1e7; // lo grabado aquí mismo no trae su duración: así la calcula
    };
    v.src = url; v.load();
  });
}
// Los momentos juntos en una hoja, ya en 16:9: con eso se describe el video
export function hoja(cuadros, w, h, m) {
  const c = lienzo(1280, 720), x = pincel(c), en = [1, 0, 2, 3].map((i) => cuadros[i]).filter(Boolean);
  x.fillStyle = '#000'; x.fillRect(0, 0, 1280, 720);
  en.forEach((q, i) => x.drawImage(dibujar(q, q.width, q.height, m, 640, 360), (i % 2) * 640, Math.floor(i / 2) * 360));
  return c;
}
// RLR
