// @vitest-environment node
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { onTestFinished } from 'vitest';
import { markets } from '@marketplace/server/markets';
import { readEnvironment } from './environment';
import { chooseMarkets, withOwnAccounts } from './markets/own-markets';

const BOATS = {
  market: 'boats',
  name: 'Boats',
  description: 'Boats and what belongs to them.',
  language: 'en',
  currency: 'CHF',
  preset: 'magazine',
  like: 'solestead',
};

describe(readEnvironment, () => {
  it('is an open demo that forgets, unless told otherwise', () => {
    expect(readEnvironment({})).toMatchObject({
      port: 4000,
      isDemo: true,
      isLively: true,
      dataFile: undefined,
      admin: undefined,
      trustProxy: false,
    });
  });

  it('asks for an admin once the demo is closed', () => {
    expect(() => readEnvironment({ DEMO: 'false' })).toThrow('ADMIN_EMAIL');
    const env = readEnvironment({
      DEMO: 'false',
      ADMIN_EMAIL: 'boss@shop.example',
      ADMIN_PASSWORD: 'a long secret',
      SESSION_HOURS: '2',
      TRUST_PROXY: '1',
    });
    expect(env.admin?.email).toBe('boss@shop.example');
    expect(env.sessions.length).toBe(7_200_000);
    // Made-up people have no place among real ones.
    expect(env.isLively).toBe(false);
    const trusted = env.trustProxy as (address: string, hop: number) => boolean;
    expect([trusted('', 0), trusted('', 1)]).toEqual([true, false]);
  });

  it.each([{ PORT: 'four' }, { DEMO: 'no' }])('refuses %o', (variables) => {
    expect(() => readEnvironment(variables)).toThrow();
  });
});

describe(chooseMarkets, () => {
  const folderWith = (file: object) => {
    const folder = mkdtempSync(join(tmpdir(), 'markets-'));
    onTestFinished(() => rmSync(folder, { recursive: true }));
    writeFileSync(join(folder, 'own.json'), JSON.stringify(file));
    return folder;
  };

  it('serves a market from a file alone, like one of the demo', () => {
    const chosen = chooseMarkets({
      builtIn: markets,
      folder: folderWith(BOATS),
      serve: ['boats'],
    });

    expect(chosen).toHaveLength(1);
    expect(chosen[0].configuration).toMatchObject({
      market: 'boats',
      currency: 'CHF',
    });
    expect(chosen[0].configuration.modules?.length).toBeGreaterThan(0);
  });

  it.each([
    { market: 'Boats' },
    { market: 'solestead' },
    { currency: 'francs' },
    { preset: 'a shed' },
    { like: 'moon' },
  ])('says what is wrong with %o', (wrong) => {
    const folder = folderWith({ ...BOATS, ...wrong });

    expect(() => chooseMarkets({ builtIn: markets, folder })).toThrow(
      'own.json',
    );
  });

  it('refuses to serve what does not exist', () => {
    expect(() => chooseMarkets({ builtIn: markets, serve: ['moon'] })).toThrow(
      'moon',
    );
  });
});

describe(withOwnAccounts, () => {
  it('leaves every market to our own accounts', () => {
    const own = withOwnAccounts(markets);

    expect(own.filter(({ sources }) => sources?.['authentication'])).toEqual(
      [],
    );
  });
});
