/* Cupido Algorítmico · Los tres correos de lo legal — RLR · Ricardo López Reyero */
// Salen aunque la persona tenga apagados sus avisos: son de su cuenta, de su dinero o de una solicitud suya.
const _RLR = 'Ricardo López Reyero', _k = 'EYE', _rev = 181218;
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const BASE = (env) => env.BASE_URL || 'https://cupido.capitaltorreon.com';
const dia = (iso) => new Date(String(iso).replace(' ', 'T').replace(/Z?$/, 'Z')).toLocaleDateString('es-MX', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Monterrey' });

// Alguien ejerció un derecho sobre sus datos: acuse para la persona y aviso para quien administra, con la fecha límite de ley (20 días hábiles)
export function limiteHabil(dias = 20, desde = new Date()) { const d = new Date(desde); while (dias > 0) { d.setUTCDate(d.getUTCDate() + 1); if (d.getUTCDay() % 6) dias--; } return d.toISOString(); }
export function avisoDerecho(env, f, que, administran) {
  const limite = dia(limiteHabil());
  return [
    { para: f.correo, tipo: 'derecho_acuse', asunto: `Recibimos tu solicitud ${f.folio}`, contenido: { tono: 'claro', figura: { tipo: 'emoji', v: '🗂️' }, firma: 'equipo', promesas: false, eyebrow: 'Tus datos', titulo: 'Recibimos tu solicitud.', sub: `Folio ${esc(f.folio)}.`, vista: `Te contestamos a más tardar el ${limite}.`,
      parrafos: [`Pediste: <b>${esc(que)}</b>.`, `La lee una persona. Te contestamos a este correo <b>a más tardar el ${limite}</b> y, si procede, se cumple dentro de los quince días hábiles siguientes.`], pieCuenta: 'Te llega porque alguien mandó una solicitud sobre sus datos con este correo. Si no fuiste tú, ignóralo: no se entrega nada sin comprobar quién lo pide.' } },
    ...administran.map((para) => ({ para, tipo: 'derecho_admin', asunto: `Cupido: solicitud de datos ${f.folio}, vence el ${limite}`, contenido: { tono: 'sol', figura: { tipo: 'emoji', v: '🗂️' }, firma: 'equipo', promesas: false, eyebrow: 'Derechos sobre datos', titulo: 'Llegó una solicitud.', sub: `Hay que contestarla a más tardar el ${limite}.`, vista: `${f.folio} · vence el ${limite}`,
      parrafos: [`<b>${esc(que)}</b>`, `${esc(f.nombre)} · ${esc(f.correo)}`, esc(f.detalle).replace(/\n/g, '<br>'), 'Antes de entregar o borrar algo, comprueba que quien lo pide es la persona: contesta a ese mismo correo.'], pieCuenta: 'Te llega porque administras Cupido.' } })),
  ];
}
export const avisoBorrada = (env) => ({ tipo: 'cuenta_borrada', asunto: 'Tu cuenta de Cupido quedó borrada', contenido: { tono: 'sereno', figura: { tipo: 'emoji', v: '🕊️' }, firma: 'casa', promesas: false, eyebrow: 'Tu cuenta', titulo: 'Tu cuenta quedó borrada.', sub: 'Gracias por haber confiado en Cupido.', vista: 'Tus respuestas, tus fotos, tu voz y tus mensajes ya no están.',
  parrafos: ['Borramos tus respuestas, tus fotos, tus videos, tu voz y lo que escribiste en tus charlas. En las copias de respaldo se van solas en 30 días o menos.', `Queda solo lo que la ley pide o lo que protege a otras personas: la constancia de que aceptaste los términos (sin tu correo), tus pagos si hiciste alguno, y los bloqueos o reportes. El detalle está en el <a href="${BASE(env)}/privacidad#tiempo" style="color:#b23349">Aviso de privacidad</a>.`, 'Si un día quieres volver, la puerta está abierta. Y si te vas porque encontraste a alguien, qué gusto.'],
  pieCuenta: 'Es el último correo que te mandamos. Si tú no borraste tu cuenta, escríbenos desde la página del Aviso de privacidad.' } });
export const avisoRenovacion = (env, s) => ({ tipo: 'renovacion', asunto: `Tu apoyo de $${Math.round(s.centavos / 100)} se cobra el ${dia(s.periodo_fin)}`, contenido: { tono: 'claro', figura: { tipo: 'emoji', v: '📅' }, firma: 'equipo', promesas: false, eyebrow: 'Socio fundador', titulo: 'Tu próximo cobro.', sub: `$${Math.round(s.centavos / 100)} MXN, el ${dia(s.periodo_fin)}.`, vista: 'Si quieres seguir, no hagas nada. Si no, se cancela en un toque.',
  parrafos: ['Tu apoyo como Socio fundador se cobra solo cada mes. Si quieres seguir, no tienes que hacer nada.', 'Si prefieres dejarlo, lo cancelas en un toque desde tu tablero, en el momento y sin penalización.'], boton: { url: `${BASE(env)}/persona#apoyar`, txt: 'Ver o cancelar mi apoyo' }, pieCuenta: 'Te llega porque tienes un cobro automático activo.' } });
// fin · RLR
