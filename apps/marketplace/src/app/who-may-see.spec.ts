import { EnvironmentInjector, runInInjectionContext } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  CanMatchFn,
  PartialMatchRouteSnapshot,
  Route,
  Routes,
  UrlTree,
  provideRouter,
} from '@angular/router';
import { Modules } from '@marketplace/core/modules/util';
import { Session, SessionUser } from '@marketplace/core/session/util';
import { areas } from './registry/areas';

/**
 * The plan says who may see a domain, and each domain's own routes have to ask for
 * it. One test for all of them: the domains don't repeat it.
 */
describe('who may see a domain', () => {
  // Reading the routes of so many domains takes its time on a busy machine.
  vi.setConfig({ testTimeout: 60_000 });

  it('does not exist for people without its permission', async () => {
    const answers = await askEveryDomain(() => signedIn());

    expect(answers.getDomainsNot('closed')).toEqual([]);
  });

  it('lets visitors sign in first', async () => {
    const answers = await askEveryDomain(() => undefined);

    expect(answers.getDomainsNot('sign in')).toEqual([]);
  });

  it('is open to people with its permission', async () => {
    const answers = await askEveryDomain((permission) => signedIn(permission));

    expect(answers.getDomainsNot('open')).toEqual([]);
  });
});

type Answer = 'open' | 'closed' | 'sign in';

/** Asks the guards of every domain with a permission, without downloading a page. */
async function askEveryDomain(
  userFor: (permission: string) => SessionUser | undefined,
) {
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: Modules, useValue: { isOn: () => true } },
    ],
  });
  const domains = (await Promise.all(areas.map(domainsOf))).flat();
  const answers = domains.map(({ name, permission, routes }) => {
    TestBed.inject(Session).use(userFor(permission));
    return { name, answer: answerOf(routes) };
  });
  // Fewer would mean that the registry no longer says what a domain asks for.
  expect(answers.length).toBeGreaterThan(500);

  return {
    getDomainsNot: (expected: Answer) =>
      answers
        .filter(({ answer }) => answer !== expected)
        .map(({ name, answer }) => `${name}: ${answer}`),
  };
}

async function domainsOf({ path, load }: (typeof areas)[number]) {
  const guarded = (await load()).flatMap((domain) => {
    const permission = domain.data?.['domainPermission'] as string | undefined;
    return permission ? [{ domain, permission }] : [];
  });
  return Promise.all(
    guarded.map(async ({ domain, permission }) => ({
      name: `${path}/${domain.path}`,
      permission,
      routes: ((await domain.loadChildren?.()) ?? []) as Routes,
    })),
  );
}

function answerOf(routes: Routes): Answer {
  const answers = routes.map(ask);
  if (answers.includes('open')) return 'open';
  return answers.includes('sign in') ? 'sign in' : 'closed';
}

function ask(route: Route): Answer {
  const answers = (route.canMatch ?? []).map((guard) =>
    runInInjectionContext(TestBed.inject(EnvironmentInjector), () =>
      (guard as CanMatchFn)(route, [], {} as PartialMatchRouteSnapshot),
    ),
  );
  if (answers.some((answer) => answer instanceof UrlTree)) return 'sign in';
  return answers.every((answer) => answer === true) ? 'open' : 'closed';
}

function signedIn(...permissions: readonly string[]): SessionUser {
  return { id: 'demo:1', name: 'Ada Buyer', permissions };
}
