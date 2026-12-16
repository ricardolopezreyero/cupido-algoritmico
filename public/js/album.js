/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · El álbum, del lado de la persona — RLR · Ricardo López Reyero
   Hasta 25 fotos y 10 videos. Todo se enseña en 16:9, como YouTube:
   · Se suben de un jalón (botón, arrastrar, o desde el archivo de Instagram o Facebook).
   · Cada foto sale acomodada en 1920 × 1080 sin cortar caras, y se puede mover a mano.
   · El original se guarda aparte: volver a acomodar nunca le quita calidad.
   · El video se guarda tal cual y se enseña por una ventana de 16:9.
   ───────────────────────────────────────────────────────────────────────────── */
import { esc, avisar } from '/js/ui.js';
import { subirPorPartes, sinUbicacion, grabadora, MICROFONO, CAMARA, duracionTxt } from '/js/subir.js';
import { ANCHO, ALTO, achicar, aJpeg, caja, dibujar, encuadrar, estilo, hoja, momentos } from '/js/encuadre.js';
import { presentar } from '/js/pase.js';
import { recolectar } from '/js/exportado.js';
export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

export const TOPES = { foto: 25, video: 10 };
const A_LA_VEZ = 3, MAX_LADO = 4096, SEG_VIDEO = 60;
const POR_EXT = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heic', avif: 'image/avif', gif: 'image/gif', mp4: 'video/mp4', m4v: 'video/mp4', mov: 'video/quicktime', webm: 'video/webm' };
const mimeDe = (a) => { const t = (a.type || '').split(';')[0] || POR_EXT[String(a.name || '').split('.').pop().toLowerCase()] || ''; return t === 'video/x-m4v' ? 'video/mp4' : t; };
const claseDe = (a) => { const m = mimeDe(a); return m.startsWith('image/') ? 'foto' : m.startsWith('video/') ? 'video' : null; };
const $ = (s, r) => r.querySelector(s), $$ = (s, r) => [...r.querySelectorAll(s)];
const plural = (n, uno, dos) => `${n} ${n === 1 ? uno : dos}`;
async function pedir(metodo, ruta, cuerpo, tipo) {
  const r = await fetch(ruta, { method: metodo, headers: tipo ? { 'content-type': tipo } : {}, body: cuerpo });
  let j = null; try { j = await r.json(); } catch {}
  if (!r.ok) throw Object.assign(new Error(j?.error || 'Algo falló. Intenta de nuevo.'), { status: r.status });
  return j;
}
const mandar = (ruta, datos) => pedir('POST', ruta, JSON.stringify(datos), 'application/json');

/* ── lo que ven los dos: la cuadrícula ───────────────────────────────────── */
export function rejilla(album, { mio = false } = {}) {
  return `<div class="al-rejilla">${album.map((x, i) => `<button type="button" class="al-pieza" data-i="${i}" data-id="${esc(x.id)}" aria-label="${esc(`${x.tipo === 'foto' ? 'Foto' : 'Video'} ${i + 1}: ${x.alt || 'sin descripción todavía'}`)}">
    ${x.mini ? `<img loading="lazy" src="${esc(x.mini)}" alt="">` : `<span class="al-hueco">${x.tipo === 'foto' ? '📷' : '🎬'}</span>`}
    ${x.tipo === 'video' ? `<span class="al-play">▶${x.duracion ? ` ${duracionTxt(x.duracion)}` : ''}</span>` : ''}
    ${mio && album.findIndex((y) => y.tipo === 'foto') === i ? '<span class="al-marca">Tu foto del menú</span>' : ''}
    ${mio && x.cuidado === 'desnudo' ? '<span class="al-marca ojo">No se muestra</span>' : ''}
    ${mio && x.lectura === 'pendiente' ? '<span class="al-leyendo">Describiendo…</span>' : ''}</button>`).join('')}</div>`;
}
export const seccionAlbum = (album, de) => (album?.length ? `<div class="rm al-ajeno"><div class="al-cab"><b>📷 ${esc(`El álbum de ${de}`)}</b><button type="button" class="boton boton-chico" data-al-pase>▶ Ver a pantalla completa</button></div><div class="al-corta">${rejilla(album)}</div>${album.length > 6 ? `<button type="button" class="boton boton-claro boton-chico al-todas" data-al-todas>Ver las ${album.length}</button>` : ''}</div>` : '');
export function engancharAjeno(nodo, album, de) {
  if (!nodo || !album?.length) return;
  $('[data-al-pase]', nodo).onclick = () => presentar(album, 0, { titulo: `El álbum de ${de}` });
  const t = $('[data-al-todas]', nodo); if (t) t.onclick = () => { $('.al-corta', nodo).classList.remove('al-corta'); t.remove(); };
  $$('.al-pieza', nodo).forEach((b) => b.onclick = () => presentar(album, +b.dataset.i, { titulo: `El álbum de ${de}` }));
}

