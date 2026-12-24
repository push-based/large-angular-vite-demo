// @vitest-environment node
import { understand } from './understand';

describe(understand, () => {
  it.each([
    ['Hello! Is it still available?', 'en', ['available']],
    ['Would you take a lower price?', 'en', ['price']],
    [
      'Hallo, ist es noch da und wie lange dauert der Versand?',
      'de',
      ['available', 'shipping'],
    ],
    ['Kann ich es abholen?', 'de', ['pickup']],
    ['¡Hola! ¿Sigue disponible?', 'es', ['available']],
    ['¿Tiene algún arañazo?', 'es', ['condition']],
  ])('hears what “%s” is about', (text, language, topics) => {
    expect(understand(text)).toEqual({ language, topics });
  });

  it('answers in the language of the market when it knows no word', () => {
    expect(understand('???', 'de')).toEqual({ language: 'de', topics: [] });
    expect(understand('???', 'fr')).toEqual({ language: 'en', topics: [] });
  });
});
