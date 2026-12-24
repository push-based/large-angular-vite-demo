import { encoreRow } from './encore-row';
import { farwharf } from './farwharf';
import { handrail } from './handrail';
import { harbourLane } from './harbour-lane';
import { learnwright } from './learnwright';
import { lotAndLinden } from './lot-and-linden';
import { MarketDefinition } from './market-definition';
import { meridianVale } from './meridian-vale';
import { secondSitting } from './second-sitting';
import { solestead } from './solestead';
import { stockroom } from './stockroom';
import { tierraYMotor } from './tierra-y-motor';
import { wohnhafen } from './wohnhafen';

/** The demo markets, in the order the start page shows them. */
export const markets: readonly MarketDefinition[] = [
  solestead,
  farwharf,
  wohnhafen,
  secondSitting,
  encoreRow,
  meridianVale,
  lotAndLinden,
  tierraYMotor,
  learnwright,
  stockroom,
  handrail,
  harbourLane,
];
