/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · Worker (Cloudflare) — enrutador y API
   Autor: Ricardo López Reyero
   Acceso sin contraseñas: tu correo es tu cuenta (enlace mágico) y el demo
   está a un clic (/demo). Lo que falta para abrirlo a personas reales está
   en docs/RUTA.md (admin protegido, privacidad, verificación…).
   ───────────────────────────────────────────────────────────────────────────── */
// RLR
import { asegurar, vistaPersona, vistaAdmin, verBitacora, detallePar, detallePersona, persona, decidir, correrFase, reiniciarDemo, guardarCuestionario, anotar, recalcularTodo } from './datos.js';
import { quien, entrarDemo, pedirEnlace, canjearEnlace, canjearCodigo, cerrarSesion, cookieSesion, DEMO_ID, paginaDe, porPagina, entrarRevision } from './acceso.js';
import { publicar, moderar, paginaLista, paginaArticulo, CATEGORIAS } from './articulos.js';
import { guardarMedio, borrarMedio, mediosDe, servirMedio } from './medios.js';
import { albumDe, cambiar as cambiarAlbum, dondeCaras, leer as leerAlbum, leerPendientes, ordenar as ordenarAlbum, ponerPieza, quitar as quitarAlbum, servirAlbum } from './album.js';
import { dictarEnVivo, dictarDeCorrido, limpiar } from './dictado.js';
import { misVoces, ponerModo, guardarVoz, cambiarVoz, borrarVoz, vocesPara, servirVoz } from './voces.js';
import { limpiarVida } from '../public/js/vida.js';
import { CATEGORIAS as CATEGORIAS_CORREO, mandarMuestra, correoA, despacharNovedades, correosDelDia, paginaBaja, prefsDe, ponerPrefs, catalogoCorreos, vistaPrevia, revisarCorreos, armar, plantilla as plantillaCorreo } from './correos.js';
import { verPrograma, apoyar, confirmarApoyo, dejarDeSerSocio, efectosPagos, ajustarPrograma, aportesAdmin, distribucionPrecios } from './programa.js';
import { recibirAviso, jalarEventos, tocaJalar, conciliar } from './pagos.js';
import { limpiarPrecioJusto, REVISION_DIAS } from './precios.js';
import { generarSonido, servirSonido, estadoSonidos, generarMusica, servirMusica, estadoMusica, asegurarMusica } from './sonidos.js';
import { avance } from '../public/js/preguntas.js';
import { llamada, conectarVoz, cambiarTono, responderChispa, verAlbum, misCharlas, verCharla, enviar, escribiendo, adjuntar, servirAdjunto, liberar, retirar, perfilCompartido, reaccionar, buscarGif, conectarVivo, guardar, losGuardados, buscarEnCharla, hitosDelDia } from './charla.js';
import { espacioDe, empezarSubida, subirParte, subirVista, terminarSubida, cancelarSubida, limpiarSubidas } from './subidas.js';
import { quienGtm, verGtm, marcarTarea, DOMINIOS_CASA } from './gtm.js';
import { guardarPostulacion, avisoPostulacion, aQuienAvisar } from './ceo.js';
import { listarCandidatos, moverCandidato, agregarCandidato } from './candidatos.js';
import { paginaBuzon, paginaPanel, recibirCorreo, esSintetica } from './revision.js';
import { contar, marcarHitos, embudoAdmin } from './embudo.js';
import { faltaAceptar, registrarAceptacion, leerAceptacion, FALTA, misDatos, borrarCuenta, pedirDerecho, limpiarLoViejo, QUE_PIDE } from './legal.js';
import { avisoDerecho, avisoBorrada, avisoRenovacion } from './legal-correos.js';
import { mandar as correoSuelto } from './correos.js';   // un correo que no sale del catálogo: el aviso a quien administra
import { esHombre, esAdmin, ponerControl, cerrarPuerta, bloquear, desbloquear, agregarEvitar, quitarEvitar, seguridadAdmin, accionAdmin } from './ella.js';
export { CharlaViva } from './viva.js'; // el objeto durable de la charla en vivo (debe exportarse desde el módulo principal)
import { cruzarTodos, UMBRAL } from '../public/js/motor.js';
import { personas, aparte, ficticia } from './datos.js';
import MANIFIESTO from '../MANIFIESTO.md';
import README from '../README.md';
import PREGUNTAS from '../PREGUNTAS.md';
import MODELO from '../MODELO.md';
import EXPERIENCIA from '../EXPERIENCIA.md';
import RUTA from '../docs/RUTA.md';
import ELLA from '../docs/ELLA.md';

const _RLR = 'Ricardo López Reyero'; // sin export: el módulo principal solo puede exportar manejadores
const _k = 'EYE', _rev = 181218;

const DOCS = { 'MANIFIESTO.md': MANIFIESTO, 'README.md': README, 'PREGUNTAS.md': PREGUNTAS, 'MODELO.md': MODELO, 'EXPERIENCIA.md': EXPERIENCIA, 'RUTA.md': RUTA, 'ELLA.md': ELLA };

const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });
const error = (msg, status = 400) => json({ error: msg }, status);
const irA = (ruta, url, cookie) => new Response(null, { status: 302, headers: { location: new URL(ruta, url).href, 'cache-control': 'no-store', ...(cookie ? { 'set-cookie': cookie } : {}) } });

// La red de donde llega una solicitud, como huella: sirve de prueba y de tope, nunca se guarda la dirección
async function huellaRed(req) { const ip = req.headers.get('cf-connecting-ip'); if (!ip) return null; const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip + _k)); return [...new Uint8Array(h)].slice(0, 12).map((b) => b.toString(16).padStart(2, '0')).join(''); }
async function leerJson(req, max = 250_000) {
  const txt = await req.text();
  if (txt.length > max) throw new Error('Demasiado grande');
  return txt ? JSON.parse(txt) : {};
}

