/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · Los detallitos del embudo — RLR · Ricardo López Reyero
   Lo que comparten las páginas de una persona (/fernanda, /ricardo) para que más gente
   que llega por un anuncio termine sus 43 preguntas. Todo es honesto: nada de contadores
   inventados ni urgencias falsas (16 dic 2026).
   · sugerencia(): un correo mal escrito («gmail.con») es una persona perdida: el enlace nunca le llega
   · buzon(): después de pedir el enlace, un botón que abre su correo, sin ir a buscarlo
   · arranque(): el correo se escribe arriba, en la portada, y sigue el mismo camino de siempre
   ───────────────────────────────────────────────────────────────────────────── */
export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

// los dominios que más se usan en México, y los errores de dedo que más se repiten
const DOMINIOS = ['gmail.com', 'hotmail.com', 'outlook.com', 'yahoo.com', 'yahoo.com.mx', 'icloud.com', 'live.com', 'live.com.mx', 'hotmail.es', 'outlook.es', 'me.com', 'prodigy.net.mx', 'protonmail.com', 'proton.me'];
const ARREGLOS = {
  'gmial.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.cm': 'gmail.com',
  'gmail.om': 'gmail.com', 'gnail.com': 'gmail.com', 'gmaill.com': 'gmail.com', 'gmail.com.mx': 'gmail.com', 'gmail.es': 'gmail.com', 'gmal.com': 'gmail.com',
  'hotmial.com': 'hotmail.com', 'hotmal.com': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'hotmai.com': 'hotmail.com', 'hotmil.com': 'hotmail.com', 'homail.com': 'hotmail.com',
  'outlok.com': 'outlook.com', 'outlook.con': 'outlook.com', 'outllok.com': 'outlook.com', 'yahoo.con': 'yahoo.com', 'yaho.com': 'yahoo.com', 'yahoo.com.mz': 'yahoo.com.mx', 'yahoo.mx': 'yahoo.com.mx',
  'icloud.con': 'icloud.com', 'iclod.com': 'icloud.com', 'icoud.com': 'icloud.com',
};
// distancia de edición (cuántas letras cambian de una palabra a otra), para los errores que no están en la lista
function distancia(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}
// el correo corregido, o null si se ve bien (o si no hay cómo saberlo)
export function sugerencia(correo) {
  const c = String(correo || '').trim().toLowerCase();
  const m = c.match(/^([^\s@]+)@([^\s@]+)$/); if (!m) return null;
  const [, usuario, dom] = m;
  if (DOMINIOS.includes(dom)) return null;
  if (ARREGLOS[dom]) return `${usuario}@${ARREGLOS[dom]}`;
  let mejor = null, min = 3;
  for (const d of DOMINIOS) { const x = distancia(dom, d); if (x < min) { min = x; mejor = d; } }
  return mejor && min <= 2 ? `${usuario}@${mejor}` : null;
}
// debajo del campo: «¿Quisiste decir …?» con un botón para corregirlo de un toque
export function vigilarCorreo(input, caja, alCorregir = () => {}) {
  const pinta = () => {
    const s = sugerencia(input.value);
    if (!s) { caja.hidden = true; caja.innerHTML = ''; return; }
    caja.hidden = false;
    caja.innerHTML = `¿Quisiste decir <b></b>? <button type="button" class="emb-corrige">Sí, corregir</button>`;
    caja.querySelector('b').textContent = s;
    caja.querySelector('button').onclick = () => { input.value = s; caja.hidden = true; alCorregir(s); input.focus(); };
  };
  input.addEventListener('blur', pinta);
  input.addEventListener('input', () => { if (!caja.hidden) pinta(); });
  return pinta;
}

// el buzón de cada dominio, para abrirlo con un toque (en el celular abre la app si la tiene)
const BUZONES = [
  [/^(gmail|googlemail)\.com$/, 'Gmail', 'https://mail.google.com/mail/u/0/#search/Cupido'],
  [/^(hotmail|outlook|live|msn)\./, 'Outlook', 'https://outlook.live.com/mail/0/'],
  [/^yahoo\./, 'Yahoo', 'https://mail.yahoo.com/'],
  [/^(icloud|me|mac)\.com$/, 'iCloud', 'https://www.icloud.com/mail'],
  [/^(proton\.me|protonmail\.com)$/, 'Proton', 'https://mail.proton.me/'],
];
export function buzon(correo) {
  const dom = String(correo || '').split('@')[1]?.toLowerCase() || '';
  const b = BUZONES.find(([re]) => re.test(dom));
  return b ? { nombre: b[1], url: b[2] } : null;
}
export const botonBuzon = (correo) => {
  const b = buzon(correo);
  return b ? `<p style="margin:16px 0 4px"><a class="boton" href="${b.url}" target="_blank" rel="noopener">Abrir ${b.nombre} →</a></p>` : '';
};

// el correo escrito en la portada pasa al formulario de abajo y sigue el mismo camino (casillas, enlace y código)
export function arranque({ forma, entrada, nota, correo, formulario }) {
  vigilarCorreo(entrada, nota, (s) => { correo.value = s; });
  entrada.addEventListener('input', () => { correo.value = entrada.value; });
  correo.addEventListener('input', () => { entrada.value = correo.value; });
  forma.addEventListener('submit', (e) => {
    e.preventDefault();
    correo.value = entrada.value.trim();
    formulario.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
    formulario.requestSubmit();
  });
}
// RLR

/* ── La medición (16 dic 2026): cuántos llegan a cada paso, por página y por anuncio ──
   Un número más por día y nada más: sin correo, sin IP, sin galletas nuevas. Una vez por pestaña
   cada paso, para que recargar no infle nada. El tablero está en /admin#paginas. */
export function medir(pagina, paso) {
  try {
    if (navigator.webdriver) return; // los robots de prueba no cuentan
    const k = `cupido.medi.${pagina}.${paso}`;
    if (sessionStorage.getItem(k)) return;
    sessionStorage.setItem(k, '1');
    const anuncio = document.cookie.match(/(?:^|;\s*)cupido_anu=([a-z0-9-]{2,60})/)?.[1] || '';
    const cuerpo = JSON.stringify({ pagina, paso, anuncio });
    if (!(navigator.sendBeacon && navigator.sendBeacon('/api/embudo', new Blob([cuerpo], { type: 'application/json' })))) fetch('/api/embudo', { method: 'POST', body: cuerpo, keepalive: true, headers: { 'content-type': 'application/json' } }).catch(() => {});
  } catch { /* medir nunca estorba */ }
}
// visita al cargar, «llegó al formulario» cuando lo ve, «escribió» al primer dedazo en cualquiera de los dos campos
export function medirPagina(pagina, { formulario, campos = [] }) {
  medir(pagina, 'visita');
  if (formulario && 'IntersectionObserver' in window) {
    const o = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { medir(pagina, 'bajo'); o.disconnect(); } }, { threshold: 0.35 });
    o.observe(formulario);
  }
  for (const c of campos) c?.addEventListener('input', () => medir(pagina, 'escribio'), { once: true });
}
// RLR
