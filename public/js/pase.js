/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · La presentación a pantalla completa — RLR · Ricardo López Reyero
   Las fotos y los videos, uno tras otro, en 16:9. Se maneja con las flechas, la barra
   espaciadora, un toque o deslizando. La usa quien arma su álbum y quien lo recibe.
   ───────────────────────────────────────────────────────────────────────────── */
import { estilo } from '/js/encuadre.js';
import { esc } from '/js/ui.js';
export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;
const SEGUNDOS = 5;

// Una pieza dentro de su cuadro 16:9. El video no se recorta: se enseña por la ventana que se escogió
export const lamina = (x, conVideo = true) => {
  if (x.tipo === 'foto') return `<img src="${esc(x.url)}" alt="${esc(x.alt || 'Foto')}" draggable="false">`;
  const fondo = x.mini ? `<img class="lam-fondo" src="${esc(x.mini)}" alt="" aria-hidden="true">` : '';
  return conVideo ? `${fondo}<video playsinline preload="metadata" aria-label="${esc(x.alt || 'Video')}" src="${esc(x.url)}" style="${estilo(x.ancho, x.alto, x.marco)}"></video>` : `<img src="${esc(x.mini || '')}" alt="${esc(x.alt || 'Video')}">`;
};

export function presentar(piezas, desde = 0, { titulo = '' } = {}) {
  if (!piezas.length) return;
  let i = desde, corre = true, reloj = null, ini = 0, lleva = 0, sinVoz = false, video = null, quieto = null;
  const antes = document.activeElement, p = document.createElement('div');
  p.className = 'pase'; p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true'); p.setAttribute('aria-label', titulo || 'Presentación'); p.tabIndex = -1;
  p.innerHTML = `<div class="pase-rayas" aria-hidden="true">${piezas.map(() => '<i><b></b></i>').join('')}</div><div class="pase-escena"></div><p class="pase-gira" aria-hidden="true">📱 Gira tu teléfono para verlo en grande</p><p class="pase-texto" hidden></p>
    <div class="pase-barra"><button type="button" data-p="atras" aria-label="Anterior">‹</button><button type="button" data-p="pausa" aria-label="Pausa">❚❚</button><button type="button" data-p="sigue" aria-label="Siguiente">›</button><span class="pase-n"></span><button type="button" data-p="voz" aria-label="Quitar el sonido" hidden>🔊</button><button type="button" data-p="texto" aria-pressed="false">Descripción</button><button type="button" data-p="cerrar">Cerrar ✕</button></div>`;
  const q = (s) => p.querySelector(s), escena = q('.pase-escena'), rayas = [...p.querySelectorAll('.pase-rayas b')], bPausa = q('[data-p="pausa"]'), bVoz = q('[data-p="voz"]');
  const parar = () => { cancelAnimationFrame(reloj); if (video) { video.pause(); video.removeAttribute('src'); video.load(); video = null; } };
  const botonPausa = () => { bPausa.textContent = corre ? '❚❚' : '▶'; bPausa.setAttribute('aria-label', corre ? 'Pausa' : 'Seguir'); p.classList.toggle('en-pausa', !corre); };
  const paso = (t) => {
    if (!corre) return;
    if (video) { if (video.duration) rayas[i].style.width = `${100 * video.currentTime / video.duration}%`; }
    else { lleva += t - ini; ini = t; rayas[i].style.width = `${Math.min(100, lleva / (SEGUNDOS * 10))}%`; if (lleva >= SEGUNDOS * 1000) { if (i < piezas.length - 1) ir(i + 1); else { corre = false; botonPausa(); } return; } }
    reloj = requestAnimationFrame(paso);
  };
  const andar = () => { cancelAnimationFrame(reloj); ini = performance.now(); reloj = requestAnimationFrame(paso); };
  const tocar = () => { video.muted = sinVoz; video.play().catch(() => { if (video) { sinVoz = video.muted = true; pintarVoz(); video.play().catch(() => { corre = false; botonPausa(); }); } }); };
  const pintarVoz = () => { bVoz.textContent = sinVoz ? '🔇' : '🔊'; bVoz.setAttribute('aria-label', sinVoz ? 'Poner el sonido' : 'Quitar el sonido'); };
  function ir(n) {
    parar(); i = (n + piezas.length) % piezas.length; lleva = 0; const x = piezas[i];
    escena.innerHTML = `<div class="lam ${x.tipo} ${i % 2 ? 'b' : 'a'}">${lamina(x)}</div>`;
    rayas.forEach((r, k) => { r.style.width = k < i ? '100%' : '0'; });
    q('.pase-n').textContent = `${i + 1} de ${piezas.length}`; q('.pase-texto').textContent = x.detalle || x.alt || 'Sin descripción todavía.'; bVoz.hidden = x.tipo !== 'video';
    if (x.tipo === 'video') { video = escena.querySelector('video'); video.onended = () => { if (corre && i < piezas.length - 1) ir(i + 1); else { corre = false; botonPausa(); } }; if (corre) tocar(); }
    const s = piezas[i + 1]; if (s?.tipo === 'foto') new Image().src = s.url; // la que sigue, ya lista
    if (corre) andar();
  }
  const pausa = () => { corre = !corre; botonPausa(); if (corre) { if (!video && lleva >= SEGUNDOS * 1000) { ir(i === piezas.length - 1 ? 0 : i + 1); return; } if (video) tocar(); andar(); } else { cancelAnimationFrame(reloj); video?.pause(); } };
  const cerrar = () => { if (!p.isConnected) return; parar(); clearTimeout(quieto); document.removeEventListener('keydown', tecla, true); document.removeEventListener('fullscreenchange', salio); if (document.fullscreenElement === p) document.exitFullscreen().catch(() => {}); p.remove(); document.documentElement.classList.remove('con-pase'); antes?.focus?.({ preventScroll: true }); };
  let entro = false; const salio = () => { if (document.fullscreenElement === p) entro = true; else if (entro) cerrar(); };
  const tecla = (e) => {
    const f = { ArrowRight: () => ir(i + 1), ArrowLeft: () => ir(i - 1), Escape: cerrar, ' ': () => { if (e.target.tagName !== 'BUTTON') pausa(); else return true; } }[e.key];
    if (e.key === 'Tab') { const b = [...p.querySelectorAll('button:not([hidden])')], k = b.indexOf(document.activeElement); e.preventDefault(); b[(k + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus(); return; }
    if (f && !f()) { e.preventDefault(); e.stopPropagation(); } mover();
  };
  const mover = () => { p.classList.remove('quieta'); clearTimeout(quieto); quieto = setTimeout(() => { if (corre) p.classList.add('quieta'); }, 3000); };
  p.onclick = (e) => { const b = e.target.closest('[data-p]')?.dataset.p; mover();
    if (b === 'cerrar') cerrar(); else if (b === 'sigue') ir(i + 1); else if (b === 'atras') ir(i - 1); else if (b === 'pausa') pausa();
    else if (b === 'voz') { sinVoz = !sinVoz; if (video) video.muted = sinVoz; pintarVoz(); }
    else if (b === 'texto') { const t = q('.pase-texto'); t.hidden = !t.hidden; e.target.setAttribute('aria-pressed', String(!t.hidden)); }
    else if (e.target.closest('.pase-escena') && !deslizo) { const k = e.clientX / innerWidth; if (k < 0.3) ir(i - 1); else if (k > 0.7) ir(i + 1); else pausa(); } };
  let x0 = null, deslizo = false;
  p.onpointerdown = (e) => { x0 = e.clientX; deslizo = false; }; p.onpointerup = (e) => { const d = x0 == null ? 0 : e.clientX - x0; x0 = null; if (Math.abs(d) > 50 && !e.target.closest('button')) { deslizo = true; ir(i + (d < 0 ? 1 : -1)); setTimeout(() => { deslizo = false; }, 50); } };
  p.onpointermove = mover;
  document.body.appendChild(p); document.documentElement.classList.add('con-pase'); document.addEventListener('keydown', tecla, true); document.addEventListener('fullscreenchange', salio);
  p.requestFullscreen?.().catch(() => {}); p.focus({ preventScroll: true }); botonPausa(); mover(); ir(i);
  return { cerrar };
}
// RLR