export default {
  // Cada día: recordar el cuestionario a quien lo dejó a medias hace 2 días o más (una sola vez)
  async scheduled(ev, env, ctx) {
    await asegurar(env);
    // Cada tres minutos: lo que pasó en las charlas mientras alguien no estaba sale junto, en un solo correo
    if (ev.cron === '*/3 * * * *') {
      await despacharNovedades(env); try { await asegurarMusica(env); } catch (e) { console.error('música', e); }
      try { await leerPendientes(env); } catch (e) { console.error('álbum', e); } // fotos y videos que se quedaron sin describir
      // El libro de cobros: pedirle a Stripe lo nuevo (cada vuelta si alguien está pagando; si no, cada 15 minutos)
      try { if (await tocaJalar(env)) await jalarEventos(env, efectosPagos(env)); } catch (e) { console.error('jalón de Stripe', e); }
      return;
    }
    // Cada día, antes que nada: conciliar el libro de cobros con Stripe (lo que se pagó y nadie confirmó, suscripciones, devoluciones)
    try { await jalarEventos(env, efectosPagos(env)); await conciliar(env, efectosPagos(env)); } catch (e) { console.error('conciliación', e); }
    const lista = (await env.DB.prepare(`SELECT * FROM personas WHERE pool = 'real' AND completo = 0 AND correo IS NOT NULL AND creada < datetime('now', '-2 days')`).all()).results;
    for (const fila of lista) {
      const P = await persona(env, fila.id);
      const av = avance(P.r);
      // se cuentan preguntas, no partes: la persona sabe que son 43
      await correoA(env, P, 'recordatorio', { faltan: Math.max(1, av.preguntasFaltan), pct: av.pct, por: porPagina(P) }, { cadaMinutos: 60 * 24 * 3650 }); // si llegó por la página de alguien, el recordatorio lo nombra
    }
    await hitosDelDia(env); // aniversarios de las charlas
    await limpiarSubidas(env); // lo que se quedó a medias no ocupa espacio
    try { await limpiarLoViejo(env); } catch (e) { console.error('limpieza', e); } // enlaces, sesiones y bitácora que ya no hacen falta
    // Socio fundador: entre cinco y ocho días antes de cada cobro se avisa cuánto y cuándo, y cómo cancelarlo (Ley Federal de Protección al Consumidor, 76 Bis)
    try { for (const s of (await env.DB.prepare(`SELECT s.*, p.correo AS para FROM suscripciones s JOIN personas p ON p.id = s.persona WHERE s.estado IN ('active', 'trialing') AND s.cancela_al_final = 0 AND p.correo IS NOT NULL AND s.periodo_fin > datetime('now', '+5 days') AND s.periodo_fin <= datetime('now', '+8 days')`).all()).results) await correoSuelto(env, { persona: s.persona, para: s.para, clave: `${s.id}:${String(s.periodo_fin).slice(0, 10)}`, cadaMinutos: 60 * 24 * 20, ...avisoRenovacion(env, s) }); } catch (e) { console.error('renovaciones', e); }
    await correosDelDia(env); // coincidencias sin responder, planes de mañana y, los domingos, «Tu semana en Cupido»
    // precio justo: cada 180 días, ¿sigue igual tu situación? (junto con lo que cambia: ciudad, trabajo, hijos)
    const reales = (await env.DB.prepare(`SELECT id FROM personas WHERE pool = 'real' AND correo IS NOT NULL AND completo = 1`).all()).results;
    for (const f of reales) { const P = await persona(env, f.id); let aj = {}; try { aj = JSON.parse(P.ajustes || '{}'); } catch {} const rev = aj.precio_revisado ? Date.parse(aj.precio_revisado) : Date.parse(P.creada + 'Z'); if (Date.now() - rev >= REVISION_DIAS * 86400000) await correoA(env, P, 'revision', {}, { cadaMinutos: 60 * 24 * (REVISION_DIAS - 1) }); }
  },
  // Lo que llega a alias@cupido.capitaltorreon.com: el buzón de cada persona sintética (src/revision.js)
  async email(mensaje, env) { await asegurar(env); await recibirCorreo(mensaje, env); },
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    const ruta = url.pathname.replace(/\/$/, '') || '/';
    let x;
    // Casa única: todo vive en cupido.capitaltorreon.com; la dirección vieja de workers.dev redirige
    if (url.hostname.endsWith('.workers.dev')) return Response.redirect(`https://cupido.capitaltorreon.com${url.pathname}${url.search}`, 301);
    try {
      if ((x = ruta.match(/^\/sonidos\/([a-z_]+)\.mp3$/))) return await servirSonido(env, x[1]); // los sonidos, desde R2, cacheados un año
      if (ruta.startsWith('/docs/')) {
        const d = DOCS[ruta.slice(6)];
        return d ? new Response(d, { headers: { 'content-type': 'text/markdown; charset=utf-8' } }) : new Response('No existe', { status: 404 });
      }
      await asegurar(env);
      if (ruta.startsWith('/api/')) return await api(req, env, ctx, url);

      /* ── acceso ── */
      if (ruta === '/demo' || ruta === '/demo.html') {
        // El demo a un clic: sesión sobre la persona demo, siempre limpia
        return irA('/persona', url, cookieSesion(await entrarDemo(env), url));
      }
      if (ruta === '/persona' && url.searchParams.get('id')) {
        // Desde el admin: "ver su panel" entra como esa persona ficticia (solo pool demo)
        try { return irA('/persona', url, cookieSesion(await entrarDemo(env, url.searchParams.get('id')), url)); }
        catch { return irA('/entrar', url); }
      }
      if ((x = ruta.match(/^\/i\/([a-z0-9]{5,12})$/))) {
        // invitación: se recuerda quién invitó y se va a la entrada
        return new Response(null, { status: 302, headers: { location: new URL('/bienvenida', url).href, 'set-cookie': `cupido_inv=${x[1]}; Path=/; Max-Age=2592000; SameSite=Lax${url.protocol === 'https:' ? '; Secure' : ''}` } });
      }
      if ((x = ruta.match(/^\/revision\/([a-z0-9]{20,40})$/))) {
        // Cuenta de revisión (para Meta): entra directo y sus coincidencias se recalculan al momento
        const r = await entrarRevision(env, x[1]);
        if (!r) return irA('/entrar?error=inválido', url);
        await recalcularTodo(env, { soloId: r.persona, avisar: true, motivo: 'revisión' });
        return irA(url.searchParams.get('ir') === 'buzon' ? '/buzon' : '/persona', url, cookieSesion(r.sesion, url));
      }
      if ((x = ruta.match(/^\/revision\/panel\/([a-z0-9]{20,40})$/))) return await paginaPanel(env, x[1]); // el panel de quien nos revisa: las 60 personas sintéticas
      if (ruta === '/buzon') { const q = await quien(env, req); return esSintetica(q?.P) ? await paginaBuzon(env, q.P, url) : irA(q ? '/persona' : '/entrar', url); }
      if ((x = ruta.match(/^\/entrar\/([a-z0-9]{20,40})$/))) {
        const inv = (req.headers.get('cookie') || '').match(/(?:^|;\s*)cupido_inv=([a-z0-9]{5,12})/)?.[1] || null;
        const r = await canjearEnlace(env, x[1], inv, paginaDe(req));
        if (!r.ok) return irA(`/entrar?error=${r.motivo}`, url);
        return irA(adonde(r), url, cookieSesion(r.sesion, url));
      }
      if (ruta === '/persona' || ruta === '/cuestionario') {
        // Sin sesión no hay tablero ni cuestionario: a la puerta de entrada. Y sin el recorrido completo, tampoco (no se puede saltar).
        const q = await quien(env, req);
        if (!q) return irA(`/entrar${ruta === '/cuestionario' ? '?luego=cuestionario' : ''}`, url);
        if (faltaAceptar(q.P, q.sesion)) return irA(`/aceptar?luego=${encodeURIComponent(ruta)}`, url); // cuenta de antes, o texto nuevo: se acepta una vez
        if (!q.sesion.demo) { let aj = {}; try { aj = JSON.parse(q.P.ajustes || '{}'); } catch {}
          if (!aj.bienvenida) {
            // El recorrido pasa una sola vez por computadora: si aquí ya lo terminó otra cuenta (galleta cupido_rec), esta entra directo
            if (!/(?:^|;\s*)cupido_rec=1/.test(req.headers.get('cookie') || '')) return irA(`/bienvenida${ruta === '/cuestionario' ? '?luego=cuestionario' : ''}`, url);
            aj.bienvenida = true; aj.bienvenida_fecha = new Date().toISOString();
            await env.DB.prepare(`UPDATE personas SET ajustes = ? WHERE id = ?`).bind(JSON.stringify(aj), q.P.id).run();
          } }
      }

      if (ruta === '/correo/baja') return await paginaBaja(env, req, url); // dejar de recibir una categoría, con un clic y sin entrar
      if (ruta === '/articulos') return await paginaLista(env, url);
      if (ruta === '/articulos/escribir') return env.ASSETS.fetch(new Request(new URL('/escribir', url), req));
      if (ruta.startsWith('/articulos/')) return await paginaArticulo(env, url, decodeURIComponent(ruta.slice(11)));
      return env.ASSETS.fetch(req);
    } catch (e) {
      console.error(ruta, e.stack || e.message);
      return ruta.startsWith('/api/') ? error('Algo falló de nuestro lado. Intenta de nuevo.', 500) : new Response('Algo falló de nuestro lado.', { status: 500 });
    }
  },
};

