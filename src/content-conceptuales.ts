// Proyectos conceptuales. Los textos van aquí y no en i18n para que solo se descarguen en sus páginas.
import medidas from './conceptuales-medidas.json';
import { CONCEPT_INDEX } from './conceptuales-indice';

type T = { es: string; en: string };
export type Grupo = 'probar' | 'motion' | 'marca';
export interface Conceptual {
  id: string;
  grupo: Grupo;
  name: string;
  category: T;
  description: T;
  /** Qué parte es inventada, en una frase */
  note: T;
  idea: T;
  text: { es: string[]; en: string[] };
  /** Qué se entregó, en una línea */
  includes: T;
  /** Qué hacer con la pieza interactiva */
  play?: T;
  /** El vídeo existe en public/conceptuales/<id>/video.mp4 (y -av1) */
  video?: 'h' | 'v';
  images: [string, string, string][];
}

export const medida = (id: string, img: string) => (medidas as unknown as Record<string, Record<string, [number, number]>>)[id][img];

export const GRUPOS: { key: Grupo; title: T; text: T }[] = [
  { key: 'probar', title: { es: 'Para probar aquí mismo', en: 'Try them right here' }, text: { es: 'Funcionan en el navegador, con ratón o con el dedo.', en: 'They run in the browser, with a mouse or a finger. The pieces themselves are in Spanish.' } },
  { key: 'motion', title: { es: 'Motion', en: 'Motion' }, text: { es: 'Con sonido, si puedes.', en: 'Sound on, if you can.' } },
  { key: 'marca', title: { es: 'Marca e ilustración', en: 'Branding and illustration' }, text: { es: 'Latas y un camión con la casa pintada.', en: 'Tins, and a truck with a house painted on it.' } },
];

