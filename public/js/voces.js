/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · Tu voz en tus respuestas — RLR · Ricardo López Reyero
   Al dictar, el audio se puede quedar. La persona lo decide una vez y lo cambia
   en cada audio: que se escuche, solo para ella, o que no se guarde.
   · Para enseñar los audios de una respuesta basta poner en la página
     <div data-voces="carta"></div>: aquí se llena y se mantiene al día.
   · Para oír a la otra persona: oir(lista). Suena uno a la vez y se calla solo si
     su lugar deja de estar en la pantalla (por ejemplo, al cerrarse lo íntimo).
   ───────────────────────────────────────────────────────────────────────────── */
import { esc, avisar } from './ui.js';
import { PARTE } from './preguntas.js';
import { esIntima } from './elementos.js';

export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

const E = { modo: null, lista: [], demo: false, mando: false };
export const MODOS = {
  compartir: { i: '👂', n: 'Que se escuche', d: 'Se queda junto a tu respuesta. La oye solo quien ya la pueda leer, con la puerta abierta.', corto: 'se guarda para que la escuchen' },
  mia: { i: '🔒', n: 'Guardarla solo para mí', d: 'Se queda en tu cuenta. Nadie más la oye.', corto: 'se guarda solo para ti' },
  no: { i: '✍️', n: 'Solo el texto', d: 'Tu voz se vuelve texto y el audio no se guarda.', corto: 'solo se queda el texto' },
};
const intima = (campo) => esIntima(PARTE[campo]?.n);
const reloj = (s) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;
async function pedir(metodo, ruta, datos, cuerpo, tipo) {
  const r = await fetch(ruta, { method: metodo, headers: cuerpo ? { 'content-type': tipo } : datos ? { 'content-type': 'application/json' } : {}, body: cuerpo || (datos ? JSON.stringify(datos) : undefined) });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw Object.assign(new Error(j?.error || 'Algo falló'), { status: r.status });
  return j;
}

// Lo que llega del servidor al abrir la página. `mando`: ella enciende su voz para cada quien
export function cargarVoces(v, { demo = false, mando = false } = {}) {
  E.modo = v?.modo || null; E.lista = [...(v?.lista || []), ...E.lista.filter((x) => x.blob)]; E.demo = demo; E.mando = mando; repintar();
}
export const modoActual = () => (E.demo ? 'no' : E.modo);
export const cuantasVoces = () => E.lista.length;

/* ── decidir qué pasa con la voz ──────────────────────────────────────────── */
export const opcionesModo = (actual) => `<div class="voz-modos">${Object.entries(MODOS).map(([k, m]) => `<button type="button" data-voz-modo="${k}" class="${actual === k ? 'on' : ''}" aria-pressed="${actual === k}"><span aria-hidden="true">${m.i}</span><span><b>${m.n}</b><small>${m.d}${k === 'compartir' && E.mando ? ' Tú enciendes tu voz para cada quien.' : ''}</small></span></button>`).join('')}</div>`;
export async function ponerModo(modo) {
  const antes = E.modo; E.modo = modo; repintar();
  try { await pedir('POST', '/api/voces/modo', { modo }); } catch (e) { E.modo = antes; repintar(); avisar(e.message); }
}
// Una hoja con las tres opciones. Devuelve la elegida, o null si la cierran
export function elegirModo() {
  return new Promise((res) => {
    const antes = document.activeElement, velo = document.createElement('div'); velo.className = 'modal-velo on'; velo.id = 'hoja-voz';
    velo.innerHTML = `<div class="modal claro" role="dialog" aria-modal="true" aria-labelledby="hoja-voz-t"><button type="button" class="cerrar" data-no aria-label="Cerrar">×</button>
      <h2 id="hoja-voz-t">¿Qué hacemos con tu voz?</h2><p class="sub">Lo que digas se escribe solo. El audio se queda, o no, como tú quieras. Lo puedes cambiar en cada respuesta.</p>
      ${opcionesModo(E.modo)}<p class="nota-entrar" style="text-align:left">En lo íntimo, tu voz siempre empieza solo para ti. Borrar un audio lo borra de verdad. La IA que escribe lo que dices no se queda con tu voz.</p></div>`;
    const fin = (v) => { document.removeEventListener('keydown', tecla, true); velo.remove(); antes?.focus?.(); res(v); };
    const tecla = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fin(null); } };
    velo.onclick = (e) => { const b = e.target.closest('[data-voz-modo]'); if (b) { e.stopPropagation(); ponerModo(b.dataset.vozModo); fin(b.dataset.vozModo); } else if (e.target === velo || e.target.closest('[data-no]')) fin(null); };
    document.addEventListener('keydown', tecla, true); document.body.appendChild(velo); (velo.querySelector('[data-voz-modo].on') || velo.querySelector('[data-voz-modo]')).focus();
  });
}
// Con qué empieza un audio nuevo. La primera vez se pregunta
export async function modoPara(campo) {
  if (E.demo) return 'no';
  const m = E.modo || await elegirModo();
  return m === 'compartir' && intima(campo) ? 'mia' : m;
}