/* ── preparar cada archivo ───────────────────────────────────────────────── */
async function caras(fuente, w, h) {
  try { return await Promise.race([pedir('POST', '/api/album/caras', await aJpeg(achicar(fuente, w, h, 768), 0.8), 'image/jpeg'), new Promise((r) => setTimeout(() => r({}), 20000))]); } catch { return {}; }
}
async function abrirImagen(blob) {
  const b = await createImageBitmap(blob).catch(() => null);
  if (b) return b;
  throw new Error(/hei[cf]/.test(mimeDe(blob)) ? 'Esa foto es HEIC, el formato del iPhone, y este navegador no la abre. Súbela desde tu iPhone, o guárdala como JPEG.' : 'Esa imagen no se pudo abrir. Prueba con JPG, PNG o WEBP.');
}
async function piezasDeFoto(fuente, w, h, marco) {
  const c = dibujar(fuente, w, h, marco); return { cuadro: await aJpeg(c, 0.9), vista: await aJpeg(achicar(c, ANCHO, ALTO, 640), 0.82) };
}
async function piezasDeVideo(m, marco) {
  const t = m.cuadros.filter(Boolean)[0]; if (!t) return {};
  return { vista: await aJpeg(dibujar(t, t.width, t.height, marco, 640, 360), 0.82), hoja: await aJpeg(hoja(m.cuadros, m.ancho, m.alto, marco), 0.82) };
}
async function marcoDeVideo(m) {
  const t = m.cuadros.filter(Boolean)[0]; if (!t) return null;
  const w = t.width, h = t.height;
  if (Math.abs(w / h - 16 / 9) < 0.04) return encuadrar(w, h);
  if (w / h < 1.2) return { ...encuadrar(w, h), modo: 'completa' }; // la persona se mueve: en un video vertical, recortar casi siempre le corta la cabeza a alguien
  const c = await caras(t, w, h); return encuadrar(w, h, c.caras, c.sujeto);
}
const ponerPiezas = async (id, piezas) => { for (const que of ['cuadro', 'hoja', 'vista']) if (piezas[que]) await pedir('PUT', `/api/album/${id}/${que}`, piezas[que], 'image/jpeg'); };

async function subirUno(archivo, di) {
  const tipo = claseDe(archivo); let cuerpo, mime, extra = {}, marco, piezas;
  di('Acomodando…');
  if (tipo === 'foto') {
    const b = await abrirImagen(archivo), k = Math.min(1, MAX_LADO / Math.max(b.width, b.height));
    const o = document.createElement('canvas'); o.width = Math.round(b.width * k); o.height = Math.round(b.height * k);
    const x = o.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, o.width, o.height); x.imageSmoothingQuality = 'high'; x.drawImage(b, 0, 0, o.width, o.height); b.close?.();
    const c = await caras(o, o.width, o.height); marco = encuadrar(o.width, o.height, c.caras, c.sujeto);
    cuerpo = await aJpeg(o, 0.93); mime = 'image/jpeg'; extra = { ancho: o.width, alto: o.height }; // al volver a dibujarla se va la ubicación
    piezas = await piezasDeFoto(o, o.width, o.height, marco); o.width = o.height = 1;
  } else {
    const m = await momentos(archivo); marco = await marcoDeVideo(m); piezas = await piezasDeVideo(m, marco);
    cuerpo = await sinUbicacion(archivo.type ? archivo : new Blob([archivo], { type: mimeDe(archivo) })); mime = mimeDe(archivo); extra = { ancho: m.ancho, alto: m.alto, duracion: m.duracion };
  }
  const r = await subirPorPartes({ destino: 'medio', tipo, marco }, cuerpo, { mime, ...extra, alProgreso: (p) => di(`Subiendo… ${Math.round(p * 100)} %`) });
  di('Guardando…'); await ponerPiezas(r.id, piezas);
  return r;
}