const DATOS: Omit<Conceptual, 'name' | 'category'>[] = [
  {
    id: 'ultimo-faro', grupo: 'probar', video: 'h',
    description: { es: 'Un juego para el navegador que dura una noche. Eres la farera, tienes una sola luz y cinco barcos que quieren llegar a puerto.', en: 'A browser game that lasts one night. You keep the lighthouse, with a single light and five ships trying to reach port.' },
    note: { es: 'El estudio que lo firma es inventado. El juego funciona.', en: 'The studio behind it is made up. The game works.' },
    idea: { es: 'La luz es el juego y también el menú. Todo está a oscuras y solo se ve lo que toca el haz.', en: 'The light is the game, and the menu too. Everything is dark except what the beam touches.' },
    text: {
      es: ['Se juega con un solo gesto, que es mover la luz. Los barcos avanzan mientras los alumbras y se desorientan cuando los dejas a oscuras. Primero llega uno, después dos a la vez, luego la niebla. A mitad de noche se para la lámpara y hay que buscar la manivela dentro del faro.', 'El vals empieza con un contrabajo solo y se va llenando con los barcos que entran. Si uno se pierde, la música se apaga un momento y en el diario queda el hueco.'],
      en: ['You play with a single gesture: moving the light. Ships sail on while you light them and lose their way when you leave them in the dark. First comes one, then two at once, then the fog. Halfway through the night the lamp stops and you have to find the crank inside the lighthouse.', 'The waltz starts with a lone double bass and fills up with every ship that makes it in. If one is lost, the music drops out for a moment and the logbook keeps the gap.'],
    },
    play: { es: 'Mueve la luz. Una noche dura unos dos minutos y medio.', en: 'Move the light. A night lasts about two and a half minutes.' },
    includes: { es: 'Diseño de juego, dibujo píxel, guion, programación, sonido y tráiler.', en: 'Game design, pixel art, writing, programming, sound and trailer.' },
    images: [['01', 'Dos barcos y una sola luz', 'Two ships, one light'], ['02', 'Barcos, objetos y personajes', 'Ships, objects and characters'], ['03', 'La radio, a mitad de noche', 'The radio, halfway through the night'], ['04', 'En el móvil', 'On a phone'], ['05', 'El amanecer', 'Sunrise']],
  },
  {
    id: 'tu-veras', grupo: 'probar', video: 'h',
    description: { es: 'Un sistema para reloj que no agobia. Si has dormido poco, la manta no llega a los pies. Si suena la alarma, un ojo se abre a medias y dice «tú verás».', en: 'A watch system that leaves you alone. Sleep too little and the blanket does not reach your feet. When the alarm goes off, an eye half opens and says «tú verás», which is Spanish for “up to you”.' },
    note: { es: 'El sistema es un prototipo para el navegador y los datos son inventados.', en: 'The system is a browser prototype and the data is made up.' },
    idea: { es: 'Cada dato es una postura, y se entiende antes de leerlo.', en: 'Every piece of data is a posture, and you get it before you read it.' },
    text: {
      es: ['Los relojes inteligentes mandan mucho: levántate, respira, cierra los anillos. Tú Verás te cuenta cómo va la cosa y lo deja en tus manos. La chaqueta se sube la cremallera cuando refresca y la batería se va tumbando hasta que avisa de que aguanta hasta la cena.', 'La hora se dice como la diría cualquiera, «las nueve menos veinte», y la frase se inclina según avanzan los minutos. Si necesitas la cifra exacta, tocas y se pone recta. Cada giro de la corona es una pregunta y cada color, una función.'],
      en: ['Smartwatches give a lot of orders: stand up, breathe, close your rings. Tú Verás tells you how things are going and leaves the rest to you. The jacket zips itself up when it gets chilly, and the battery slowly lies down until it warns you it will last until dinner.', 'The time is told the way anyone would say it, “twenty to nine”, and the sentence tilts as the minutes go by. If you need the exact figure, tap and it straightens up. Each turn of the crown is a question and each colour is a function.'],
    },
    play: { es: 'Arrastra la pantalla y toca lo que veas. También puedes pasar un día entero.', en: 'Drag the screen and tap whatever you see. You can also run through a whole day.' },
    includes: { es: 'Identidad, diseño de producto, ocho pantallas animadas, prototipo, 3D, vídeo y sonido.', en: 'Identity, product design, eight animated screens, prototype, 3D, video and sound.' },
    images: [['01', 'Las ocho pantallas', 'The eight screens'], ['02', 'Con cuatro horas de sueño', 'After four hours of sleep'], ['03', 'Los mensajes y el tiempo', 'Messages and weather'], ['04', 'La frase se inclina con los minutos', 'The sentence tilts with the minutes']],
  },
  {
    id: 'cueva-murcielaga', grupo: 'probar', video: 'h',
    description: { es: 'Una sala a oscuras en la que cada toque es un chasquido y la cueva aparece por donde pasa el eco.', en: 'A dark room where every touch is a click and the cave appears wherever the echo travels.' },
    note: { es: 'La cueva y su centro de visitantes no existen. Los datos sobre murciélagos son reales.', en: 'The cave and its visitor centre do not exist. The facts about bats are real.' },
    idea: { es: 'Nadie explica cómo ve un murciélago. Tocas la pared, el eco dibuja la roca y ya lo has hecho tú.', en: 'Nobody explains how a bat sees. You touch the wall, the echo draws the rock, and you have just done it yourself.' },
    text: {
      es: ['No hay instrucciones. Quien toca la pared suelta un chasquido, y desde ese punto sale una esfera que va encendiendo la roca. Lo cercano se ve blanco y suena agudo. Lo lejano llega más tarde, granate y grave. El sonido va doce veces más lento que en la realidad para que dé tiempo a oír cada eco.', 'Si un colegio entero toca la pared a la vez, la cueva se enciende entera y no hay quien la entienda. Cuando todos se callan, salen los murciélagos y la dibujan ellos. También se puede recorrer solo de oído, y la sala tiene una mesa a la altura de una silla de ruedas y un banco que vibra.'],
      en: ['There are no instructions. Touch the wall and it clicks, and from that point a sphere spreads out and lights up the rock. What is close looks white and sounds high. What is far arrives later, dark red and low. Sound moves twelve times slower than in real life so you have time to hear each echo.', 'If a whole school touches the wall at once, the entire cave lights up and nobody can make sense of it. When everyone goes quiet, the bats come out and draw it themselves. You can also explore it by ear alone, and the room has a table at wheelchair height and a bench that vibrates.'],
    },
    play: { es: 'Toca la oscuridad y espera al eco. Mejor con auriculares.', en: 'Touch the dark and wait for the echo. Better with headphones.' },
    includes: { es: 'Experiencia interactiva, sonido, diseño del espacio y material para clase.', en: 'Interactive experience, sound, space design and classroom material.' },
    images: [['01', 'El eco llega al fondo', 'The echo reaches the back'], ['02', 'La sala', 'The room'], ['03', 'La cueva junto al agua', 'The cave by the water'], ['04', 'En el móvil', 'On a phone'], ['05', 'Plano de montaje', 'Installation plan']],
  },
  {
    id: 'ferreteria-sinfin', grupo: 'probar',
    description: { es: '96 iconos para que una ferretería de barrio encuentre la pieza aunque nadie sepa cómo se llama. Si no te sale el nombre, la dibujas.', en: '96 icons that help a neighbourhood hardware shop find the part even when nobody knows its name. If the word will not come, draw it.' },
    note: { es: 'La ferretería no existe.', en: 'The shop does not exist.' },
    idea: { es: 'La pared se ordena por lo que hace cada pieza, y la parte que hace el trabajo va siempre en latón.', en: 'The wall is sorted by what each part does, and the bit that does the work is always brass.' },
    text: {
      es: ['Casi nadie llega a una ferretería sabiendo cómo se llama lo que busca. Pide lo que sujeta el cuadro, la goma de la pata de la silla o la cosa esa que gira. Por eso los cajones se ordenan por verbos: girar, colgar, tapar, unir, cortar, medir, sellar y mover.', 'El buscador es la propia pared. Escribes lo que te salga y se abre un cajón, con el nombre de verdad dentro para la próxima vez. También puedes dibujarlo, y se encienden los que más se parecen. No siempre acierta a la primera, así que enseña varios.'],
      en: ['Hardly anyone walks into a hardware shop knowing the name of what they need. They ask for the thing that holds the picture, the rubber bit on the chair leg or that thing that spins. So the drawers are sorted by verbs: turn, hang, cover, join, cut, measure, seal and move.', 'The search is the wall itself. Type whatever comes to mind and a drawer opens, with the real name inside for next time. You can also draw it, and the closest matches light up. It does not always get it first time, so it shows you several.'],
    },
    play: { es: 'Escribe "lo que sujeta el cuadro" o pulsa Dibújalo y haz unas tijeras.', en: 'Press Dibújalo and sketch a pair of scissors.' },
    includes: { es: '96 iconos, identidad, etiquetas, bolsa, papel y buscador interactivo.', en: '96 icons, identity, labels, bag, wrapping paper and interactive search.' },
    images: [['01', 'El buscador, con texto y con dibujo', 'Search by text or by drawing'], ['02', 'El mismo icono, para el cajón y en pequeño', 'The same icon, for the drawer and at small size'], ['03', 'La pared de cajones', 'The wall of drawers'], ['04', 'Etiquetas', 'Labels'], ['05', 'Bolsa y papel de envolver', 'Bag and wrapping paper']],
  },
  {
    id: 'germen', grupo: 'probar', video: 'h',
    description: { es: 'La identidad de un banco de semillas que no tiene un logo fijo. Escribes un nombre y le crece su planta.', en: 'The identity of a seed bank with no fixed logo. Type a name and its plant grows.' },
    note: { es: 'El banco de semillas y sus variedades son inventados.', en: 'The seed bank and its varieties are made up.' },
    idea: { es: 'El nombre es la semilla. Cada letra pone una hoja, una rama, una flor o un fruto, y el mismo nombre da siempre la misma planta.', en: 'The name is the seed. Each letter adds a leaf, a branch, a flower or a fruit, and the same name always grows the same plant.' },
    text: {
      es: ['Un banco de semillas guarda miles de sobres iguales con un código. En Germen cada sobre lleva un dibujo que sale de su nombre. La primera letra elige la planta: con la C crece una calabaza, con la G un girasol. Después cada consonante pone una hoja, la A saca una rama, la O un fruto y la U una flor.', 'Todo va a dos tintas, con el registro un poco movido, y cuando el dibujo se imprime muy pequeño la planta pierde detalle para que se siga entendiendo. En el carné de préstamo, cada persona lleva la planta de su nombre.'],
      en: ['A seed bank stores thousands of identical packets with a code on them. At Germen every packet carries a drawing that comes from its name. The first letter picks the plant: C grows a pumpkin, G a sunflower. After that each consonant adds a leaf, A sprouts a branch, O a fruit and U a flower.', 'Everything prints in two inks, slightly out of register, and when the drawing gets very small the plant drops detail so it still reads. On the lending card, each person carries the plant of their own name.'],
    },
    play: { es: 'Escribe tu nombre. La planta que salga será siempre la tuya, y te la puedes descargar.', en: 'Type your name. The plant you get will always be yours, and you can download it.' },
    includes: { es: 'Identidad, herramienta web, papelería, cartel, animación y sonido.', en: 'Identity, web tool, stationery, poster, animation and sound.' },
    images: [['01', 'Sobres de semillas', 'Seed packets'], ['02', 'Cartel de variedades', 'Poster of varieties'], ['03', 'La herramienta', 'The tool'], ['04', 'Papelería y carnés', 'Stationery and lending cards'], ['05', 'Gigantona, letra a letra', 'Gigantona, letter by letter']],
  },
  {
    id: 'chaparron', grupo: 'probar', video: 'h',
    description: { es: 'Un cartel de marquesina que se deshace cuando llueve y te dice dónde coger un paraguas prestado.', en: 'A bus shelter poster that dissolves when it rains and tells you where to borrow an umbrella.' },
    note: { es: 'El servicio de paraguas no existe. El cartel sí funciona.', en: 'The umbrella service does not exist. The poster does work.' },
    idea: { es: 'Cuando llueve, el cartel se moja como tú. La tinta corre y solo queda seco lo que está debajo del paraguas, que es justo lo que necesitas leer.', en: 'When it rains, the poster gets as wet as you do. The ink runs and only the words under the umbrella stay dry, which are the ones you need.' },
    text: {
      es: ['Con el cielo seco pone "Hasta que llueve, nadie coge un paraguas aquí al lado". Cuando empieza a llover, la tinta corre papel abajo y se lleva media frase. Debajo del paraguas dibujado no cae agua, así que allí se queda "coge un paraguas aquí al lado". Los paraguas cuelgan justo a la derecha.', 'La tinta se simula con agua, pigmento y papel: cada gota moja un punto y el color se acumula en el borde al secarse. Hay cuatro carteles, uno para cada cielo. Con sol, la tela hace sombra para una siesta. Con tormenta, el viento tumba la frase.'],
      en: ['Under a dry sky it reads "Hasta que llueve, nadie coge un paraguas aquí al lado" (until it rains, nobody takes an umbrella from right here). When the rain starts, the ink runs down the paper and takes half the sentence with it. No water falls under the drawn umbrella, so what stays is "coge un paraguas aquí al lado": take an umbrella from right here. They hang just to the right.', 'The ink is simulated with water, pigment and paper: each drop wets a spot and the colour gathers at the edge as it dries. There are four posters, one for each sky. In the sun, the canopy gives shade for a nap. In a storm, the wind knocks the sentence over.'],
    },
    play: { es: 'Cambia el tiempo y mira qué frase queda en pie.', en: 'Change the weather and see which words survive.' },
    includes: { es: 'Cuatro carteles, simulador de lluvia, soporte para paraguas, animación y sonido.', en: 'Four posters, rain simulator, umbrella stand, animation and sound.' },
    images: [['01', 'Un cartel para cada cielo', 'One poster for each sky'], ['02', 'La tinta, de cerca', 'The ink, up close'], ['03', 'El soporte de los paraguas', 'The umbrella stand'], ['04', 'El simulador', 'The simulator'], ['05', 'Se cuelgan del mango', 'They hang by the handle']],
  },
  {
    id: 'la-hora-prestada', grupo: 'probar', video: 'v',
    description: { es: 'El color del cielo de cada día del año, tira a tira, para ver a qué hora saldría el sol en tu ciudad si el reloj no cambiara.', en: 'The colour of the sky on every day of the year, strip by strip, to see when the sun would rise in your city if the clocks never changed.' },
    note: { es: 'El periódico no existe. La luz solar está calculada de verdad para 2027.', en: 'The newspaper does not exist. The sunlight is really calculated, for 2027.' },
    idea: { es: 'El año es un tapiz de 365 tiras. Al cambiar de horario, el tapiz se desliza y se ve qué gana la mañana y qué gana la tarde.', en: 'The year is a tapestry of 365 strips. Switch the time system and it slides, so you can see what the morning gains and what the evening gains.' },
    text: {
      es: ['Dos veces al año se discute sobre el cambio de hora, y casi nadie sabe qué supondría en su ciudad. Aquí eliges dónde vives y ves a qué hora saldría el sol con el horario actual, siempre con el de invierno y siempre con el de verano.', 'Todo sale de una única imagen. Cada tira es un día, cada altura es una hora y cada color es la altura del sol en ese minuto. Los dos cortes del tapiz son los cambios de hora de marzo y octubre. No recomienda ningún horario.'],
      en: ['Twice a year people argue about changing the clocks, and hardly anyone knows what it would mean where they live. Here you pick a Spanish city and see when the sun would rise with the current system, always on winter time and always on summer time.', 'It all comes from a single image. Each strip is a day, each height is an hour and each colour is how high the sun is at that minute. The two cuts in the tapestry are the clock changes in March and October. It does not recommend any option.'],
    },
    play: { es: 'Elige tu ciudad y cambia de horario.', en: 'Pick a city and switch the time system.' },
    includes: { es: 'Cálculo y diseño de datos, texto, web, vídeo y gráficas para redes.', en: 'Data calculation and design, writing, website, video and social charts.' },
    images: [['01', 'La primera pantalla', 'The first screen'], ['02', 'Un amanecer, minuto a minuto', 'One sunrise, minute by minute'], ['03', 'La misma mañana en cada ciudad', 'The same morning in each city'], ['04', 'En el móvil', 'On a phone'], ['05', 'Gráficas para redes', 'Charts for social media']],
  },
  {
    id: 'minutero-lento', grupo: 'probar', video: 'v',
    description: { es: 'Un reloj de pantalla que solo da la hora. La da de seis maneras, una por cada pregunta que te haces al mirarlo.', en: 'A smartwatch that only tells the time. It tells it six ways, one for each question you ask when you look at it.' },
    note: { es: 'La marca y el reloj son inventados. Las esferas dan la hora de verdad.', en: 'The brand and the watch are made up. The faces do tell the time.' },
    idea: { es: 'Seis preguntas en lugar de seis estilos.', en: 'Six questions instead of six styles.' },
    text: {
      es: ['Miras el reloj para saber la hora y acabas viendo los pasos, dos correos y un anillo a medio cerrar. Minutero Lento es para quien se lo quitó por eso. Lo que cambia es la pregunta: cuánto queda de luz, si es pronto o es tarde, cuánto falta para la hora en punto o qué hora es para alguien que vive lejos.', 'Cada pregunta se lee a su manera. Las cifras se echan hacia atrás si vas con tiempo y hacia delante si llegas tarde. La próxima hora es un número roto que va encajando. Y la última esfera pone "casi las siete y cuarto", como lo diría una persona.'],
      en: ['You check your watch for the time and end up looking at your steps, two emails and a half-closed ring. Minutero Lento is for people who took theirs off because of that. What changes is the question: how much daylight is left, whether it is early or late, how long until the hour, or what time it is for someone far away.', 'Each question reads in its own way. The digits lean back if you have time to spare and forward if you are running late. The next hour is a broken number slowly fitting together. And the last face says "casi las siete y cuarto", almost quarter past seven, the way a person would.'],
    },
    play: { es: 'Está en hora. Adelanta el día y cambia de esfera.', en: 'It is showing your time. Move the day forward and switch faces.' },
    includes: { es: 'Seis esferas que funcionan, marca, web, vídeo y caja.', en: 'Six working faces, brand, website, video and box.' },
    images: [['01', 'Las seis esferas', 'The six faces'], ['02', 'La web para probarlas', 'The site to try them on'], ['03', 'La caja', 'The box'], ['04', 'Un día entero en cada esfera', 'A whole day on each face'], ['05', 'Siempre encendido, casi apagado', 'Always on, almost off']],
  },
  {
    id: 'via-estrecha', grupo: 'probar', video: 'h',
    description: { es: 'Un tren de montaña que se recorta, se dobla y se pega. El paisaje de las hojas acaba siendo los costados del tren.', en: 'A mountain train to cut out, fold and glue. The landscape on the sheets ends up as the sides of the train.' },
    note: { es: 'El museo para el que está pensado no existe. Los pliegos están calculados, pero aún no se han montado en papel.', en: 'The museum it was designed for does not exist. The sheets are calculated but have not been built in paper yet.' },
    idea: { es: 'El tren va junto a un lago. Al doblar el papel por la orilla, el reflejo del agua se convierte en el otro costado del vagón.', en: 'The train runs beside a lake. Fold the paper along the shore and the reflection in the water becomes the other side of the carriage.' },
    text: {
      es: ['Son tres hojas A4: una estación, un vagón y una locomotora que se llama La Cabra. Puestas en fila forman un solo paisaje. La mitad de arriba es la orilla y la de abajo, su reflejo, que al doblarse sube y se pone derecho.', 'El sol del cielo es la puerta de la caldera. Antes de pegarla se ve el fuego pintado dentro. Después queda cerrado, y solo sabe que está ahí quien ha montado el tren.'],
      en: ['It is three A4 sheets: a station, a carriage and a locomotive called La Cabra, the goat. Side by side they form a single landscape. The top half is the shore and the bottom half its reflection, which rises and turns upright as you fold.', 'The sun in the sky is the boiler door. Before you glue it you can see the fire painted inside. After that it stays shut, and only whoever built the train knows it is there.'],
    },
    play: { es: 'Mueve el control y el papel se dobla. Tarda un poco en cargar.', en: 'Move the slider and the paper folds. It takes a moment to load.' },
    includes: { es: 'Diseño del recortable, ilustración, sobre, vista 3D, animación y sonido.', en: 'Papercraft design, illustration, envelope, 3D view, animation and sound.' },
    images: [['01', 'El tren sobre sus pliegos', 'The train on its sheets'], ['02', 'Un solo paisaje en tres hojas', 'One landscape across three sheets'], ['03', 'El fuego de la caldera', 'The fire in the boiler'], ['04', 'El sobre', 'The envelope'], ['05', 'La vista 3D', 'The 3D view']],
  },
  {
    id: 'catorce-horas', grupo: 'probar',
    description: { es: 'La carta de un restaurante de guisos es una regla impresa en una tira de 1,41 metros. Cada hora de fuego ocupa diez centímetros.', en: 'The menu of a stew restaurant is a ruler printed on a strip 1.41 metres long. Every hour on the stove takes up ten centimetres.' },
    note: { es: 'El restaurante, los platos y los precios son inventados. Los tiempos salen de recetas publicadas, menos las catorce horas del rabo, que son una estimación.', en: 'The restaurant, the dishes and the prices are made up. Cooking times come from published recipes, except the fourteen hours for the oxtail, which are an estimate.' },
    idea: { es: 'Si un guiso tarda catorce horas, que se note en el papel. La carta mide lo que tarda la cocina.', en: 'If a stew takes fourteen hours, the paper should show it. The menu is as long as the cooking.' },
    text: {
      es: ['Los boquerones, que tardan tres minutos, son lo primero que se lee. El rabo de toro está al final. Entre la manzana asada y el rabo hay cuarenta centímetros sin nada escrito: son las cuatro horas que los separan. La letra también se cocina, y va cogiendo peso y anchura hasta el último plato.', 'La regla sigue en la mesa. El mantel mide la sobremesa y la cuenta sale tan larga como tu plato más lento. En el móvil, la carta mira el reloj y dice qué ollas están ya en el fuego.'],
      en: ['The fried anchovies, three minutes, are the first thing you read. The oxtail is at the very end. Between the baked apple and the oxtail there are forty centimetres of blank paper: the four hours between them. The type cooks too, gaining weight and width until the last dish.', 'The ruler carries on across the table. The placemat measures the long talk after lunch and the bill is as long as your slowest dish. On a phone, the menu checks the clock and tells you which pots are already on.'],
    },
    play: { es: 'Baja por la carta. Según la hora, verás qué hay ya en el fuego.', en: 'Scroll down the menu. Depending on the time, you will see what is already cooking.' },
    includes: { es: 'Nombre, identidad, textos, carta impresa, carta web y rótulo.', en: 'Naming, identity, copy, printed menu, web menu and sign.' },
    images: [['01', 'La mesa entera', 'The whole table'], ['04', 'Mantel, posavasos y cuenta', 'Placemat, coasters and bill'], ['02', 'La primera hora', 'The first hour'], ['03', 'La carta en el móvil', 'The menu on a phone'], ['05', 'El rótulo', 'The sign']],
  },
  {
    id: 'entretanda', grupo: 'probar', video: 'v',
    description: { es: 'App para que varios hermanos se repartan el cuidado de su madre y se pasen el turno sin perder nada.', en: 'An app for siblings to share the care of their mother and hand over a shift without losing anything.' },
    note: { es: 'Es un prototipo: la familia es inventada y no guarda datos.', en: 'It is a prototype: the family is made up and nothing is stored.' },
    idea: { es: 'El día es un anillo de 24 horas y pasar el turno es arrastrar tu tramo hasta la otra persona.', en: 'The day is a 24-hour ring, and handing over is dragging your stretch across to the other person.' },
    text: {
      es: ['Cuando varios hermanos cuidan de su madre, casi todo se organiza en un grupo de mensajes donde las cosas se pierden. El momento delicado es el cambio de turno: quién se queda, qué ha pasado y qué falta por hacer.', 'Cada persona tiene su color en el anillo. Para pasar el turno arrastras tu tramo, que sigue al dedo y se cierra alrededor de quien se queda. Hasta que la otra persona acepta, el tramo se ve a rayas y el responsable sigues siendo tú.'],
      en: ['When siblings look after their mother, almost everything is organised in a group chat where things get lost. The delicate moment is the handover: who is staying, what has happened and what is left to do.', 'Everyone has their own colour on the ring. To hand over, you drag your stretch, which follows your finger and closes around whoever is staying. Until they accept, it shows in stripes and you are still the one in charge.'],
    },
    play: { es: 'Arrastra tu tramo del anillo hasta otra persona.', en: 'Drag your stretch of the ring onto someone else.' },
    includes: { es: 'Diseño de la app, identidad, prototipo que funciona y animación.', en: 'App design, identity, working prototype and animation.' },
    images: [['03', 'El gesto de pasar el turno', 'The handover gesture'], ['01', 'La nota para quien llega', 'A note for whoever comes next'], ['02', 'Historial y medicinas', 'History and medicines']],
  },
  {
    id: 'refugio-medianoche', grupo: 'probar', video: 'v',
    description: { es: 'Campaña para un refugio de gatos negros en la que el gato es una mancha y todo el carácter está en los ojos.', en: 'A campaign for a black cat shelter where the cat is a blot and all the character is in the eyes.' },
    note: { es: 'El refugio y sus gatos son inventados.', en: 'The shelter and its cats are made up.' },
    idea: { es: 'Si el gato no sale en la foto, que se le vean los ojos.', en: 'If the cat does not show up in the photo, show its eyes.' },
    text: {
      es: ['Un gato negro sale mal en las fotos del móvil: se ve una mancha. La campaña parte de ahí. Cada gato es una silueta plana y los ojos son huecos por los que asoma el color del fondo. La mirada cuenta cómo es: Asun te estudia, Matilde está ofendida, Albóndiga no piensa moverse.', 'Regaliz es tan largo que en el carrusel su cuerpo cruza todas las láminas. En el reel, a oscuras, solo hay ojos. Y el refugio se queda con una plantilla para hacer el cartel de cada gato nuevo.'],
      en: ['A black cat comes out badly in phone photos: all you see is a blot. The campaign starts there. Each cat is a flat silhouette, and the eyes are holes where the background colour shows through. The look tells you who they are: Asun is studying you, Matilde is offended, Albóndiga is not going anywhere.', 'Regaliz is so long that the body runs through every slide of the carousel. In the reel, in the dark, there are only eyes. And the shelter keeps a template to make a poster for every new cat.'],
    },
    play: { es: 'Elige postura, color y mirada, y ponle nombre a tu gato.', en: 'Pick a pose, a colour and a look, and name your cat.' },
    includes: { es: 'Logotipo, ilustración, textos, carteles, carrusel, reel y plantilla para el refugio.', en: 'Logo, illustration, copy, posters, carousel, reel and a template for the shelter.' },
    images: [['01', 'Un cartel por gato', 'One poster per cat'], ['02', 'Regaliz, a lo largo del carrusel', 'Regaliz, all along the carousel'], ['03', 'En historias', 'In stories'], ['04', 'Anuncio', 'Ad']],
  },
  {
    id: 'canal-doce', grupo: 'motion', video: 'h',
    description: { es: 'La imagen de una cadena de televisión: cuatro cortinillas en 3D, una por franja del día, con su sonido y su sistema gráfico.', en: 'The on-air look of a TV channel: four 3D idents, one for each part of the day, with their sound and graphics system.' },
    note: { es: 'La cadena no existe.', en: 'The channel does not exist.' },
    idea: { es: 'Un 12 que cada franja del día construye con sus propias cosas, y tres notas que lo cierran siempre en el mismo sitio.', en: 'A 12 that each part of the day builds out of its own things, and three notes that always close it in the same place.' },
    text: {
      es: ['Por la mañana lo llenan panes, tazas y cubiertos. En los informativos, doce bloques que encajan justos. En deporte, pelotas que rebosan. De madrugada nadie lo toca: una lámpara se balancea ante unos trastos y su sombra lo dibuja en la pared.', 'El peso sale de una simulación con el roce y el rebote de cada material, guiada para que las tres últimas piezas caigan a tiempo. Las tres notas finales son las tres piezas del logotipo, y en cada franja las toca un instrumento distinto.'],
      en: ['In the morning it fills up with bread, cups and cutlery. For the news, twelve blocks that fit exactly. For sport, balls that spill over. Late at night nobody touches it: a lamp swings in front of some junk and the shadow draws it on the wall.', 'The weight comes from a simulation of how each material rubs and bounces, guided so the last three pieces land on time. The three closing notes are the three pieces of the logo, and a different instrument plays them in each slot.'],
    },
    includes: { es: 'Logotipo, cuatro cortinillas 3D con sonido, rótulos y guía de emisión.', en: 'Logo, four 3D idents with sound, lower thirds and broadcast guide.' },
    images: [['01', 'Deporte', 'Sport'], ['02', 'Informativos', 'News'], ['03', 'Cine de madrugada', 'Late-night film'], ['04', 'Rótulo y mosca', 'Lower third and channel bug'], ['05', 'Fichas de programa', 'Programme cards']],
  },
  {
    id: 'cuerpo-electrico', grupo: 'motion', video: 'h',
    description: { es: 'Cinco bucles para las pantallas de una gira. Una bailarina se estira, se enrosca y arde detrás de la cantante, y siempre vuelve a ser una persona.', en: 'Five loops for the screens of a tour. A dancer stretches, twists and burns behind the singer, and always turns back into a person.' },
    note: { es: 'La cantante, sus canciones y su gira son inventadas.', en: 'The singer, her songs and her tour are made up.' },
    idea: { es: 'Una bailarina que está en muchos momentos a la vez. Cada punto de la pantalla enseña un instante distinto del mismo baile.', en: 'A dancer who is in many moments at once. Every point on the screen shows a different instant of the same dance.' },
    text: {
      es: ['Primero hay un baile completo para cada canción, con su falda y sus mangas. Luego cada punto de la pantalla lee ese baile en un momento diferente. Según el orden en que se lea, la bailarina se vuelve una cinta, tres cabos que se cruzan, una peonza o una hoguera.', 'Cada bucle dura un número entero de compases y el centro de abajo se queda a oscuras para que se vea a quien canta. El técnico recibe una hoja con el tempo, las entradas y qué hacer si algo falla.'],
      en: ['First there is a full dance for each song, skirt and sleeves included. Then every point on the screen reads that dance at a different moment. Depending on the order, the dancer becomes a ribbon, three crossing strands, a spinning top or a bonfire.', 'Each loop lasts a whole number of bars and the lower centre stays dark so you can see who is singing. The technician gets a sheet with the tempo, the cues and what to do if something fails.'],
    },
    includes: { es: 'Cinco bucles para pantalla, música, hoja técnica, cartel y acreditaciones.', en: 'Five screen loops, music, technical sheet, poster and passes.' },
    images: [['02', 'Prende, a 150 pulsaciones', 'Prende, at 150 bpm'], ['01', 'Los cinco bucles', 'The five loops'], ['05', 'Acreditaciones', 'Passes'], ['03', 'La peonza, en cuatro momentos', 'The spinning top, at four moments'], ['04', 'Cartel de gira', 'Tour poster']],
  },
  {
    id: 'la-erre', grupo: 'motion', video: 'v',
    description: { es: 'Un trabalenguas que se deforma como la boca al decirlo. Cada sílaba tiene su golpe de percusión, y cuando se acelera, las letras se atascan.', en: 'A tongue twister that bends the way your mouth does. Every syllable has its own drum hit, and when it speeds up, the letters jam.' },
    note: { es: 'La escuela de voz no existe. Los trabalenguas están escritos para este proyecto.', en: 'The voice school does not exist. The tongue twisters were written for this project.' },
    idea: { es: 'La letra tiene músculo: la erre vibra, la pe revienta, la ese se alarga y la eme aprieta los labios.', en: 'Letters have muscle: R trembles, P bursts, S stretches and M presses its lips together.' },
    text: {
      es: ['"El pulpo prieto aprieta al perro y el perro preso lame al pulpo." La frase acaba donde empieza, así que se puede repetir sin parar, y el vídeo hace justo eso. Despacio, luego más rápido y luego demasiado rápido, hasta que las letras se anudan y toca volver a empezar.', 'En rosa está solo lo que la lengua toca en ese momento. La misma partitura mueve las letras y toca la percusión: el cajón hace las pes, los bongos las erres y la cabasa las eses. Sin sonido se entiende igual.'],
      en: ['"El pulpo prieto aprieta al perro y el perro preso lame al pulpo": the octopus squeezes the dog and the dog licks the octopus. The sentence ends where it starts, so you can repeat it forever, and that is what the video does. Slowly, then faster, then too fast, until the letters tie themselves in a knot and you have to start again.', 'Pink marks only what the tongue is touching at that moment. The same score moves the letters and plays the percussion: the cajón does the Ps, the bongos the Rs and the cabasa the Ss. It still makes sense on mute.'],
    },
    includes: { es: 'Trabalenguas, animación tipográfica, sonido, tres carteles y logotipo.', en: 'Tongue twisters, kinetic type, sound, three posters and logo.' },
    images: [['03', 'El atasco', 'The jam'], ['01', 'Los carteles en la calle', 'The posters on the street'], ['04', 'Un cartel por sonido', 'One poster per sound'], ['02', 'El vídeo, paso a paso', 'The video, step by step']],
  },
  {
    id: 'liga-enroque', grupo: 'motion', video: 'h',
    description: { es: 'Paquete gráfico para retransmitir ajedrez rápido. Todo se mueve como un enroque, con dos bloques que se cruzan y se cambian el sitio.', en: 'A graphics package for streaming fast chess. Everything moves like castling, with two blocks that cross and swap places.' },
    note: { es: 'La liga y los jugadores son inventados. La partida es legal de principio a fin.', en: 'The league and the players are made up. The game is legal from start to finish.' },
    idea: { es: 'Convertir el enroque, la única jugada en la que se mueven dos piezas a la vez, en el gesto de toda la retransmisión.', en: 'Take castling, the only move where two pieces move at once, and make it the gesture of the whole broadcast.' },
    text: {
      es: ['Una partida rápida se decide por el reloj, y en pantalla casi nunca se nota. Aquí el bloque naranja marca a quién le corre el tiempo. Cuando un jugador pulsa, el bloque cruza al otro lado. Por debajo de diez segundos empieza a crecer con cada segundo que cae.', 'El mismo cruce mueve el logotipo, la transición, los rótulos y hasta la clasificación cuando alguien adelanta. A cada jugada la acompaña una frase corta para quien no sabe leer la notación.'],
      en: ['Fast chess is decided by the clock, and on screen you hardly ever feel it. Here the orange block shows whose time is running. When a player hits the clock, the block crosses over. Under ten seconds it starts growing with every second that falls.', 'The same crossing moves the logo, the transition, the lower thirds and even the standings when someone climbs. Every move comes with a short sentence for people who cannot read chess notation.'],
    },
    includes: { es: 'Identidad, presentación, rótulos, clasificación, sonido y marcador para OBS.', en: 'Identity, opening, lower thirds, standings, sound and scoreboard for OBS.' },
    images: [['01', 'El marcador, con un segundo en el reloj', 'The scoreboard, one second left'], ['02', 'Jaque mate enrocando', 'Checkmate by castling'], ['03', 'Presentación', 'Opening card'], ['04', 'Clasificación', 'Standings'], ['05', 'Ganadora', 'Winner']],
  },
  {
    id: 'runrun', grupo: 'motion', video: 'h',
    description: { es: 'Un cuento para niños que se van a hacer una resonancia. Dentro de la máquina vive una banda que toca fatal y muy fuerte.', en: 'A picture book for children about to have an MRI scan. Inside the machine lives a band that plays terribly, and very loud.' },
    note: { es: 'El hospital no existe. Antes de usarse con niños, el texto tendría que revisarlo un equipo de radiología.', en: 'The hospital does not exist. Before using it with children, a radiology team would need to review the text.' },
    idea: { es: 'El ruido de la máquina tiene dueños. Son cinco, tocan fatal y necesitan que alguien los escuche muy quieto.', en: 'The noise in the machine belongs to someone. There are five of them, they play terribly and they need an audience that keeps very still.' },
    text: {
      es: ['En una resonancia hay que quedarse quieto dentro de un tubo que hace muchísimo ruido. El cuento lo dice tal cual, y les pone cara a los ruidos: Toc llama a la puerta, Zum solo se sabe una nota, Brrr tiembla, Pi se oye desde la calle y Clanc siempre entra cayéndose.', 'Lola es el público. Si se le escapa un pie, la banda se lía y empieza otra vez, sin regañar a nadie. La misma banda sale del libro a la animación, a las pegatinas y a la pared de la sala.'],
      en: ['In an MRI you have to keep still inside a tube that makes an awful lot of noise. The book says so plainly and gives each noise a face: Toc knocks on the door, Zum only knows one note, Brrr shivers, Pi can be heard from the street and Clanc always falls in.', 'Lola is the audience. If a foot slips, the band gets muddled and starts again, and nobody gets told off. The same band leaves the book for the animation, the stickers and the wall of the scan room.'],
    },
    includes: { es: 'Texto, ilustración, diseño del libro, animación, pegatinas y vinilos para la sala.', en: 'Story, illustration, book design, animation, stickers and wall graphics.' },
    images: [['01', 'Toda la banda a la vez', 'The whole band at once'], ['02', 'La sala de resonancia', 'The scan room'], ['04', 'Pegatinas', 'Stickers'], ['03', 'Se le escapa un pie', 'A foot slips'], ['05', 'Y empiezan otra vez', 'And they start again']],
  },
  {
    id: 'cuatro-esquinas', grupo: 'marca',
    description: { es: 'Una empresa de mudanzas que lleva la casa pintada en el camión, a tamaño real y a medio recoger.', en: 'A removals company with the house painted on its truck, life size and half packed.' },
    note: { es: 'La empresa y los vehículos son inventados.', en: 'The company and the vehicles are made up.' },
    idea: { es: 'El camión enseña lo que lleva. Cuando se abren las puertas, los muebles que faltaban en la pared aparecen.', en: 'The truck shows what it carries. When the doors open, the furniture missing from the wall appears.' },
    text: {
      es: ['Es el día de la mudanza y cada cuarto va a su ritmo. En el salón el gato sigue dormido en el sofá. En la cocina ya hay una caja con los platos. Del cuarto pequeño quedan un calcetín, una pelota y la marca de los muebles en el papel de estrellas.', 'El último cuarto se ve vacío porque ahí se pliega la puerta trasera. Al abrirla contra el costado, su cara interior trae la cómoda, el cuadro y la estantería, cada cosa encima de su hueco. Las cajas, apiladas, también hacen una casa.'],
      en: ['It is moving day and every room goes at its own pace. In the living room the cat is still asleep on the sofa. In the kitchen there is already a box of plates. All that is left in the small bedroom is a sock, a ball and the outline of the furniture on the starry wallpaper.', 'The last room looks empty because the rear door folds back over it. Open it flat against the side and its inner face brings the chest of drawers, the picture and the shelves, each one over its own gap. Stack the boxes and they make a house too.'],
    },
    includes: { es: 'Marca, ilustración, rotulación de la flota, cajas y vestuario.', en: 'Brand, illustration, fleet graphics, boxes and workwear.' },
    images: [['01', 'Con la puerta cerrada', 'With the door closed'], ['02', 'Con la puerta plegada', 'With the door folded back'], ['03', 'Los dos costados', 'Both sides'], ['04', 'Las cajas hacen una casa', 'The boxes make a house'], ['05', 'Plano de la flota', 'Fleet plan']],
  },
  {
    id: 'conservas-nordesia', grupo: 'marca', video: 'h',
    description: { es: 'Una gama de seis conservas en la que el viento dibuja el producto: líneas paralelas que se desvían al encontrarse con el animal.', en: 'A range of six tinned seafoods where the wind draws the product: parallel lines that bend when they meet the animal.' },
    note: { es: 'La conservera no existe.', en: 'The cannery does not exist.' },
    idea: { es: 'El nordés dibuja lo que hay dentro de la lata.', en: 'The northeast wind draws what is inside the tin.' },
    text: {
      es: ['En la balda gourmet casi todo es papel crema, grabado antiguo y letra de época. Aquí se buscaba reconocer la marca a tres metros y distinguir cada producto sin leer.', 'Cada lata lleva líneas horizontales que se abren y engordan al pasar por un pulpo, unas navajas o un bonito. No hay contorno: el animal aparece por lo que les pasa a las líneas. En los estuches salen por los lados a la misma altura, así que al ponerlos juntos el dibujo sigue de uno a otro.'],
      en: ['On the gourmet shelf almost everything is cream paper, old engravings and period lettering. The goal here was to recognise the brand from three metres away and tell each product apart without reading.', 'Each tin carries horizontal lines that open and thicken as they pass over an octopus, some razor clams or a tuna. There is no outline: the animal appears because of what happens to the lines. On the boxes they run off the sides at the same height, so the drawing carries on from one to the next.'],
    },
    includes: { es: 'Identidad, ilustración, seis latas con su estuche, troqueles y pack de regalo.', en: 'Identity, illustration, six tins with their boxes, die lines and gift pack.' },
    images: [['01', 'Lata y estuche', 'Tin and box'], ['02', 'La gama', 'The range'], ['03', 'Pack de regalo', 'Gift pack'], ['04', 'Una segunda tinta por producto', 'A second ink for each product']],
  },
];

export const CONCEPTUALES: Conceptual[] = DATOS.map((d) => ({ ...d, ...CONCEPT_INDEX.find((i) => i.id === d.id)! }));
