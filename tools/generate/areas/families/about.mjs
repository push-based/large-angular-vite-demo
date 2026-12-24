/** What widgets have in common that show one thing, or a few things from a domain's store. */
import { camel } from '../../names.mjs';
import { entityOf } from '../about.mjs';
import { domainOf } from '../domain.mjs';

const aOrAn = (word) => (/^[aeiou]/.test(word) ? `an ${word}` : `a ${word}`);

export const storeOf = (at) => domainOf(at.domain).storeName;
export const injectStore = (at) =>
  `  private readonly store = inject(${storeOf(at)});`;
const testingOf = (at) => `${at.domain}/testing`;

/** What a domain's fakes are called, and what they are filled with. */
export function seedOf(at, value) {
  const { typeName, entities } = domainOf(at.domain);
  return {
    provide: `provide${typeName}Fakes`,
    // A domain without things of its own only needs a market.
    type: entities.length ? `${typeName}Seed` : 'ConfigurationLayer',
    value,
  };
}

/**
 * The seller a page is about, or the one behind the listing it is about. For
 * the domains that know both.
 */
const SELLER_OF_PAGE = {
  injects: `  protected readonly offered = this.store.listing(() =>
    this.widget.context['sellerId'] ? undefined : this.widget.context['listingId'],
  );
  private readonly sellerId = computed(
    () =>
      this.widget.context['sellerId'] ??
      (this.offered.hasValue() ? this.offered.value()?.sellerId : undefined),
  );`,
  about: {
    member: 'subject',
    value:
      "this.widget.context['sellerId'] ?? this.widget.context['listingId']",
    hint: 'Open a listing to see who sells it',
  },
};

/** A widget about whoever sells what the page is about. */
export function aboutSeller(
  at,
  { with: changes = '', isEmpty, empty, without } = {},
) {
  const seller = (more) => `{ listings: [listing], sellers: [${more}] }`;
  return {
    injects: `${injectStore(at)}\n${SELLER_OF_PAGE.injects}`,
    about: SELLER_OF_PAGE.about,
    resources: [
      {
        name: 'seller',
        call: 'this.store.one(() => this.sellerId())',
        failing: 'seller.error() || offered.error()',
        again: 'offered.reload(); seller.reload()',
        failed: 'We couldn’t load this seller',
        isEmpty,
        empty,
      },
    ],
    inputs: [{ name: 'seller', type: 'Seller', value: 'seller.value()' }],
    mount: {
      context: "{ listingId: 'demo:2' }",
      seed: seedOf(at, seller('seller')),
      repository: 'SellerRepositoryFake',
      emptySeed:
        isEmpty && empty && without && seller(`{ ...seller, ${without} }`),
      fixtures: `const seller = sellerMother.build({ id: 'demo:1'${changes ? `, ${changes}` : ''} });
const listing = listingMother.build({ id: 'demo:2', sellerId: 'demo:1' });`,
    },
    testing: [
      testingOf(at),
      'entities/seller/testing',
      'entities/seller/data-access',
      'entities/listing/testing',
    ],
  };
}

/**
 * A widget about the one thing its page is about.
 *
 * @param with what is special about it in the tests, as code: `attributes: { … }`
 * @param without what a test leaves out to see the empty state: `attributes: {}`
 * @param isEmpty an expression in the template, with what to say then in `empty`
 */
export function about(
  at,
  name,
  { with: changes = '', isEmpty, empty, without } = {},
) {
  const domain = domainOf(at.domain);
  const entity = entityOf(name);
  const { variable, typeName, label, plural } = namesOf(entity);
  const id = `${variable}Id`;
  const call = domain.main === entity ? 'one' : variable;
  return {
    injects: injectStore(at),
    about: { id, member: id, hint: `Open ${aOrAn(label)} to see this` },
    resources: [
      {
        name: variable,
        call: `this.store.${call}(() => this.${id})`,
        failed: `We couldn’t load this ${label}`,
        isEmpty,
        empty,
      },
    ],
    inputs: [{ name: variable, type: typeName, value: `${variable}.value()` }],
    mount: {
      context: `{ ${id}: 'demo:1' }`,
      seed: seedOf(at, `{ ${plural}: [${variable}] }`),
      repository: `${typeName}RepositoryFake`,
      emptySeed:
        isEmpty &&
        empty &&
        without &&
        `{ ${plural}: [{ ...${variable}, ${without} }] }`,
      fixtures: `const ${variable} = ${entity.propertyName}Mother.build({ id: 'demo:1'${changes ? `, ${changes}` : ''} });`,
    },
    testing: [
      testingOf(at),
      `entities/${name}/testing`,
      `entities/${name}/data-access`,
    ],
  };
}

/**
 * A widget with several things from the domain's store.
 *
 * @param request code of the `ListRequest`, such as `{ sort: '-publishedAt' }`
 */
export function several(
  at,
  name,
  {
    request = '{ pageSize: this.options.count }',
    empty,
    seed,
    with: changes = '',
    fixtures = '',
    others = '',
    bySeller = false,
  } = {},
) {
  const domain = domainOf(at.domain);
  const entity = entityOf(name);
  const { variable, typeName, plural } = namesOf(entity);
  const call = domain.main === entity ? 'list' : plural;
  return {
    injects: [injectStore(at), bySeller && SELLER_OF_PAGE.injects]
      .filter(Boolean)
      .join('\n'),
    about: bySeller ? SELLER_OF_PAGE.about : undefined,
    resources: [
      {
        name: plural,
        call: `this.store.${call}(() => (${request}))`,
        failed: `We couldn’t load the ${entity.labelMany.toLowerCase()}`,
        isEmpty: `!${plural}.value().items.length`,
        empty,
      },
    ],
    inputs: [
      {
        name: plural,
        type: `readonly ${typeName}[]`,
        value: `${plural}.value().items`,
      },
    ],
    mount: {
      seed: seedOf(
        at,
        seed ??
          `{ ${plural}: ${entity.propertyName}Mother.list(4${changes ? `, { ${changes} }` : ''})${others ? `, ${others}` : ''} }`,
      ),
      repository: `${typeName}RepositoryFake`,
      emptySeed: `{ ${plural}: [] }`,
      fixtures,
    },
    testing: [
      testingOf(at),
      `entities/${name}/testing`,
      `entities/${name}/data-access`,
    ],
  };
}

/** `variable`, `typeName`, the plural as a name in code, and what people call it. */
export function namesOf(entity) {
  return {
    variable: entity.variable,
    propertyName: entity.propertyName,
    typeName: entity.typeName,
    plural: camel(entity.plural),
    label: entity.label.toLowerCase(),
  };
}
