import type { DemoStart } from '@marketplace/sources/demo/connection';
import type { Chance } from '@marketplace/sources/made-up/world';
import type { User } from '@marketplace/entities/user/model';

const ABOUT = [
  'Collects old maps and answers within a day.',
  'Looking for things that last.',
  'Weekend tinkerer with too many projects.',
  'Moved here last year and still furnishing.',
  'Buys less, but better.',
];

/** People on the first day, the same ones every time the server starts. */
export function makeUsers(demo: DemoStart, chance: Chance): readonly User[] {
  return demo.world.people.map(({ id, name, email, role, city }, index) => ({
    id,
    name,
    email,
    role,
    status:
      index < 3
        ? 'active'
        : chance.weighted({ active: 20, invited: 1, blocked: 1, closed: 1 }),
    phone: chance.happens(0.6) ? `+447700900${100 + index}` : undefined,
    city: city.name,
    language: demo.configuration.language,
    about: chance.happens(0.5) ? chance.pick(ABOUT) : undefined,
    verified: index < 3 || chance.happens(0.6),
    purchases: Math.round(chance.mostlyLow(0, 40)),
    joinedAt: demo.at(-chance.between(40, 1_500)),
    lastSeenAt: demo.at(-chance.mostlyLow(0, 30)),
  }));
}
