export type Language = 'en' | 'de' | 'es';

/** What people ask sellers, and buyers answer. */
export type Topic =
  | 'available'
  | 'price'
  | 'shipping'
  | 'pickup'
  | 'condition'
  | 'pictures'
  | 'size'
  | 'returns'
  | 'origin'
  | 'thanks'
  | 'yes'
  | 'no';

type Words = Readonly<Record<Topic, RegExp>>;

const WORDS: Readonly<Record<Language, Words>> = {
  en: {
    available: /\b(still (there|available|for sale)|available|sold)\b/,
    price: /\b(price|discount|cheaper|lower|less|negotia\w*|deal)\b/,
    shipping: /\b(ship\w*|deliver\w*|post|parcel|send|arrive\w*|how long)\b/,
    pickup: /\b(pick (it )?up|pickup|collect|come by|see it|visit)\b/,
    condition: /\b(condition|scratch\w*|damage\w*|worn|used|wear|working?)\b/,
    pictures: /\b(photos?|pictures?|images?|video)\b/,
    size: /\b(sizes?|fits?|big|small|measure\w*|dimensions?|weight|heavy)\b/,
    returns: /\b(returns?|send (it )?back|refund\w*|warranty)\b/,
    origin: /\b(where .*from|provenance|estimate|original|authentic|signed)\b/,
    thanks: /\b(thanks?|thank you|great|perfect|cheers)\b/,
    yes: /\b(yes|sure|of course|okay|ok|it is)\b/,
    no: /\b(no|sorry|unfortunately|firm)\b/,
  },
  de: {
    available: /(noch (da|zu haben|verfügbar)|verfügbar|verkauft)/,
    price: /(preis|rabatt|günstiger|billiger|verhandel|nachlass)/,
    shipping: /(versand|verschick|liefer|paket|schicken|wie lange|kommt .*an)/,
    pickup: /(abhol|vorbei|ansehen|anschauen|besichtig)/,
    condition: /(zustand|kratzer|schaden|schäden|beschädig|gebraucht|funktion)/,
    pictures: /(foto|bild|video)/,
    size: /(größe|groß|maße|passt|gewicht|schwer|abmessung)/,
    returns: /(zurück|rückgabe|umtausch|garantie|erstatt)/,
    origin: /(herkunft|woher|schätz|echt|signiert|provenienz)/,
    thanks: /(danke|dank|super|perfekt|prima)/,
    yes: /(^|\W)(ja|klar|gerne?|natürlich|okay)(\W|$)/,
    no: /(^|\W)(nein|leider|festpreis)(\W|$)/,
  },
  es: {
    available: /(disponible|sigue|todavía|a la venta|vendid)/,
    price: /(precio|descuento|rebaja|barato|negocia|menos)/,
    shipping: /(envío|envia|envía|entrega|llega|paquete|cuánto tarda)/,
    pickup: /(recoger|recogida|pasar|verlo|verla|visitar)/,
    condition: /(estado|arañazo|daño|usad|funciona|desgaste)/,
    pictures: /(foto|imagen|imágenes|vídeo|video)/,
    size: /(talla|tamaño|medida|grande|peso|pesa|dimensiones)/,
    returns: /(devol|devuel|reembolso|garantía|cambio)/,
    origin: /(procedencia|de dónde|auténtic|original|firmad|estimación)/,
    thanks: /(gracias|genial|perfecto|estupendo)/,
    yes: /(^|\W)(sí|claro|por supuesto|vale)(\W|$)/,
    no: /(^|\W)(no|lo siento|firme)(\W|$)/,
  },
};

/** Words that tell the languages apart when somebody asks about nothing we know. */
const TELLING: Readonly<Record<Language, RegExp>> = {
  en: /\b(the|is|it|you|do|does|what|how|hello|hi|and)\b/g,
  de: /(^|\W)(der|die|das|ist|es|sie|ich|wie|was|hallo|guten|und)(?=\W|$)/g,
  es: /(^|\W)(el|la|es|está|lo|qué|cómo|hola|buenas|y|una?)(?=\W|$)/g,
};

const LANGUAGES = Object.keys(WORDS) as readonly Language[];

export interface Understood {
  readonly language: Language;
  /** In the order they are answered, never more than two. */
  readonly topics: readonly Topic[];
}

/** Goes by a few words. Enough to answer what people ask in a demo, in the language they asked it. */
export function understand(text: string, otherwise = 'en'): Understood {
  const said = text.toLowerCase();
  const found = LANGUAGES.map((language) => {
    const topics = (Object.keys(WORDS[language]) as Topic[]).filter((topic) =>
      WORDS[language][topic].test(said),
    );
    const words = said.match(TELLING[language])?.length ?? 0;
    return { language, topics, score: topics.length * 2 + words };
  });
  const best = found.reduce((one, other) =>
    other.score > one.score ? other : one,
  );
  if (best.score) {
    return { language: best.language, topics: best.topics.slice(0, 2) };
  }
  const known = LANGUAGES.find((language) => language === otherwise);
  return { language: known ?? 'en', topics: [] };
}