/* ── guardar ──────────────────────────────────────────────────────────────── */
let serie = 0;
export function guardarAudio(campo, blob, segundos, vista) {
  const v = { id: 'local' + (++serie), campo, segundos: Math.max(1, Math.round(segundos)), vista, blob, url: URL.createObjectURL(blob), estado: 'sube' };
  E.lista.push(v); repintar(campo); return subir(v);
}
async function subir(v) {
  v.estado = 'sube'; repintar(v.campo);
  try {
    const r = await pedir('POST', `/api/voces?campo=${encodeURIComponent(v.campo)}&vista=${v.vista}&segundos=${v.segundos}`, null, v.blob, (v.blob.type || 'audio/webm').split(';')[0]);
    if (v.borrada) { pedir('DELETE', `/api/voces/${r.voz.id}`).catch(() => {}); return; }
    const pedida = v.vista; Object.assign(v, r.voz, { vista: pedida, estado: null, blob: null });
    if (pedida !== r.voz.vista) pedir('POST', `/api/voces/${v.id}`, { vista: pedida }).catch(() => {}); // la cambió mientras subía
  } catch (e) { v.estado = 'fallo'; v.error = e.message; }
  repintar(v.campo);
}
window.addEventListener('beforeunload', (e) => { if (E.lista.some((v) => v.estado === 'sube')) e.preventDefault(); });

/* ── pintar ───────────────────────────────────────────────────────────────── */
const boton = (id, s) => `<button type="button" class="voz-oir" data-oir="${esc(id)}" data-s="${s}" aria-label="Escuchar, ${reloj(s)}"><i aria-hidden="true"></i><span class="voz-pista"><b></b></span><em>${reloj(s)}</em></button>`;
export const oir = (lista, titulo = '') => (lista?.length ? `<div class="voz-otra">${titulo ? `<small>${esc(titulo)}</small>` : ''}${lista.map((v) => boton(v.id, v.segundos)).join('')}</div>` : '');
function pintar(z) {
  const campo = z.dataset.voces, l = E.lista.filter((v) => v.campo === campo), solo = 'soloLista' in z.dataset;
  z.innerHTML = l.map((v) => `<div class="voz-fila" data-voz="${esc(v.id)}">${boton(v.id, v.segundos)}
      <div class="voz-quien" role="group" aria-label="Quién oye este audio">${['compartir', 'mia'].map((k) => `<button type="button" data-vista="${k}" class="${v.vista === k ? 'on' : ''}" aria-pressed="${v.vista === k}">${MODOS[k].i} ${k === 'mia' ? 'Solo yo' : MODOS[k].n}</button>`).join('')}</div>
      <button type="button" class="voz-borrar" data-voz-borrar>Borrar</button>
      ${v.estado === 'sube' ? '<small class="voz-nota">Guardando tu voz…</small>' : v.estado === 'fallo' ? `<small class="voz-nota mal">${esc(v.error)} <button type="button" class="enlace" data-voz-otra>Reintentar</button></small>` : ''}</div>`).join('')
    + (!solo && !E.demo && E.modo ? `<button type="button" class="voz-pref" data-voz-pref>Cuando dictas aquí, ${intima(campo) && E.modo === 'compartir' ? 'tu voz se guarda solo para ti' : E.modo === 'no' ? MODOS.no.corto : 'tu voz ' + MODOS[E.modo].corto}. <u>Cambiar</u></button>` : '');
}
export function repintar(campo) { document.querySelectorAll(campo ? `[data-voces="${campo}"]` : '[data-voces]').forEach(pintar); document.querySelectorAll('[data-voz-ajuste]').forEach((z) => { z.innerHTML = opcionesModo(E.modo); }); pintarSon(); }
new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { if (n.matches('[data-voces]:empty')) pintar(n); n.querySelectorAll?.('[data-voces]:empty').forEach(pintar); if (n.matches('[data-voz-ajuste]:empty')) n.innerHTML = opcionesModo(E.modo); n.querySelectorAll?.('[data-voz-ajuste]:empty').forEach((z) => { z.innerHTML = opcionesModo(E.modo); }); } }).observe(document.documentElement, { childList: true, subtree: true });

