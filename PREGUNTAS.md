# El cuestionario

<!-- Autor: Ricardo López Reyero · RLR · rev 181218 -->

**33 preguntas base** + el **Módulo Profundo** (P34–P43): intimidad sexual y nivel de conciencia. El módulo se responde al final, con su propio encuadre de privacidad, porque ahí viven las coincidencias que las 33 solas no pueden garantizar.

Mismo cuestionario para todas las personas. La fuente de verdad del texto exacto de cada pregunta y de sus opciones es [`public/js/preguntas.js`](public/js/preguntas.js); este documento explica **por qué** existe cada una.

## Versión 2 · qué cambió y por qué

La numeración de las 41 preguntas no cambió. Lo que cambió son **anclas estructuradas** (un toque rápido junto a cada pregunta abierta) y la **revisión de lo sexual y lo espiritual**. Cada respuesta se guarda con un código estable.

| Pregunta | Nuevo en v2 | Por qué |
|---|---|---|
| P1 | **Soy / Busco** | Faltaba lo más básico: quién busca a quién, en las dos direcciones. |
| P3 | **¿Aceptarías una pareja que ya tiene hijos?** | "Ya tengo hijos" contra "no acepto hijos del otro" es de los vetos más comunes y no existía. |
| P4 | **Tradición · qué tan presente está en tu semana · formación espiritual de los hijos** | Separar qué crees, qué tanto lo vives y qué tanto necesitas compartirlo. Compartir la práctica protege más que compartir la etiqueta. Los hijos son donde chocan las parejas de tradiciones distintas. |
| P5 | **Exclusividad en 3 niveles · ritmo para formar hogar** | "No" a "¿la exclusividad es innegociable?" no significaba "quiero relación abierta". Y quien quiere hogar en 1–2 años no embona con quien no tiene calendario. |
| P6 | Dónde es ese martes | Ciudad grande, mediana, campo, mar o sin lugar fijo. |
| P7 | La familia de origen en una frase | Muy presente / con límites / distante. |
| P8 | Tu ambición y la que esperas del otro | La doble dirección que el texto pedía, ahora medible. |
| P9 | 3 ejes de vida bien vivida | La "función objetivo" de cada persona, comparable. |
| P10 | Elige tus 3 valores | El texto sigue pidiendo los ejemplos. |
| P13 | Hacia dónde te inclinas | Para que "innegociable" pueda cruzarse. "Prefiero no decirlo" nunca quita coincidencias. |
| P17 | Tipo de humor | El humor es casi imposible de fingir; ahora también es comparable. |
| P21 | Lo que necesitas tras pelear · lo que sabes ofrecer | El cruce necesidad ⟷ oferta, sin interpretación. |
| P25 | **Importancia de lo íntimo (1–5) · facilidad para hablarlo (1–5)** | Hablar de lo íntimo predice satisfacción; la importancia define el peso personal de la dimensión. |
| P26 | Cómo cuidas | Se cruza con lo que el otro necesita recibir. |
| P29 | De qué está hecho tu domingo | Descanso, familia, culto, deporte, naturaleza… |
| P30 | Qué rol preferirías (si eliges roles claros) | "Roles claros" solo funciona con roles complementarios. |
| P34 | **Cómo aparece tu deseo: espontáneo, responsivo o depende** | En muchas personas el deseo aparece cuando ya empezó la cercanía. Ninguno es mejor, y cambia cómo se lee una brecha de frecuencia. |
| P36 | **Qué te enciende y qué te apaga (hasta 3 y 3)** | Casi todo pasa durante el día: se cruza con cómo da cariño la otra persona, no con prácticas. |
| P38 | **Rejilla de innegociables**: esperar al matrimonio, explorar cosas nuevas, pornografía en la relación, planificación solo natural — "lo necesito / lo acepto / no lo acepto" | El veto íntimo pasa de "semántico" y frágil a determinista y explicable. Esperar al matrimonio es donde la fe y lo íntimo se tocan. |
| P39 | **Prácticas reales · compartirlas o que te las respeten** | Querer compartir y necesitar respeto son necesidades distintas. |

El detalle de cómo el motor usa cada una está en [MODELO.md](MODELO.md).

## Formato de cada pregunta (15 dic 2026)