// A dónde va quien acaba de entrar. Si todavía no acepta la versión vigente, primero a /aceptar
const adonde = (r) => { const d = r.completo ? '/persona' : r.nueva ? '/bienvenida?luego=cuestionario' : '/cuestionario'; return r.falta ? `/aceptar?luego=${encodeURIComponent(d)}` : d; };
// Lo que toca datos de una cuenta: sin aceptación no se lee ni se escribe. Salir, aceptar, llevarse sus datos y borrar la cuenta se puede siempre
const PIDE_ACEPTAR = /^\/api\/(yo|puerta|charla|ella|subida|album|medio|voces|avisos|cuestionario|apoyar)(\/|$)/, SIN_ACEPTAR = new Set(['/api/yo/aceptar', '/api/yo/datos', '/api/yo/borrar']);

async function api(req, env, ctx, url) {
  const ruta = url.pathname.replace(/\/$/, '');
  const m = (re) => ruta.match(re);
  const metodo = req.method;
  let x;

  /* ── Acceso: correo (enlace mágico) o demo ─────────────────────────────── */
  // La medición de /ricardo y /fernanda: un número más por día, sin correo ni IP (ver src/embudo.js)
  if (ruta === '/api/embudo' && metodo === 'POST') { try { await contar(env, await leerJson(req, 500)); } catch { /* medir nunca rompe la página */ } return new Response(null, { status: 204 }); }
  if (ruta === '/api/entrar' && metodo === 'POST') {
    const b = await leerJson(req, 2000);
    const r = await pedirEnlace(env, req, url, b.correo, b.pista, b.acepto);
    return json(r, r.ok ? 200 : 422);
  }
  // Entrar con el código del correo (para la app instalada en iPhone y para cuando el enlace abre en otro navegador)
  if (ruta === '/api/entrar/codigo' && metodo === 'POST') {
    const b = await leerJson(req, 2000);
    const inv = (req.headers.get('cookie') || '').match(/(?:^|;\s*)cupido_inv=([a-z0-9]{5,12})/)?.[1] || null;
    const r = await canjearCodigo(env, b.correo, b.codigo, inv, paginaDe(req));
    if (!r.ok) return json({ ok: false, error: r.error }, 422);
    return json({ ok: true, ir: adonde(r) }, 200, { 'set-cookie': cookieSesion(r.sesion, url) });
  }
  if (ruta === '/api/demo' && metodo === 'POST') {
    const b = await leerJson(req, 2000);
    const id = String(b.persona || DEMO_ID);
    if (!/^[a-z0-9]{2,20}$/.test(id)) return error('Persona inválida');
    return json({ ok: true }, 200, { 'set-cookie': cookieSesion(await entrarDemo(env, id), url) });
  }
  /* ── Dirección (/ceo): llega una prueba de quien quiere dirigir Cupido. Pública; se lee en /gtm → Equipo ── */
  // El aviso de Stripe (webhook). No lleva sesión: se acepta con la firma de Stripe o, si aún no hay secreto de firma,
  // tomando solo la clave del evento y pidiéndoselo a Stripe con nuestra llave. Lo que no entre por aquí lo recoge el jalón.
  if (ruta === '/api/stripe/aviso' && metodo === 'POST') {
    const cuerpo = await req.text();
    if (cuerpo.length > 600_000) return error('Demasiado grande', 413);
    const r = await recibirAviso(env, cuerpo, req.headers.get('stripe-signature') || '', efectosPagos(env));
    return json(r.error ? { error: r.error } : { ok: true, r: r.r }, r.status);
  }
  if (ruta === '/api/ceo/postular' && metodo === 'POST') {
    const r = await guardarPostulacion(env, req, await leerJson(req, 40_000));
    if (r.ok && r.fila) ctx.waitUntil((async () => { const a = avisoPostulacion(env, r.fila); for (const para of await aQuienAvisar(env)) await correoSuelto(env, { para, ...a }); })().catch((e) => console.error('aviso de dirección', e.message)));
    return json(r.ok ? { ok: true } : { ok: false, error: r.error }, r.ok ? 200 : 422);
  }
  if (ruta === '/api/salir' && metodo === 'POST') {
    await cerrarSesion(env, req);
    return json({ ok: true }, 200, { 'set-cookie': cookieSesion('', url, true) });
  }

  /* ── La persona (siempre desde su sesión; nunca por id) ────────────────── */
  const yo = await quien(env, req);
  const sinSesion = () => error('Sin sesión. Entra de nuevo.', 401);
  /* ── Lo legal: aceptar, llevarse sus datos, borrar la cuenta y pedir por escrito (src/legal.js) ── */
  if (yo && faltaAceptar(yo.P, yo.sesion) && PIDE_ACEPTAR.test(ruta) && !SIN_ACEPTAR.has(ruta)) return json({ error: 'Antes de seguir, acepta los Términos y el Aviso de privacidad.', falta: 'acepto' }, 403);
  if (ruta === '/api/yo/aceptar' && metodo === 'POST') {
    if (!yo) return sinSesion();
    const a = leerAceptacion((await leerJson(req, 1000)).acepto); if (!a?.en) return json(FALTA, 422);
    if (faltaAceptar(yo.P, yo.sesion)) { await registrarAceptacion(env, yo.P, { marcado: a.en, medio: 'sesión iniciada', ipHash: await huellaRed(req) }); await anotar(env, 'acceso', 'Alguien aceptó los Términos y el Aviso de privacidad'); }
    return json({ ok: true });
  }
  if (ruta === '/api/yo/datos' && metodo === 'GET') {
    if (!yo) return sinSesion();
    if (yo.sesion.demo) return error('La cuenta demo es ficticia: no hay datos que llevarse.', 403);
    return new Response(JSON.stringify(await misDatos(env, yo.P, url.origin), null, 2), { headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'content-disposition': `attachment; filename="Mis datos de Cupido ${new Date().toISOString().slice(0, 10)}.json"` } });
  }
  if (ruta === '/api/yo/borrar' && metodo === 'POST') {
    if (!yo) return sinSesion();
    if (yo.sesion.demo || yo.P.pool !== 'real' || yo.P.origen === 'revision') return error('Esta cuenta es de muestra y no se borra desde aquí.', 403);
    const b = await leerJson(req, 1000);
    if (String(b.correo || '').trim().toLowerCase() !== yo.P.correo) return error('Escribe el correo de tu cuenta, tal cual, para confirmar.', 422);
    const P = yo.P, para = P.correo;
    const r = await borrarCuenta(env, P, { cerrarPuerta: (otra) => cerrarPuerta(env, P, otra), cancelarSubida: (id) => cancelarSubida(env, P, id), bajaSocio: (id) => dejarDeSerSocio(env, P, id) });
    if (r.error) return error(r.error, r.status);
    await anotar(env, 'acceso', 'Alguien borró su cuenta');
    ctx.waitUntil((async () => { await correoSuelto(env, { para, ...avisoBorrada(env) }); await env.DB.prepare(`DELETE FROM correos WHERE correo = ?`).bind(para).run(); })().catch((e) => console.error('aviso de cuenta borrada', e.message)));
    return json({ ok: true }, 200, { 'set-cookie': cookieSesion('', url, true) });
  }
  if (ruta === '/api/derechos' && metodo === 'POST') {
    const r = await pedirDerecho(env, await leerJson(req, 12_000), await huellaRed(req));
    if (r.fila) ctx.waitUntil((async () => { for (const c of avisoDerecho(env, r.fila, QUE_PIDE[r.fila.que], await aQuienAvisar(env))) await correoSuelto(env, c); })().catch((e) => console.error('aviso de derechos', e.message)));
    return json(r.ok ? { ok: true, folio: r.folio } : { error: r.error }, r.ok ? 200 : 422);
  }
  if (ruta === '/api/yo' && metodo === 'GET') {
    if (!yo) return sinSesion();
    return json({ ...(await vistaPersona(env, yo.P)), sesion: yo.sesion });
  }
  if (ruta === '/api/puerta' && metodo === 'POST') {
    if (!yo) return sinSesion();
    const b = await leerJson(req);
    let r; try { r = await decidir(env, yo.P.id, String(b.otra || ''), b.decision); } catch (e) { return error(e.message, 404); }
    return json({ ok: true, ...r, vista: await vistaPersona(env, yo.P) });
  }
  if (ruta === '/api/yo/estado' && metodo === 'POST') {
    // la persona pausa o reactiva su perfil ("estoy conociendo a alguien")
    if (!yo) return sinSesion();
    const b = await leerJson(req);
    if (!['activa', 'pausada'].includes(b.estado)) return error('Estado inválido');
    if (!['activa', 'pausada'].includes(yo.P.estado)) return error('Tu cuenta está en revisión. Te avisamos en cuanto alguien del equipo la vea.', 403);
    await env.DB.prepare(`UPDATE personas SET estado = ? WHERE id = ?`).bind(b.estado, yo.P.id).run();
    await anotar(env, 'persona', b.estado === 'pausada' ? 'Una persona pausó su perfil' : 'Una persona reactivó su perfil', yo.P.nombre);
    await recalcularTodo(env, { avisar: true, motivo: 'estado' });
    return json({ ok: true, vista: await vistaPersona(env, await persona(env, yo.P.id)) });
  }
  if (ruta === '/api/yo/ajustes' && metodo === 'POST') {
    // cómo quiere ver su tablero: 4 colores y 4 tipografías (se guarda en su cuenta)
    if (!yo) return sinSesion();
    const b = await leerJson(req, 2000);
    const COLORES = ['rosa', 'vino', 'azul', 'verde'], TIPOS = ['clasica', 'editorial', 'moderna', 'calida'];
    let previo = {}; try { previo = JSON.parse(yo.P.ajustes || '{}'); } catch {}
    const aj = { ...previo, color: COLORES.includes(b.color) ? b.color : previo.color || 'rosa', tipo: TIPOS.includes(b.tipo) ? b.tipo : previo.tipo || 'clasica', bienvenida: b.bienvenida === true || !!previo.bienvenida, avisos_correo: typeof b.avisos_correo === 'boolean' ? b.avisos_correo : previo.avisos_correo !== false };
    if (typeof b.mejora === 'boolean') aj.mejora = b.mejora; // «usar mis datos anonimizados para mejorar el motor»: encendido de inicio; quien lo apaga queda fuera de cualquier estudio
    if (Number.isInteger(b.bienvenida_paso)) aj.bienvenida_paso = Math.max(0, Math.min(9, b.bienvenida_paso)); // dónde se quedó en el recorrido
    // Aquí manda ella: las reglas de la casa se aceptan una vez; el modo discreta y «decido primero» son de ella
    if (b.reglas === true && !previo.reglas) { aj.reglas = new Date().toISOString(); await anotar(env, 'ella', esHombre(yo.P) ? 'Un hombre aceptó las reglas de la casa' : 'Alguien leyó las reglas de la casa', ''); }
    if (!esHombre(yo.P)) { if (typeof b.discreta === 'boolean') aj.discreta = b.discreta; if (typeof b.primero === 'boolean') aj.primero = b.primero; }
    const pj = limpiarPrecioJusto(b); if (Object.keys(pj).length) { Object.assign(aj, pj); aj.precio_revisado = new Date().toISOString(); await anotar(env, 'programa', 'Una persona actualizó su precio justo', `${aj.banda || 'sin rango'} · ${aj.situacion || 'bien'}`); }
    if (b.bienvenida === true && !previo.bienvenida) aj.bienvenida_fecha = new Date().toISOString();
    if (!(yo.sesion.demo && yo.P.origen === 'demo')) await env.DB.prepare(`UPDATE personas SET ajustes = ? WHERE id = ?`).bind(JSON.stringify(aj), yo.P.id).run();
    return json({ ok: true, ajustes: aj });
  }
  /* ── Mis correos: de inicio llega todo; cada quien apaga lo que no quiera ── */
  if (ruta === '/api/yo/correos') {
    if (!yo) return sinSesion();
    if (metodo === 'GET') return json(await prefsDe(env, yo.P));
    if (metodo === 'POST') { if (yo.sesion.demo && yo.P.origen === 'demo') return error('En la cuenta demo esto no se guarda. Con tu cuenta sí.', 403); return json(await ponerPrefs(env, yo.P, await leerJson(req, 2000))); }
  }
  if (ruta === '/api/yo/correos/prueba' && metodo === 'POST') {
    if (!yo) return sinSesion();
    if (!yo.P.correo || yo.sesion.demo) return error('La cuenta demo no tiene correo. Con tu cuenta sí.', 403);
    const r = await correoA(env, yo.P, 'prueba', {}, { cadaMinutos: 5, forzar: true });
    return r === 'reciente' ? error('Ya te mandamos uno hace un momento. Revisa tu bandeja (y el spam).', 429) : r ? json({ ok: true, correo: yo.P.correo }) : error('No pudimos mandarlo. Intenta de nuevo en un momento.', 502);
  }
  if (ruta === '/api/yo/vida' && metodo === 'POST') {
    // los elementos de su vida, del 0 al 100 %, como ella misma se ve hoy
    if (!yo) return sinSesion();
    const v = limpiarVida(await leerJson(req, 4000));
    if (!(yo.sesion.demo && yo.P.origen === 'demo')) await env.DB.prepare(`UPDATE personas SET vida = ? WHERE id = ?`).bind(JSON.stringify(v), yo.P.id).run();
    return json({ ok: true, vida: v });
  }
  /* ── La charla: solo entre dos con puerta abierta; nada se borra ───────── */
  if (ruta === '/api/charla' && metodo === 'GET') { if (!yo) return sinSesion(); return json(await misCharlas(env, yo.P.id)); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)$/))) {
    if (!yo) return sinSesion();
    if (metodo === 'GET') { const v = await verCharla(env, yo.P.id, x[1], Number(url.searchParams.get('despues') || 0), { antes: Number(url.searchParams.get('antes') || 0), desde: Number(url.searchParams.get('desde') || 0), todo: url.searchParams.get('todo') === '1' }); return v ? json(v) : error('No hay una puerta abierta con esa persona', 404); }
    if (metodo === 'POST') { const b = await leerJson(req, 10_000); const r = await enviar(env, yo.P.id, x[1], b); return r.error ? error(r.error, r.status) : json(r); }
  }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/guardar$/)) && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 2000); const r = await guardar(env, yo.P.id, x[1], b.mensaje); return r.error ? error(r.error, r.status) : json(r); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/guardados$/)) && metodo === 'GET') { if (!yo) return sinSesion(); const r = await losGuardados(env, yo.P.id, x[1]); return r ? json(r) : error('No hay charla', 404); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/buscar$/)) && metodo === 'GET') { if (!yo) return sinSesion(); const r = await buscarEnCharla(env, yo.P.id, x[1], url.searchParams.get('q') || '', url.searchParams.get('de') || ''); return r ? json(r) : error('No hay charla', 404); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/reaccion$/)) && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 2000); const r = await reaccionar(env, yo.P.id, x[1], b.mensaje, b.emoji); return r.error ? error(r.error, r.status) : json(r); }
  if (ruta === '/api/gif' && metodo === 'GET') { if (!yo) return sinSesion(); return json(await buscarGif(env, url.searchParams.get('q') || '')); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/ws$/)) && metodo === 'GET') { if (!yo) return new Response('Sin sesión', { status: 401 }); return await conectarVivo(env, req, yo.P.id, x[1]); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/escribiendo$/)) && metodo === 'POST') { if (!yo) return sinSesion(); const r = await escribiendo(env, yo.P.id, x[1]); return r.error ? error(r.error, r.status) : json(r); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/archivo$/)) && metodo === 'PUT') {
    if (!yo) return sinSesion();
    if (yo.sesion.demo && yo.P.origen === 'demo') return error('En la cuenta demo no se mandan archivos. Con tu cuenta sí.', 403);
    const r = await adjuntar(env, req, yo.P.id, x[1], url.searchParams.get('nombre')); return r.error ? error(r.error, r.status) : json(r);
  }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/archivo\/(\d+)$/)) && metodo === 'GET') { if (!yo) return new Response('Sin sesión', { status: 401 }); return await servirAdjunto(env, req, yo.P.id, x[1], Number(x[2])); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/liberar$/)) && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 4000); const r = await liberar(env, yo.P.id, x[1], b.elementos); return r.error ? error(r.error, r.status) : json(r); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/perfil$/)) && metodo === 'GET') { if (!yo) return sinSesion(); const r = await perfilCompartido(env, yo.P.id, x[1]); return r ? json(r) : error('No hay charla', 404); }
  /* ── La llamada de voz: solo si ella la autorizó; el audio pasa por Cupido ── */
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/llamada$/)) && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 2000); const r = await llamada(env, yo.P.id, x[1], String(b.accion || '')); return r.error ? error(r.error, r.status) : json(r); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/voz$/)) && metodo === 'GET') { if (!yo) return new Response('Sin sesión', { status: 401 }); return await conectarVoz(env, req, yo.P.id, x[1]); }
  /* ── La chispa: el tono (dos síes), responder cartas e invitaciones, y el álbum ── */
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/tono$/)) && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 2000); const r = await cambiarTono(env, yo.P.id, x[1], b.tono); return r.error ? error(r.error, r.status) : json(r); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/responder$/)) && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 6000); const r = await responderChispa(env, yo.P.id, x[1], b.mensaje, b.valor); return r.error ? error(r.error, r.status) : json(r); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/album$/)) && metodo === 'GET') { if (!yo) return sinSesion(); const r = await verAlbum(env, yo.P.id, x[1]); return r ? json(r) : error('No hay charla', 404); }
  /* ── Aquí manda ella: controles de la charla, cerrar, bloquear, reportar y «no cruzarme con» ── */
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/control$/)) && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 2000); const r = await ponerControl(env, yo.P, x[1], String(b.k || ''), !!b.v); return r.error ? error(r.error, r.status) : json(r); }
  if ((x = m(/^\/api\/charla\/([a-z0-9]+)\/retirar$/)) && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 4000); const r = await retirar(env, yo.P.id, x[1], b.elementos); return r.error ? error(r.error, r.status) : json(r); }
  if (ruta === '/api/ella/cerrar' && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 2000); const r = await cerrarPuerta(env, yo.P, String(b.otra || ''), { borrar: b.borrar === true }); return r.error ? error(r.error, r.status) : json({ ...r, vista: await vistaPersona(env, await persona(env, yo.P.id)) }); }
  if (ruta === '/api/ella/bloquear' && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 6000); const r = await bloquear(env, yo.P, String(b.otra || ''), { reporte: b.reporte === true, motivo: b.motivo ? String(b.motivo) : null, detalle: String(b.detalle || ''), borrar: b.borrar === true }); return r.error ? error(r.error, r.status) : json({ ok: true, vista: await vistaPersona(env, await persona(env, yo.P.id)) }); }
  if (ruta === '/api/ella/desbloquear' && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 2000); const r = await desbloquear(env, yo.P, String(b.otra || '')); return r.error ? error(r.error, r.status) : json({ ...r, vista: await vistaPersona(env, await persona(env, yo.P.id)) }); }
  if ((ruta === '/api/ella/evitar' || ruta === '/api/ella/evitar/quitar') && metodo === 'POST') {
    if (!yo) return sinSesion();
    if (yo.sesion.demo) return error('En la cuenta demo esta lista no se guarda. Con tu cuenta sí.', 403);
    const b = await leerJson(req, 2000);
    const r = ruta.endsWith('/quitar') ? await quitarEvitar(env, yo.P, b.huella) : await agregarEvitar(env, yo.P, b.correo);
    return r.error ? error(r.error, r.status) : json(r);
  }
  if (ruta === '/api/admin/seguridad' && metodo === 'GET') return json(await seguridadAdmin(env, await esAdmin(env, yo)));
  if (ruta === '/api/admin/seguridad' && metodo === 'POST') {
    // retirar para siempre o regresar al matching: solo una cuenta administradora (con su enlace mágico)
    if (!(await esAdmin(env, yo))) return error('Esta acción pide entrar con una cuenta administradora.', 403);
    const r = await accionAdmin(env, await leerJson(req, 2000)); return r.error ? error(r.error, r.status) : json(r);
  }
  /* ── Subidas en alta calidad: por partes, sin volver a comprimir (src/subidas.js) ── */
  if (ruta.startsWith('/api/subida')) {
    if (!yo) return sinSesion();
    if (yo.sesion.demo && yo.P.origen === 'demo') return error('En la cuenta demo no se suben archivos. Con tu cuenta sí.', 403);
    let r = null;
    if (ruta === '/api/subida' && metodo === 'POST') r = await empezarSubida(env, yo.P, await leerJson(req, 4000));
    else if ((x = m(/^\/api\/subida\/([a-z0-9]{10,40})\/parte\/(\d{1,4})$/)) && metodo === 'PUT') r = await subirParte(env, yo.P, x[1], Number(x[2]), req);
    else if ((x = m(/^\/api\/subida\/([a-z0-9]{10,40})\/vista$/)) && metodo === 'PUT') r = await subirVista(env, yo.P, x[1], req);
    else if ((x = m(/^\/api\/subida\/([a-z0-9]{10,40})\/fin$/)) && metodo === 'POST') r = await terminarSubida(env, yo.P, x[1], (await leerJson(req, 200_000)).partes);
    else if ((x = m(/^\/api\/subida\/([a-z0-9]{10,40})$/)) && metodo === 'DELETE') r = await cancelarSubida(env, yo.P, x[1]);
    if (r) return r.error ? error(r.error, r.status) : json(r);
  }
  if (ruta === '/api/yo/album' && metodo === 'GET') { if (!yo) return sinSesion(); const album = await albumDe(env, yo.P.id, { mio: true }); return json({ album, medios: await mediosDe(env, yo.P.id, { album }), espacio: await espacioDe(env, yo.P.id) }); }
  /* ── El álbum: 25 fotos y 10 videos, todo horizontal (src/album.js) ── */
  if (ruta.startsWith('/api/album')) {
    if ((x = m(/^\/api\/album\/([a-z0-9]{1,40})\/([a-z0-9]{6,40})$/)) && metodo === 'GET') return yo ? await servirAlbum(env, req, yo.P.id, x[1], x[2]) : new Response('Sin sesión', { status: 401 });
    if (!yo) return sinSesion();
    if (yo.sesion.demo && yo.P.origen === 'demo') return error('En la cuenta demo no se suben archivos. Con tu cuenta sí.', 403);
    let r = null;
    if (ruta === '/api/album/caras' && metodo === 'POST') r = await dondeCaras(env, yo.P, req);
    else if (ruta === '/api/album/orden' && metodo === 'POST') r = await ordenarAlbum(env, yo.P, (await leerJson(req, 4000)).ids);
    else if ((x = m(/^\/api\/album\/([a-z0-9]{6,40})\/leer$/)) && metodo === 'POST') r = await leerAlbum(env, yo.P, x[1]);
    else if ((x = m(/^\/api\/album\/([a-z0-9]{6,40})\/(cuadro|vista|hoja)$/)) && metodo === 'PUT') r = await ponerPieza(env, yo.P, x[1], x[2], req);
    else if ((x = m(/^\/api\/album\/([a-z0-9]{6,40})$/)) && metodo === 'POST') r = await cambiarAlbum(env, yo.P, x[1], await leerJson(req, 12000));
    else if ((x = m(/^\/api\/album\/([a-z0-9]{6,40})$/)) && metodo === 'DELETE') r = await quitarAlbum(env, yo.P, x[1]);
    if (r) return r.error ? error(r.error, r.status) : json(r);
  }
  /* ── Medios: la voz (solo con cuestionario completo; se oye solo con puerta abierta) ── */
  if ((x = m(/^\/api\/medio\/(audio)$/)) && (metodo === 'PUT' || metodo === 'DELETE')) {
    if (!yo) return sinSesion();
    if (yo.sesion.demo && yo.P.origen === 'demo') return error('En la cuenta demo no se suben archivos. Crea tu cuenta con tu correo.', 403);
    const r = metodo === 'PUT' ? await guardarMedio(env, yo.P, x[1], req) : await borrarMedio(env, yo.P, x[1]);
    return r.error ? error(r.error, r.status) : json(r);
  }
  if ((x = m(/^\/api\/medio\/([a-z0-9]+)\/(audio)$/)) && metodo === 'GET') {
    if (!yo) return new Response('Sin sesión', { status: 401 });
    return await servirMedio(env, req, yo.P.id, x[1], x[2]);
  }
  if (ruta === '/api/avisos/leer' && metodo === 'POST') {
    if (!yo) return sinSesion();
    await env.DB.prepare(`UPDATE avisos SET leido = 1 WHERE persona = ?`).bind(yo.P.id).run();
    return json({ ok: true });
  }

  /* ── El programa: todo gratis hoy; apoyar es voluntario ─────────────────── */
  /* ── El go-to-market (/gtm): privado. Solo entran los correos de la casa, con el pase del login de la casa o con una sesión de Cupido ── */
  if (ruta === '/api/gtm' || ruta.startsWith('/api/gtm/')) {
    const q = await quienGtm(env, req, url, yo);
    if (q.falta === 'sesion') return json({ error: 'Entra con tu cuenta para ver el plan.', falta: 'sesion' }, 401);
    if (q.falta === 'permiso') return json({ error: 'Aquí solo entran correos de la casa.', falta: 'permiso', correo: q.email, dominios: DOMINIOS_CASA }, 403);
    if (ruta === '/api/gtm' && metodo === 'GET') return json(await verGtm(env, q));
    // Candidatos: las fichas de quien salimos a buscar. Las ve quien entra a /gtm, es decir, cualquier correo de la casa
    if (ruta === '/api/gtm/candidatos' || ruta.startsWith('/api/gtm/candidatos/')) {
      if (ruta === '/api/gtm/candidatos' && metodo === 'GET') return json(await listarCandidatos(env, url.searchParams.get('vacante') || 'ceo'));
      if (ruta === '/api/gtm/candidatos' && metodo === 'POST') { const r = await agregarCandidato(env, await leerJson(req, 8000), q.email); return json(r, r.ok ? 200 : 422); }
      if ((x = m(/^\/api\/gtm\/candidatos\/([a-z0-9_-]{3,60})$/)) && metodo === 'POST') { const r = await moverCandidato(env, x[1], await leerJson(req, 8000), q.email); return json(r, r.ok ? 200 : r.error === 'no_existe' ? 404 : 422); }
      return error('No existe', 404);
    }
    if (ruta === '/api/gtm/tarea' && metodo === 'POST') { const b = await leerJson(req, 2000); const r = await marcarTarea(env, q, String(b.id || ''), !!b.hecha); return json(r, r.ok ? 200 : 422); }
    return error('No existe', 404);
  }

  if (ruta === '/api/programa' && metodo === 'GET') return json(await verPrograma(env, yo && !yo.sesion.demo ? yo.P : null));
  if (ruta === '/api/admin/sonidos' && metodo === 'GET') return json(await estadoSonidos(env));
  if (ruta === '/api/admin/musica' && metodo === 'GET') return json(await estadoMusica(env));
  if ((x = m(/^\/api\/admin\/musica\/([a-z_]+)\.mp3$/)) && metodo === 'GET') return await servirMusica(env, x[1]); // la original en R2, tal como la entregó ElevenLabs (la que suena en los videos es public/musica/, ya emparejada de volumen)
  // Volver a crear una música gasta créditos de ElevenLabs y reemplaza la anterior: solo una cuenta administradora
  if (ruta === '/api/admin/musica/generar' && metodo === 'POST') { if (!(await esAdmin(env, yo))) return error('Crear una música pide entrar con una cuenta administradora.', 403); const b = await leerJson(req, 2000); const r = await generarMusica(env, String(b.id || '')); return r.error ? error(r.error, r.status) : json(r); }
  if ((x = m(/^\/api\/admin\/sonidos\/([a-z_]+)\.mp3$/)) && metodo === 'GET') return await servirSonido(env, x[1]); // el original en R2, para bajarlo a public/sonidos
  // Crear un sonido gasta créditos de ElevenLabs y reemplaza el original: solo una cuenta administradora
  if (ruta === '/api/admin/sonidos/generar' && metodo === 'POST') { if (!(await esAdmin(env, yo))) return error('Crear un sonido pide entrar con una cuenta administradora.', 403); const b = await leerJson(req, 2000); const r = await generarSonido(env, String(b.id || '')); return r.error ? error(r.error, r.status) : json(r); }
  if (ruta === '/api/admin/precios' && metodo === 'GET') return json(await distribucionPrecios(env));
  if (ruta === '/api/apoyar' && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 4000); const r = await apoyar(env, url, yo.P, b); return r.error ? error(r.error, r.status) : json(r); }
  if (ruta === '/api/apoyar/confirmar' && metodo === 'POST') { if (!yo) return sinSesion(); const b = await leerJson(req, 2000); const r = await confirmarApoyo(env, yo.P, b.sid); return r.error ? error(r.error, r.status) : json(r); }
  if (ruta === '/api/apoyar/baja' && metodo === 'POST') { if (!yo || yo.sesion.demo) return sinSesion(); const b = await leerJson(req, 2000); const r = await dejarDeSerSocio(env, yo.P, b.id); return r.error ? error(r.error, r.status) : json(r); }
  // Encender un cobro o cambiar un precio le pega a todo el mundo: solo una cuenta administradora
  if (ruta === '/api/admin/programa' && metodo === 'POST') { if (!(await esAdmin(env, yo))) return error('Cambiar el programa pide entrar con una cuenta administradora.', 403); const b = await leerJson(req, 2000); const r = await ajustarPrograma(env, b); return r.error ? error(r.error, r.status) : json(r); }
  // El estado del libro lo ve quien entre al admin; de quién es cada cobro, solo una cuenta administradora
  if (ruta === '/api/admin/aportes' && metodo === 'GET') return json(await aportesAdmin(env, await esAdmin(env, yo)));
  if (ruta === '/api/admin/pagos/conciliar' && metodo === 'POST') { if (!(await esAdmin(env, yo))) return error('Conciliar pide entrar con una cuenta administradora.', 403); const jalon = await jalarEventos(env, { ...efectosPagos(env), paginas: 10 }); const conciliacion = await conciliar(env, efectosPagos(env)); return json({ ok: true, jalon, conciliacion }); }

  /* ── Pulir: reacomoda un texto dictado sin cambiar lo que dijo la persona ── */
  if (ruta === '/api/pulir' && metodo === 'POST') {
    const r = await limpiar(env, req, yo, await leerJson(req, 60_000));
    if (r.error) return error(r.error, r.status);
    return json(r);
  }
  /* ── Dictar: el texto aparece mientras se habla (src/dictado.js) ── */
  if (ruta === '/api/dictar/vivo' && metodo === 'GET') return await dictarEnVivo(env, ctx, req, url, yo);
  if (ruta === '/api/dictar' && metodo === 'POST') {
    try { const r = await dictarDeCorrido(env, req, url, yo); return r.error ? error(r.error, r.status) : json(r); }
    catch (e) { console.error('dictar', e.message); return error('No se pudo escribir lo que dijiste. Intenta de nuevo.', 502); }
  }
  /* ── La voz en cada respuesta: se comparte, se guarda o no se queda (src/voces.js) ── */
  if (ruta === '/api/voces' || ruta.startsWith('/api/voces/')) {
    if (!yo) return sinSesion();
    if (ruta === '/api/voces' && metodo === 'GET') return json(await misVoces(env, yo.P.id));
    if ((x = m(/^\/api\/voces\/(v[a-f0-9]{24})$/)) && metodo === 'GET') return await servirVoz(env, req, yo.P.id, x[1]);
    if ((x = m(/^\/api\/voces\/de\/([a-z0-9]+)$/)) && metodo === 'GET') return json({ lista: await vocesPara(env, yo.P.id, x[1]) });
    if (yo.sesion.demo) return error('En la cuenta demo no se guardan audios. Con tu cuenta sí.', 403);
    let r = null;
    if (ruta === '/api/voces' && metodo === 'POST') r = await guardarVoz(env, yo.P, url, req);
    else if (ruta === '/api/voces' && metodo === 'DELETE') r = await borrarVoz(env, yo.P);
    else if (ruta === '/api/voces/modo' && metodo === 'POST') r = await ponerModo(env, yo.P, String((await leerJson(req, 500)).modo || ''));
    else if ((x = m(/^\/api\/voces\/(v[a-f0-9]{24})$/)) && metodo === 'POST') r = await cambiarVoz(env, yo.P, x[1], String((await leerJson(req, 500)).vista || ''));
    else if ((x = m(/^\/api\/voces\/(v[a-f0-9]{24})$/)) && metodo === 'DELETE') r = await borrarVoz(env, yo.P, x[1]);
    if (r) return r.error ? error(r.error, r.status) : json(r);
    return error('No existe', 404);
  }

  /* ── Cuestionario conectado ─────────────────────────────────────────────── */
  if (ruta === '/api/cuestionario' && metodo === 'GET') {
    if (!yo) return sinSesion();
    return json({ id: yo.P.id, nombre: yo.P.nombre === 'Sin nombre' ? '' : yo.P.nombre, respuestas: yo.P.r, completo: !!yo.P.completo, sesion: yo.sesion, ficticia: yo.P.origen === 'demo', voces: await misVoces(env, yo.P.id), por: porPagina(yo.P) });
  }
  if (ruta === '/api/cuestionario' && metodo === 'POST') {
    const b = await leerJson(req);
    // `nueva`: herramienta de demo "crear una persona al azar" (nace ficticia, con su propia sesión demo)
    const P = b.nueva ? null : yo?.P || null;
    if (!P && !b.nueva) return sinSesion();
    if (P && yo.sesion.demo && P.origen === 'demo') return error('En la cuenta demo el cuestionario ya está respondido. Crea tu cuenta con tu correo para responder el tuyo.', 403);
    const r = await guardarCuestionario(env, ctx, P, b);
    if (P && !r.nueva) { try { await marcarHitos(env, await persona(env, P.id)); } catch (e) { console.error('hitos del embudo', e); } } // empezó, mitad, 43 de 43: la primera vez
    if (r.nueva) return json(r, 200, { 'set-cookie': cookieSesion(await entrarDemo(env, r.id), url) });
    return json(r);
  }

  /* ── Artículos ──────────────────────────────────────────────────────────── */
  if (ruta === '/api/articulos' && metodo === 'POST') {
    const b = await leerJson(req, 60_000);
    const r = await publicar(env, req, b);
    return json(r, r.ok ? 200 : 422);
  }
  if (ruta === '/api/articulos/categorias') return json(CATEGORIAS);

  /* ── Admin ──────────────────────────────────────────────────────────────────
     El panel se puede abrir sin sesión, y entonces enseña solo el mundo de la demo. La regla de estas rutas:
     · lo que lee a personas de verdad (nombres, respuestas, coincidencias, correos) pide cuenta administradora;
       sin ella se entrega solo lo de la demo, o los agregados sin nombres;
     · lo que cambia algo (correr el motor, reiniciar, pausar a alguien, moderar un artículo) pide cuenta administradora.
     ─────────────────────────────────────────────────────────────────────────── */
  const admin = await esAdmin(env, yo);
  const pideAdmin = (que) => error(`${que} pide entrar con una cuenta administradora.`, 403);
  if (ruta === '/api/admin/resumen' && metodo === 'GET') return json(await vistaAdmin(env, admin));
  if (ruta === '/api/admin/embudo' && metodo === 'GET') return admin ? json(await embudoAdmin(env, Number(url.searchParams.get('dias')))) : json({ admin: false });
  if ((x = m(/^\/api\/admin\/par\/([a-z0-9]+)\/([a-z0-9]+)$/))) { const d = await detallePar(env, x[1], x[2], admin); return d ? json(d) : error('No existe ese par', 404); }
  if ((x = m(/^\/api\/admin\/persona\/([a-z0-9]+)$/))) { const d = await detallePersona(env, x[1], admin); return d ? json(d) : error('No existe', 404); }
  // Sin cuenta administradora la corrida es una demostración sobre la demo: no guarda ni avisa (ver correrFase)
  if (ruta === '/api/admin/correr' && metodo === 'POST') { const b = await leerJson(req); return json(await correrFase(env, Number(b.fase), admin)); }
  // Reiniciar borra todos los cruces (también los de cuentas de verdad, hasta que se recalculan): solo una cuenta administradora
  if (ruta === '/api/admin/reiniciar' && metodo === 'POST') { if (!admin) return pideAdmin('Reiniciar el demo'); await reiniciarDemo(env); return json({ ok: true }); }
  // El catálogo y la vista previa son de ejemplo y los ve cualquiera; mandar la serie y ver lo enviado piden cuenta administradora
  if (ruta === '/api/admin/correos/catalogo' && metodo === 'GET') return json({ correos: await catalogoCorreos(env), categorias: CATEGORIAS_CORREO.filter((c) => !c.fijo).length, admin: await esAdmin(env, yo), enviados: (await env.DB.prepare(`SELECT tipo, COUNT(*) AS n, SUM(estado != 'enviado') AS fallas FROM correos WHERE creado > datetime('now', '-30 days') GROUP BY tipo`).all()).results, enEspera: (await env.DB.prepare(`SELECT COUNT(*) AS n FROM novedades`).first()).n });
  if (ruta === '/api/admin/correos/vista' && metodo === 'GET') { const v = await vistaPrevia(env, String(url.searchParams.get('tipo') || ''), String(url.searchParams.get('genero') || 'mujer'), url.searchParams.get('discreto') === '1'); if (v && url.searchParams.get('texto') === '1') return new Response(v.text, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } }); return v ? new Response(v.html, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-asunto': encodeURIComponent(v.asunto), 'x-peso': String(v.peso) } }) : error('No existe ese correo', 404); }
  // Solo en desarrollo (CORREO_SIMULADO): el correo de verdad de una persona de la base local, para probar lo que se busca al armarlo
  if (ruta === '/api/admin/correos/real' && metodo === 'GET' && env.CORREO_SIMULADO) {
    const Pr = await persona(env, String(url.searchParams.get('persona') || '')); if (!Pr) return error('No existe esa persona', 404);
    let d = {}; try { d = JSON.parse(url.searchParams.get('d') || '{}'); } catch {}
    if (d.O) d.O = await persona(env, String(d.O));
    const c = await armar(env, Pr, String(url.searchParams.get('tipo') || ''), d), v = plantillaCorreo(env, c.contenido);
    return new Response(url.searchParams.get('texto') === '1' ? `${c.asunto}\n\n${v.text}` : v.html, { headers: { 'content-type': `text/${url.searchParams.get('texto') === '1' ? 'plain' : 'html'}; charset=utf-8`, 'cache-control': 'no-store', 'x-asunto': encodeURIComponent(c.asunto) } });
  }
  // La revisión corre sobre correos de ejemplo: no enseña nada de nadie
  if (ruta === '/api/admin/correos/revision' && metodo === 'GET') return json(await revisarCorreos(env));
  if (ruta === '/api/admin/correos/muestra' && metodo === 'POST') {
    if (!(await esAdmin(env, yo))) return error('Mandar la serie pide entrar con una cuenta administradora.', 403);
    const b = await leerJson(req, 2000); if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(String(b.para || ''))) return error('Correo inválido');
    return json(await mandarMuestra(env, String(b.para).toLowerCase(), ['mujer', 'hombre'].includes(b.genero) ? b.genero : 'mujer'));
  }
  if (ruta === '/api/admin/correos/despachar' && metodo === 'POST') { if (!(await esAdmin(env, yo))) return error('Pide una cuenta administradora.', 403); return json({ novedades: await despacharNovedades(env), ...(await correosDelDia(env, { domingo: (await leerJson(req, 500)).semana === true })) }); }
  if (ruta === '/api/admin/correos' && metodo === 'GET') {
    if (!(await esAdmin(env, yo))) return json([]); // quién recibió qué no se enseña sin cuenta administradora
    return json((await env.DB.prepare(`SELECT id, persona, tipo, asunto, estado, creado FROM correos ORDER BY id DESC LIMIT 80`).all()).results);
  }
  if (ruta === '/api/admin/bitacora') {
    return json(await verBitacora(env, admin, Number(url.searchParams.get('despues') || 0), 30));
  }
  if (ruta === '/api/admin/laboratorio' && metodo === 'POST') {
    // Pesos base alternos: vista previa, no guarda nada
    const b = await leerJson(req);
    const base = Object.fromEntries(Object.entries(b.base || {}).map(([k, v]) => [k, Math.max(0, Math.min(40, Number(v) || 0))]));
    const act = (await personas(env)).filter((p) => p.estado === 'activa' && p.completo && (admin || ficticia(p)));   // sin cuenta administradora, solo la gente inventada
    const de = new Map(act.map((p) => [p.id, p])), pares = cruzarTodos(act, { base }).filter((p) => !aparte(de.get(p.a), de.get(p.b)));
    return json({ pares: pares.map((p) => ({ a: p.a, b: p.b, pct: p.pct, sinVeto: p.sinVeto, veto: p.veto })), arriba: pares.filter((p) => p.pct >= UMBRAL).length });
  }
  if (ruta === '/api/admin/articulos' && metodo === 'GET') {
    // el correo de quien escribió solo lo ve una cuenta administradora
    return json((await env.DB.prepare(`SELECT id, slug, titulo, categoria, autor_nombre, autor_correo, estado, destacado, lecturas, creado FROM articulos ORDER BY creado DESC`).all()).results.map((a) => (admin ? a : { ...a, autor_correo: null })));
  }
  if ((x = m(/^\/api\/admin\/articulos\/(\d+)$/)) && metodo === 'POST') {
    if (!admin) return pideAdmin('Publicar, ocultar o destacar un artículo');
    const b = await leerJson(req);
    await moderar(env, Number(x[1]), b.accion);
    return json({ ok: true });
  }
  if ((x = m(/^\/api\/admin\/persona\/([a-z0-9]+)\/estado$/)) && metodo === 'POST') {
    if (!admin) return pideAdmin('Pausar o reactivar un perfil');   // recalcula todo y avisa a gente de verdad
    const b = await leerJson(req);
    if (!['activa', 'pausada'].includes(b.estado)) return error('Estado inválido');
    const actual = await persona(env, x[1]);
    if (!actual || !['activa', 'pausada'].includes(actual.estado)) return error('Esa cuenta está retirada o en revisión: se atiende desde Seguridad.', 403);
    await env.DB.prepare(`UPDATE personas SET estado = ? WHERE id = ?`).bind(b.estado, x[1]).run();
    await anotar(env, 'admin', b.estado === 'pausada' ? 'Se pausó un perfil' : 'Se reactivó un perfil', x[1]);
    await recalcularTodo(env, { avisar: true, motivo: 'estado' });
    return json({ ok: true });
  }
  return error('Ruta no encontrada', 404);
}
// fin · RLR
