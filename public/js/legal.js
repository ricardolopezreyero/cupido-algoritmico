/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · Las dos casillas del registro — RLR · Ricardo López Reyero
   Un solo lugar para: la versión vigente del Aviso de privacidad y de los
   Términos, el aviso simplificado y las dos casillas. Lo usan la entrada, la
   página de una persona, el modal del tablero y /aceptar. El servidor vuelve a
   comprobar todo (src/legal.js): aquí solo se pinta.
   Las casillas nacen vacías y nunca se marcan solas.
   ───────────────────────────────────────────────────────────────────────────── */
export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

// Si cambia el texto de /privacidad o de /terminos, cambia esta versión y se vuelve a sellar: npm run sellar
export const VERSION = '2026-12-16';

export const CASILLAS = `<div class="legal" data-legal>
  <label class="legal-si"><input type="checkbox" data-legal-si="terminos"><span>Tengo 18 años o más y acepto los <a href="/terminos" target="_blank" rel="noopener">Términos y condiciones</a>.</span></label>
  <label class="legal-si"><input type="checkbox" data-legal-si="privacidad"><span>Acepto el <a href="/privacidad" target="_blank" rel="noopener">Aviso de privacidad</a> y doy mi consentimiento expreso para que Cupido use mis respuestas para buscarme pareja, también las sensibles: intimidad, salud y fe.</span></label>
  <p class="legal-falta" data-legal-falta role="alert" hidden>Para seguir, marca las dos casillas.</p>
  <p class="legal-corto"><b>En corto:</b> no vendemos tus datos ni ponemos anuncios. Usamos tu correo, tus respuestas y lo que subas para tu cuenta y para buscarte pareja. Con datos anonimizados mejoramos el motor; puedes decir que no en tu tablero, y ahí mismo borras tu cuenta. Cupido no revisa antecedentes penales. Responsable: <!--RESPONSABLE-CORTO-->Consultores en Ingeniería Digital, S.C., Calle Pedro Camino 242-1, Col. Ampliación Los Ángeles, 27148, Torreón, Coahuila.<!--/RESPONSABLE-CORTO--></p>
</div>`;
const YA = `<p class="legal-ya">✓ En este dispositivo ya aceptaste los <a href="/terminos" target="_blank" rel="noopener">Términos</a> y el <a href="/privacidad" target="_blank" rel="noopener">Aviso de privacidad</a> con este correo.</p>`;

// Quien regresa no vuelve a marcar nada: este dispositivo recuerda la huella (no el correo) de quien ya aceptó esta versión.
// Es solo comodidad. Si la cuenta no tiene su aceptación guardada, el servidor la pide al entrar.
const LLAVE = 'cupido.legal';
const memoria = () => { try { const m = JSON.parse(localStorage.getItem(LLAVE) || '{}'); return m.v === VERSION && Array.isArray(m.h) ? m.h : []; } catch { return []; } };
async function huella(correo) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('legal·' + String(correo).trim().toLowerCase()));
  return [...new Uint8Array(h)].slice(0, 8).map((b) => b.toString(16).padStart(2, '0')).join('');
}

/* Pinta las casillas en `caja`. Con `campo` (el del correo) las cambia por un «ya aceptaste» cuando reconoce a quien regresa.
   `listo()` devuelve lo que se manda al servidor, o null si falta algo (y entonces lo señala). */
export function montarLegal(caja, campo = null) {
  caja.innerHTML = CASILLAS;
  const marcas = { terminos: false, privacidad: false };
  let ya = false;
  const enganchar = () => caja.querySelectorAll('[data-legal-si]').forEach((c) => {
    c.checked = marcas[c.dataset.legalSi];
    c.onchange = () => { marcas[c.dataset.legalSi] = c.checked; c.closest('.legal-si').classList.remove('falta'); if (marcas.terminos && marcas.privacidad) caja.querySelector('[data-legal-falta]').hidden = true; };
  });
  enganchar();
  async function reconocer() {
    const h = memoria(), es = h.length > 0 && !!campo?.value.includes('@') && h.includes(await huella(campo.value));
    if (es === ya) return;
    ya = es; caja.innerHTML = ya ? YA : CASILLAS; if (!ya) enganchar();
  }
  if (campo) { campo.addEventListener('input', reconocer); campo.addEventListener('change', reconocer); reconocer(); }
  return {
    async listo() {
      if (campo) await reconocer();
      if (ya) return { v: VERSION, ya: true };
      if (marcas.terminos && marcas.privacidad) return { v: VERSION, terminos: true, privacidad: true };
      caja.querySelectorAll('[data-legal-si]').forEach((c) => c.closest('.legal-si').classList.toggle('falta', !c.checked));
      caja.querySelector('[data-legal-falta]').hidden = false;
      caja.querySelector('[data-legal-si]:not(:checked)')?.focus();
      return null;
    },
    async recordar(correo) { try { const h = await huella(correo); localStorage.setItem(LLAVE, JSON.stringify({ v: VERSION, h: [...new Set([...memoria(), h])].slice(-6) })); } catch { /* sin memoria: la próxima vez se marcan otra vez */ } },
  };
}
// fin · RLR