| Formato | Preguntas |
|---|---|
| **Puro toque** (avanza sola al terminar) | 2, 3, 5, 12, 13, 14, 15, 18, 19, 23, 24, 27, 28, 30, 34, 35, 39, 40, 42 |
| **Toque + etiquetas + una línea** | 6, 7, 8, 9, 10, 17, 21, 26, 29, 41 |
| **Etiquetas + una línea** | 16, 20 (tres renglones), 22, 31, 32, 37 |
| **Arranque para completar** | 11, 43 |
| **Carta armada con «Te prometo» y «Te pido»** | 33 |
| **Toque + texto opcional** | 1, 4, 25, 36, 38 |

Las etiquetas viven en [`public/js/etiquetas.js`](public/js/etiquetas.js), con las reglas para agregar una.

Convenciones:
- 🚫 = alimenta un **filtro duro** (eliminatorio, ver MODELO.md)
- Cada pregunta indica su dimensión y qué extrae el algoritmo de ella.

---

## Bloque 1 · Filtros y logística

**1. (OM) 🚫 ¿Cuál es tu edad, y qué rango de edad considerarías realmente para tu pareja?**
*Extrae:* filtro bidireccional de edad. Solo hay match si cada uno cae en el rango del otro.

**2. (OM) 🚫 ¿En qué ciudad vives, y qué tan lejos llegarías por la persona correcta?**
- No me movería de mi ciudad
- Me movería dentro de mi país
- Me movería a otro país
- A donde sea, si es la persona correcta

*Extrae:* viabilidad geográfica real. La distancia no mata matches; la inflexibilidad mutua sí.

**3. (OM) 🚫 ¿Quieres hijos?**
- Sí, con certeza
- Me inclino a que sí
- Me inclino a que no
- No, con certeza
- Ya tengo hijos y quiero más
- Ya tengo hijos y no quiero más

*Extrae:* el dealbreaker más documentado que existe. Los "con certeza" opuestos jamás se cruzan; los "me inclino" tienen zona de compatibilidad parcial.

**4. (OM) 🚫 ¿Qué papel juega la religión o espiritualidad en tu vida, y qué tan importante es que tu pareja la comparta?**
Parte 1: qué practicas/crees (abierta corta). Parte 2:
- No me importa lo que crea mi pareja
- Prefiero que sea compatible, pero es negociable
- Necesito que comparta mi fe / mi ausencia de fe

*Extrae:* filtro condicional. Solo es eliminatorio si al menos uno lo declara innegociable.

**5. (OM) 🚫 ¿Qué estás buscando exactamente?**
- Relación de por vida, con matrimonio
- Relación de por vida, con o sin matrimonio
- Relación seria, y ver hasta dónde llega

Y: ¿la exclusividad total es innegociable para ti? (Sí / No)

*Extrae:* alineación de intención. Este sistema existe para relaciones definitivas; la pregunta calibra qué tan definitiva.

---

## Bloque 2 · Visión de vida

**6. (A) Describe un martes normal de tu vida ideal dentro de 10 años. ¿Dónde despiertas, quién está contigo, qué haces de la mañana a la noche?**
*Extrae:* la visión de vida *real*, no la declarada. Pedimos un martes, no "tus sueños": la vida en pareja es de martes, no de bodas. El algoritmo compara escenarios (ciudad/campo, hijos presentes, ritmo, rol del trabajo) por similitud semántica.

**7. (A) ¿Qué papel juega tu familia de origen en tu vida hoy, y qué papel esperas que juegue en tu relación de pareja?**
*Extrae:* en Latinoamérica, la suegra es una variable de primer orden. Mide enredo vs. distancia familiar y expectativas de frecuencia/influencia.

**8. (A) ¿Qué papel juega el trabajo y la ambición en tu vida — y qué esperas del trabajo y la ambición de tu pareja?**
*Extrae:* doble señal (yo ofrezco / yo busco) en la dimensión carrera. Detecta pares inviables (dos carreras centrales sin flexibilidad) y pares complementarios deseados por ambos.

**9. (A) Para ti, ¿qué es una vida bien vivida?**
*Extrae:* la función objetivo de la persona. Es la pregunta con mayor peso semántico del bloque: dos personas con definiciones incompatibles de éxito se desgastan aunque todo lo demás cuadre.

---

## Bloque 3 · Valores en acción

