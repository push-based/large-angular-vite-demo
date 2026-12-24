import type { Language, Topic } from './understand';

/** English, German and Spanish. */
type Said = Readonly<Record<Language, string>>;

const say = (en: string, de: string, es: string): Said => ({ en, de, es });

export const HELLO = say('Hi {name}!', 'Hallo {name}!', '¡Hola, {name}!');

/** What sellers answer. The first one that fits how it is sold. */
export const SELLER_SAYS: Readonly<Record<Exclude<Topic, 'yes' | 'no'>, Said>> =
  {
    available: say(
      'Yes, it is still here.',
      'Ja, es ist noch da.',
      'Sí, todavía está aquí.',
    ),
    price: say(
      'The price is fixed, sorry. It is already as low as I can go.',
      'Der Preis steht leider fest. Tiefer kann ich nicht gehen.',
      'El precio es fijo, lo siento. No puedo bajar más.',
    ),
    shipping: say(
      'I send it from {city} on the next working day, well packed and with a number to follow it.',
      'Ich schicke es am nächsten Werktag aus {city} los, gut verpackt und mit Sendungsnummer.',
      'Lo envío desde {city} el siguiente día laborable, bien embalado y con número de seguimiento.',
    ),
    pickup: say(
      'You can come by in {city}. After five works best for me.',
      'Sie können gern in {city} vorbeikommen. Nach fünf passt es mir am besten.',
      'Puedes pasar por {city}. A partir de las cinco me viene mejor.',
    ),
    condition: say(
      'It is just as you see it in the pictures. I looked it over again this week, and everything is as it should be.',
      'Es ist genau so, wie Sie es auf den Bildern sehen. Ich habe es diese Woche noch einmal geprüft, alles ist in Ordnung.',
      'Está tal como lo ves en las fotos. Lo revisé otra vez esta semana y todo está en orden.',
    ),
    pictures: say(
      'The pictures are from this month, and show it from every side I could reach. Is there a part you would like to know more about?',
      'Die Bilder sind von diesem Monat. Gibt es eine Stelle, über die Sie mehr wissen möchten?',
      'Las fotos son de este mes. ¿Hay alguna parte sobre la que quieras saber más?',
    ),
    size: say(
      'Everything I measured is under “Details”. If something is missing there, tell me what you need.',
      'Alles, was ich gemessen habe, steht unter „Details“. Wenn dort etwas fehlt, sagen Sie mir, was Sie brauchen.',
      'Todo lo que he medido está en «Detalles». Si falta algo, dime qué necesitas.',
    ),
    returns: say(
      'If it isn’t what you expected, send it back. Your money waits with {market} until you have it.',
      'Wenn es nicht das ist, was Sie erwartet haben, schicken Sie es zurück. Ihr Geld wartet bei {market}, bis es bei Ihnen ist.',
      'Si no es lo que esperabas, devuélvelo. Tu dinero espera en {market} hasta que lo tengas.',
    ),
    origin: say(
      'It came to us from a private home, with its papers. What we know about it is under “Details”.',
      'Es kam aus Privatbesitz zu uns, mit seinen Papieren. Was wir darüber wissen, steht unter „Details“.',
      'Nos llegó de una casa particular, con sus papeles. Lo que sabemos está en «Detalles».',
    ),
    thanks: say(
      'You are welcome! Write any time if there is something else.',
      'Gern geschehen! Schreiben Sie jederzeit, wenn noch etwas ist.',
      '¡De nada! Escríbeme cuando quieras si hay algo más.',
    ),
  };

/** Instead of the above, where somebody can offer less. */
export const OPEN_TO_OFFERS = say(
  'There is some room. Make me an offer, right here in the chat.',
  'Da geht noch etwas. Machen Sie mir ein Angebot, gleich hier im Chat.',
  'Hay algo de margen. Hazme una oferta aquí mismo, en el chat.',
);
/** Or where the highest bid wins. */
export const UP_TO_THE_BIDS = say(
  'That is up to the bidders. The highest bid gets it when the time is up.',
  'Das entscheiden die Gebote. Wenn die Zeit um ist, bekommt es das höchste.',
  'Eso lo deciden las pujas. Cuando acabe el tiempo, gana la más alta.',
);

