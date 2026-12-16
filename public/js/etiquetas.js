/* ─────────────────────────────────────────────────────────────────────────────
   Cupido Algorítmico · Etiquetas de las abiertas — RLR · Ricardo López Reyero
   Debajo de cada pregunta abierta hay frases comunes: un toque y se escriben solas.
   Sirven para ir rápido sin perder profundidad (Ricardo, 15 dic 2026): la etiqueta dice
   el qué y la persona agrega una línea con el cómo.

   La respuesta sigue siendo un solo texto, editable: no hay un campo aparte. Qué etiquetas
   tocó se sabe buscando la frase exacta; si la persona la cambia, ya son sus palabras.
   Por eso el motor puede separar lo tocado de lo escrito (`evidencia`) y nadie parece más
   claro de lo que es por juntar frases hechas.

   Reglas al agregar una etiqueta:
   · En primera persona y sin género («Me cuesta ceder», no «Soy terco»).
   · Que confiese o describa algo. Si cualquiera la tocaría, no sirve.
   · Una frase que termina en «…» es un arranque: la persona la completa.
   · Ninguna frase puede estar contenida en otra de la misma pregunta.
   · En lo íntimo, nunca prácticas: solo cómo se manejan las cosas.
   ───────────────────────────────────────────────────────────────────────────── */
export const _RLR = 'Ricardo López Reyero';
const _k = 'EYE', _rev = 181218;

