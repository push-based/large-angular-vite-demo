import { checkFile } from './check-file';
import { readPicture } from './read-picture';
import {
  backdropOf,
  focusOf,
  resizedTo,
  sizesOf,
  srcsetOf,
  withFocus,
} from './picture';

describe(srcsetOf, () => {
  it('offers smaller versions, and never a larger one', () => {
    expect(srcsetOf(pictureAt('/media/loft.jpg', 500))).toBe(
      '/media/loft.jpg?w=160 160w, /media/loft.jpg?w=320 320w, ' +
        '/media/loft.jpg?w=480 480w, /media/loft.jpg?w=500 500w',
    );
  });

  it('leaves drawings and previews alone', () => {
    expect(srcsetOf(pictureAt('/media/plan.svg', 500))).toBeUndefined();
    expect(resizedTo('blob:made-up', 320)).toBe('blob:made-up');
  });

  it('offers the files that exist, where nobody makes smaller ones', () => {
    const shoe = {
      ...pictureAt('/shoe.avif', 1200),
      smaller: [{ src: '/shoe-520.avif', width: 520 }],
    };

    expect(srcsetOf(shoe)).toBe('/shoe-520.avif 520w, /shoe.avif 1200w');
  });

  function pictureAt(src: string, width: number) {
    return { src, alt: '', width, height: 100 };
  }
});

describe(resizedTo, () => {
  it('keeps what the address says already', () => {
    expect(resizedTo('/media/loft.jpg?v=2', 320)).toBe(
      '/media/loft.jpg?v=2&w=320',
    );
  });
});

describe(withFocus, () => {
  const loft = { src: '/media/loft.jpg', alt: '', width: 600, height: 400 };

  it('says where to look, and keeps that at every size', () => {
    const focused = withFocus(loft, { x: 0.2, y: 0.75 });

    expect(focusOf(focused)).toEqual({ x: 0.2, y: 0.75 });
    expect(resizedTo(focused.src, 320)).toBe(
      '/media/loft.jpg?w=320#focus=0.2,0.75',
    );
  });

  it('forgets the last one, and the middle needs no words', () => {
    const focused = withFocus(loft, { x: 0.2, y: 0.75 });

    expect(withFocus(focused, { x: 1.4, y: 0 }).src).toBe(
      '/media/loft.jpg#focus=1,0',
    );
    expect(withFocus(focused, { x: 0.5, y: 0.5 })).toEqual(loft);
    expect(focusOf(loft)).toEqual({ x: 0.5, y: 0.5 });
  });
});

describe(backdropOf, () => {
  it('puts a cut-out in front of its own color', () => {
    expect(backdropOf({ color: '#c4212b', isCutOut: true })).toContain(
      '#c4212b',
    );
  });

  it('leaves alone what fills its frame, and what is no color', () => {
    expect(backdropOf({ color: '#c4212b' })).toBeUndefined();
    expect(
      backdropOf({ color: 'red); color: blue', isCutOut: true }),
    ).toBeUndefined();
  });
});

describe(sizesOf, () => {
  it('starts with the desktop, because the first match counts', () => {
    expect(sizesOf({ phone: '100vw', desktop: '50vw' })).toBe(
      '(min-width: 900px) 50vw, 100vw',
    );
  });
});

describe(checkFile, () => {
  const photo = { name: 'loft.jpg', type: 'image/jpeg', size: 1000 };

  it('accepts a photo', () => {
    expect(checkFile(photo)).toBeUndefined();
  });

  it('refuses another kind of file', () => {
    const script = { ...photo, name: 'a.svg', type: 'image/svg+xml' };

    expect(checkFile(script)).toMatchObject({ values: { name: 'a.svg' } });
    expect(
      checkFile(script, { types: ['image/*'], maxMegabytes: 1 }),
    ).toBeUndefined();
  });

  it('says how large a file may be', () => {
    expect(checkFile({ ...photo, size: 30_000_000 })).toMatchObject({
      values: { max: 20 },
    });
  });
});

describe(readPicture, () => {
  const shoe = { src: '/shoe.avif', alt: 'A shoe', width: 1200, height: 900 };

  it('keeps everything it understands', () => {
    const complete = {
      ...shoe,
      color: '#c4212b',
      isCutOut: true,
      smaller: [{ src: '/shoe-520.avif', width: 520 }],
      turntable: { src: '/shoe-turn.avif', columns: 6, rows: 4 },
    };

    expect(readPicture({ ...complete, taste: 'sweet' })).toEqual(complete);
  });

  it('does without what makes no sense', () => {
    const odd = {
      ...shoe,
      color: 7,
      smaller: [{ src: '/shoe-520.avif' }, null],
      turntable: { src: '/shoe-turn.avif', columns: 0, rows: 4 },
    };

    expect(readPicture(odd)).toEqual({ ...shoe, smaller: [] });
  });

  it.each([null, 'shoe.avif', [], { ...shoe, width: '1200' }])(
    'is none without a size and an address: %j',
    (value) => expect(readPicture(value)).toBeUndefined(),
  );
});