/* ── el álbum, para armarlo ──────────────────────────────────────────────── */
// al: { album(), poner(respuesta), hoja(titulo, html), tocar(sonido), callar(sí) }
let FILA = [], ERRORES = [], corriendo = 0, NODO = null, AL = null, total = 0, hechos = 0, bien = 0;
export const htmlAlbum = () => '<section class="tarjeta al-tarjeta" id="al"></section>';
export function montarAlbum(nodo, al) { NODO = nodo; AL = al; pintar(); arreglar(); describir(); }
const cuantos = (t) => AL.album().filter((x) => x.tipo === t).length, enFila = (t) => FILA.filter((f) => f.tipo === t).length;
const libres = (t) => Math.max(0, TOPES[t] - cuantos(t) - enFila(t));

function pintar() {
  if (!NODO?.isConnected) return;
  const a = AL.album(), nf = cuantos('foto'), nv = cuantos('video');
  const cuenta = {}; for (const x of a) for (const e of x.etiquetas || []) cuenta[e] = (cuenta[e] || 0) + 1;
  const dicen = Object.entries(cuenta).sort((p, q) => q[1] - p[1]).slice(0, 14);
  NODO.innerHTML = `<div class="al-cab"><div><h2>📷 Tus fotos y videos</h2><p class="sub" style="margin:0">${nf} de ${TOPES.foto} fotos · ${nv} de ${TOPES.video} videos</p></div>${a.length ? '<button type="button" class="boton boton-chico" data-a="pase">▶ Ver a pantalla completa</button>' : ''}</div>
    <div class="al-zona" id="al-zona">
      ${a.length || FILA.length ? '' : '<p class="al-invita"><b>Cuenta quién eres con lo que ya tienes en tu teléfono.</b> Tus viajes, tu gente, tu perro, lo que cocinas. Escoge muchas a la vez: todo queda en horizontal, como en YouTube, y lo acomodamos por ti.</p>'}
      <div class="acciones al-acciones"><label class="boton">Subir fotos y videos<input type="file" id="al-archivos" accept="image/*,video/*" multiple class="al-archivo"></label>
        <button type="button" class="boton boton-claro" data-a="redes">Traer de Instagram o Facebook</button>
        <button type="button" class="boton boton-claro" data-a="grabar">🔴 Grabar un video</button></div>
      <div id="al-fila" aria-live="polite"></div>
    </div>
    ${a.length ? rejilla(a, { mio: true }) + `<p class="al-nota">Toca cualquiera para moverla dentro del cuadro, cambiar su descripción o ponerla primero.</p>` : ''}
    ${dicen.length ? `<div class="al-dicen"><b>Lo que cuentan tus fotos</b><div>${dicen.map(([e, n]) => `<span class="chip gris">${esc(e)}${n > 1 ? ` · ${n}` : ''}</span>`).join('')}</div><small>Una IA describe cada foto y cada video, y se guarda en tu perfil. No cambia tu porcentaje con nadie: aquí no se elige a nadie por la foto.</small></div>` : ''}`;
  $('#al-archivos', NODO).onchange = (e) => { const f = [...e.target.files]; e.target.value = ''; formar(f); };
  const z = $('#al-zona', NODO); // soltar archivos encima
  z.ondragover = (e) => { e.preventDefault(); z.classList.add('encima'); }; z.ondragleave = (e) => { if (!z.contains(e.relatedTarget)) z.classList.remove('encima'); };
  z.ondrop = (e) => { e.preventDefault(); z.classList.remove('encima'); formar([...e.dataTransfer.files]); };
  NODO.onclick = (e) => {
    const q = e.target.closest('[data-a]')?.dataset.a, p = e.target.closest('.al-pieza');
    if (q === 'pase') presentar(AL.album(), 0, { titulo: 'Tu álbum' }); else if (q === 'redes') traerDeRedes(); else if (q === 'grabar') grabarVideo();
    else if (q === 'limpiar') { ERRORES = []; pintarFila(); } else if (p) editar(p.dataset.id);
  };
  pintarFila();
}
function pintarFila() {
  const z = NODO?.isConnected && $('#al-fila', NODO); if (!z) return;
  const van = FILA.filter((f) => f.va), pct = total ? Math.round(100 * hechos / total) : 0;
  z.innerHTML = (FILA.length ? `<div class="al-avance"><div class="pista"><div style="width:${Math.max(3, pct)}%"></div></div><b>${hechos} de ${total}</b></div><p class="al-nota">${van.map((f) => `${esc(f.nombre)}: ${esc(f.di)}`).join('<br>')}<br>Deja esta página abierta hasta que termine.</p>` : '')
    + (ERRORES.length ? `<div class="al-errores"><b>${plural(ERRORES.length, 'no se pudo subir', 'no se pudieron subir')}</b>${ERRORES.slice(0, 6).map((x) => `<span>${esc(x)}</span>`).join('')}<button type="button" class="enlace" data-a="limpiar">Entendido</button></div>` : '');
}
export function formar(archivos) {
  let sobran = { foto: 0, video: 0 }, otros = 0;
  for (const a of archivos) {
    const tipo = claseDe(a); if (!tipo) { otros++; continue; }
    if (!libres(tipo)) { sobran[tipo]++; continue; }
    FILA.push({ a, tipo, nombre: a.name || (tipo === 'foto' ? 'Foto' : 'Video'), di: 'En espera' }); total++;
  }
  if (sobran.foto) ERRORES.push(`Caben ${TOPES.foto} fotos. ${plural(sobran.foto, 'se quedó', 'se quedaron')} fuera.`);
  if (sobran.video) ERRORES.push(`Caben ${TOPES.video} videos. ${plural(sobran.video, 'se quedó', 'se quedaron')} fuera.`);
  if (otros) ERRORES.push(`${plural(otros, 'archivo no es', 'archivos no son')} foto ni video.`);
  pintarFila(); while (corriendo < A_LA_VEZ && FILA.some((f) => !f.va)) obrero();
}
const alSalir = (e) => { e.preventDefault(); };
async function obrero() {
  if (!corriendo++) window.addEventListener('beforeunload', alSalir);
  for (let f; (f = FILA.find((x) => !x.va));) {
    f.va = true;
    try { const r = await subirUno(f.a, (t) => { f.di = t; pintarFila(); }); FILA = FILA.filter((x) => x !== f); hechos++; bien++; await refrescar(r); describir(); }
    catch (e) { FILA = FILA.filter((x) => x !== f); hechos++; ERRORES.push(`${f.nombre}: ${e.message}`); pintar(); }
  }
  if (!--corriendo) { window.removeEventListener('beforeunload', alSalir); if (bien) { AL.tocar('logro'); avisar(bien === 1 ? 'Listo: ya está en tu álbum, en horizontal.' : `Listo: ${bien} más en tu álbum, en horizontal.`); } total = hechos = bien = 0; pintar(); }
}
async function refrescar(r) { AL.poner(r); const y = await pedir('GET', '/api/yo/album').catch(() => null); if (y) AL.poner(y); pintar(); }