**10. (A) ¿Cuáles son los 3 valores que no negocias — y cómo se ven en tu vida diaria, con ejemplos concretos, no en teoría?**
*Extrae:* valores demostrados vs. declarados. "Honestidad" no dice nada; "devolví un pago duplicado que nadie habría notado" dice todo. El algoritmo pondera los ejemplos más que las etiquetas.

**11. (A) Cuéntame una decisión difícil en la que elegiste tus principios por encima de tu conveniencia.**
*Extrae:* integridad bajo costo. También alimenta la rúbrica de madurez: la incapacidad de citar una sola instancia es señal en sí misma.

**12. (OM) Sobre el dinero: ¿cómo eres tú, y cómo imaginas manejarlo en pareja?**
Parte 1: Ahorrador / Equilibrado / Disfruto gastar lo que gano.
Parte 2: Todo en común / Una parte común y una individual / Cuentas separadas.

*Extrae:* el dinero es la primera causa de conflicto conyugal. Similitud en parte 1, compatibilidad exacta en parte 2.

**13. (OM) ¿Qué tan importante es que tu pareja coincida contigo en visión política y social?**
- Nada: se puede querer a alguien que vota distinto
- Algo: prefiero afinidad, tolero diferencia
- Mucho: necesito afinidad en lo esencial
- Innegociable 🚫

*Extrae:* no preguntamos *qué* piensas (invasivo y polarizante); preguntamos cuánto te importa la coincidencia. Solo filtra si alguien lo declara innegociable — y en ese caso el cruce se hace contra la abierta #9 y #10.

---

## Bloque 4 · Personalidad y energía

**14. (OM) ¿Cómo recargas energía, y cómo es tu viernes ideal?**
Parte 1: Solo o con muy poca gente / Depende / Rodeado de gente.
Parte 2: Casa y calma / Plan pequeño (cena, cine, amigos cercanos) / Fiesta o evento social grande.

*Extrae:* introversión/extroversión funcional. Se permite complementariedad moderada (un grado de distancia), nunca extremos opuestos.

**15. (OM) ¿Cómo te llevas con el orden y los planes?**
- Planifico casi todo y me gusta así
- Estructura flexible: plan general, improvisación en los detalles
- Fluyo: los planes me estorban

*Extrae:* conciencia/orden (el rasgo Big Five más correlacionado con estabilidad conyugal). Un escalón de diferencia es sano; dos es fricción diaria.

**16. (A) ¿Qué dirían tus mejores amigos que es lo mejor de ti — y qué es lo más difícil de ti? Sé honesto/a en la segunda parte.**
*Extrae:* autoimagen triangulada + autocrítica real. La segunda mitad alimenta la rúbrica de autoconocimiento y se cruza con la #32 para detectar respuestas de aparador.

**17. (A) ¿Qué te hace reír de verdad? Describe tu humor con ejemplos: la última vez que lloraste de risa, qué compartes, qué te parece infantil o de mal gusto.**
*Extrae:* compatibilidad de humor — uno de los predictores más subestimados de química sostenida, y casi imposible de fingir con ejemplos concretos. Matching semántico puro.

**18. (OM) Entre estabilidad y aventura, ¿dónde vives tú? (escala 1–5)**
1 = Amo mi rutina y mi base · 5 = Necesito cambio constante: viajes, mudanzas, proyectos nuevos.

*Extrae:* apertura a la experiencia. Similitud con tolerancia de ±1.

---

## Bloque 5 · Conflicto y reparación

**19. (OM) Cuando algo de tu pareja te molesta de verdad, ¿qué haces la mayoría de las veces? (la de verdad, no la ideal)**
- Lo digo en el momento, a veces en caliente
- Espero a calmarme y lo hablo pronto
- Me lo guardo, y a veces se acumula hasta que explota
- Tiendo a evitar el tema esperando que pase

*Extrae:* estilo de conflicto. Las combinaciones peligrosas (demandante+evasivo, doble acumulador) se penalizan fuerte: Gottman muestra que *cómo* discute una pareja predice mejor su futuro que *cuánto* discute.

**20. (A) Describe tu última discusión importante con alguien que amas: por qué fue, cómo actuaste tú, y cómo terminó.**
*Extrae:* conducta real en conflicto, contada en primera persona. La rúbrica busca: ¿asume su parte o solo narra la culpa del otro? ¿Hubo reparación? Es de las preguntas con más peso del cuestionario.

