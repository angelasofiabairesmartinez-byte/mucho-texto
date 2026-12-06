// Textos de ejemplo de los libros digitales que trae la base (DML/053_recursodigital.sql).
// Son textos cortos y originales para la demostración: cada libro tiene tres capítulos.
// audio = true: el libro también tiene audiolibro en los datos de ejemplo.
export type LibroEjemplo = { libroId: number; audio: boolean; capitulos: { titulo: string; texto: string }[] };

export const LIBROS_EJEMPLO: LibroEjemplo[] = [
  {
    libroId: 1,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: La casa del almendro',
        texto: `La casa de los Ríos estaba a veinte pasos del agua, tan cerca que en invierno el río subía a saludar los escalones del corredor. Elena volvió después de doce años, con una maleta pequeña y la sensación de que nadie la esperaba.

El almendro seguía en el patio, más alto y más torcido. Debajo de él su abuela le había enseñado a contar las barcas que bajaban hacia el mar. Esa tarde no pasó ninguna. Solo el ruido del agua, que parecía decir su nombre despacio.`,
      },
      {
        titulo: 'Capítulo 2: Los que volvieron',
        texto: `Al día siguiente llegaron sus hermanos. Tomás traía el carro lleno de papeles y Marta traía a sus dos hijos, que corrieron directo al muelle. Nadie dijo la palabra herencia, pero todos la traían escondida en la ropa.

Cenaron en silencio. La abuela había dejado una carta para cada uno, con la letra temblorosa de sus últimos meses. Elena guardó la suya sin abrirla. Afuera, el río seguía creciendo, como si supiera algo que ellos todavía no.`,
      },
      {
        titulo: 'Capítulo 3: Lo que guarda el agua',
        texto: `La carta decía una sola cosa: que la casa no se vendía mientras el río tuviera memoria. Tomás se rió. Marta lloró. Elena salió al corredor y se sentó en el último escalón, con los pies casi tocando el agua.

Entonces entendió. La casa no era de ninguno; era de todos los que alguna vez se habían sentado ahí a mirar pasar el tiempo. Esa noche, por primera vez en años, los tres hermanos durmieron bajo el mismo techo.`,
      },
    ],
  },
  {
    libroId: 2,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: Cuando la luz se volvió extraña',
        texto: `A finales del siglo diecinueve, muchos físicos creían que ya lo sabían casi todo. Faltaban solo algunos detalles. Uno de ellos era la forma en que brillan los objetos calientes, como el hierro al rojo vivo.

Max Planck propuso una idea atrevida: la energía de la luz no se entrega de forma continua, sino en pequeños paquetes llamados cuantos. Fue el inicio de la física cuántica, una teoría que cambió para siempre nuestra manera de entender la materia.`,
      },
      {
        titulo: 'Capítulo 2: El tiempo no es igual para todos',
        texto: `En 1905, Albert Einstein publicó la teoría de la relatividad especial. Partió de una idea sencilla: la velocidad de la luz es la misma para cualquier observador, sin importar cómo se mueva.

De ahí salen consecuencias sorprendentes. Un reloj que viaja muy rápido avanza más despacio que uno quieto, y la masa y la energía son dos caras de lo mismo. Esa relación se resume en una de las ecuaciones más famosas: la energía es igual a la masa por la velocidad de la luz al cuadrado.`,
      },
      {
        titulo: 'Capítulo 3: La física en tu bolsillo',
        texto: `La física moderna no vive solo en los laboratorios. El teléfono que usas funciona gracias a los semiconductores, que se entienden con la mecánica cuántica. El GPS corrige sus relojes con la relatividad; sin esa corrección, te equivocaría por varios kilómetros al día.

Estudiar física moderna es aprender que el mundo es más raro y más hermoso de lo que parece. Y que muchas preguntas siguen abiertas, esperando a quien se atreva a hacerlas.`,
      },
    ],
  },
  {
    libroId: 3,
    audio: false,
    capitulos: [
      {
        titulo: 'Capítulo 1: Tu primer programa',
        texto: `Programar es darle instrucciones a una computadora en un lenguaje que pueda entender. C# es un lenguaje moderno, ordenado y muy usado para crear aplicaciones de escritorio, sitios web y videojuegos.

El primer programa de casi todos los cursos muestra un saludo en la pantalla. En C# basta una línea: Console.WriteLine seguido del texto entre comillas. Cuando lo ejecutas y aparece el mensaje, ya escribiste tu primer programa.`,
      },
      {
        titulo: 'Capítulo 2: Variables y decisiones',
        texto: `Una variable es una caja con nombre donde guardas un dato. En C# cada caja tiene un tipo: int para números enteros, decimal para dinero, string para texto y bool para verdadero o falso.

Con las instrucciones if y else el programa toma decisiones. Por ejemplo, si la edad es mayor o igual a dieciocho, muestra un mensaje; si no, muestra otro. Con estas dos ideas ya puedes resolver muchos problemas sencillos.`,
      },
      {
        titulo: 'Capítulo 3: Repetir sin cansarse',
        texto: `Las computadoras son excelentes repitiendo tareas. Para eso existen los ciclos. El ciclo for repite un bloque un número conocido de veces; el ciclo while lo repite mientras se cumpla una condición.

Con un ciclo puedes sumar las notas de una clase, recorrer una lista de libros o dibujar una tabla de multiplicar. Practica con ejercicios pequeños todos los días: así es como se aprende a programar.`,
      },
    ],
  },
  {
    libroId: 4,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: Antes de la colonia',
        texto: `Mucho antes de la llegada de los españoles, el territorio que hoy es Honduras ya estaba habitado por pueblos con culturas propias: lencas, mayas chortís, pech, tawahkas y tolupanes, entre otros.

En el occidente, la ciudad maya de Copán llegó a ser uno de los centros más importantes de Mesoamérica. Sus escalinatas y estelas, cubiertas de escritura, todavía cuentan la historia de reyes, astrónomos y artesanos.`,
      },
      {
        titulo: 'Capítulo 2: Conquista e independencia',
        texto: `En el siglo dieciséis comenzó la conquista española. Hubo resistencia indígena, y el nombre de Lempira quedó como símbolo de esa lucha. Durante casi tres siglos, la región fue parte de la Capitanía General de Guatemala.

El 15 de septiembre de 1821, Centroamérica declaró su independencia. Después vinieron años de la República Federal, en los que Francisco Morazán soñó con una región unida.`,
      },
      {
        titulo: 'Capítulo 3: El país de hoy',
        texto: `Durante el siglo veinte, Honduras vivió el auge del banano, cambios de gobierno y procesos de modernización. En 1982 entró en vigor la Constitución que todavía rige al país.

Hoy Honduras es un país joven, con una gran riqueza natural y cultural. Conocer su historia ayuda a entender sus retos y a imaginar el futuro que sus ciudadanos quieren construir.`,
      },
    ],
  },
  {
    libroId: 5,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: La escuela de una sola aula',
        texto: `Llegué a la aldea un lunes de febrero, con veinte años y un cartapacio lleno de ilusiones. La escuela era una sola aula de adobe, con un pizarrón agrietado y treinta niños de todas las edades.

Esa primera semana aprendí más que en todos mis años de estudio. Aprendí que un niño con hambre no puede aprender a dividir, y que una sonrisa en la mañana vale más que cualquier regla.`,
      },
      {
        titulo: 'Capítulo 2: Los caminos de invierno',
        texto: `En invierno, el río crecía y muchos alumnos no podían cruzar. Entonces yo cruzaba. Daba clase bajo un árbol del otro lado, con un cuaderno y un pedazo de tiza.

Así pasaron los años. Vi a mis primeros alumnos volverse padres, y luego vi a sus hijos sentarse en los mismos pupitres. Cada generación traía las mismas preguntas y nuevos sueños.`,
      },
      {
        titulo: 'Capítulo 3: Lo que queda',
        texto: `Después de cuarenta años, la escuela tiene tres aulas, una biblioteca pequeña y una computadora que todos cuidan como un tesoro. Yo ya no doy clase, pero paso cada mañana a saludar.

Si algo aprendí es que enseñar es sembrar en tierra que no siempre verás florecer. Pero florece. Siempre florece.`,
      },
    ],
  },
  {
    libroId: 6,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: El mapa del patio',
        texto: `Nico tenía siete años y una lupa enorme. Una mañana dibujó un mapa del patio de su casa, con una equis roja junto al árbol de mango.

—Ahí hay un tesoro —le dijo a su gata Pimienta.

Pimienta bostezó, pero lo siguió de todos modos. Juntos cruzaron el Gran Desierto, que en realidad era el arenero, y saltaron el Río Peligroso, que era la manguera del jardín.`,
      },
      {
        titulo: 'Capítulo 2: Los habitantes del mango',
        texto: `Junto al árbol, Nico encontró una fila de hormigas que cargaban hojas más grandes que ellas. Con la lupa vio a un escarabajo verde y brillante, y a una mariquita con siete puntos negros.

—¡Este es un reino entero! —exclamó.

Pimienta se acostó a la sombra mientras Nico anotaba todo en su cuaderno de explorador.`,
      },
      {
        titulo: 'Capítulo 3: El verdadero tesoro',
        texto: `Al final de la tarde, Nico no encontró oro ni joyas. Encontró algo mejor: un cuaderno lleno de dibujos de insectos, plantas y nubes con formas raras.

Esa noche se lo mostró a su abuela.

—Eres un gran explorador —le dijo ella—. Los mejores tesoros son las cosas que aprendemos a mirar.

Nico se durmió soñando con la expedición de mañana.`,
      },
    ],
  },
  {
    libroId: 7,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: La excursión',
        texto: `Sofía, Diego y Mateo se apuntaron a la excursión del colegio a la montaña de Celaque. Sofía llevaba la brújula, Diego la comida y Mateo una cámara vieja de su papá.

Al segundo día, la neblina bajó de golpe. Cuando se dieron cuenta, el resto del grupo ya no estaba. Solo se escuchaba el viento entre los pinos.`,
      },
      {
        titulo: 'Capítulo 2: El sendero escondido',
        texto: `Sofía revisó la brújula y recordó lo que les había enseñado el guía: si te pierdes, sigue el agua hacia abajo. Encontraron un arroyo y caminaron junto a él, ayudándose en las piedras resbalosas.

Mateo resbaló y se lastimó el tobillo. Diego compartió su último sándwich y le prestó el hombro para apoyarse. Nadie se quejó.`,
      },
      {
        titulo: 'Capítulo 3: De vuelta al campamento',
        texto: `Al atardecer escucharon un silbato. Era el guía, que los buscaba con linternas. Los tres corrieron, cojeando y riendo al mismo tiempo.

Esa noche, alrededor de la fogata, Mateo revisó su cámara. Había tomado una foto de los tres en medio de la neblina, abrazados. La llamaron La misión, y la guardaron como prueba de que juntos podían con todo.`,
      },
    ],
  },
  {
    libroId: 8,
    audio: true,
    capitulos: [
      {
        titulo: 'Primera parte: Amanecer',
        texto: `Despierta el cerro con su manta de neblina,
y el sol, sin prisa, enciende la colina.
Canta el guardabarranco su nota más clara,
como quien abre una ventana a la mañana.

Hay un rumor de río que baja contento,
llevando hojas secas y un poco de viento.
Todo comienza otra vez, sin miedo y sin ruido:
el día es un regalo que nadie ha pedido.`,
      },
      {
        titulo: 'Segunda parte: Raíces',
        texto: `Mi abuelo sembraba maíz y paciencia,
y hablaba de la lluvia como de una ciencia.
Me dijo: la tierra devuelve lo que se le da,
cuida la semilla y ella te cuidará.

Hoy guardo sus palabras como guardo una piedra,
pequeña y redonda, que nunca se quiebra.`,
      },
      {
        titulo: 'Tercera parte: Esperanza',
        texto: `Cuando la noche parece no tener orilla,
recuerda que existe la luz más sencilla:
la de una vela, una voz, una mano extendida,
la que nos devuelve las ganas de vida.

Que nadie te diga que es tarde o que es poco.
Mañana amanece. Lo dice este loco
que escribe versos cuando el gallo canta,
con la esperanza atada a la garganta.`,
      },
    ],
  },
  {
    libroId: 11,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: El plato equilibrado',
        texto: `Una forma sencilla de comer bien es imaginar el plato dividido en tres partes. La mitad, con verduras y frutas de colores. Un cuarto, con proteínas como frijoles, huevo, pollo o pescado. Y el otro cuarto, con cereales como arroz, tortilla o pan.

No se trata de comer perfecto todos los días, sino de que la mayoría de las comidas se parezcan a ese plato.`,
      },
      {
        titulo: 'Capítulo 2: Agua y azúcar',
        texto: `El agua es la mejor bebida para toda la familia. Los refrescos y jugos azucarados aportan mucha energía y casi ningún nutriente. Una buena costumbre es tener siempre una jarra de agua fresca en la mesa.

También conviene leer las etiquetas de los productos. Si el azúcar aparece entre los primeros ingredientes, ese producto debería ser algo ocasional.`,
      },
      {
        titulo: 'Capítulo 3: Comer en familia',
        texto: `Comer juntos, sin pantallas, ayuda a que los niños prueben alimentos nuevos y aprendan de lo que ven. Invítalos a lavar las verduras o a poner la mesa: quien ayuda a cocinar suele comer mejor.

Recuerda que esta guía es general. Si alguien de la familia tiene una condición de salud, lo mejor es consultar con un profesional.`,
      },
    ],
  },
  {
    libroId: 12,
    audio: false,
    capitulos: [
      {
        titulo: 'Capítulo 1: Aprender haciendo',
        texto: `El aula del siglo veintiuno no se parece a la de hace cien años. Los estudiantes aprenden más cuando hacen, preguntan y resuelven problemas reales, que cuando solo escuchan.

Las metodologías activas ponen al estudiante en el centro. El docente deja de ser el único que habla y se convierte en guía: propone retos, acompaña y ayuda a reflexionar sobre lo aprendido.`,
      },
      {
        titulo: 'Capítulo 2: Proyectos con sentido',
        texto: `En el aprendizaje basado en proyectos, los estudiantes trabajan durante varias semanas en una pregunta que les importa. Por ejemplo: ¿cómo podemos reducir la basura en nuestra escuela?

Para responderla investigan, miden, entrevistan y presentan una propuesta. En el camino practican matemáticas, lectura, ciencias y, sobre todo, trabajo en equipo.`,
      },
      {
        titulo: 'Capítulo 3: Evaluar para aprender',
        texto: `Evaluar no es solo poner una nota al final. La evaluación formativa ocurre durante todo el proceso: el docente observa, da retroalimentación y el estudiante corrige antes de entregar.

Una buena rúbrica explica con claridad qué se espera. Así el estudiante sabe hacia dónde va y puede evaluarse a sí mismo.`,
      },
    ],
  },
  {
    libroId: 13,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: Separa tu dinero',
        texto: `El error más común de quien empieza un negocio es mezclar el dinero de la casa con el de la empresa. Abre una cuenta o una caja solo para el negocio, y págate un sueldo fijo, aunque al principio sea pequeño.

Así sabrás de verdad si el negocio gana o pierde, y no te llevarás sorpresas a fin de mes.`,
      },
      {
        titulo: 'Capítulo 2: Conoce tus números',
        texto: `Todo emprendedor debe conocer tres números: cuánto vende, cuánto le cuesta producir y cuánto paga en gastos fijos como alquiler o luz.

Con ellos puedes calcular tu punto de equilibrio: las ventas mínimas que necesitas para no perder dinero. Si vendes más que eso, empiezas a ganar.`,
      },
      {
        titulo: 'Capítulo 3: Ahorra para lo inesperado',
        texto: `Un negocio sano tiene un fondo de emergencia, idealmente equivalente a tres meses de gastos fijos. Ese colchón te permite resistir un mes malo sin endeudarte.

Y cuando necesites un préstamo, compara la tasa de interés, el plazo y las comisiones. Un crédito bien usado hace crecer el negocio; uno mal elegido lo puede hundir.`,
      },
    ],
  },
  {
    libroId: 14,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: Empieza ridículamente pequeño',
        texto: `Queremos cambios grandes y rápidos: leer veinte libros al año, correr todos los días, aprender inglés en un mes. Por eso casi siempre fallamos.

El secreto es empezar con algo tan pequeño que sea imposible no hacerlo. Una página al día. Cinco minutos de caminata. Una palabra nueva. Lo importante no es el tamaño del hábito, sino no romper la cadena.`,
      },
      {
        titulo: 'Capítulo 2: Pega el hábito a otro',
        texto: `Es más fácil recordar un hábito nuevo si lo unes a uno que ya tienes. Por ejemplo: después de servirme el café, leo una página. Después de cepillarme los dientes, estiro un minuto.

A esto se le llama encadenar hábitos. Tu rutina diaria se convierte en una lista de recordatorios naturales.`,
      },
      {
        titulo: 'Capítulo 3: Celebra y repite',
        texto: `Cada vez que cumplas tu pequeño hábito, celébralo: marca una equis en un calendario o dite a ti mismo ¡bien hecho! El cerebro aprende a repetir lo que lo hace sentir bien.

Si fallas un día, no pasa nada. La regla es simple: nunca falles dos veces seguidas. Con el tiempo, los hábitos pequeños construyen una vida diferente.`,
      },
    ],
  },
  {
    libroId: 15,
    audio: false,
    capitulos: [
      {
        titulo: 'Capítulo 1: Qué es un argumento',
        texto: `Un argumento es un conjunto de razones, llamadas premisas, que buscan apoyar una conclusión. Por ejemplo: todos los mamíferos respiran aire; la ballena es un mamífero; por lo tanto, la ballena respira aire.

Pensar con claridad empieza por distinguir qué se afirma y por qué se afirma.`,
      },
      {
        titulo: 'Capítulo 2: Trampas del razonamiento',
        texto: `Las falacias son errores de razonamiento que parecen convincentes. La falacia contra la persona ataca a quien habla en lugar de sus ideas. La falsa disyuntiva presenta solo dos opciones cuando hay más.

Aprender a reconocerlas nos protege de anuncios engañosos, discusiones tramposas y noticias falsas.`,
      },
      {
        titulo: 'Capítulo 3: Dudar con método',
        texto: `Pensar críticamente no es dudar de todo, sino preguntar lo justo: ¿de dónde viene esta información?, ¿qué pruebas hay?, ¿qué diría alguien que piensa distinto?

Una mente clara cambia de opinión cuando aparecen mejores razones. Esa es, quizá, su mayor fortaleza.`,
      },
    ],
  },
  {
    libroId: 16,
    audio: true,
    capitulos: [
      {
        titulo: 'Primer relato: El farolero',
        texto: `En la ciudad vieja ya nadie enciende faroles, pero don Aurelio sigue saliendo cada tarde con su escalera. Sube, limpia el vidrio de las lámparas eléctricas y baja satisfecho.

—Alguien tiene que cuidar la luz —dice.

Los vecinos se ríen, pero cuando se va la corriente, todos salen a buscarlo. Él siempre tiene velas.`,
      },
      {
        titulo: 'Segundo relato: La librería de la esquina',
        texto: `La librería de doña Teresa no tiene nombre en la puerta. Tiene un gato que duerme sobre las novelas y un letrero escrito a mano: Si no encuentra lo que busca, pregunte por lo que necesita.

Muchos entran por un libro y salen con otro. Doña Teresa dice que los libros eligen a sus lectores, y que ella solo hace las presentaciones.`,
      },
      {
        titulo: 'Tercer relato: La última función',
        texto: `El cine Variedades cerró hace años, pero una noche al mes alguien proyecta una película en la pared de la plaza. Nadie sabe quién es.

La gente lleva sillas, palomitas y abuelos. Durante dos horas, la ciudad vieja vuelve a ser joven. Al terminar, la pared queda en silencio, esperando la próxima luna llena.`,
      },
    ],
  },
  {
    libroId: 18,
    audio: false,
    capitulos: [
      {
        titulo: 'Capítulo 1: Tablas, filas y columnas',
        texto: `Una base de datos relacional guarda la información en tablas. Cada tabla representa una entidad, como cliente o libro. Cada fila es un registro y cada columna, un atributo.

La llave primaria identifica cada fila sin repetirse, y la llave foránea conecta una tabla con otra. Con esas dos ideas se construye todo el modelo.`,
      },
      {
        titulo: 'Capítulo 2: Normalizar sin miedo',
        texto: `Normalizar es organizar las tablas para evitar datos repetidos e inconsistentes. La primera forma normal pide valores atómicos; la segunda elimina dependencias parciales; la tercera elimina dependencias transitivas.

Por ejemplo, el teléfono de una persona va en su propia tabla, porque una persona puede tener varios.`,
      },
      {
        titulo: 'Capítulo 3: Preguntarle a los datos',
        texto: `SQL es el lenguaje para consultar y modificar los datos. Con SELECT eliges columnas, con WHERE filtras filas y con JOIN unes tablas relacionadas.

Los procedimientos almacenados guardan lógica dentro de la base, y las transacciones aseguran que varios cambios se guarden juntos o ninguno. Así los datos siempre quedan correctos.`,
      },
    ],
  },
  {
    libroId: 20,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: La niña de los préstamos',
        texto: `Rosa aprendió a leer con los periódicos que envolvían el pan. A los nueve años descubrió la biblioteca municipal y pidió prestado su primer libro: un atlas tan grande que tuvo que cargarlo con las dos manos.

Desde entonces volvía cada sábado. La bibliotecaria le guardaba los libros nuevos antes de ponerlos en el estante.`,
      },
      {
        titulo: 'Capítulo 2: La bibliotecaria',
        texto: `A los veinticinco años, Rosa ocupó el puesto de aquella bibliotecaria. Encontró estantes vacíos y un techo con goteras. Organizó rifas, pidió donaciones y convenció al alcalde de arreglar el edificio.

También empezó la hora del cuento para los niños del barrio, los sábados por la mañana, igual que cuando ella era pequeña.`,
      },
      {
        titulo: 'Capítulo 3: Una vida entre libros',
        texto: `Rosa trabajó cuarenta años en la biblioteca. Cuando se jubiló, los lectores llenaron la sala con cartas de agradecimiento. Muchos contaron que su primer libro se lo había recomendado ella.

Hoy la sala infantil lleva su nombre. Y cada sábado, alguien sigue leyendo cuentos en voz alta, como ella enseñó.`,
      },
    ],
  },
  {
    libroId: 21,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: Una hoja en blanco',
        texto: `Luna encontró una hoja en blanco sobre la mesa y decidió doblarla. Un doblez por aquí, otro por allá, y de pronto apareció un dragón de papel con alas puntiagudas.

—Hola —dijo el dragón, estirándose—. Me llamo Crujido.

Luna abrió los ojos muy grandes. Nunca había conocido a un dragón que hablara.`,
      },
      {
        titulo: 'Capítulo 2: El vuelo por la casa',
        texto: `Crujido no escupía fuego, porque se habría quemado. En cambio, soplaba burbujas de colores. Juntos volaron sobre la sala, esquivaron la lámpara y aterrizaron en la montaña de almohadas del sofá.

—La imaginación es mi combustible —explicó Crujido—. Mientras me imagines, puedo volar.`,
      },
      {
        titulo: 'Capítulo 3: Hasta mañana',
        texto: `Cuando llegó la hora de dormir, Crujido se dobló otra vez hasta quedar quietecito sobre la mesa de noche.

—¿Volverás mañana? —preguntó Luna.

—Siempre que tengas una hoja y una idea —respondió el dragón con un último crujido.

Luna se durmió sonriendo, con la cabeza llena de alas de papel.`,
      },
    ],
  },
  {
    libroId: 22,
    audio: false,
    capitulos: [
      {
        titulo: 'Capítulo 1: Llegada a la playa',
        texto: `Este verano mis papás me mandaron a casa de la tía Carmen, en Trujillo. Yo quería quedarme con mis amigos, pero el mar me hizo cambiar de opinión en cinco minutos.

La tía tiene una tienda de mariscos y un perro llamado Capitán que cree que es dueño de la playa. Ya me adoptó.`,
      },
      {
        titulo: 'Capítulo 2: El secreto del faro',
        texto: `Conocí a Ana, la nieta del farero. Me contó que en el faro viejo hay un cuaderno con historias de barcos hundidos. Subimos los ciento veinte escalones contando en voz alta.

El cuaderno existía. Tenía dibujos de piratas y una nota que decía: El tesoro está en lo que compartes.`,
      },
      {
        titulo: 'Capítulo 3: Lo que me llevo',
        texto: `El último día, Ana y yo enterramos una lata con dos cartas: una para nosotras dentro de diez años.

Volví a casa con la piel tostada, un caracol en el bolsillo y una amiga nueva. Este diario se acaba aquí, pero tengo la sensación de que el verano apenas empezó.`,
      },
    ],
  },
  {
    libroId: 23,
    audio: false,
    capitulos: [
      {
        titulo: 'Lluvia',
        texto: `Llueve despacio sobre el techo de lámina,
como si alguien contara un secreto en voz baja.
Huele a tierra mojada y a café recién hecho,
y el mundo, por un rato, cabe en una ventana.`,
      },
      {
        titulo: 'Charcos',
        texto: `En cada charco vive un cielo pequeño
que se rompe cuando pasa una bicicleta.
Los niños saltan sobre los espejos del barrio
y se llevan en los zapatos un pedazo de nube.`,
      },
      {
        titulo: 'Después',
        texto: `Cuando escampa, las hojas brillan como recién lavadas
y los pájaros discuten quién canta primero.
La tarde se queda quieta, agradecida,
y yo cierro el libro para escucharla.`,
      },
    ],
  },
  {
    libroId: 27,
    audio: false,
    capitulos: [
      {
        titulo: 'Capítulo 1: Números que se esconden',
        texto: `Piensa en un número, multiplícalo por dos, súmale diez, divídelo entre dos y réstale el número que pensaste. ¿Te dio cinco? Siempre da cinco.

Este truco funciona por álgebra: si el número es x, al final tienes x más cinco menos x. Las matemáticas están llenas de magia que se puede explicar.`,
      },
      {
        titulo: 'Capítulo 2: El juego de las fracciones',
        texto: `Imagina una pizza dividida en ocho partes iguales. Si te comes tres, te comiste tres octavos. Si tu amigo se come una cuarta parte, ¿cuántas porciones se comió? Dos, porque un cuarto es lo mismo que dos octavos.

Las fracciones equivalentes son como diferentes nombres para la misma cantidad de pizza.`,
      },
      {
        titulo: 'Capítulo 3: Retos para valientes',
        texto: `Reto uno: ¿cuánto suman los números del uno al cien? Pista: junta el primero con el último, el segundo con el penúltimo, y así sucesivamente. Cada pareja suma ciento uno, y hay cincuenta parejas.

La respuesta es cinco mil cincuenta. Un niño llamado Gauss lo descubrió así cuando tenía diez años.`,
      },
    ],
  },
  {
    libroId: 29,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: Respirar antes de responder',
        texto: `Cuando algo nos molesta, el cuerpo reacciona antes que la mente: el corazón se acelera y los músculos se tensan. Por eso respondemos cosas de las que después nos arrepentimos.

Una herramienta sencilla es la respiración cuatro, cuatro, seis: inhala contando hasta cuatro, sostén el aire cuatro segundos y suéltalo despacio contando hasta seis. Repite tres veces antes de hablar.`,
      },
      {
        titulo: 'Capítulo 2: Ponerle nombre a lo que sientes',
        texto: `No es lo mismo estar enojado que frustrado, ni triste que cansado. Ponerle nombre exacto a una emoción ayuda a calmarla, porque le da al cerebro algo concreto que entender.

Prueba completar esta frase: ahora mismo me siento, porque. Escribirlo en un cuaderno durante una semana te ayudará a descubrir qué situaciones te afectan más.`,
      },
      {
        titulo: 'Capítulo 3: Volver a la calma',
        texto: `El estrés no desaparece por completo, pero se puede manejar. Dormir bien, moverse un poco cada día y hablar con alguien de confianza son tres pilares que funcionan.

Si sientes que el estrés no te deja vivir tranquilo, buscar ayuda profesional es un acto de valentía, no de debilidad.`,
      },
    ],
  },
  {
    libroId: 30,
    audio: true,
    capitulos: [
      {
        titulo: 'Capítulo 1: ¿Qué debo hacer?',
        texto: `La ética es la parte de la filosofía que se pregunta cómo debemos vivir y qué hace que una acción sea buena o mala. No busca una lista de reglas, sino razones para elegir.

Todos hacemos ética sin darnos cuenta: cuando decidimos si devolver el cambio de más o si decir una verdad incómoda.`,
      },
      {
        titulo: 'Capítulo 2: Tres grandes respuestas',
        texto: `Para Aristóteles, actuar bien es desarrollar virtudes como la valentía o la justicia, buscando el punto medio entre los extremos. Para Kant, lo importante es el deber: actuar como quisieras que actuara todo el mundo. Para los utilitaristas, la mejor acción es la que produce más bienestar para más personas.

Cada corriente ilumina una parte distinta del problema.`,
      },
      {
        titulo: 'Capítulo 3: La ética en lo cotidiano',
        texto: `Hoy la ética aparece en temas nuevos: la privacidad en internet, el cuidado del ambiente, el uso de la inteligencia artificial.

No siempre hay respuestas fáciles. Pero pensar con calma, escuchar a los demás y ponerse en su lugar sigue siendo el mejor camino para decidir bien.`,
      },
    ],
  },
];