// La IA escribe qué hay en cada foto y en cada video, de tres en tres
let leyendo = 0; const YA = new Set();
async function describir() {
  while (leyendo < A_LA_VEZ && falta()) lector();
}
const falta = () => AL.album().find((y) => y.lectura === 'pendiente' && (y.tipo === 'video' || y.cuadro) && !YA.has(y.url)); // la liga cambia cuando cambia el encuadre: entonces sí se vuelve a leer
async function lector() {
  leyendo++;
  for (let x; (x = falta());) {
    YA.add(x.url);
    const r = await pedir('POST', `/api/album/${x.id}/leer`).catch(() => ({}));
    if (r.uno) { AL.poner({ album: AL.album().map((y) => (y.id === r.uno.id ? r.uno : y)) }); if (!document.querySelector('.al-editor')) pintar(); }
  }
  leyendo--;
}
// Si la página se cerró a media subida, aquí se termina de acomodar lo que faltó
let arreglando = false;
async function arreglar() {
  if (arreglando || corriendo) return; arreglando = true;
  for (const x of AL.album().filter((y) => !y.mini || (y.tipo === 'foto' && !y.cuadro))) {
    try {
      let marco = x.marco, piezas;
      if (x.tipo === 'foto') { const b = await abrirImagen(await (await fetch(x.original)).blob()), c = marco ? {} : await caras(b, b.width, b.height); marco ||= encuadrar(b.width, b.height, c.caras, c.sujeto); piezas = await piezasDeFoto(b, b.width, b.height, marco); }
      else { const m = await momentos(x.original); marco ||= await marcoDeVideo(m); piezas = await piezasDeVideo(m, marco); }
      if (!piezas.vista) continue;
      await ponerPiezas(x.id, piezas); if (!x.marco) await mandar(`/api/album/${x.id}`, { marco });
      await refrescar({});
    } catch { /* se intenta la próxima vez que entre */ }
  }
  arreglando = false; describir();
}

