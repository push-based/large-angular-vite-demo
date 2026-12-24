/**
 * Writes the file of a market of your own. See docs/adopting.md.
 *
 *   npm run new-market -- boats --name "Boats" --like solestead
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    name: { type: 'string' },
    description: { type: 'string', default: '' },
    language: { type: 'string', default: 'en' },
    currency: { type: 'string', default: 'EUR' },
    preset: { type: 'string', default: 'clean shop' },
    like: { type: 'string', default: 'solestead' },
    folder: { type: 'string', default: 'markets' },
  },
});
const [market] = positionals;

if (!market || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(market)) {
  console.error(
    'Give the address of the market first: small letters, digits and dashes.',
  );
  process.exit(1);
}

const { folder, name, ...rest } = values;
const file = join(folder, `${market}.json`);
if (existsSync(file)) {
  console.error(`${file} exists already.`);
  process.exit(1);
}
const titled = name ?? market[0].toUpperCase() + market.slice(1);
mkdirSync(folder, { recursive: true });
writeFileSync(
  file,
  `${JSON.stringify({ market, name: titled, ...rest }, null, 2)}\n`,
);
console.log(`Wrote ${file}. Serve it with:

  MARKETS_DIR=${folder} MARKETS=${market} node dist/apps/marketplace/server/server.js`);