/* ── sonar ────────────────────────────────────────────────────────────────── */
const son = new Audio(); let suena = null; son.preload = 'none';
export function callarVoz() { if (!suena) return; suena = null; son.pause(); son.removeAttribute('src'); son.load(); pintarSon(); }
function pintarSon() {
  document.querySelectorAll('[data-oir]').forEach((b) => {
    const on = b.dataset.oir === suena, s = Number(b.dataset.s) || 1, va = on ? son.currentTime : 0;
    b.classList.toggle('on', on && !son.paused); b.style.setProperty('--va', Math.min(1, va / s)); b.querySelector('em').textContent = reloj(on && va ? va : s);
  });
}
function tocarVoz(id) {
  if (suena === id) { if (son.paused) son.play().catch(() => {}); else son.pause(); return; }
  const v = E.lista.find((x) => x.id === id); suena = id; son.src = v?.url || `/api/voces/${id}`;
  son.play().catch((e) => { if (e.name === 'AbortError' || suena !== id) return; suena = null; pintarSon(); avisar('Ese audio ya no está disponible.'); });
  pintarSon();
}
for (const ev of ['play', 'pause', 'timeupdate']) son.addEventListener(ev, () => { if (suena && !document.querySelector(`[data-oir="${suena}"]`)) callarVoz(); else pintarSon(); });
son.addEventListener('ended', () => { suena = null; pintarSon(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) son.pause(); });

document.addEventListener('click', async (e) => {
  const q = (s) => e.target.closest?.(s);
  const o = q('[data-oir]'); if (o) { tocarVoz(o.dataset.oir); return; }
  if (q('[data-voz-pref]')) { elegirModo(); return; }
  const aj = q('[data-voz-ajuste] [data-voz-modo]'); if (aj) { ponerModo(aj.dataset.vozModo); avisar('Listo. Así empieza cada audio nuevo.'); return; }
  const fila = q('[data-voz]'), v = fila && E.lista.find((x) => x.id === fila.dataset.voz); if (!v) return;
  if (q('[data-voz-otra]')) { subir(v); return; }
  const b = q('[data-vista]');
  if (b && b.dataset.vista !== v.vista) {
    const antes = v.vista; v.vista = b.dataset.vista; repintar(v.campo);
    if (!v.blob) try { await pedir('POST', `/api/voces/${v.id}`, { vista: v.vista }); } catch (err) { v.vista = antes; repintar(v.campo); avisar(err.message); return; }
    avisar(v.vista === 'compartir' ? `La oye quien ya pueda leer esta respuesta${intima(v.campo) ? ', solo si le compartes «Intimidad»' : ''}${E.mando ? ' y a quien tú le enciendas tu voz' : ''}.` : 'Solo tú la oyes.');
    return;
  }
  const x = q('[data-voz-borrar]'); if (!x) return;
  if (x.dataset.seguro !== '1') { x.dataset.seguro = '1'; x.textContent = '¿Borrar?'; setTimeout(() => { if (x.isConnected) { x.dataset.seguro = ''; x.textContent = 'Borrar'; } }, 3500); return; }
  if (suena === v.id) callarVoz();
  try { v.borrada = true; if (!v.blob) await pedir('DELETE', `/api/voces/${v.id}`); if (v.url) URL.revokeObjectURL(v.url); E.lista = E.lista.filter((y) => y !== v); repintar(v.campo); avisar('Audio borrado. Tu texto se queda.'); }
  catch (err) { v.borrada = false; avisar(err.message); }
});
export async function borrarTodas() { await pedir('DELETE', '/api/voces'); callarVoz(); E.lista = []; repintar(); }
// RLR