/* ── acomodar una ────────────────────────────────────────────────────────── */
const CUIDADO = { desnudo: ['ojo', 'Parece que hay desnudez. Nadie más que tú la ve.'], documento: ['', 'Parece que se lee un documento, una placa o una dirección. Revisa si quieres que se vea.'], menores: ['', 'Parece que hay menores. Piensa si quieres que salgan aquí.'] };
function editar(id) {
  const x = AL.album().find((y) => y.id === id); if (!x) return;
  let w = x.ancho, h = x.alto, m = { modo: 'llenar', x: 0.5, y: 0.5, z: 1, ...(x.marco || (x.tipo === 'video' ? { modo: 'completa' } : {})) };
  const foto = x.tipo === 'foto', n = AL.album().findIndex((y) => y.id === id), cual = foto ? 'esta foto' : 'este video', primera = AL.album().find((y) => y.tipo === x.tipo)?.id === id;
  const hj = AL.hoja(foto ? 'Acomoda tu foto' : 'Acomoda tu video', `<div class="al-editor">
    ${x.cuidado ? `<p class="al-aviso ${CUIDADO[x.cuidado][0]}">${CUIDADO[x.cuidado][1]}</p>` : ''}
    <div class="al-marco" tabindex="0" role="application" aria-label="Arrastra para mover, o usa las flechas">${foto ? `<img class="lam-fondo" src="${esc(x.original)}" alt=""><img class="al-dentro" src="${esc(x.original)}" alt="${esc(x.alt)}" draggable="false">` : `${x.mini ? `<img class="lam-fondo" src="${esc(x.mini)}" alt="">` : ''}<video class="al-dentro" src="${esc(x.original)}#t=0.1" muted playsinline preload="metadata"></video>`}</div>
    <div class="al-modos" role="group" aria-label="Cómo se acomoda"><button type="button" data-modo="llenar">Llenar el cuadro</button><button type="button" data-modo="completa">${foto ? 'Foto completa' : 'Video completo'}</button></div>
    <label class="al-zoom"><span>Acercar</span><input type="range" min="1" max="4" step="0.01" value="${m.z}" aria-label="Acercar"></label>
    <div class="campo"><label for="al-detalle">Descripción</label><textarea id="al-detalle" rows="4" maxlength="1200" placeholder="${x.lectura === 'pendiente' ? 'La estamos escribiendo…' : 'Cuenta qué hay aquí'}">${esc(x.detalle)}</textarea><small class="al-nota">${x.propio ? 'La escribiste tú. Si la borras, la vuelve a escribir la IA.' : 'La escribió una IA. Corrígela o cuéntalo a tu manera.'}</small></div>
    <div class="acciones"><button type="button" class="boton" data-e="listo">Guardar</button>${primera ? '' : `<button type="button" class="boton boton-claro" data-e="primero">${foto ? 'Ponerla primero' : 'Ponerlo primero'}</button>`}</div>
    <div class="al-mover"><button type="button" class="enlace" data-e="antes" ${n ? '' : 'disabled'}>‹ Mover antes</button><button type="button" class="enlace" data-e="despues" ${n < AL.album().length - 1 ? '' : 'disabled'}>Mover después ›</button><button type="button" class="enlace" data-e="ver">Ver a pantalla completa</button><button type="button" class="enlace" data-e="quitar">Quitar ${cual}</button></div></div>`);
  const z = hj.cuerpo, marco = $('.al-marco', z), dentro = $('.al-dentro', z), rango = $('input[type=range]', z), texto = $('#al-detalle', z), inicio = JSON.stringify(m);
  const ver = () => { dentro.style.cssText = estilo(w, h, m); marco.classList.toggle('completa', m.modo === 'completa'); $$('[data-modo]', z).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.modo === m.modo))); $('.al-zoom', z).hidden = m.modo === 'completa'; rango.value = m.z; };
  const centrar = () => { if (!w) return; const c = caja(w, h, m); m.x = (c.x + c.w / 2) / w; m.y = (c.y + c.h / 2) / h; };
  const mide = () => { w = dentro.naturalWidth || dentro.videoWidth || w; h = dentro.naturalHeight || dentro.videoHeight || h; ver(); };
  if (foto) { dentro.onload = mide; if (dentro.complete) mide(); } else dentro.onloadedmetadata = mide;
  ver();
  $$('[data-modo]', z).forEach((b) => b.onclick = () => { m.modo = b.dataset.modo; ver(); });
  rango.oninput = () => { m.z = +rango.value; centrar(); ver(); };
  const mover = (dx, dy) => { if (m.modo === 'completa' || !w) return; const c = caja(w, h, m), r = marco.getBoundingClientRect(); m.x -= dx / r.width * c.w / w; m.y -= dy / r.height * c.h / h; centrar(); ver(); };
  const dedos = new Map(); let junta = 0; // un dedo mueve, dos acercan
  marco.onpointerdown = (e) => { marco.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); junta = 0; };
  marco.onpointermove = (e) => {
    const a = dedos.get(e.pointerId); if (!a) return;
    if (dedos.size === 1) mover(e.clientX - a[0], e.clientY - a[1]);
    dedos.set(e.pointerId, [e.clientX, e.clientY]);
    if (dedos.size === 2 && m.modo === 'llenar') { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (junta) { m.z = Math.min(4, Math.max(1, m.z * d / junta)); centrar(); ver(); } junta = d; }
  };
  marco.onpointerup = marco.onpointercancel = (e) => { dedos.delete(e.pointerId); junta = 0; };
  marco.onkeydown = (e) => { const d = { ArrowLeft: [12, 0], ArrowRight: [-12, 0], ArrowUp: [0, 12], ArrowDown: [0, -12] }[e.key]; if (d) { e.preventDefault(); mover(...d); } };
  const guardar = async () => {
    if (JSON.stringify(m) !== inicio) {
      if (foto) await ponerPiezas(id, await piezasDeFoto(dentro, w, h, m)); else await ponerPiezas(id, await piezasDeVideo(await momentos(x.original), m));
      await mandar(`/api/album/${id}`, { marco: m });
    }
    if (texto.value.trim() !== x.detalle.trim()) await mandar(`/api/album/${id}`, { alt: '', detalle: texto.value });
  };
  const orden = (a) => { const ids = AL.album().map((y) => y.id).filter((y) => y !== id); ids.splice(a, 0, id); return mandar('/api/album/orden', { ids }); };
  z.querySelector('.al-editor').onclick = async (e) => {
    const b = e.target.closest('[data-e]'); if (!b || b.disabled) return; const q = b.dataset.e;
    if (q === 'ver') { hj.cerrar(); presentar(AL.album(), AL.album().findIndex((y) => y.id === id)); return; }
    if (q === 'quitar' && !confirm(`¿Quitar ${cual}? Se borra de aquí y no se puede recuperar.`)) return;
    b.disabled = true; const antes = b.textContent; if (q === 'listo') b.textContent = 'Guardando…';
    try {
      if (q === 'quitar') await pedir('DELETE', `/api/album/${id}`); else { await guardar(); if (q === 'primero') await orden(0); if (q === 'antes') await orden(n - 1); if (q === 'despues') await orden(n + 1); }
      hj.cerrar(); await refrescar({}); AL.tocar('guardado'); avisar(q === 'quitar' ? 'Listo, se quitó.' : 'Listo, guardado.'); describir();
    } catch (err) { b.disabled = false; b.textContent = antes; avisar(err.message, 5000); }
  };
}