export const MORE_LEFT = say(
  'I have {count} of them.',
  'Ich habe {count} davon.',
  'Tengo {count}.',
);

/** One after the other, for what nobody expected. */
export const SELLER_ASKS_BACK: readonly Said[] = [
  say(
    'Good question. What would you like to use it for? Then I can tell you whether it fits.',
    'Gute Frage. Wofür möchten Sie es verwenden? Dann kann ich sagen, ob es passt.',
    'Buena pregunta. ¿Para qué lo quieres usar? Así te digo si te sirve.',
  ),
  say(
    'I would have to look at it again to be sure. Is that the most important thing for you?',
    'Da müsste ich noch einmal nachsehen. Ist das für Sie das Wichtigste?',
    'Tendría que mirarlo otra vez para estar seguro. ¿Es lo más importante para ti?',
  ),
  say(
    'I don’t know that, to be honest. Everything I do know is on the page.',
    'Das weiß ich ehrlich gesagt nicht. Alles, was ich weiß, steht auf der Seite.',
    'La verdad, eso no lo sé. Todo lo que sé está en la página.',
  ),
];

export const TO_OFFERS = {
  accepted: say(
    'Deal! It is yours for {amount}. I keep it for you until you have paid.',
    'Abgemacht! Für {amount} gehört es Ihnen. Ich halte es zurück, bis Sie bezahlt haben.',
    '¡Trato hecho! Es tuyo por {amount}. Te lo guardo hasta que pagues.',
  ),
  countered: say(
    'That is a bit low for me. I could do {amount}. What do you say?',
    'Das ist mir etwas zu wenig. {amount} könnte ich machen. Was meinen Sie?',
    'Es un poco bajo para mí. Podría dejarlo en {amount}. ¿Qué te parece?',
  ),
  declined: say(
    'Sorry, that is too far from what it is worth to me.',
    'Tut mir leid, das ist zu weit weg von dem, was es mir wert ist.',
    'Lo siento, está muy lejos de lo que vale para mí.',
  ),
} as const;

/** What a buyer asks first, and what they say to an answer. */
export const BUYER_ASKS: readonly Said[] = [
  say(
    'Hello! Is it still available? I could take it this week.',
    'Hallo! Ist es noch da? Ich könnte es diese Woche nehmen.',
    '¡Hola! ¿Sigue disponible? Podría quedármelo esta semana.',
  ),
  say(
    'Hi, how soon could you send it? It is meant as a present.',
    'Hallo, wie schnell könnten Sie es verschicken? Es soll ein Geschenk sein.',
    'Hola, ¿cuándo podrías enviarlo? Es para un regalo.',
  ),
  say(
    'Good day! Does it have any scratches that the pictures don’t show?',
    'Guten Tag! Hat es Kratzer, die man auf den Bildern nicht sieht?',
    '¡Buenas! ¿Tiene algún arañazo que no se vea en las fotos?',
  ),
];

export const BUYER_SAYS = {
  yes: say(
    'Great, that is all I wanted to know. I will take it!',
    'Prima, mehr wollte ich nicht wissen. Ich nehme es!',
    'Genial, es todo lo que quería saber. ¡Me lo quedo!',
  ),
  no: say(
    'Too bad, but thank you for being honest.',
    'Schade, aber danke für die ehrliche Antwort.',
    'Qué pena, pero gracias por ser sincero.',
  ),
  else: say(
    'Thank you, that helps. Let me sleep on it.',
    'Danke, das hilft mir. Ich schlafe eine Nacht darüber.',
    'Gracias, me ayuda. Déjame pensarlo hasta mañana.',
  ),
} as const;

export function fill(
  text: Said,
  language: Language,
  values: Readonly<Record<string, string | number>> = {},
): string {
  return text[language].replace(/\{(\w+)\}/g, (all, name: string) =>
    String(values[name] ?? all),
  );
}
