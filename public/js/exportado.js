/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · Leer lo que Instagram y Facebook te entregan — RLR · Ricardo López Reyero
   Instagram no deja que otra página lea una cuenta personal, ni con su liga. Lo que sí
   hace es entregarle a cada quien su archivo con todo lo suyo. Este lector lo abre AQUÍ,
   en el navegador: nada sale del aparato hasta que la persona escoge qué subir.
   Lee el directorio del ZIP sin cargarlo completo, así que no importa si pesa varios GB.
   Se saltan los mensajes, los comentarios y los anuncios: ahí hay fotos de otras personas.
   ───────────────────────────────────────────────────────────────────────────── */
export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

const MIME = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' };
const ext = (r) => String(r).split('.').pop().toLowerCase();
export const mimeDe = (r) => MIME[ext(r)] || '';
const AJENO = /(^|\/)(messages?|inbox|message_requests|archived_threads|e2ee_cutover|encrypted|stickers?(_used)?|comments?(_and_reactions)?|ads?(_information|_and)?|groups?|events?|marketplace|icons?|files|security_and_login)[^/]*\//i;
const MIN_FOTO = 15 * 1024; // menos que eso son iconos

/* ── el ZIP ──────────────────────────────────────────────────────────────── */
const vista = async (b, a, z) => new DataView(await b.slice(a, z).arrayBuffer());
export async function leerZip(archivo) {
  const malo = () => new Error('Ese archivo no se pudo abrir. Baja otra vez el ZIP, tal como te lo entregaron.');
  const n = archivo.size, desde = Math.max(0, n - 66000), cola = await vista(archivo, desde, n);
  let e = cola.byteLength - 22; while (e >= 0 && cola.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw malo();
  let total = cola.getUint16(e + 10, true), tam = cola.getUint32(e + 12, true), ini = cola.getUint32(e + 16, true);
  if ((total === 0xffff || tam === 0xffffffff || ini === 0xffffffff) && e >= 20 && cola.getUint32(e - 20, true) === 0x07064b50) { // más de 4 GB o de 65 mil archivos
    const p = Number(cola.getBigUint64(e - 12, true)), f = await vista(archivo, p, p + 56);
    if (f.byteLength < 56 || f.getUint32(0, true) !== 0x06064b50) throw malo();
    total = Number(f.getBigUint64(32, true)); tam = Number(f.getBigUint64(40, true)); ini = Number(f.getBigUint64(48, true));
  }
  if (tam > 200 * 1048576 || ini + tam > n) throw malo();
  const d = await vista(archivo, ini, ini + tam), letras = new TextDecoder(), r = [];
  for (let i = 0, k = 0; k < total && i + 46 <= d.byteLength; k++) {
    if (d.getUint32(i, true) !== 0x02014b50) throw malo();
    const bandera = d.getUint16(i + 8, true), metodo = d.getUint16(i + 10, true), hora = d.getUint16(i + 12, true), dia = d.getUint16(i + 14, true);
    let c = d.getUint32(i + 20, true), u = d.getUint32(i + 24, true), lugar = d.getUint32(i + 42, true);
    const ln = d.getUint16(i + 28, true), lx = d.getUint16(i + 30, true), lc = d.getUint16(i + 32, true);
    const ruta = letras.decode(new Uint8Array(d.buffer, i + 46, ln));
    for (let x = i + 46 + ln, z = x + lx; x + 4 <= z;) { // tamaños grandes, en su campo extra
      const id = d.getUint16(x, true), l = d.getUint16(x + 2, true); let q = x + 4;
      if (id === 1) { if (u === 0xffffffff) { u = Number(d.getBigUint64(q, true)); q += 8; } if (c === 0xffffffff) { c = Number(d.getBigUint64(q, true)); q += 8; } if (lugar === 0xffffffff) lugar = Number(d.getBigUint64(q, true)); }
      x += 4 + l;
    }
    i += 46 + ln + lx + lc;
    if (ruta.endsWith('/') || bandera & 1) continue;
    r.push({ ruta, tamano: u, fecha: dia ? Date.UTC(1980 + (dia >> 9), ((dia >> 5) & 15) - 1, dia & 31, hora >> 11, (hora >> 5) & 63) : 0,
      async blob(tipo = mimeDe(ruta)) {
        const l = await vista(archivo, lugar, lugar + 30); if (l.byteLength < 30 || l.getUint32(0, true) !== 0x04034b50) throw malo();
        const a = lugar + 30 + l.getUint16(26, true) + l.getUint16(28, true), crudo = archivo.slice(a, a + c, tipo);
        if (metodo === 0) return crudo;
        if (metodo !== 8 || !globalThis.DecompressionStream) throw new Error('Tu navegador no puede abrir este archivo. Prueba en Chrome o Safari actualizado.');
        return new Blob([await new Response(crudo.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()], { type: tipo });
      } });
  }
  return r;
}

/* ── las fechas: Instagram y Facebook las dejan en sus JSON, junto a la ruta de cada foto ── */
export function fechasDe(json, mapa = new Map()) {
  const anda = (o, f, hondo) => {
    if (!o || typeof o !== 'object' || hondo > 14) return;
    if (Array.isArray(o)) { for (const x of o) anda(x, f, hondo + 1); return; }
    const t = Number(o.creation_timestamp || o.taken_timestamp || o.timestamp) || f;
    if (typeof o.uri === 'string' && mimeDe(o.uri) && t) mapa.set(o.uri.split('/').pop(), t * 1000);
    for (const v of Object.values(o)) if (v && typeof v === 'object') anda(v, t, hondo + 1);
  };
  anda(json, 0, 0); return mapa;
}
const deRuta = (r) => { const m = /(?:^|\/)(20\d{2})(0[1-9]|1[0-2])(?:\/|_)/.exec(r); return m ? Date.UTC(+m[1], +m[2] - 1, 15) : 0; };

// Recibe uno o varios ZIP, o una carpeta ya descomprimida. Devuelve lo suyo, lo más nuevo primero.
export async function recolectar(archivos) {
  const todo = [];
  for (const a of archivos) {
    if (/\.zip$/i.test(a.name) || /zip/.test(a.type)) todo.push(...await leerZip(a));
    else todo.push({ ruta: a.webkitRelativePath || a.name, tamano: a.size, fecha: a.lastModified || 0, blob: async () => a });
  }
  const fechas = new Map();
  for (const j of todo.filter((x) => /\.json$/i.test(x.ruta) && !AJENO.test(x.ruta) && x.tamano < 30 * 1048576)) { try { fechasDe(JSON.parse(await (await j.blob('application/json')).text()), fechas); } catch { /* un JSON raro no detiene nada */ } }
  const vistos = new Set(), r = [];
  for (const x of todo) {
    const mime = mimeDe(x.ruta), nombre = x.ruta.split('/').pop();
    if (!mime || AJENO.test(x.ruta) || nombre.startsWith('.') || x.ruta.includes('__MACOSX') || vistos.has(nombre + x.tamano)) continue;
    const tipo = mime.startsWith('video/') ? 'video' : 'foto';
    if (tipo === 'foto' && x.tamano < MIN_FOTO) continue;
    vistos.add(nombre + x.tamano);
    r.push({ tipo, mime, nombre, tamano: x.tamano, fecha: fechas.get(nombre) || deRuta(x.ruta) || x.fecha, blob: () => x.blob(mime) });
  }
  return r.sort((a, b) => b.fecha - a.fecha);
}
// RLR