/* ── grabar aquí mismo, en horizontal ────────────────────────────────────── */
async function grabarVideo() {
  if (!libres('video')) { avisar(`Ya tienes ${TOPES.video} videos. Quita uno para grabar otro.`); return; }
  if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) { avisar('Tu navegador no puede grabar aquí. Sube un video.'); return; }
  let stream;
  try { stream = await navigator.mediaDevices.getUserMedia({ audio: MICROFONO, video: CAMARA }); }
  catch { try { stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: { facingMode: 'user' } }); } catch { avisar('No se pudo usar el micrófono o la cámara. Revisa los permisos.'); return; } }
  const hj = AL.hoja('Graba un video', `<p class="sub">Tú, hablando como hablas. Hasta ${SEG_VIDEO} segundos.</p><div class="al-marco"><video autoplay muted playsinline></video></div><p class="al-nota al-gira" hidden>📱 Gira tu teléfono: en horizontal llena toda la pantalla.</p><div class="acciones"><button type="button" class="boton" data-g>🔴 Empezar</button></div>`);
  const v = $('video', hj.cuerpo), b = $('[data-g]', hj.cuerpo), gira = $('.al-gira', hj.cuerpo); v.srcObject = stream; v.style.cssText = 'inset:0;width:100%;height:100%;object-fit:contain';
  v.onresize = v.onloadedmetadata = () => { gira.hidden = v.videoWidth >= v.videoHeight; };
  let rec = null, reloj = null, guardarlo = false; const partes = [];
  const fin = () => { clearInterval(reloj); clearInterval(vivo); stream.getTracks().forEach((t) => t.stop()); AL.callar(false); };
  const vivo = setInterval(() => { if (!hj.velo.isConnected) { if (rec?.state === 'recording') rec.stop(); else fin(); clearInterval(vivo); } }, 400); // si cierra la hoja, la cámara se apaga
  b.onclick = () => {
    if (rec) { guardarlo = true; rec.stop(); return; }
    rec = grabadora(stream, 'video'); let s = SEG_VIDEO; AL.callar(true); b.textContent = `⏹ Terminar (${s} s)`;
    rec.ondataavailable = (e) => e.data.size && partes.push(e.data);
    rec.onstop = () => { fin(); if (!guardarlo) return; hj.cerrar(); const mime = (rec.mimeType || 'video/webm').split(';')[0]; formar([new File(partes, 'Tu grabación', { type: mime })]); };
    reloj = setInterval(() => { b.textContent = `⏹ Terminar (${--s} s)`; if (s <= 0 && rec.state === 'recording') { guardarlo = true; rec.stop(); } }, 1000);
    rec.start(1000);
  };
}