**21. (A) Después de una pelea fuerte con tu pareja, ¿qué necesitas tú para volver a estar bien — y qué eres capaz de ofrecerle al otro?**
*Extrae:* protocolo de reparación en ambas direcciones. El match cruza: lo que A necesita ⟷ lo que B ofrece, y viceversa. Dos personas que necesitan espacio son compatibles; una que necesita resolver ya con una que necesita 3 días de silencio, no.

**22. (A) ¿Qué aprendiste de tu relación pasada más importante? Qué harías diferente **tú** — no qué debió hacer diferente la otra persona.**
*Extrae:* capacidad de aprendizaje y responsabilidad. La instrucción entre asteriscos es deliberada: quien aún así responde culpando al ex, acaba de responder otra pregunta más importante.

---

## Bloque 6 · Afecto e intimidad

**23. (OM) Ordena de mayor a menor cómo sientes con más fuerza que te aman:**
Tiempo de calidad · Palabras y reconocimiento · Contacto físico · Detalles y regalos · Actos de servicio (que hagan cosas por ti).
Y ahora ordena cómo *demuestras* amor tú.

*Extrae:* la doble matriz dar/recibir. El match no compara tu lista con la suya: compara **lo que tú necesitas recibir con lo que el otro da naturalmente**, en ambas direcciones. Aquí la complementariedad correcta vale más que la similitud.

**24. (OM) ¿Cuánta cercanía necesitas en pareja?**
- Compartirlo casi todo: planes, amigos, tiempo
- Muy juntos, pero cada quien con su mundo propio
- Mucha independencia: nos elegimos, no nos absorbemos

*Extrae:* apego y necesidad de autonomía. Un escalón de diferencia es la fuente clásica del ciclo perseguir-huir; se pondera fuerte.

**25. (A) ¿Qué papel juega la intimidad física en una relación para ti, y qué tan fácil te resulta hablar de lo que necesitas?**
*Extrae:* importancia relativa de lo físico/sexual y capacidad de comunicarlo — formulada para que cualquiera pueda responderla con comodidad y el nivel de detalle que elija. El algoritmo compara importancia declarada y apertura comunicativa, no prácticas.

**26. (A) Cuando alguien que amas está en su peor momento, ¿cómo lo cuidas? Da un ejemplo real.**
*Extrae:* estilo de cuidado demostrado. Se cruza con lo que el otro dijo necesitar en la #21 y la #23. Los ejemplos reales separan a quien cuida de quien dice que cuida.

---

## Bloque 7 · Vida cotidiana

**27. (OM) Hábitos — marca cómo eres tú y qué aceptas en tu pareja:**
Alcohol (nada / social / frecuente) · Tabaco o vape (no / ocasional / sí) · Ejercicio (nada / a veces / parte de mi vida) · **Comida (v2.1): cuido mucho lo que como / equilibrado, sin obsesión / como lo que se me antoja**, y en tu pareja aceptas hasta: solo alguien que se cuida / equilibrado está bien / me da igual · **Cocinar (v2.1):** me gusta y lo hago seguido / a veces, lo básico / no cocino · Mascotas (tengo y son familia / me gustan / prefiero sin mascotas — alergias cuentan).

*Sobre la comida:* «solo alguien que se cuida» contra «como lo que se me antoja» es eliminatorio (filtro suave, reconsiderable). El punto medio nunca veta: quien acepta «equilibrado» cruza con quien se cuida y con quien va en equilibrio, y solo pierde puntos contra quien come por antojo. Dos personas que no cocinan reciben una nota, no un castigo.

*Extrae:* matriz tolerancia × hábito en ambas direcciones. Barata de responder, altísimo valor: la mitad de la fricción doméstica vive aquí. 🚫 parcial: un "no acepto" contra un hábito declarado es eliminatorio.

**28. (OM) Tu ritmo y tu espacio:**
¿Madrugas o trasnochas? (madrugador / flexible / nocturno) · ¿Qué tan ordenada está tu casa hoy, del 1 al 5? · ¿Qué tanto te molesta el desorden del otro? (poco / algo / mucho)

*Extrae:* cronotipos y umbral de orden. Nota el diseño: preguntamos tu orden *real* y tu *tolerancia* — porque el conflicto no viene del desorden, viene de la brecha entre el desorden de uno y el umbral del otro.

**29. (A) Describe tu domingo perfecto, de principio a fin.**
*Extrae:* la prueba de convivencia condensada. Dos domingos perfectos incompatibles (misa y comida familiar vs. resaca y series) son cientos de domingos negociados. Similitud semántica con la #6 y la #14 como verificación de consistencia.

