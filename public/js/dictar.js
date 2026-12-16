/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · Dictar y pulir — RLR · Ricardo López Reyero
   🎤 Dictar: la persona habla y su texto aparece mientras habla. Al terminar se
   limpia solo (puntuación, acentos, muletillas, tropiezos y autocorrecciones) y
   siempre se puede regresar a como lo dijo.
   🖌️ Pulir: reacomoda el texto completo, a mano, con antes y después.
   Cómo: un solo micrófono, dos destinos. Una copia va en vivo al servidor, que
   devuelve el texto (src/dictado.js); la otra la graba este navegador, para
   quien quiera que su voz se quede (voces.js). Si la conexión en vivo no se
   puede, se sigue grabando y se escribe todo al final; y si tampoco, se usa el
   dictado propio del navegador. Nada de lo que ya estaba escrito se toca.
   ───────────────────────────────────────────────────────────────────────────── */
import { grabadora, MICROFONO } from './subir.js';
import { modoPara, guardarAudio } from './voces.js';

export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

const SR = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
const MIC = typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && !!window.MediaRecorder;
export const puedeDictar = () => MIC || !!SR;
const TOPE_S = 600, SILENCIO_S = 60, TASA = 128000;

const reloj = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`;
const pegar = (a, b) => [a, b].map((x) => String(x || '').trim()).filter(Boolean).join(' ');
// Lo nuevo va después de lo que ya había, sin tocarlo
const unir = (base, dicho) => (!base || !dicho ? base || dicho : /\n$/.test(base) ? base + dicho : base.trimEnd() + (/\n/.test(dicho) ? '\n\n' : ' ') + dicho);
const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));

let A = null; // el dictado que está sonando: uno a la vez en toda la página
export const dictandoAhora = () => !!A;
export const pararDictado = () => A?.parar();
if (typeof document !== 'undefined') {
  // la pantalla cambió, o la página dejó de verse: el micrófono se apaga
  document.addEventListener('dictar:parar', () => A?.parar(), true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) A?.parar(); });
  window.addEventListener('pagehide', () => A?.parar());
}

// Pone una barra (🎤 Dictar · 🖌️ Pulir) debajo de un cuadro de texto.
// pulir, contexto (la pregunta), api, avisar, alCambiar(texto)
// leer(): el texto vigente cuando el cuadro se vuelve a pintar (si no, se lee del cuadro)
// campo: la respuesta del cuestionario a la que se le guarda la voz · alAudio(blob, segundos): quien quiera el audio para otra cosa
// alEstado(true|false): se prendió o se apagó el micrófono · compacto: solo el micrófono
export function dictable(textarea, { pulir = true, contexto = '', api, avisar = () => {}, alCambiar = () => {}, leer = null, campo = null, alAudio = null, alEstado = () => {}, compacto = false } = {}) {
  if (!textarea || textarea.dataset.dictable) return;
  textarea.dataset.dictable = '1';
  const barra = document.createElement('div');
  barra.className = 'dictar-barra' + (compacto ? ' compacta' : '');
  barra.innerHTML = `<button type="button" class="dictar-btn dictar-mic" data-d="mic" aria-label="Dictar" title="Habla y se escribe solo"><i class="dictar-nivel" aria-hidden="true"></i>🎤 <span>Dictar</span></button>${pulir && !compacto ? `<button type="button" class="dictar-btn" data-d="pulir">🖌️ <span>Pulir</span></button>` : ''}<button type="button" class="dictar-btn dictar-atras" data-d="atras" hidden></button><span class="dictar-estado" aria-live="polite"></span>`;
  textarea.insertAdjacentElement('afterend', barra);
  const estado = barra.querySelector('.dictar-estado'), mic = barra.querySelector('[data-d="mic"]'), rotulo = mic.querySelector('span'), atras = barra.querySelector('[data-d="atras"]');
  const actual = () => (leer ? leer() ?? '' : textarea.value);
  const tope = textarea.maxLength > 0 ? textarea.maxLength : 12000;
  const poner = (v) => { v = v.slice(0, tope); if (textarea.isConnected) { textarea.value = v; textarea.scrollTop = textarea.scrollHeight; } alCambiar(v); return v; };
  let abriendo = false;

  // Volver a como se dijo, o a la versión limpia
  let dos = null;
  const sinAtras = () => { dos = null; atras.hidden = true; };
  const pintarAtras = () => { atras.hidden = !dos; if (dos) atras.textContent = dos.limpio ? '↩︎ Como lo dije' : '✨ Ya ordenado'; };
  atras.onclick = () => { if (!dos || actual() !== (dos.limpio ? dos.b : dos.a)) { sinAtras(); return; } dos.limpio = !dos.limpio; poner(dos.limpio ? dos.b : dos.a); pintarAtras(); estado.textContent = ''; };
  textarea.addEventListener('input', (e) => { if (dos && e.isTrusted) sinAtras(); });

  mic.onclick = async () => {
    if (A?.mio === barra) { A.parar(); return; }
    if (abriendo) return;
    if (!puedeDictar()) { avisar('Este navegador no deja usar el micrófono. Ábrelo en Chrome o Safari.'); return; }
    abriendo = true;
    try {
      await A?.parar();
      const modo = campo ? await modoPara(campo) : 'no';
      if (!modo || !barra.isConnected) return; // cerró la hoja sin elegir
      sinAtras(); await empezar(modo);
    } finally { abriendo = false; }
  };

  async function empezar(modo) {
    const S = { modo, base: actual(), fijo: '', interino: '', cola: [], vivo: false, fallo: null, partes: [], t0: Date.now(), oyo: Date.now() };
    S.puesto = S.base;
    const avanzar = () => { S.oyo = Date.now(); const v = unir(S.base, pegar(S.fijo, S.interino)); if (actual() !== S.puesto) return; S.puesto = poner(v); if (v.length >= tope && A === S) { avisar('Ya no cabe más texto aquí.'); S.parar(); } };
    S.mio = barra; S.parar = () => (S.parando ||= terminar(S));
    A = S;
    mic.classList.add('on'); rotulo.textContent = 'Detener'; mic.setAttribute('aria-label', 'Detener el dictado'); estado.textContent = 'Abriendo el micrófono…';

    if (!MIC) { conNavegador(S, avanzar); prender(S); return; }
    let ctx = null;
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.(); } catch { /* sin motor de audio: se escribe al final */ }
    S.ctx = ctx;
    try { S.mic = await navigator.mediaDevices.getUserMedia({ audio: MICROFONO }).catch((e) => { if (e.name === 'NotAllowedError') throw e; return navigator.mediaDevices.getUserMedia({ audio: true }); }); }
    catch (e) { avisar(e.name === 'NotAllowedError' ? 'Sin permiso para el micrófono. Actívalo en el candado de la barra del navegador.' : 'No encontré un micrófono.'); S.nada = true; S.parar(); return; }
    if (S.parando) { S.mic.getTracks().forEach((t) => t.stop()); return; }
    S.t0 = S.oyo = Date.now();
    S.mic.getAudioTracks()[0].addEventListener('ended', () => S.parar()); // se desconectó o entró una llamada
    const rec = S.rec = grabadora(S.mic, 'audio', TASA); rec.ondataavailable = (e) => e.data.size && S.partes.push(e.data); rec.start(1000);
    prender(S);
    try {
      if (!ctx?.audioWorklet) throw new Error('sin worklet');
      conectar(S, avanzar);
      await ctx.audioWorklet.addModule('/js/dictar-pcm.js');
      if (S.parando) return;
      const nodo = S.nodo = new AudioWorkletNode(ctx, 'cupido-oido', { numberOfOutputs: 0 });
      nodo.port.onmessage = ({ data }) => {
        mic.style.setProperty('--nivel', Math.min(1, data.nivel * 7).toFixed(2));
        if (S.vivo) S.ws.send(data.pcm); else if (!S.fallo && S.cola.length < 300) S.cola.push(data.pcm); // lo dicho mientras conecta no se pierde
      };
      S.fuente = ctx.createMediaStreamSource(S.mic); S.fuente.connect(nodo);
    } catch (e) { alFinal(S); }
  }
  function prender(S) {
    textarea.classList.add('dictando'); textarea.readOnly = true; alEstado(true);
    if (!S.fallo) estado.textContent = 'Te escucho. Habla como hablas.';
    S.reloj = setInterval(() => {
      const s = (Date.now() - S.t0) / 1000; rotulo.textContent = compacto ? reloj(s) : `Detener · ${reloj(s)}`;
      if (!textarea.isConnected) S.parar();
      else if (s >= TOPE_S) { avisar('Van diez minutos. Guardo esto; si quieres, sigue con otro.'); S.parar(); }
      else if (!S.fallo && (Date.now() - S.oyo) / 1000 > SILENCIO_S) { avisar('Dejé de escuchar porque ya no oí nada.'); S.parar(); }
    }, 500);
  }
  function alFinal(S) { if (S.fallo) return; S.fallo = 'fuera'; S.vivo = false; S.cola = []; if (!S.parando) estado.textContent = 'Te estoy grabando. Lo escribo en cuanto termines.'; }

  function conectar(S, avanzar) {
    S.final = new Promise((ok) => { S.yaFinal = ok; });
    const ws = S.ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/dictar/vivo`);
    const tarda = setTimeout(() => { if (!S.vivo && !S.parando) { alFinal(S); try { ws.close(); } catch {} } }, 8000);
    ws.onmessage = (e) => {
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m.t === 'listo') { clearTimeout(tarda); if (S.fallo) return; for (const p of S.cola) ws.send(p); S.cola = []; S.vivo = true; S.yaListo?.(); }
      else if (m.t === 'texto') { if (m.f) { S.fijo = pegar(S.fijo, m.x); S.interino = ''; } else S.interino = m.x; if (m.x) avanzar(); if (m.u) S.yaFinal(); }
      else if (m.t === 'limite') {
        S.vivo = false; S.yaFinal();
        if (S.parando) return;
        if (!S.fijo && !S.interino && SR) { soltar(S); S.rec = null; S.partes = []; S.fallo = 'limite'; conNavegador(S, avanzar); } // sigue con el dictado del navegador, sin guardar la voz
        else { const algo = S.fijo || S.interino; S.fallo = 'limite'; S.nada = !algo; avisar(algo ? 'Por hoy se acabó el dictado. Lo que dijiste ya está escrito.' : 'Por hoy se acabó el dictado. Mañana vuelve; mientras, puedes escribir.'); S.parar(); }
      }
      else if (m.t === 'fuera') { alFinal(S); S.yaFinal(); }
    };
    ws.onclose = ws.onerror = () => { clearTimeout(tarda); if (!S.parando && S.fallo !== 'limite') alFinal(S); S.vivo = false; S.yaFinal(); S.yaListo?.(); };
  }
  // El dictado propio del navegador: el último recurso. No graba
  function conNavegador(S, avanzar) {
    const r = S.sr = new SR(); r.lang = 'es-MX'; r.continuous = true; r.interimResults = true;
    r.onresult = (e) => { S.interino = ''; for (let i = e.resultIndex; i < e.results.length; i++) { const t = e.results[i][0].transcript; if (e.results[i].isFinal) S.fijo = pegar(S.fijo, t); else S.interino = pegar(S.interino, t); } avanzar(); };
    r.onerror = (e) => { if (e.error === 'not-allowed') avisar('Sin permiso para el micrófono. Actívalo en el candado de la barra del navegador.'); if (e.error !== 'no-speech' && e.error !== 'aborted') S.parar(); };
    r.onend = () => { if (!S.parando) try { r.start(); } catch { S.parar(); } }; // Chrome corta solo cada minuto
    try { r.start(); estado.textContent = 'Te escucho. Habla como hablas.'; } catch { S.parar(); }
  }
  function soltar(S) {
    try { S.fuente?.disconnect(); S.nodo?.disconnect(); if (S.nodo) S.nodo.port.onmessage = null; } catch {}
    S.mic?.getTracks().forEach((t) => t.stop()); if (S.ctx && S.ctx.state !== 'closed') S.ctx.close().catch(() => {});
  }

  async function terminar(S) {
    // 1 · el micrófono se apaga en este momento; lo escrito hasta aquí ya está guardado
    clearInterval(S.reloj); const segundos = (Date.now() - S.t0) / 1000;
    if (A === S) A = null;
    mic.classList.remove('on'); rotulo.textContent = 'Dictar'; mic.setAttribute('aria-label', 'Dictar'); mic.style.removeProperty('--nivel');
    textarea.classList.remove('dictando'); textarea.readOnly = false; alEstado(false);
    try { S.sr?.stop(); } catch {}
    const grabado = S.rec && S.rec.state !== 'inactive' ? new Promise((ok) => { S.rec.onstop = ok; S.rec.stop(); }) : null;
    if (grabado) await Promise.race([grabado, espera(1500)]);
    soltar(S);
    if (S.nada) { estado.textContent = ''; S.ws?.close(); return; }
    mic.disabled = true; estado.textContent = 'Terminando de escribir…';
    const audio = S.partes.length ? new Blob(S.partes, { type: S.rec?.mimeType || S.partes[0].type || 'audio/webm' }) : null;
    try {
      // 2 · las últimas palabras
      if (S.ws && !S.fallo) {
        if (!S.vivo && S.cola.length) await Promise.race([new Promise((ok) => { S.yaListo = ok; }), espera(4000)]); // dijo algo corto antes de que conectara
        if (S.vivo) { try { S.ws.send('{"type":"Finalize"}'); } catch {} await Promise.race([S.final, espera(3000)]); try { S.ws.send('{"type":"CloseStream"}'); } catch {} }
        else if (!S.fijo) S.fallo = 'fuera';
      }
      try { S.ws?.close(); } catch {}
      if (S.sr) await espera(400);
      let dicho = pegar(S.fijo, S.interino);
      if (S.fallo === 'fuera' && audio) dicho = await deCorrido(audio, segundos) || dicho;
      if (!dicho) { estado.textContent = 'No alcancé a oír nada. ¿Otra vez?'; return; }
      const crudo = unir(S.base, dicho).slice(0, tope);
      if (actual() === S.puesto) { poner(crudo); S.puesto = crudo; }
      // 3 · la voz, si se queda
      if (audio && segundos >= 1) { if (campo && S.modo !== 'no') guardarAudio(campo, audio, segundos, S.modo); else alAudio?.(audio, segundos); }
      // 4 · la limpiada. Si mientras tanto la persona cambió algo, gana la persona
      estado.textContent = 'Dándole una limpiada…';
      const limpio = await limpiar(dicho, S.base);
      const final = unir(S.base, limpio).slice(0, tope);
      if (limpio && final !== crudo && actual() === crudo) { poner(final); dos = { a: crudo, b: final, limpio: true }; pintarAtras(); estado.textContent = 'Listo, ya está ordenado.'; } else estado.textContent = 'Listo.';
    } catch (e) {
      estado.textContent = '';
      if (S.fallo === 'fuera' && audio && e.deCorrido) { // no se pudo escribir: el audio sigue aquí, se puede volver a intentar
        const b = document.createElement('button'); b.type = 'button'; b.className = 'enlace'; b.textContent = 'Reintentar';
        estado.append(e.message + ' ', b); b.onclick = async () => { b.disabled = true; try { const t = await deCorrido(audio, segundos); const l = t && await limpiar(t, actual()); if (l) poner(unir(actual(), l)); estado.textContent = l ? 'Listo.' : 'No alcancé a oír nada.'; } catch (er) { b.disabled = false; avisar(er.message); } };
        if (campo && S.modo !== 'no' && segundos >= 1) guardarAudio(campo, audio, segundos, S.modo);
      } else avisar(e.message || 'El dictado se interrumpió. Lo que alcanzó a escribirse se queda.');
    } finally { mic.disabled = false; }
  }
  const pedir = async (ruta, op) => { const r = await fetch(ruta, { method: 'POST', ...op }), j = await r.json().catch(() => null); if (!r.ok) throw new Error(j?.error || 'Sin conexión. Intenta de nuevo.'); return j; };
  const deCorrido = async (audio, s) => { try { return (await pedir(`/api/dictar?segundos=${Math.round(s)}`, { headers: { 'content-type': (audio.type || 'audio/webm').split(';')[0] }, body: audio })).texto; } catch (e) { e.deCorrido = true; if (e.name === 'TypeError') e.message = 'No hay conexión.'; throw e; } };
  // Si la limpiada falla, se queda lo dicho: nunca se pierde el texto
  const limpiar = async (texto, base) => { try { return (await pedir('/api/pulir', { headers: { 'content-type': 'application/json' }, body: JSON.stringify({ texto, modo: 'dictado', previo: /[\p{L}\p{N},]\s*$/u.test(base || '') ? base.trim().slice(-80) : '' }) })).texto; } catch { return texto; } };

  if (pulir && !compacto) {
    const b = barra.querySelector('[data-d="pulir"]');
    b.onclick = async () => {
      await A?.parar();
      const texto = textarea.value.trim();
      if (texto.length < 40) { avisar('Escribe o dicta un poco más y luego lo pulimos.'); return; }
      b.disabled = true; estado.textContent = 'Reacomodando con cuidado…';
      try {
        const r = await api('/api/pulir', { texto, contexto });
        estado.textContent = '';
        if (!r.texto || r.texto.trim() === texto) { avisar('Ya estaba claro. No cambié nada.'); b.disabled = false; return; }
        const caja = document.createElement('div'); caja.className = 'pulido';
        caja.innerHTML = `<div class="pulido-t">🖌️ Así quedaría, con tus mismas palabras:</div><div class="pulido-txt"></div><div class="pulido-acc"><button type="button" class="boton boton-chico" data-ok>Usar este texto</button><button type="button" class="boton boton-fantasma boton-chico" data-no>Dejar el mío</button></div>`;
        caja.querySelector('.pulido-txt').textContent = r.texto.trim();
        barra.insertAdjacentElement('afterend', caja);
        caja.querySelector('[data-ok]').onclick = () => { sinAtras(); textarea.value = r.texto.trim(); textarea.dispatchEvent(new Event('input', { bubbles: true })); alCambiar(textarea.value); caja.remove(); b.disabled = false; avisar('Listo. Sigue siendo tuyo, solo más claro.'); };
        caja.querySelector('[data-no]').onclick = () => { caja.remove(); b.disabled = false; };
      } catch (e) { estado.textContent = ''; b.disabled = false; avisar(e.message || 'No se pudo pulir ahora.'); }
    };
  }
  return { parar: () => (A?.mio === barra ? A.parar() : null), activo: () => A?.mio === barra, alternar: () => mic.click(), barra };
}

// Todo lo que se escribe en una página, también lo que aparece después. Se salta lo marcado con data-sin-dictar
export function dictarTodo(raiz, { avisar, api } = {}) {
  const de = (el) => (el.closest('label')?.querySelector('span, small')?.textContent || (el.id && document.querySelector(`label[for="${el.id}"]`)?.textContent) || el.placeholder || '').trim().slice(0, 160);
  const poner = (n) => { for (const el of [...(n.matches?.('textarea, input[data-dictar]') ? [n] : []), ...n.querySelectorAll('textarea, input[data-dictar]')]) if (!el.dataset.dictable && !('sinDictar' in el.dataset)) dictable(el, { pulir: false, compacto: el.tagName === 'INPUT' || el.rows <= 3, contexto: de(el), api, avisar, alCambiar: () => el.dispatchEvent(new Event('input', { bubbles: true })) }); };
  if (!puedeDictar()) return;
  poner(raiz);
  new MutationObserver((ms) => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) poner(n); }).observe(raiz, { childList: true, subtree: true });
}
// RLR
