import { Listing } from '@marketplace/entities/listing/model';
import { listingMother } from '@marketplace/entities/listing/testing';
import { likeness, rankByInterest } from './rank-by-interest';

describe(rankByInterest, () => {
  it('puts what is most like it first', () => {
    const seen = lamp('seen', { attributes: { colour: 'Red' } });

    const found = rankByInterest(
      [
        chair('chair'),
        lamp('blue', { attributes: { colour: 'Blue' } }),
        lamp('red', { attributes: { colour: 'Red' } }),
      ],
      [seen],
      3,
    );

    expect(found.map(({ id }) => id)).toEqual(['red', 'blue', 'chair']);
  });

  it('leaves out what somebody saw already', () => {
    const seen = lamp('seen');

    expect(rankByInterest([seen, lamp('new')], [seen], 5)).toHaveLength(1);
  });

  it('listens more to what was looked at last', () => {
    const found = rankByInterest(
      [lamp('lamp'), chair('chair')],
      [chair('last'), lamp('before')],
      2,
    );

    expect(found[0].id).toBe('chair');
  });

  it('keeps half of the places for other things', () => {
    const lamps = ['1', '2', '3', '4', '5'].map((id) => lamp(id));

    const found = rankByInterest(
      [...lamps, chair('chair'), chair('stool')],
      [lamp('seen')],
      4,
    );

    expect(found.map(({ id }) => id)).toEqual(['1', '2', 'chair', 'stool']);
  });

  it('fills the places anyway when there is nothing else', () => {
    const lamps = ['1', '2', '3', '4'].map((id) => lamp(id));

    expect(rankByInterest(lamps, [lamp('seen')], 4)).toHaveLength(4);
  });

  it('sees that a price is close', () => {
    const seen = lamp('seen', { price: { amount: 100, currency: 'EUR' } });
    const close = lamp('close', { price: { amount: 110, currency: 'EUR' } });
    const far = lamp('far', { price: { amount: 900, currency: 'EUR' } });

    expect(likeness(close, seen)).toBeGreaterThan(likeness(far, seen));
  });

  const lamp = (id: string, more: Partial<Listing> = {}) =>
    listingMother.build({
      id,
      type: 'lamp',
      categoryId: 'demo:lamps',
      attributes: {},
      ...more,
    });
  const chair = (id: string) =>
    listingMother.build({
      id,
      type: 'chair',
      categoryId: 'demo:chairs',
      attributes: {},
    });
});