// id de la parte → { linea: qué agregar con sus palabras · o: [etiqueta, frase] · grupos: [título, antes de qué va, opciones] }
export const ETIQUETAS = {
  martes: { linea: 'Una línea tuya: ¿a qué hora despiertas y quién está contigo?', o: [
    ['Desayuno en familia', 'Desayunamos juntos antes de que arranque el día.'],
    ['Trabajo desde casa', 'Trabajo desde casa y cierro temprano.'],
    ['Negocio propio', 'Paso la mañana en mi propio negocio.'],
    ['Niños en casa', 'Hay niños, tareas y ruido en la casa.'],
    ['Ejercicio', 'Hago ejercicio casi todos los días.'],
    ['Cena sin pantallas', 'Cenamos platicando, sin pantallas.'],
    ['Tarde tranquila', 'La tarde es tranquila y sin prisas.'],
    ['Todo cambia', 'Ningún martes se parece al anterior.']] },
  familia: { linea: 'Una línea tuya: ¿qué te gustaría que tu pareja viviera con ellos?', o: [
    ['Comida de domingo', 'Comemos juntos casi todos los domingos.'],
    ['Hablamos seguido', 'Hablamos o nos escribimos casi a diario.'],
    ['Su opinión me importa', 'Lo que opinen de mi pareja me importa.'],
    ['Yo decido', 'Los escucho, pero mis decisiones de pareja son mías.'],
    ['Que se integre', 'Me gustaría que mi pareja se sienta parte de mi familia.'],
    ['Sin obligación', 'No espero que mi pareja vaya a todo.'],
    ['Ayudo en casa', 'Ayudo a mi familia con dinero o con cuidados.'],
    ['Es complicado', 'La relación con mi familia es complicada.']] },
  trabajo: { linea: 'Una línea tuya: ¿a qué te dedicas y qué quieres lograr?', o: [
    ['Construyo lo mío', 'Estoy construyendo algo propio.'],
    ['Amo lo que hago', 'Amo lo que hago y se me nota.'],
    ['Me cuesta soltar', 'Me cuesta soltar el trabajo al llegar a casa.'],
    ['Hora de salida', 'Tengo hora de salida y la respeto.'],
    ['Quiero cambiar', 'Quiero cambiar de rumbo en lo profesional.'],
    ['Apoyo mutuo', 'Quiero que nos echemos porras en lo que cada quien haga.'],
    ['Que tenga su meta', 'Me gusta que mi pareja tenga su propia meta.'],
    ['Tiempo antes que dinero', 'Prefiero que tengamos tiempo a que tengamos más dinero.']] },
  vida: { linea: 'Una línea tuya: a los 80, ¿qué te dolería no haber hecho?', o: [
    ['Gente que amo cerca', 'Que la gente que amo esté cerca.'],
    ['Dejar algo', 'Haber dejado algo que sirva a otros.'],
    ['Hijos que regresan', 'Que mis hijos quieran regresar a casa.'],
    ['Un amor largo', 'Haber querido a una misma persona muchos años.'],
    ['Conocer el mundo', 'Haber conocido el mundo.'],
    ['Dormir en paz', 'Dormir con la conciencia tranquila.'],
    ['Haberme atrevido', 'Haberme atrevido a lo que me daba miedo.'],
    ['Vida sencilla', 'Una vida sencilla y bien disfrutada.']] },
  valores_texto: { linea: 'Una línea tuya: cuenta una vez que uno de esos valores te costó algo.', o: [
    ['Cumplo mi palabra', 'Si digo que voy, voy.'],
    ['Digo la verdad', 'Digo la verdad aunque me deje mal.'],
    ['Doy la cara', 'Cuando me equivoco, doy la cara.'],
    ['Estoy cuando toca', 'Estoy cuando alguien de los míos me necesita.'],
    ['No hablo a espaldas', 'No hablo mal de alguien a sus espaldas.'],
    ['Trato igual a todos', 'Trato igual a quien me atiende que a quien me contrata.'],
    ['Comparto', 'Comparto lo que tengo, aunque sea poco.'],
    ['Termino lo que empiezo', 'Termino lo que empiezo.']] },
  principios: { linea: 'Complétala: ¿qué pasó y qué te costó?', o: [
    ['Renuncié a algo', 'Renuncié a…'],
    ['Devolví algo', 'Devolví…'],
    ['Dije una verdad', 'Dije la verdad sobre…'],
    ['Dije que no', 'Dije que no a…'],
    ['Defendí a alguien', 'Defendí a…'],
    ['Perdí dinero', 'Perdí dinero por…'],
    ['Terminé una relación', 'Terminé una relación porque…'],
    ['No encuentro una', 'Hoy no encuentro una decisión así.']] },
  amigos: { linea: 'Una línea tuya: ¿qué le ha costado eso a alguien que te quiere?', grupos: [
    ['Lo mejor', '', [
      ['Siempre estoy', 'Lo mejor de mí: siempre estoy cuando me necesitan.'],
      ['Hago reír', 'Lo mejor de mí: hago reír hasta en días malos.'],
      ['Sé escuchar', 'Lo mejor de mí: sé escuchar sin juzgar.'],
      ['Resuelvo', 'Lo mejor de mí: resuelvo cuando los demás se bloquean.'],
      ['Soy leal', 'Lo mejor de mí: la lealtad, pase lo que pase.']]],
    ['Lo difícil', '', [
      ['Me cuesta ceder', 'Lo difícil: me cuesta ceder cuando creo tener razón.'],
      ['Me cierro', 'Lo difícil: me cierro y no digo qué me pasa.'],
      ['Poca paciencia', 'Lo difícil: pierdo la paciencia rápido.'],
      ['Quiero controlar', 'Lo difícil: quiero tener todo bajo control.'],
      ['Desaparezco', 'Lo difícil: desaparezco cuando tengo mucho trabajo.'],
      ['Digo todo directo', 'Lo difícil: digo las cosas sin medir cómo caen.'],
      ['Doy de más', 'Lo difícil: doy de más y luego lo resiento.']]]] },
  humor_texto: { linea: 'Una línea tuya: ¿qué fue lo último que te hizo reír?', o: [
    ['Me río de mí', 'Me río primero de mí.'],
    ['Chistes malos', 'Los chistes malos son mi debilidad.'],
    ['Mando memes', 'Digo te quiero mandando memes.'],
    ['Apodos e internos', 'Invento apodos y chistes que solo entendemos dos.'],
    ['Comedia y stand-up', 'Veo comedia y stand-up seguido.'],
    ['Cuento anécdotas', 'Cuento anécdotas y las exagero.'],
    ['No a las burlas', 'No me da risa cuando se burlan de alguien.']] },
  discusion_por: { linea: 'Una línea basta: ¿qué la detonó?', o: [
    ['Tiempo', 'Fue por el tiempo que nos dábamos.'],
    ['Dinero', 'Fue por dinero.'],
    ['Familia', 'Fue por temas de familia.'],
    ['Celos', 'Fue por celos o desconfianza.'],
    ['Casa', 'Fue por las tareas de la casa.'],
    ['Cómo se dijo', 'Fue más por el tono que por el tema.'],
    ['Algo acumulado', 'Fue por algo que venía de tiempo atrás.'],
    ['Planes distintos', 'Queríamos cosas distintas a futuro.']] },
  discusion_hice: { linea: 'Una línea basta: lo que hiciste tú, no la otra persona.', o: [
    ['Lo hablé', 'Pedí que lo habláramos con calma.'],
    ['Escuché', 'Escuché completo antes de contestar.'],
    ['Alcé la voz', 'Alcé la voz y dije cosas que no sentía.'],
    ['Me callé', 'Guardé silencio hasta que se me pasó.'],
    ['Me fui', 'Salí de ahí para no pelear.'],
    ['Ofrecí disculpas', 'Di el primer paso para disculparme.'],
    ['Me defendí', 'Me puse a defenderme en lugar de entender.']] },
  discusion_termino: { linea: 'Una línea basta: ¿cómo están hoy?', o: [
    ['Lo resolvimos', 'Lo hablamos y quedamos mejor que antes.'],
    ['Hicimos un acuerdo', 'Llegamos a un acuerdo y se ha cumplido.'],
    ['Lo dejamos pasar', 'Lo dejamos pasar sin volver a tocarlo.'],
    ['Sigue pendiente', 'Todavía está pendiente.'],
    ['Nos alejamos', 'Nos alejamos después de eso.'],
    ['Días sin hablar', 'Pasamos días sin hablarnos y luego se arregló.']] },
  reparacion: { linea: 'Una línea tuya: ¿qué gesto te desarma?', o: [
    ['Un abrazo', 'Un abrazo me baja la guardia.'],
    ['Que lo reconozca', 'Necesito que se reconozca lo que pasó.'],
    ['No dormir enojados', 'No me gusta dormir con un pleito abierto.'],
    ['Que no me persiga', 'Si me persiguen cuando estoy mal, me cierro más.'],
    ['Que me busque', 'Necesito que me busquen y no me dejen sin respuesta.'],
    ['El humor', 'Una broma a tiempo me regresa.'],
    ['Doy el primer paso', 'Puedo dar el primer paso aunque siga con enojo.']] },
  aprendi: { linea: 'Una línea tuya: ¿cómo se vería ese cambio en un día normal?', o: [
    ['Hablar antes', 'La próxima vez diría lo que me molesta antes de que se junte.'],
    ['Poner límites', 'La próxima vez pondría límites desde el principio.'],
    ['Dar más tiempo', 'La próxima vez le daría más tiempo a la relación.'],
    ['Escuchar más', 'La próxima vez escucharía más y tendría menos prisa por ganar.'],
    ['No querer cambiar al otro', 'La próxima vez no intentaría cambiar a la otra persona.'],
    ['No perderme', 'La próxima vez no dejaría mis amigos ni mis cosas.'],
    ['Irme a tiempo', 'La próxima vez me iría en cuanto supiera que no era ahí.'],
    ['Aún no tengo una', 'Todavía no he tenido una relación importante.']] },
  intimidad: { linea: 'Opcional. Solo si quieres agregar algo con tus palabras.', o: [] },
  cuidado_texto: { linea: 'Una línea tuya: ¿quién era y qué le pasaba?', o: [
    ['Fui sin preguntar', 'Llegué sin que me lo pidieran.'],
    ['Pasé la noche ahí', 'Pasé la noche a su lado en el hospital o en su casa.'],
    ['Llevé comida', 'Llevé comida y me encargué de lo pendiente.'],
    ['Escuché', 'Dejé que hablara sin dar consejos.'],
    ['Llamé diario', 'Llamé todos los días hasta que estuvo mejor.'],
    ['Resolví trámites', 'Me hice cargo de los trámites y los gastos.'],
    ['Di espacio', 'Le di su espacio y avisé que ahí estaba.'],
    ['Me cuesta', 'Me cuesta saber qué hacer cuando alguien está mal.']] },
  domingo: { linea: 'Una línea tuya: ¿qué no puede pasar ese día?', o: [
    ['Sin alarma', 'Despierto sin alarma.'],
    ['Desayuno largo', 'El desayuno es largo y sin prisa.'],
    ['Salgo temprano', 'Salgo temprano a moverme.'],
    ['Voy a misa', 'Voy a misa o al servicio.'],
    ['Comida con todos', 'La comida es con mucha gente.'],
    ['Película y siesta', 'En la tarde hay película y siesta.'],
    ['Sin celular', 'Dejo el celular lejos.'],
    ['Preparo la semana', 'En la noche preparo la semana.']] },
  malinterpretan: { linea: 'Una línea tuya: ¿qué debe saber tu pareja desde el día uno?', o: [
    ['Parezco distante', 'La gente cree que soy distante, pero en realidad me toma tiempo abrirme.'],
    ['Parezco fuerte', 'La gente cree que puedo con todo, pero en realidad también necesito que me cuiden.'],
    ['Parezco enojado/a', 'La gente cree que estoy de malas, pero en realidad estoy pensando.'],
    ['Parezco muy fiestero/a', 'La gente cree que solo quiero fiesta, pero en realidad disfruto mucho mi casa.'],
    ['Parezco frío/a', 'La gente cree que no siento, pero en realidad me cuesta decirlo.'],
    ['Parezco intenso/a', 'La gente cree que exagero, pero en realidad me importan mucho las cosas.'],
    ['Silencio no es enojo', 'Cuando me quedo en silencio no es enojo: estoy recargando.'],
    ['Solo trabajo', 'La gente cree que solo pienso en trabajar, pero en realidad quiero llegar a casa con alguien.']] },
  soltero: { linea: 'Una línea tuya: ¿qué has elegido, evitado o temido tú?', o: [
    ['Puse el trabajo primero', 'Durante años puse el trabajo primero.'],
    ['Me voy antes', 'Cuando se pone serio, encuentro un motivo para irme.'],
    ['Me cuesta abrirme', 'Me cuesta abrirme y la otra persona se cansa de esperar.'],
    ['Elijo mal', 'He elegido a personas que no querían lo mismo que yo.'],
    ['Vengo de algo largo', 'Salí de una relación larga y quise darme tiempo.'],
    ['Conozco poca gente', 'Mi rutina es la misma y casi no conozco gente nueva.'],
    ['Exijo mucho', 'Pido mucho y a veces descarto muy rápido.'],
    ['Estoy bien así', 'Disfruto mi soltería y no quise apurarme.'],
    ['Mis hijos primero', 'Mis hijos han sido mi prioridad.']] },
  carta: { linea: 'Y ahora una línea que solo tú podrías escribirle. Es lo primero que va a leer de ti.', grupos: [
    ['Te prometo', 'te pido', [
      ['Presencia', 'Te prometo presencia: el celular lejos cuando hablemos.'],
      ['Honestidad', 'Te prometo honestidad, aunque me cueste decirlo.'],
      ['Paciencia', 'Te prometo paciencia en tus días difíciles.'],
      ['Risa', 'Te prometo risa, también cuando algo salga mal.'],
      ['Cuidarte', 'Te prometo cuidarte en lo de todos los días.'],
      ['Lealtad', 'Te prometo lealtad, me veas o no.'],
      ['Equipo', 'Te prometo hacer equipo contigo.'],
      ['Crecer', 'Te prometo crecer y no quedarme donde estoy.'],
      ['Ternura', 'Te prometo ternura sin que haga falta pedirla.'],
      ['Calma', 'Te prometo calma cuando haya tormenta.']]],
    ['Te pido', '', [
      ['Honestidad', 'Te pido honestidad, aunque duela.'],
      ['Paciencia', 'Te pido paciencia en mis días malos.'],
      ['Presencia', 'Te pido presencia, sin pantallas de por medio.'],
      ['Libertad', 'Te pido libertad para tener también mi propio mundo.'],
      ['Respeto', 'Te pido respeto, sobre todo al discutir.'],
      ['Lealtad', 'Te pido lealtad.'],
      ['Equipo', 'Te pido que hagamos equipo.'],
      ['Ternura', 'Te pido ternura en lo cotidiano.'],
      ['Humor', 'Te pido humor para los lunes.'],
      ['Crecer', 'Te pido crecer a mi lado.']]]] },
  // Cómo se maneja, nunca prácticas (decisión de Ricardo: en lo íntimo no se sugieren opciones de ese tipo)
  desajuste: { linea: 'Una línea basta: ¿qué hiciste tú?', o: [
    ['Lo hablé', 'Lo hablé con palabras y sin drama.'],
    ['Tuve paciencia', 'Esperé sin hacerlo sentir como un problema.'],
    ['Busqué otra cercanía', 'Busqué estar cerca de otra forma.'],
    ['Me alejé', 'Puse distancia y no dije por qué.'],
    ['Reclamé', 'Lo reclamé y se volvió pleito.'],
    ['Cedí', 'Cedí sin tener ganas.'],
    ['Me sentí mal', 'Lo tomé como un rechazo.'],
    ['No lo he vivido', 'No me ha tocado vivirlo.']] },
  practicas_texto: { linea: 'Una línea basta: ¿qué haces y qué te da?', o: [
    ['Todos los días', 'Lo hago todos los días, aunque sea un rato corto.'],
    ['Cada semana', 'Lo hago cada semana, casi sin falta.'],
    ['Por temporadas', 'Va por temporadas.'],
    ['En días difíciles', 'Regreso a eso en los días difíciles.'],
    ['A solas', 'Prefiero hacerlo a solas.'],
    ['En comunidad', 'Lo vivo en comunidad.'],
    ['Quiero empezar', 'Me gustaría empezar, aún no lo logro.'],
    ['No lo necesito', 'Hoy no lo echo de menos.']] },
  cambie: { linea: 'Complétala: ¿qué pensabas antes y qué te lo mostró?', o: [
    ['Antes creía', 'Antes creía que…'],
    ['Me lo mostró alguien', 'Alguien me hizo ver que…'],
    ['Un error', 'Un error me enseñó que…'],
    ['La terapia', 'En terapia entendí que…'],
    ['Una pérdida', 'Una pérdida me enseñó que…'],
    ['Ser papá o mamá', 'Tener hijos me cambió la idea de…'],
    ['No recuerdo una', 'No recuerdo haber cambiado así.']] },
};