/* ── traer de Instagram o de Facebook ────────────────────────────────────── */
const LIGAS = { instagram: 'https://accountscenter.instagram.com/info_and_permissions/dyi/', facebook: 'https://accountscenter.facebook.com/info_and_permissions/dyi/' };
const TANDA = 60;
function traerDeRedes() {
  const hj = AL.hoja('Trae tus fotos de Instagram o Facebook', `<div class="al-redes"><p class="sub">Ninguna de las dos deja que otra página lea tu cuenta personal con solo pegar la liga. Lo que sí hacen es entregarte tu archivo, y aquí lo abrimos.</p>
    <ol class="al-pasos"><li><b>Pide tu archivo.</b> Entra, escoge <b>Crear exportación</b>, tu cuenta y <b>Exportar al dispositivo</b>. Si te deja escoger qué, marca solo tus publicaciones, con la calidad más alta.<span class="acciones"><a class="boton boton-claro boton-chico" target="_blank" rel="noopener" href="${LIGAS.instagram}">Pedirlo en Instagram</a><a class="boton boton-claro boton-chico" target="_blank" rel="noopener" href="${LIGAS.facebook}">Pedirlo en Facebook</a></span></li>
      <li><b>Espera su correo.</b> Puede tardar desde unos minutos hasta varios días. Ahí viene la descarga.</li>
      <li><b>Ábrelo aquí.</b> Te enseñamos las últimas ${TANDA} para que escojas.<span class="acciones"><label class="boton boton-chico">Abrir mi archivo (.zip)<input type="file" accept=".zip,application/zip" multiple class="al-archivo" data-zip></label><label class="enlace al-carpeta">Ya lo descomprimí: abrir la carpeta<input type="file" webkitdirectory multiple class="al-archivo" data-zip></label></span></li></ol>
    <p class="al-nota">🔐 Tu archivo se abre aquí, en tu navegador. No se sube: solo se guardan las fotos que tú escojas. Tus mensajes no se tocan.</p><div class="al-abre" aria-live="polite"></div></div>`);
  if (!('webkitdirectory' in document.createElement('input')) || matchMedia('(pointer: coarse)').matches) $('.al-carpeta', hj.cuerpo).hidden = true;
  $$('[data-zip]', hj.cuerpo).forEach((i) => i.onchange = async () => {
    const f = [...i.files]; i.value = ''; if (!f.length) return; const z = $('.al-abre', hj.cuerpo); z.innerHTML = '<p class="vacio">Abriendo tu archivo…</p>';
    try { const l = await recolectar(f); if (!l.length) throw new Error('En ese archivo no vienen fotos ni videos tuyos. Al pedirlo, marca tus publicaciones.'); escoger(hj, l); }
    catch (e) { z.innerHTML = `<p class="al-aviso ojo">${esc(e.message || 'Ese archivo no se pudo abrir.')}</p>`; }
  });
}
function escoger(hj, lista) {
  const elegidas = new Set(); let hasta = Math.min(TANDA, lista.length); const ligas = [];
  const z = $('.al-redes', hj.cuerpo); hj.velo.querySelector('h2').textContent = 'Escoge las que cuentan quién eres';
  z.innerHTML = `<p class="sub">${plural(lista.length, 'encontrada', 'encontradas')}, de la más nueva a la más vieja. Te caben ${plural(libres('foto'), 'foto', 'fotos')} y ${plural(libres('video'), 'video', 'videos')} más.</p><div class="al-escoge"></div><p style="text-align:center"><button type="button" class="boton boton-claro boton-chico" data-mas>Ver más</button></p><div class="al-pie"><button type="button" class="boton" data-traer disabled>Escoge al menos una</button></div>`;
  const red = $('.al-escoge', z), bt = $('[data-traer]', z), mas = $('[data-mas]', z);
  const fecha = (f) => (f ? new Date(f).toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' }) : '');
  // las miniaturas se hacen conforme se van viendo: un archivo de varios GB no llena la memoria
  const ojo = new IntersectionObserver((es) => es.forEach(async (e) => {
    if (!e.isIntersecting) return; ojo.unobserve(e.target); const x = lista[+e.target.dataset.k];
    try { const b = await x.blob(); let c; if (x.tipo === 'foto') { const i = await createImageBitmap(b); c = achicar(i, i.width, i.height, 360); i.close?.(); } else { const m = await momentos(b, [0.2]); c = m.cuadros[0] && achicar(m.cuadros[0], m.cuadros[0].width, m.cuadros[0].height, 360); } if (!c) return; const u = URL.createObjectURL(await aJpeg(c, 0.75)); ligas.push(u); e.target.querySelector('.al-hueco').outerHTML = `<img src="${u}" alt="">`; }
    catch { e.target.querySelector('.al-hueco').textContent = '🚫'; e.target.disabled = true; e.target.title = 'Este navegador no puede abrirla'; }
  }), { root: hj.cuerpo, rootMargin: '300px' });
  const pintarMas = (desde) => { red.insertAdjacentHTML('beforeend', lista.slice(desde, hasta).map((x, i) => `<button type="button" data-k="${desde + i}" aria-pressed="false" aria-label="${x.tipo === 'foto' ? 'Foto' : 'Video'} del ${fecha(x.fecha)}"><span class="al-hueco">${x.tipo === 'foto' ? '📷' : '🎬'}</span>${x.tipo === 'video' ? '<span class="al-play">▶</span>' : ''}<small>${fecha(x.fecha)}</small></button>`).join('')); $$('button', red).slice(desde).forEach((b) => ojo.observe(b)); mas.hidden = hasta >= lista.length; };
  const contar = () => { const f = [...elegidas].filter((k) => lista[k].tipo === 'foto').length, v = elegidas.size - f; bt.disabled = !elegidas.size; bt.textContent = elegidas.size ? `Traer ${[f && plural(f, 'foto', 'fotos'), v && plural(v, 'video', 'videos')].filter(Boolean).join(' y ')}` : 'Escoge al menos una'; };
  red.onclick = (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; const k = +b.dataset.k, t = lista[k].tipo;
    if (elegidas.has(k)) elegidas.delete(k); else if ([...elegidas].filter((q) => lista[q].tipo === t).length >= libres(t)) { avisar(t === 'foto' ? `Con esas llenas tus ${TOPES.foto} fotos.` : `Con esos llenas tus ${TOPES.video} videos.`); return; } else elegidas.add(k);
    b.setAttribute('aria-pressed', String(elegidas.has(k))); contar(); };
  mas.onclick = () => { const d = hasta; hasta = Math.min(lista.length, hasta + TANDA); pintarMas(d); };
  bt.onclick = async () => { bt.disabled = true; bt.textContent = 'Trayendo…'; const f = []; for (const k of [...elegidas].sort((a, b) => a - b)) { const x = lista[k]; try { f.push(new File([await x.blob()], x.nombre, { type: x.mime })); } catch { ERRORES.push(`${x.nombre}: no se pudo abrir.`); } } ojo.disconnect(); ligas.forEach((u) => URL.revokeObjectURL(u)); hj.cerrar(); formar(f); };
  pintarMas(0); hj.cuerpo.scrollTop = 0;
}

// RLR
