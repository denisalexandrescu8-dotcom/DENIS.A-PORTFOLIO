// Textos de las páginas de servicio. Solo cosas que ya están en los casos, en Servicios o en Términos.
import type { Lang } from './lib/routes';

type Item = { t: string; d: string };
export interface ServiceCopy {
  name: string;
  seoTitle: string;
  seoDescription: string;
  h1: string;
  intro: string;
  listTitle: string;
  list: Item[];
  casesTitle: string;
  casesText: string;
  faqTitle: string;
  faq: { q: string; a: string }[];
}
export interface ServicePageData { formIndex: number; cases: string[]; copy: Record<Lang, ServiceCopy> }

const payEs = 'El presupuesto definitivo va cerrado por escrito antes de empezar. Pagas el 50 % al comenzar y el otro 50 % antes de recibir los archivos finales.';
const payEn = 'You get the final price in writing before anything starts. You pay 50% up front and the other 50% before the final files are sent.';

export const SERVICE_CONTENT: Record<'motion' | 'identity' | 'editing', ServicePageData> = {
  motion: {
    formIndex: 1,
    cases: ['tabletop-creator', 'teros-motion'],
    copy: {
      es: {
        name: 'Motion graphics',
        seoTitle: 'Motion graphics freelance para empresas | Denis Alexandrescu',
        seoDescription: 'Tráileres, vídeos explicativos, tutoriales de producto y logos animados. Motion designer freelance en España, con alcance, precio y fechas por escrito.',
        h1: 'Motion graphics para explicar y lanzar tu producto',
        intro: 'Soy motion designer freelance. Hago el tráiler con el que sale tu app, el tutorial que enseña a usarla y el logo animado que abre cada vídeo, con los colores y la tipografía de tu marca.',
        listTitle: 'Qué te puedo hacer',
        list: [
          { t: 'Tráiler o vídeo de lanzamiento', d: 'Una pieza corta con locución y música en la que se ve el producto de verdad funcionando.' },
          { t: 'Vídeo explicativo', d: 'Para lo que no se entiende en una captura: un proceso, un servicio o algo que ocurre por detrás.' },
          { t: 'Tutoriales de producto', d: 'Grabación de pantalla con gráficos animados que señalan dónde mirar y qué acaba de pasar.' },
          { t: 'Sistema de motion para tu marca', d: 'Rótulos, transiciones y logo animado con sus reglas, para que tu equipo los reutilice en cualquier vídeo.' },
          { t: 'Loops para web y redes', d: 'Clips cortos y sin sonido que enseñan una función mientras alguien baja por la página.' },
        ],
        casesTitle: 'Motion graphics para clientes',
        casesText: 'En Teros, una plataforma de agentes de IA, los gráficos enseñan lo que la interfaz no puede enseñar: quién recibe la tarea y qué hace con ella. En Tabletop Creator, el tráiler y los tutoriales están construidos con capturas reales de la app.',
        faqTitle: 'Preguntas habituales',
        faq: [
          { q: '¿Cuánto cuesta un vídeo de motion graphics?', a: `Depende de la duración, de cuánto haya que diseñar antes de animar, de si lleva locución y de los formatos que necesites. Cuéntame la idea en una o dos frases y te doy un presupuesto orientativo en menos de 24 h. ${payEs}` },
          { q: '¿Qué necesitas para empezar?', a: 'Saber para qué es el vídeo, dónde se va a publicar y para qué fecha lo quieres. Si tienes logo, tipografías y colores, mándamelos. Si es una app, me hace falta acceso para grabarla.' },
          { q: '¿Puedes animar una marca que ya existe?', a: 'Sí. Trabajo sobre tu manual de marca si lo tienes. Si solo hay un logo, antes de animar dejo decidido cómo se comportan la tipografía y el color en movimiento.' },
          { q: '¿Cuántas revisiones incluye?', a: 'Dos rondas. La primera llega con un montaje completo, para decidir el tono y el ritmo antes de pulir los detalles.' },
          { q: '¿En qué formatos lo entregas?', a: 'En horizontal y en vertical a partir de la misma pieza. Los gráficos que van encima de otra grabación los entrego con fondo transparente, para montarlos en cualquier editor.' },
        ],
      },
      en: {
        name: 'Motion graphics',
        seoTitle: 'Freelance motion graphics designer in Spain | Denis Alexandrescu',
        seoDescription: 'Launch trailers, explainer videos, product tutorials and logo animation from a freelance motion designer in Spain. Scope, price and dates in writing.',
        h1: 'Motion graphics that explain and launch your product',
        intro: 'I’m a freelance motion designer. I make the trailer your app launches with, the tutorial that shows people how to use it and the logo animation that opens every video, all in your brand’s type and colors.',
        listTitle: 'What I can make for you',
        list: [
          { t: 'Trailers and launch videos', d: 'A short piece with voiceover and music where people see the real product working.' },
          { t: 'Explainer videos', d: 'For anything a screenshot can’t show: a process, a service or something that happens behind the scenes.' },
          { t: 'Product tutorials', d: 'Screen recordings with animated graphics that show where to look and what just happened.' },
          { t: 'A motion system for your brand', d: 'Titles, transitions and a logo animation, with rules your team can follow in any video.' },
          { t: 'Loops for web and social', d: 'Short silent clips that show a feature while someone scrolls down the page.' },
        ],
        casesTitle: 'Motion graphics for clients',
        casesText: 'For Teros, an AI agent platform, the graphics show what the interface can’t: who gets the task and what they do with it. For Tabletop Creator, the trailer and tutorials are built from real footage of the app.',
        faqTitle: 'Common questions',
        faq: [
          { q: 'How much does a motion graphics video cost?', a: `It depends on the length, how much has to be designed before animating, whether it needs a voiceover and which formats you want. Tell me the idea in a sentence or two and I’ll send a rough estimate within 24 hours. ${payEn}` },
          { q: 'What do you need to get started?', a: 'What the video is for, where it will be published and when you need it. If you have a logo, fonts and colors, send them over. If it’s an app, I’ll need access so I can record it.' },
          { q: 'Can you animate an existing brand?', a: 'Yes. I work from your brand guidelines if you have them. If there’s only a logo, I settle how the type and color behave in motion before I start animating.' },
          { q: 'How many revisions are included?', a: 'Two rounds. The first one comes with a full cut, so we can agree on tone and pace before polishing the details.' },
          { q: 'What formats do you deliver?', a: 'Horizontal and vertical versions of the same piece. Graphics that sit on top of other footage come with a transparent background, ready for any editor.' },
        ],
      },
    },
  },
  identity: {
    formIndex: 0,
    cases: ['vanguard-campaign', 'techflow-web', 'creator-pro-assets', 'conef-2025'],
    copy: {
      es: {
        name: 'Identidad visual',
        seoTitle: 'Diseño de identidad visual freelance | Denis Alexandrescu',
        seoDescription: 'Logotipo, color, tipografía y manual de marca para negocios que empiezan o renuevan su imagen. Diseñador freelance en España. De 3 a 4 semanas.',
        h1: 'Identidad visual para tu negocio, del logo a la fachada',
        intro: 'Diseño marcas para negocios que empiezan o cuya imagen se ha quedado atrás. Te llevas el logo, los colores, las tipografías y un manual para que la imprenta, tu web y quien lleve tus redes trabajen con lo mismo.',
        listTitle: 'Qué incluye',
        list: [
          { t: 'Logotipo, símbolo y versiones', d: 'El logo principal y sus variantes para fondo claro, fondo oscuro y espacios pequeños.' },
          { t: 'Color y tipografía', d: 'Una paleta corta y las fuentes de la marca, con una jerarquía clara entre títulos y texto.' },
          { t: 'Manual de marca', d: 'Márgenes, combinaciones y usos incorrectos, explicados para que los siga alguien que no es diseñador.' },
          { t: 'La marca en sus piezas', d: 'Cartas, rótulos, tarjetas, acreditaciones o plantillas para redes, según lo que use tu negocio.' },
          { t: 'Archivos finales', d: 'Vectores editables y versiones para imprenta y web, ordenados en carpetas.' },
        ],
        casesTitle: 'Identidades que he diseñado',
        casesText: 'Una casa de compraventa de relojes que tiene que dar confianza antes de la primera llamada. Un restaurante con la marca en el rótulo, en la cristalera y en la carta. Una coach de idiomas que no quería parecer una academia.',
        faqTitle: 'Preguntas habituales',
        faq: [
          { q: '¿Cuánto cuesta diseñar una identidad visual?', a: `Depende de si partes de cero o hay algo que conservar, y de cuántas piezas necesites además del logo. Cuéntame en qué punto está tu negocio y te doy un presupuesto orientativo en menos de 24 h. ${payEs}` },
          { q: '¿Cuánto se tarda?', a: 'Lo habitual son de 3 a 4 semanas. Las fechas de cada fase quedan por escrito antes de empezar.' },
          { q: '¿Qué diferencia hay entre un logo y una identidad visual?', a: 'El logo es una pieza. La identidad visual es el conjunto: logo, colores, tipografías y las reglas para combinarlos. Gracias a ella, tu carta, tu web y tu Instagram se reconocen como del mismo negocio aunque el logo no aparezca.' },
          { q: '¿Puedes rediseñar una marca sin perder lo que ya reconoce la gente?', a: 'Sí. Primero miramos qué recuerda tu clientela, que puede ser un color, una forma o el nombre escrito de cierta manera. Eso se conserva y se ordena lo demás.' },
          { q: '¿Las fuentes están incluidas?', a: 'Te entrego la lista de fuentes y dónde conseguir la licencia de cada una, para que estén a nombre de tu negocio.' },
        ],
      },
      en: {
        name: 'Visual identity',
        seoTitle: 'Freelance brand identity designer in Spain | Denis Alexandrescu',
        seoDescription: 'Logo, color, type and brand guidelines for businesses starting out or updating their look. Freelance brand designer based in Spain. 3 to 4 weeks.',
        h1: 'Visual identity for your business, from logo to storefront',
        intro: 'I design brands for businesses that are starting out or have outgrown their look. You get the logo, colors, typefaces and guidelines, so your printer, your website and whoever runs your social media all work from the same thing.',
        listTitle: 'What’s included',
        list: [
          { t: 'Logo, symbol and versions', d: 'The main logo and its variations for light backgrounds, dark backgrounds and small spaces.' },
          { t: 'Color and type', d: 'A short palette and the brand’s typefaces, with a clear hierarchy between headings and text.' },
          { t: 'Brand guidelines', d: 'Spacing, combinations and what to avoid, written so that a non-designer can follow them.' },
          { t: 'The brand in use', d: 'Menus, signs, cards, event badges or social templates, depending on what your business needs.' },
          { t: 'Final files', d: 'Editable vectors plus print and web versions, sorted into folders.' },
        ],
        casesTitle: 'Identities I’ve designed',
        casesText: 'A watch dealer that has to earn trust before the first call. A restaurant with its brand on the sign, the window and the menu. A language coach who didn’t want to look like a school.',
        faqTitle: 'Common questions',
        faq: [
          { q: 'How much does a visual identity cost?', a: `It depends on whether you’re starting from scratch or keeping something, and on how many pieces you need besides the logo. Tell me where your business is and I’ll send a rough estimate within 24 hours. ${payEn}` },
          { q: 'How long does it take?', a: 'Usually 3 to 4 weeks. The dates for each stage are in writing before we start.' },
          { q: 'What’s the difference between a logo and a visual identity?', a: 'A logo is one piece. A visual identity is the whole set: logo, colors, typefaces and the rules for combining them. It’s why your menu, website and Instagram look like the same business even when the logo isn’t there.' },
          { q: 'Can you redesign a brand without losing what people recognize?', a: 'Yes. First we look at what your customers remember, which could be a color, a shape or the way the name is written. That stays, and we tidy up the rest.' },
          { q: 'Are fonts included?', a: 'You get a list of the fonts and where to license each one, so the licenses are in your business’s name.' },
        ],
      },
    },
  },
  editing: {
    formIndex: 2,
    cases: ['luxe-wear-launch', 'templum-social', 'tabletop-creator'],
    copy: {
      es: {
        name: 'Edición de vídeo',
        seoTitle: 'Editor de vídeo freelance para marcas | Denis Alexandrescu',
        seoDescription: 'Edición de vídeo para YouTube, Reels, Shorts y TikTok con subtítulos, sonido, color y grafismos de tu marca. Editor freelance en España.',
        h1: 'Edición de vídeo para YouTube, redes y marca personal',
        intro: 'Tú grabas y yo lo dejo listo para publicar: corte, sonido, color, subtítulos y grafismos con la imagen de tu marca. Como también soy diseñador, los rótulos y las miniaturas salen de la misma mano.',
        listTitle: 'Qué puedo editar',
        list: [
          { t: 'Vídeos largos para YouTube', d: 'Tutoriales, entrevistas y vídeos a cámara, con un arranque que cuente rápido por qué quedarse.' },
          { t: 'Reels, Shorts y TikTok', d: 'Verticales que se entienden sin sonido, hechos desde cero o sacados de un vídeo largo.' },
          { t: 'Vídeos de inmuebles', d: 'Recorridos cortos en vertical con guion, locución en off y subtítulos.' },
          { t: 'Marca personal', d: 'Montaje sobrio, color cuidado y grafismos limpios para quien da la cara por su empresa.' },
          { t: 'Miniaturas de YouTube', d: 'Un sistema con línea propia, para que el canal se reconozca antes de leer el título.' },
        ],
        casesTitle: 'Vídeo editado para clientes',
        casesText: 'Para Templum Real Estate, cada vivienda se cuenta como una visita guiada con voz. Para Fernando Hernandez, montaje, sonido, color y miniaturas de su canal. Para Tabletop Creator, vídeo cada semana, con shorts sacados de los tutoriales.',
        faqTitle: 'Preguntas habituales',
        faq: [
          { q: '¿Cuánto cuesta editar un vídeo?', a: `Depende del material en bruto, de la duración final, de los grafismos y de si es un vídeo suelto o algo que se repite cada semana. Mándame un ejemplo de lo que buscas y te doy un presupuesto orientativo en menos de 24 h. ${payEs}` },
          { q: '¿Puedes sacar clips de un vídeo largo?', a: 'Sí. Elijo los momentos que se sostienen solos, los paso a vertical y les pongo subtítulos. Así una grabación da para varias publicaciones.' },
          { q: '¿Te encargas del guion y la locución?', a: 'Puedo hacerlo. En los recorridos de Templum Real Estate escribí el guion y la voz en off formaba parte del encargo.' },
          { q: '¿Los subtítulos van incluidos?', a: 'En los vídeos para redes, sí, porque mucha gente los ve sin sonido. Van con la tipografía y los colores de tu marca.' },
          { q: '¿Trabajas con agencias y productoras?', a: 'Sí, como refuerzo externo. Me adapto a vuestro manual, acordamos las fechas antes de empezar y entrego los másters listos para publicar.' },
        ],
      },
      en: {
        name: 'Video editing',
        seoTitle: 'Freelance video editor for brands | Denis Alexandrescu',
        seoDescription: 'Video editing for YouTube, Reels, Shorts and TikTok, with captions, sound, color and graphics in your brand’s style. Freelance editor in Spain.',
        h1: 'Video editing for YouTube, social and personal brands',
        intro: 'You record it and I get it ready to publish: editing, sound, color, captions and graphics that match your brand. I’m also a designer, so the titles and thumbnails come from the same person.',
        listTitle: 'What I can edit',
        list: [
          { t: 'Long-form YouTube videos', d: 'Tutorials, interviews and talking-head videos that quickly show people why they should stay.' },
          { t: 'Reels, Shorts and TikTok', d: 'Vertical videos that make sense on mute, made from scratch or cut from a longer one.' },
          { t: 'Property videos', d: 'Short vertical walkthroughs with a script, voiceover and captions.' },
          { t: 'Personal brands', d: 'Restrained editing, careful color and clean graphics for people who are the face of their company.' },
          { t: 'YouTube thumbnails', d: 'A consistent system, so people recognize the channel before they read the title.' },
        ],
        casesTitle: 'Video edited for clients',
        casesText: 'For Templum Real Estate, each home is presented as a narrated tour. For Fernando Hernandez, I handled the editing, sound, color and thumbnails for his channel. For Tabletop Creator, I made video every week, with shorts cut from the tutorials.',
        faqTitle: 'Common questions',
        faq: [
          { q: 'How much does video editing cost?', a: `It depends on the raw footage, the final length, the graphics and whether it’s a one-off or something you publish every week. Send me an example of what you’re after and I’ll reply with a rough estimate within 24 hours. ${payEn}` },
          { q: 'Can you cut clips from a long video?', a: 'Yes. I pick the moments that work on their own, reframe them to vertical and add captions, so one recording gives you several posts.' },
          { q: 'Do you handle the script and voiceover?', a: 'I can. For the Templum Real Estate walkthroughs I wrote the script, and the voiceover was part of the job.' },
          { q: 'Are captions included?', a: 'For social videos, yes, because many people watch them on mute. They use your brand’s type and colors.' },
          { q: 'Do you work with agencies and production companies?', a: 'Yes, as an extra pair of hands. I follow your guidelines, we agree on dates before we start, and I deliver masters that are ready to publish.' },
        ],
      },
    },
  },
};