// Todas las etiquetas de una parte, en orden: { l, f, arranque, antes }
export const listaDe = (id) => {
  const e = ETIQUETAS[id]; if (!e) return [];
  const de = (o, antes = '') => o.map(([l, frase]) => ({ l, f: frase.replace(/…$/, ''), arranque: frase.endsWith('…'), antes }));
  return e.grupos ? e.grupos.flatMap(([, antes, o]) => de(o, antes)) : de(e.o);
};

// Lo que dice un texto: cuántas etiquetas tocó y qué escribió con sus palabras. Un arranque cuenta solo si lo completó.
export function evidencia(id, texto) {
  let propio = String(texto || ''), tocadas = 0, arranque = false;
  for (const x of listaDe(id)) if (propio.includes(x.f)) { propio = propio.replace(x.f, ' '); if (x.arranque) arranque = true; else tocadas++; }
  propio = propio.replace(/\s+/g, ' ').trim();
  return { tocadas: tocadas + (arranque && propio.length >= 25 ? 1 : 0), propio };
}
// Cuánto cuenta, en letras: una etiqueta vale lo que una frase de 110, hasta tres. Junto a una etiqueta, la línea propia
// va al grano y cuenta doble (hasta 100 letras): con dos etiquetas y una línea se llega a donde antes pedía un párrafo.
// Solo con etiquetas se llega a medias. Sin etiquetas, cuenta igual que siempre.
export const VALE = 110, TOPE = 3;
export const peso = (id, texto) => { const e = evidencia(id, texto); return e.tocadas ? e.propio.length + Math.min(100, e.propio.length) + VALE * Math.min(TOPE, e.tocadas) : String(texto || '').trim().length; };

