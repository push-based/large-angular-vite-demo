import { Chance } from './chance';
import { goodsOf } from './goods';
import { versionsOf } from './versions';

const size = {
  name: 'fits',
  label: 'Size',
  type: 'size',
  options: ['39', '40', '41', '42', '43'],
};
const colour = { name: 'look', label: 'Colour', type: 'colour' };

describe(versionsOf, () => {
  it('offers sizes of shoes for a shoe, and its own as the first one left', () => {
    const versions = draw('Sneakers', { fits: '41', look: 'Beige' });

    expect(
      versions.map((version) => version.split(' | ')[0]).slice(0, 4),
    ).toEqual([
      'Colour=Beige #cdb594; Size=40',
      'Colour=Beige #cdb594; Size=41',
      'Colour=Beige #cdb594; Size=42',
      'Colour=Beige #cdb594; Size=43',
    ]);
    expect(versions.find((version) => !version.includes(' | 0 | '))).toContain(
      'Size=41',
    );
  });

  it.each([['39'], ['43']])(
    'also finds the size at the end of the row: %s',
    (own) => {
      const versions = draw('Sneakers', { fits: own });

      expect(versions).toHaveLength(8);
      expect(
        versions.find((version) => !version.includes(' | 0 | ')),
      ).toContain(`Size=${own}`);
    },
  );

  it.each([
    ['Shirt', /^Colour=.+; Size=(XS|S|M|L|XL) \|/],
    ['Phone', /^Colour=.+; Storage=\d+ GB \|/],
    ['Handbag', /^Colour=[^;]+ \|/],
    ['Cheese', /^Weight=(250 g|500 g|1 kg) \|/],
  ])('knows what a %s comes in', (what, form) => {
    const versions = draw(what, {}, []);

    expect(versions.length).toBeGreaterThan(1);
    expect(versions.filter((version) => !form.test(version))).toEqual([]);
  });

  it.each([['House'], ['Used car'], ['Painting'], ['Course']])(
    'has no versions of a %s',
    (what) => {
      expect(draw(what, {}, [])).toEqual([]);
    },
  );
});

function draw(
  what: string,
  attributes: Readonly<Record<string, unknown>>,
  definitions = [size, colour],
) {
  return (
    versionsOf(
      { goods: goodsOf(what), definitions, attributes, language: 'en' },
      new Chance('one'),
    ) ?? []
  );
}