**30. (OM) En la casa que compartan, ¿cómo imaginas la división de tareas y responsabilidades?**
- 50/50 explícito
- El que pueda en cada etapa, con flexibilidad
- Roles claros y distintos (uno provee más, otro sostiene más el hogar)
- Se conversa y se rediseña cada vez que cambie la vida

*Extrae:* expectativas de roles — el conflicto estructural más común de las parejas modernas. Compatibilidad exacta o adyacente; "roles claros" solo cruza con quien quiere el rol inverso.

---

## Bloque 8 · Profundidad y verdad

**31. (A) ¿Qué es algo de ti que la gente suele malinterpretar — y qué te gustaría que tu pareja entendiera de ti desde el día uno?**
*Extrae:* el manual de instrucciones que nadie pide en una primera cita. Alta señal semántica para el cruce necesidades⟷oferta, y humaniza el match cuando se notifica.

**32. (A) ¿Por qué crees que sigues soltero/a? Responde con honestidad — sin humildad falsa y sin culpar al resto del mundo.**
*Extrae:* la pregunta más dura y más informativa del cuestionario. La rúbrica evalúa autoconocimiento, responsabilidad y realismo. Se cruza con la #16 y la #22: tres oportunidades de decir la verdad sobre uno mismo.

**33. (A) Escríbele una carta corta a tu futura pareja: qué le prometes, y qué le pides.**
*Extrae:* el cierre perfecto para el matching bidireccional: promesas de A contra peticiones de B, y viceversa, en lenguaje natural. Además, si hay coincidencia de 90 % o más y los dos abren la puerta, esta carta es lo primero que la otra persona podrá leer de ti.

---

## Módulo Profundo (P34–P43)

Se presenta después de la P33 con dos pantallas de entrada: «Esto lo revisa el algoritmo» y «Y tú tienes el control». Después de la P40 hay un espacio libre y opcional para decirlo con sus palabras. El detalle está en [`docs/RECORRIDO.md`](docs/RECORRIDO.md).

### Intimidad (P34–P40)

La P25 mide cuánto importa lo físico y qué tan fácil te es hablarlo. Este bloque va a donde la P25 no llega. La incompatibilidad sexual no aparece en la primera cita: aparece en el año dos, y para entonces ya duele. Preguntamos antes.

**34. (OM) En una relación estable y buena, ¿cuál sería tu frecuencia ideal de intimidad sexual?**
- Varias veces por semana
- Una o dos veces por semana
- Algunas veces al mes
- La frecuencia me importa poco si hay conexión

Y: ¿qué tan negociable es esto para ti? (Muy negociable / Algo / Poco negociable)

*Extrae:* el desajuste de deseo es de los predictores más duros de insatisfacción conyugal. Similitud con tolerancia según negociabilidad declarada.

**35. (OM) Entre lo clásico y lo explorador, ¿dónde estás tú — y dónde necesitas que esté tu pareja?**
Tú: escala 1–5 (1 = lo tradicional me llena · 5 = explorar es parte esencial de mi sexualidad).
Tu pareja: Prefiero que sea como yo / Me gustaría que me abriera mundo / Necesito que respete mis límites sin presionarme.

*Extrae:* apertura sexual en doble dirección. Un 2 que quiere que le abran mundo cruza con un 4 paciente; un 2 que necesita respeto a sus límites, no.

**36. (A) ¿Qué te hace sentir profundamente deseado/a — y qué te apaga por completo?**
*Extrae:* el mapa de encendido/apagado, cruzado contra la forma natural de dar del otro (P23, P26, P35). Es la pregunta que convierte "hay química" en algo computable.

**37. (A) En tus relaciones pasadas, cuando uno quería y el otro no — ¿cómo lo manejaste tú? ¿Con palabras, con distancia, con reclamo, con paciencia?**
*Extrae:* conducta real ante el desajuste de deseo, que existirá en CUALQUIER pareja. Se evalúa con la misma rúbrica de responsabilidad que la P20: no importa el episodio, importa cómo lo navegas.

**38. (A) ¿Qué es innegociable para ti en lo sexual — como necesidad y como límite? Di la verdad completa: esta respuesta decide matches.**
*Extrae:* 🚫 filtro duro semántico. Una necesidad declarada de A contra un límite declarado de B mata el par, sin importar el resto. Es la pregunta más incómoda del sistema y la más barata: cuesta un minuto aquí o cuesta dos años después.