// Pone o quita una etiqueta y devuelve el texto nuevo. `seguir`: quedó un arranque por completar
export function alternar(id, texto, i) {
  const x = listaDe(id)[i]; let t = String(texto || ''); if (!x) return { texto: t, seguir: false };
  if (t.includes(x.f)) {
    if (x.arranque && !t.trimEnd().endsWith(x.f.trimEnd())) return { texto: t, seguir: true, en: t.indexOf(x.f) + x.f.length }; // ya la completó: no se borra lo suyo
    return { texto: t.replace(x.f, '').replace(/[ \t]{2,}/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim(), seguir: false };
  }
  const frase = x.f + (x.arranque ? ' ' : '');
  const corte = x.antes ? t.toLowerCase().indexOf(x.antes) : -1;
  if (corte >= 0) return { texto: [t.slice(0, corte).trim(), frase.trim()].filter(Boolean).join(' ') + '\n\n' + t.slice(corte), seguir: false };
  t = t.trim();
  const cierre = t && !/[.!?…:]$/.test(t) ? '.' : '';
  const sep = !t ? '' : id === 'carta' && x.f.startsWith('Te pido') && !/te pido/i.test(t) ? '\n\n' : ' ';
  return { texto: t + cierre + sep + frase, seguir: x.arranque, en: undefined };
}
// RLR
