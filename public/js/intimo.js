/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · Lo íntimo, cerrado por defecto — RLR · Ricardo López Reyero
   Todo lo íntimo aparece borroso. Para verlo hay que mover un interruptor, y al salir
   se vuelve a cerrar: nunca se recuerda abierto. Así, quien entra ahí mientras comparte
   su pantalla no enseña nada (Ricardo, 15 dic 2026).
   Cerrado no es solo un borrón: lo que se ve es relleno. La respuesta de verdad no está
   en la página hasta que la persona la pide (en una lista, la opción marcada se adivina
   aunque esté borrosa).
   Se cierra solo: al cambiar de pestaña o de ventana, al volver atrás, al cambiar de
   sección y después de un minuto sin moverse.
   ───────────────────────────────────────────────────────────────────────────── */
export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

export const QUIETO = 60_000;
const RELLENO = ['Esto es tuyo y está cerrado', 'Aquí solo entra quien tú decides', 'Nadie lo ve mientras no lo abras', 'Guardado para ti'];

// Renglones de relleno, borrosos. No dicen nada de lo que hay ni de cuánto hay
export const relleno = (n = 2) => `<div class="velada" aria-hidden="true">${Array.from({ length: n }, (_, i) => `<p>${RELLENO[i % RELLENO.length]}</p>`).join('')}</div>`;

export const barra = (abierta, titulo, sub) => `<div class="boveda-barra"><span class="boveda-ico" aria-hidden="true">${abierta ? '🔓' : '🔐'}</span><div class="boveda-txt" aria-live="polite"><b>${titulo}</b><small>${sub}</small></div><button type="button" class="boveda-sw" role="switch" aria-checked="${abierta}" aria-label="Mostrar lo íntimo"><span class="t">Mostrar</span><i aria-hidden="true"></i></button></div>`;

// Cuándo se cierra solo. `cerrar(deInmediato)`: true si la página deja de verse. `ocupado()`: no interrumpir (por ejemplo, dictando)
export function vigilar(cerrar, ocupado = () => false) {
  let t = null;
  const mover = () => { clearTimeout(t); t = setTimeout(() => (ocupado() ? mover() : cerrar(false)), QUIETO); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) cerrar(true); });
  window.addEventListener('pagehide', () => cerrar(true));
  window.addEventListener('blur', () => { if (!ocupado()) cerrar(true); });
  for (const e of ['pointerdown', 'pointermove', 'keydown', 'input', 'scroll']) document.addEventListener(e, mover, { passive: true, capture: true });
  mover();
}

/* ── Zonas de lectura (el tablero): el contenido se guarda aquí y entra a la página solo al abrir ── */
const zonas = new Map();
let serie = 0, vigilando = false;
const CERRADA = ['Cerrado', 'Así aparece siempre que entras.'];
const ABIERTA = ['Abierto en tu pantalla', 'Se cierra solo cuando salgas de aquí.'];
function registrar(html, velado, linea) {
  if (!vigilando) { vigilando = true; vigilar(cerrarZonas); document.addEventListener('click', alTocar); }
  const id = 'z' + (++serie); zonas.set(id, { html, velado, linea }); return id;
}
// Una zona completa, con su interruptor. `velado`: lo que se ve cerrado
export function boveda(html, velado = relleno(3)) {
  return `<div class="boveda" data-zona="${registrar(html, velado, false)}">${barra(false, ...CERRADA)}<div class="boveda-in">${velado}</div></div>`;
}
// Una sola línea dentro de un texto
const linea = (z, abierta) => `${abierta ? `<span>${z.html}</span>` : `<span class="velada" aria-hidden="true">${z.velado}</span>`}<button type="button" class="secreto-b" aria-expanded="${abierta}">${abierta ? 'Ocultar' : '🔐 Mostrar'}</button>`;
export function secreto(html, velado = RELLENO[1]) {
  const id = registrar(html, velado, true);
  return `<span class="secreto" data-zona="${id}">${linea(zonas.get(id), false)}</span>`;
}
function pintarZona(el, abierta) {
  const z = zonas.get(el.dataset.zona); if (!z) return;
  el.classList.toggle('abierta', abierta);
  if (z.linea) { el.innerHTML = linea(z, abierta); return; }
  const b = document.createElement('div'); b.innerHTML = barra(abierta, ...(abierta ? ABIERTA : CERRADA));
  // el interruptor se queda (no pierde el foco); cambia lo demás
  el.querySelector('.boveda-ico').textContent = abierta ? '🔓' : '🔐';
  el.querySelector('.boveda-txt').innerHTML = b.querySelector('.boveda-txt').innerHTML;
  el.querySelector('.boveda-sw').setAttribute('aria-checked', String(abierta));
  el.querySelector('.boveda-in').innerHTML = abierta ? z.html : z.velado;
}
function alTocar(e) {
  const b = e.target.closest?.('.boveda-sw, .secreto-b'), el = b?.closest('[data-zona]'); if (!el) return;
  const abrir = !el.classList.contains('abierta');
  pintarZona(el, abrir);
  if (el.classList.contains('secreto')) el.querySelector('.secreto-b').focus();
}
export function cerrarZonas() {
  document.querySelectorAll('[data-zona].abierta').forEach((el) => pintarZona(el, false));
  for (const id of zonas.keys()) if (!document.querySelector(`[data-zona="${id}"]`)) zonas.delete(id); // las de pantallas que ya no están
}
// RLR