**39. (OM · v2.1) Cómo vives la intimidad en el día a día.**
Contacto físico no sexual que necesitas a diario (1–5) · La iniciativa (me gusta tomarla yo / que la tomen / los dos por igual) · Tu forma natural, hasta 2 (lento y sensual / intenso y apasionado / juguetón / tierno y cercano / aventurero) · Después, lo que más necesitas (abrazados un rato / hablar y reír / dormir enseguida / depende).

*Extrae:* la mayoría de los desencuentros sexuales no son de práctica: son de ritmo, de quién inicia y de qué pasa después. Contacto diario se compara en distancia; iniciativa premia el complemento (uno inicia, al otro le gusta que inicien) y castiga «a los dos les gusta que el otro inicie»; el estilo cruza iguales y vecinos (tierno~lento, juguetón~aventurero); «dormir enseguida» contra «abrazados un rato» baja.

**40. (OM · v2.1) Tu historia, tu cuerpo y cuando no hay ganas.**
Tu experiencia sexual (poca o ninguna / algunas relaciones / bastante) · La de tu pareja (me da igual / parecida a la mía / prefiero poca) · Cuando no tienes ganas (lo digo directo y con cariño / espero que se note / a veces cedo aunque no quiera / me cuesta decirlo y me alejo) · Cuando tu pareja no tiene ganas (lo tomo bien / me duele aunque lo entienda / suelo insistir un poco).

*Extrae:* la experiencia previa importa menos de lo que se cree, pero importa que los dos la vivan sin juicio: solo cuenta contra lo que cada uno declaró esperar. Y el «hoy no» existe en todas las parejas: «me cuesta decirlo» × «me cuesta decirlo» y «suelo insistir» × «a veces cedo» son las dos combinaciones que más bajan, con nota para cuidarlo. La rejilla de la P38 gana dos filas: pruebas de salud sexual antes de intimar y contarse fantasías sin juzgarse.

### Nivel de conciencia y vida interior (P41–P43)

La P4 mide religión como filtro social. Esto mide otra cosa: cómo trabajas tu interior y cuánto necesitas que tu pareja lo haga.

**39. (A) ¿Qué prácticas sostienen tu vida interior — meditación, oración, terapia, escribir, naturaleza, nada — y qué papel esperas que jueguen en tu vida en pareja?**
*Extrae:* prácticas reales vs. etiquetas. "Espiritual" no dice nada; "medito 20 minutos cada mañana y necesito ese espacio respetado" dice todo. Similitud semántica + cruce de expectativas.

**40. (OM) Sobre tu propio crecimiento: ¿dónde estás?**
- Estoy en paz con quien soy; no busco reinventarme
- Trabajo en mí cuando la vida lo exige
- El crecimiento constante (terapia, lectura, práctica) es central en mi vida

Y: ¿necesitas que tu pareja crezca contigo, o basta con que te acompañe?

*Extrae:* desnivel de conciencia — la fuente silenciosa de "ya no hablamos el mismo idioma" a los cinco años. Un escalón de diferencia cruza si la segunda respuesta es "basta con que acompañe"; dos escalones con "necesito que crezca conmigo", no.

**41. (A) Cuéntame la última vez que cambiaste de opinión sobre algo importante de ti mismo/a. ¿Qué te lo mostró?**
*Extrae:* conciencia demostrada, no declarada — la prueba de que la P40 no es pose. Alimenta la rúbrica de autoconocimiento junto con la 16, 22 y 32.

---

## Resumen del diseño

| Principio | Cómo se aplica |
|---|---|
| Doble captura (soy / busco) | 8, 21, 23, 25, 27, 33 preguntan explícitamente ambas direcciones |
| Conducta > declaración | 10, 11, 17, 20, 26 exigen ejemplos reales, no adjetivos |
| Consistencia cruzada | 6↔29, 16↔32, 22↔20, 14↔29 se verifican entre sí |
| Comodidad | Ninguna pregunta obliga a revelar detalles íntimos, traumas ni datos sensibles; la profundidad es opcional y elegida por quien responde |
| Anti-postureo | 19 ("la de verdad, no la ideal"), 22 y 32 traen la instrucción de honestidad incorporada |
