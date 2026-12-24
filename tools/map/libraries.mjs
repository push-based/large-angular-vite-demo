import { readFileSync } from 'node:fs';
import { ENTITIES, entityOf } from '../generate/entities.mjs';
import { waysOf } from '../generate/entities/ways.mjs';

/** Everything we thought of, also what isn't built for now. */
export const wholeMap = JSON.parse(
  readFileSync(new URL('./map.json', import.meta.url), 'utf8'),
);

/**
 * What the libraries are generated from. An area, domain or entity with
 * `"later": true` isn't in it, and neither is what leads there. See docs/later.md.
 */
export const map = withoutLater(wholeMap);

/**
 * The library that a path of the plan is a part of. An area is one library,
 * and one per domain when it is too large for that: `"split": true`.
 * docs/decisions/0028-one-library-per-area.md
 */
export function packageOf(path) {
  const [folder, inside] = path.split('/');
  const { whole, perFolder } = wholeMap.libraries;
  if (whole.includes(folder)) return folder;
  if (perFolder.includes(folder)) return `${folder}/${inside}`;
  const area = wholeMap.areas.find(({ name }) => name === folder);
  if (!area) throw new Error(`The map doesn't know the folder ${folder}`);
  return area.split ? `${folder}/${inside}` : folder;
}

function withoutLater({ areas, links, entities, sources, ...others }) {
  const now = areas
    .filter(({ later }) => !later)
    .map((area) => {
      const domains = area.domains.filter(({ later }) => !later);
      const isPlanned = (name) => domains.some((one) => one.name === name);
      // A workflow can already have a table in it before tables have pages.
      const known = area.domains.filter(
        ({ name, later }) =>
          later && domains.some(({ knows }) => knows?.includes(name)),
      );
      // Its rules and addresses work already, only its pages wait: "onServer": true.
      const onServer = area.domains
        .filter((domain) => domain.later && domain.onServer)
        .map((domain) => ({ ...domain, uses: domain.uses.filter(isPlanned) }));
      return {
        ...area,
        ...(known.length && { known }),
        onServer,
        domains: domains.map((domain) => ({
          ...domain,
          uses: domain.uses.filter(isPlanned),
          ...(domain.shows && { shows: domain.shows.filter(isPlanned) }),
        })),
      };
    });
  const isPlanned = (path) =>
    !areas.some(({ name }) => name === path.split('/')[0]) ||
    now.some(({ name, domains }) =>
      domains.some((domain) => `${name}/${domain.name}` === path),
    );
  const isLaterWidget = (path, name) =>
    now.some((area) =>
      area.domains.some(
        (domain) =>
          `${area.name}/${domain.name}` === path &&
          domain.laterWidgets?.includes(name),
      ),
    );
  const waiting = new Set(
    entities.filter(({ later }) => later).map(({ name }) => `entities/${name}`),
  );
  return {
    ...others,
    entities: entities.filter(({ later }) => !later),
    sources: sources.map((source) => ({
      ...source,
      provides: source.provides.filter((path) => !waiting.has(path)),
    })),
    areas: now,
    // An action works without the button that waits, and news without who reads it.
    links: links.filter(({ via, name, from, to }) =>
      via === 'widget'
        ? isPlanned(from) && isPlanned(to) && !isLaterWidget(from, name)
        : isPlanned(via === 'action' ? to : from),
    ),
  };
}

/** Stands for small components that aren't planned by name. */
const ESTIMATED_PARTS = ['part 1', 'part 2', 'part 3'];

/** The page of a domain, or of one of its things, that no list or form fits. */
const OVERVIEW_PARTS = [
  'page',
  'header',
  'figures',
  'main section',
  'related section',
  'to do',
  'skeleton',
];

/** They look like the content of any page while they load, or are closed. */
const NO_OWN_SKELETON = ['tabs', 'steps', 'drawer', 'pop up'];

/** Domains that keep something in this browser. */
const REMEMBERS = [
  'purchase/bag',
  'discovery/saved',
  'discovery/compare',
  'discovery/recommendations',
  'search/query',
];

/** Pages that ask the search engine, with the filters of the market's catalog. */
const ON_SEARCH = [
  'search/results/feature-results',
  'discovery/deals/feature-deals',
];
/** Pages that are a map more than anything else. */
const ON_A_MAP = [
  'search/map-search/feature-search-on-a-map',
  'listing/location/feature-listing-map',
];

/** Which family of designs a widget belongs to, and what they are. See the file itself. */
export const families = readFamilies(
  readFileSync(new URL('./widget-families.txt', import.meta.url), 'utf8'),
);

function readFamilies(text) {
  const designs = new Map();
  const widgets = new Map();
  for (const line of text.split('\n')) {
    if (line.startsWith('= ')) {
      const [name, about, list] = line.slice(2).split(': ');
      designs.set(name, { name, about, designs: list?.split(', ') ?? [] });
    } else if (/^[a-z-]+\//.test(line)) {
      const at = line.indexOf(': ');
      for (const one of line.slice(at + 2).split(', ')) {
        const [widget, family] = one.split(' = ');
        widgets.set(`${line.slice(0, at)}/${widget}`, family);
      }
    }
  }
  return { designs, widgets };
}

/** @param path such as `listing/history/ownership timeline` */
export function familyOf(path) {
  return families.designs.get(families.widgets.get(path));
}

/** Where a market chooses how things look. Sellers and staff get one design. */
const FOR_VISITORS = ['discovery', 'search', 'listing', 'purchase', 'product'];

/** What a market can choose between. Empty for a widget with only one design. */
export function designsOf(area, domain, widget) {
  return (
    domain.designs?.[widget] ??
    (FOR_VISITORS.includes(area.name)
      ? (familyOf(`${area.name}/${domain.name}/${widget}`)?.designs ?? [])
      : [])
  );
}

/** What the designs of a family are drawn with. */
const FAMILY_NEEDS = {
  stat: ['charts', 'reporting'],
  chart: ['charts'],
  ranking: ['charts', 'reporting'],
  match: ['charts'],
  season: ['charts'],
  scale: ['charts'],
  goal: ['charts'],
  progress: ['processes'],
  map: ['maps'],
  pictures: ['media'],
  turn: ['media'],
  drawing: ['media'],
  scene: ['media'],
  spotlight: ['media'],
};
const FAMILY_REACTS = {
  collection: ['opening-a-listing'],
  pictures: ['viewing-images'],
  picker: ['opening-menus'],
  notice: ['appearing-on-screen'],
};

/** What else a widget needs, going by what it is called. */
const DRAWS = [
  [
    'charts',
    /chart|curve|^versus$|histogram|trend|price (history|index|drops)|payback|figure row|progress block|price ticker|ranking|performance|sources|score|gauge|rate$|views|visitors|benchmark|frequency|torque|vintage|traffic proof|income proof|impressions|metric|what changed|retention|journey|ad contribution|searches|search position|best sellers|top sellers|live activity|tips|buyer map/,
  ],
  [
    'media',
    /^gallery|gallery$|photos|^review list$|^variant picker$|image|picture|hero$|samples$|portfolio|look inside|lookbook|before and after|preview$/,
  ],
  [
    'catalog',
    /^(product hero|versus)$|^specifications$|^key facts$|equipment list|component list|technical sheet|data sheet|comparison/,
  ],
  [
    'maps',
    /^search hero$|\bmaps?\b(?! pin)|map pin ad|locator|route|nearby|neighbourhood|distance|draw an area|points|area|berth|pitch finder|directions|meeting point|location|local tips|commute|delivery area|branch|open house|footer|courier|^seller card$/,
  ],
];
const drawsWith = (widget, area, family) => [
  ...new Set([
    ...DRAWS.filter(
      ([name, pattern]) =>
        pattern.test(widget) ||
        (name === 'charts' && area.core.includes('reporting')),
    ).map(([name]) => name),
    ...(FAMILY_NEEDS[family] ?? []),
  ]),
];

/** The ways to react that belong to what a widget is called. */
const REACTS = [
  [
    'adding-to-the-bag',
    /buy box|shoppable|bought together|complete the look|bundle offer/,
  ],
  ['applying-filters', /filter panel|quick filters/],
  [
    'loading-more',
    /result list|result grid|result gallery|mixed feed|^listing grid$/,
  ],
  ['opening-menus', /category menu|account menu|notification bell|mega menu/],
  ['picking-a-variant', /variant picker/],
  ['searching', /^search bar|search hero/],
  ['sharing', /share menu/],
  ['swiping-a-card', /card stack/],
  ['changing-page', /^gallery$|^product hero$|^buy box$/],
  ['viewing-images', /^gallery|gallery block|photos|close-up viewer/],
  ['waiting', /search chat|result list/],
];
/** Blocks are what people see first: nearly every one has pictures, moves or both. */
const BLOCKS_NEED = [
  'core/media/ui',
  'core/media/util',
  'core/motion/ui',
  'interactions/appearing-on-screen',
  'interactions/moving-a-carousel',
  'interactions/opening-a-listing',
  'interactions/pointing-at-a-card',
];
const reactsWith = (widget, family) =>
  [
    ...new Set([
      ...REACTS.filter(([, pattern]) => pattern.test(widget)).map(
        ([name]) => name,
      ),
      ...(FAMILY_REACTS[family] ?? []),
    ]),
  ].map((name) => `interactions/${name}`);

/** The entities behind the domains it uses, all the way down. */
const usedEntities = (area, { uses }) =>
  uses.flatMap((name) => {
    const used = find(area.domains, name);
    return [...used.entities, ...usedEntities(area, used)];
  });

const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-');

/** The kinds of library each kind may import. `import()` counts too. */
const ALLOWED_TYPES = {
  registration: ['shell', 'widget', 'ui', 'data-access', 'util'],
  shell: ['feature', 'data-access', 'util'],
  feature: ['ui', 'data-access', 'util'],
  widget: ['ui', 'data-access', 'util'],
  ui: ['ui', 'util'],
  'data-access': ['data-access', 'contract', 'util'],
  server: ['server', 'contract', 'util'],
  testing: ['data-access', 'server', 'contract', 'util'],
  contract: ['util'],
  util: ['util'],
};
const ACCESS = ['anyone', 'signed-in', 'permission'];
/** Until a client connects the real system, every source answers from here. */
const MADE_UP_WORLD = 'sources/made-up/world';
const LAYERS = [
  'shell',
  'area',
  'server',
  'sources',
  'entities',
  'core',
  'design-system',
  'toolkit',
];
/** What stands around the pages knows no area: the app tells it which there are. */
const BELOW_SHELL = ['shell', 'core', 'design-system', 'toolkit'];
const ENTITY_LIBRARIES = ['model', 'contract', 'data-access', 'ui', 'testing'];

/** Every planned library, with the ones it imports. */
export function planLibraries() {
  const libraries = new Map();
  const add = (path, layer, type, imports = [], components = []) => {
    if (libraries.has(path)) throw new Error(`Listed twice: ${path}`);
    libraries.set(path, {
      path,
      layer,
      type,
      imports: [...new Set(imports)],
      components,
    });
  };
  const core = (name, library) => `core/${name}/${library}`;

  for (const name of map.toolkit) add(`toolkit/${name}`, 'toolkit', 'util');
  for (const name of map.designSystem) {
    // The component, and on average two smaller ones it is made of.
    add(`design-system/${name}`, 'design-system', 'ui', [], [name, 'a', 'b']);
  }

  for (const entry of map.core) {
    const { name, libraries: own, uses, components, interactions = [] } = entry;
    for (const library of own) {
      const imports = library === 'util' ? [] : [core(name, 'util')];
      if (library === 'testing') {
        if (own.includes('data-access'))
          imports.push(core(name, 'data-access'));
        // A fake of something that talks to the backend answers in its place.
        for (const used of uses) {
          const { libraries: theirs } = find(map.core, used);
          if (theirs.includes('testing')) {
            imports.push(core(used, 'testing'), core(used, 'util'));
          }
        }
      }
      if (library === 'ui') {
        // Core ui asks for services through abstract classes in `util`.
        for (const used of uses) {
          const { libraries: theirs } = find(map.core, used);
          if (theirs.includes('ui')) imports.push(core(used, 'ui'));
          imports.push(core(used, 'util'));
        }
        imports.push(...interactions.map((one) => `interactions/${one}`));
        if (name !== 'localization') {
          imports.push(
            core('localization', 'ui'),
            core('localization', 'util'),
          );
        }
      }
      if (library === 'util' || library === 'contract') {
        imports.push(...uses.map((used) => core(used, 'util')));
      }
      // A page that many domains open, each with a description of its own.
      if (library === 'feature') {
        imports.push(core(name, 'ui'), core(name, 'data-access'));
        for (const used of [...uses, ...entry.pageUses]) {
          const { libraries: theirs } = find(map.core, used);
          imports.push(
            ...theirs
              .filter((one) => ['ui', 'data-access', 'util'].includes(one))
              .map((one) => core(used, one)),
          );
        }
        imports.push(core('localization', 'ui'), core('localization', 'util'));
      }
      if (library === 'data-access') {
        imports.push(...uses.map((used) => core(used, 'util')));
        if (own.includes('contract')) imports.push(core(name, 'contract'));
        for (const used of uses) {
          const { libraries: theirs } = find(map.core, used);
          imports.push(
            core(used, theirs.includes('data-access') ? 'data-access' : 'util'),
          );
        }
      }
      add(
        core(name, library),
        'core',
        library,
        imports,
        {
          ui: components ?? ESTIMATED_PARTS,
          feature: entry.pageComponents,
        }[library] ?? [],
      );
    }
  }

  for (const type of map.fields.types) {
    add(
      `fields/${slug(type)}`,
      'core',
      'ui',
      [
        core('catalog', 'util'),
        core('configuration', 'util'),
        core('localization', 'util'),
        core('localization', 'ui'),
        // It asks for its lines the way every form does.
        ...(type === 'table'
          ? [core('forms', 'util'), core('forms', 'ui')]
          : []),
      ],
      map.fields.surfaces,
    );
  }

  for (const { kind, options } of map.layouts) {
    for (const option of options) {
      add(
        `layouts/${kind}/${slug(option)}`,
        'core',
        'ui',
        [
          core('layout', 'ui'),
          core('layout', 'util'),
          core('configuration', 'util'),
          core('motion', 'ui'),
          core('localization', 'ui'),
        ],
        kind === 'arrangement' && NO_OWN_SKELETON.includes(option)
          ? ['layout']
          : ['layout', 'skeleton'],
      );
    }
  }
  for (const { name } of map.interactions) {
    add(
      `interactions/${slug(name)}`,
      'core',
      'ui',
      [
        core('interactions', 'util'),
        core('configuration', 'util'),
        core('motion', 'ui'),
        core('motion', 'util'),
      ],
      ['directive'],
    );
  }

  const entityHas = (name, library) =>
    (find(map.entities, name)?.libraries ?? ENTITY_LIBRARIES).includes(library);
  for (const {
    name,
    uses,
    views = [],
    labelOnly,
    // Core mechanisms that describe a part of it, such as the blocks of an article.
    core: describedBy = [],
  } of map.entities) {
    const at = (entity, library) => `entities/${entity}/${library}`;
    const imports = {
      model: [
        ...uses.map((used) => at(used, 'model')),
        core('api', 'util'),
        core('search', 'util'),
        core('media', 'util'),
        ...describedBy.map((one) => core(one, 'util')),
        ...(name === 'listing'
          ? [core('catalog', 'util'), core('page-state', 'util')]
          : []),
      ],
      contract: [at(name, 'model'), core('api', 'util')],
      'data-access': [
        at(name, 'model'),
        at(name, 'contract'),
        core('api', 'util'),
        core('configuration', 'util'),
        // What others change while somebody looks at it.
        core('realtime', 'util'),
        // What somebody looked at is kept only if they agreed.
        ...(name === 'listing' ? [core('consent', 'util')] : []),
      ],
      ui: [
        at(name, 'model'),
        core('localization', 'ui'),
        ...describedBy
          .filter((one) => find(map.core, one).libraries.includes('ui'))
          .map((one) => core(one, 'ui')),
        ...uses.map((used) => at(used, 'ui')),
        ...uses.map((used) => at(used, 'model')),
        core('localization', 'util'),
        core('navigation', 'ui'),
        ...(name === 'listing'
          ? [
              core('catalog', 'ui'),
              core('catalog', 'util'),
              core('configuration', 'util'),
              core('layout', 'ui'),
              core('media', 'util'),
              'interactions/changing-page',
              'interactions/opening-a-listing',
              'interactions/pointing-at-a-card',
            ]
          : []),
      ],
      testing: [
        at(name, 'model'),
        ...(entityHas(name, 'contract')
          ? [at(name, 'contract'), at(name, 'data-access'), core('api', 'util')]
          : []),
        core('media', 'util'),
      ],
    };
    const types = { model: 'util' };
    for (const library of ENTITY_LIBRARIES) {
      if (!entityHas(name, library)) continue;
      const type = types[library] ?? library;
      add(
        at(name, library),
        'entities',
        type,
        imports[library],
        library === 'ui'
          ? labelOnly
            ? ['label']
            : [
                ...map.entityViews,
                ...views,
                // More ways to see it follow from what it is described with.
                ...(ENTITIES[name] ? waysOf(entityOf(name)).all : []),
              ]
          : [],
      );
    }
  }

  // The made-up people, listings and orders every stand-in talks about.
  add(MADE_UP_WORLD, 'sources', 'server', [
    core('api', 'util'),
    core('configuration', 'util'),
    core('media', 'util'),
    core('catalog', 'util'),
    core('editor', 'util'),
    core('forms', 'util'),
  ]);
  for (const { name, provides } of map.sources) {
    const connection = `sources/${name}/connection`;
    const translating = [
      core('sources', 'util'),
      core('api', 'util'),
      core('configuration', 'util'),
      core('media', 'util'),
      core('catalog', 'util'),
    ];
    add(connection, 'sources', 'server', [MADE_UP_WORLD, ...translating]);
    for (const provided of provides) {
      const [folder, thing] = provided.split('/');
      const { uses = [] } =
        (folder === 'entities' && find(map.entities, thing)) || {};
      add(`sources/${name}/${thing}`, 'sources', 'server', [
        connection,
        MADE_UP_WORLD,
        `${provided}/contract`,
        ...(provided.startsWith('entities/')
          ? [`${provided}/model`]
          : [`${provided}/util`]),
        // A ticket is only sold at a price of its event.
        ...uses.map((used) => `entities/${used}/model`),
        // Whoever opens an account becomes one of the people.
        ...(thing === 'authentication' && provides.includes('entities/user')
          ? [`sources/${name}/user`]
          : []),
        // And may work for a company, with a role there.
        ...(thing === 'authentication' ? [core('session', 'util')] : []),
        ...translating,
      ]);
    }
  }

  for (const entry of map.shell) {
    const { name, type, uses, core: needed, components = [] } = entry;
    add(
      `shell/${name}`,
      'shell',
      type,
      [
        ...uses.map((used) => `shell/${used}`),
        ...needed.flatMap((used) =>
          find(map.core, used)
            .libraries.filter((one) => ALLOWED_TYPES[type].includes(one))
            .map((one) => core(used, one)),
        ),
        ...(entry.interactions ?? []).map((one) => `interactions/${slug(one)}`),
      ],
      components,
    );
  }

  const coreForServer = (names) =>
    names.flatMap((name) =>
      find(map.core, name)
        .libraries.filter((one) => ['contract', 'util'].includes(one))
        .map((one) => core(name, one)),
    );
  /** What the server may know about a kind of thing: no loading, no looks. */
  const entityForServer = (entity) =>
    ['model', 'contract']
      .filter((library) => entityHas(entity, library))
      .map((library) => `entities/${entity}/${library}`);
  for (const { name, uses, core: needed, entities = [] } of map.server) {
    add(`server/${name}`, 'server', name === 'testing' ? 'testing' : 'server', [
      ...uses.map((used) => `server/${used}`),
      ...entities.flatMap(entityForServer),
      ...coreForServer(needed),
    ]);
  }
  for (const { name, domains, known = [], server } of map.areas) {
    // Only where an area does more than read and write its entities.
    if (!server) continue;
    const entities = new Set([
      // It acts on what the known ones are about, too, such as a task to approve.
      ...[...domains, ...known].flatMap((domain) => domain.entities),
      ...(server.entities ?? []),
    ]);
    add(`server/areas/${name}`, 'server', 'server', [
      ...map.server
        // The rest is how the server works, and none of an area's business.
        .filter(({ forAreas }) => forAreas)
        .map((one) => `server/${one.name}`),
      ...[...domains, ...known]
        .filter(({ util }) => util)
        .map((domain) => `${name}/${domain.name}/util`),
      ...[...entities].flatMap(entityForServer),
      ...coreForServer([
        'api',
        'configuration',
        'session',
        ...(server.core ?? []),
      ]),
    ]);
  }

  for (const area of map.areas) {
    /** Blocks share their parts across the whole area. */
    const isBlocks = area.name === 'blocks';
    /** `"parts": ["due"]`: what several domains show, `"partsAbout": ["listing"]` the entities in it. */
    const shared = area.parts ? [`${area.name}/parts/ui`] : [];
    /** `"lean": true`: only what it says, so no store where nothing is loaded. */
    const isLean = isBlocks || area.lean || area.basics;
    // What everybody shares loads the listing already.
    const loadsSomething = ({ asks, entities }) =>
      // Reports, and pages that show what another domain loads: "asks": false.
      asks !== false &&
      (!isLean ||
        Boolean(asks) ||
        entities.some((one) => !area.basics || one !== 'listing'));
    /** What nearly every page and widget of an area draws with, by its name in core. */
    const drawnWith = (names, libraries) =>
      names.flatMap((name) =>
        find(map.core, name)
          .libraries.filter((library) => libraries.includes(library))
          .map((library) => core(name, library)),
      );
    for (const path of shared) {
      add(
        path,
        'area',
        'ui',
        [
          core('configuration', 'util'),
          core('localization', 'ui'),
          core('navigation', 'util'),
          ...drawnWith(area.needs ?? [], ['ui', 'util']),
          ...(area.partsAbout ?? []).flatMap((entity) => [
            `entities/${entity}/model`,
            `entities/${entity}/ui`,
          ]),
        ],
        area.parts,
      );
    }
    const basics = area.basics ? addBasics(area, add) : [];
    shared.push(...basics);
    /** A page that is nothing but its arrangement. The routes say which one. */
    const arrangedPage = `${area.name}/parts/feature-page`;
    const arrangedStart = `${area.name}/parts/util`;
    if (area.domains.some(({ arranged }) => arranged)) {
      add(arrangedStart, 'area', 'util', [
        core('configuration', 'util'),
        core('layout', 'util'),
      ]);
      add(arrangedPage, 'area', 'feature', [
        ...shared,
        core('layout', 'ui'),
        core('seo', 'data-access'),
      ]);
    }
    /** Every kind of record shares two pages and two widgets, and only says how it differs. */
    const recordPages = `${area.name}/parts/feature-record`;
    const recordRules = `${area.name}/parts/util`;
    const recordParts = [
      recordRules,
      `${area.name}/parts/ui`,
      `${area.name}/kinds/data-access`,
      `${area.name}/kinds/ui`,
    ];
    if (area.records) {
      const [rules, ui, loads, views] = recordParts;
      const ofEach = (...libraries) =>
        [...new Set(area.domains.flatMap(({ entities }) => entities))].flatMap(
          (entity) => libraries.map((one) => `entities/${entity}/${one}`),
        );
      add(rules, 'area', 'util', [core('api', 'util')]);
      add(ui, 'area', 'ui', [
        rules,
        core('localization', 'ui'),
        core('localization', 'util'),
        core('navigation', 'ui'),
      ]);
      add(loads, 'area', 'data-access', [
        rules,
        ...ofEach('data-access', 'model'),
      ]);
      add(views, 'area', 'ui', [rules, ...ofEach('ui')]);
      add(recordPages, 'area', 'feature', [
        ...recordParts,
        core('errors', 'ui'),
        core('errors', 'util'),
        core('layout', 'data-access'),
        core('layout', 'ui'),
        core('localization', 'ui'),
        core('navigation', 'data-access'),
        core('navigation', 'ui'),
        core('permissions', 'data-access'),
        core('permissions', 'util'),
        core('seo', 'data-access'),
        core('tables', 'ui'),
      ]);
    }
    /** Those that come later have rules only, for whoever knows them. */
    const withRules = [...area.domains, ...(area.known ?? [])];
    for (const domain of withRules) {
      const hasUi = Boolean(domain.parts);
      const hasStore = loadsSomething(domain);
      const at = (library) => `${area.name}/${domain.name}/${library}`;
      /** What a tool for running a market works with, such as the layouts there are. */
      const needs = (...libraries) =>
        drawnWith([...(area.needs ?? []), ...(domain.needs ?? [])], libraries);
      /** Calculations and rules of its own, written by hand: `"util": true`. */
      const rulesOf = ({ uses, knows = [] }) =>
        [...uses, ...knows]
          .filter((name) => find(withRules, name)?.util)
          .map((name) => `${area.name}/${name}/util`);
      /** `"knows"` is for the rules of a domain that builds on this one, such as a table in a workflow. */
      const isKnownBy = (path) =>
        find(withRules, path.split('/')[1]).knows?.includes(domain.name);
      // Whoever builds on another domain knows its rules, too.
      const rules = [...(domain.util ? [at('util')] : []), ...rulesOf(domain)];
      if (domain.util) {
        add(at('util'), 'area', 'util', [
          ...rulesOf(domain).filter((path) => !isKnownBy(path)),
          ...domain.entities
            .filter((entity) => entityHas(entity, 'model'))
            .map((entity) => `entities/${entity}/model`),
          ...basics.filter((path) => path.endsWith('/util')),
          // What its rules are about, such as pictures.
          ...needs('util'),
        ]);
      }
      if (domain.later) continue;
      const entities = (library) =>
        domain.entities
          .filter((entity) => entityHas(entity, library))
          .map((entity) => `entities/${entity}/${library}`);
      // Also with somebody who waits: this side of it can exist already.
      const sends = (via, side) =>
        wholeMap.links.some(
          (link) =>
            link.via === via && link[side] === `${area.name}/${domain.name}`,
        );
      /** Domains whose pages this one's build on: they share a draft and a preview. */
      const shows = (...libraries) =>
        (domain.shows ?? []).flatMap((name) =>
          libraries.map((library) => `${area.name}/${name}/${library}`),
        );
      const features = featuresOf(domain, area.name);
      // Reports share one page. What is different about each stands next to its route.
      const hasReports = domain.pages.some((page) =>
        isReport(kindOfPage(page, `${area.name}/${domain.name}`)),
      );

      if (domain.pages.length) {
        const guarded =
          accessTo(area, domain) !== 'anyone' || domain.signedInPages;
        add(at('feature-shell'), 'area', 'shell', [
          ...features.map(({ library }) => at(library)),
          ...(hasReports
            ? [core('reporting', 'feature'), core('reporting', 'util')]
            : []),
          ...(domain.arranged ? [arrangedPage, arrangedStart] : []),
          ...(domain.sharesPages ? [recordPages, recordRules] : []),
          core('layout', 'data-access'),
          core('layout', 'util'),
          // Asks before somebody leaves what they didn't save.
          ...((domain.needs ?? []).includes('editor')
            ? [core('editor', 'util')]
            : []),
          ...(isAlwaysOn(area, domain) ? [] : [core('modules', 'data-access')]),
          ...(guarded
            ? [
                core('permissions', 'data-access'),
                core('session', 'data-access'),
              ]
            : []),
          // Its pages are for visitors, or for whoever is signed in.
          ...((domain.core ?? []).includes('authentication')
            ? [core('session', 'data-access'), core('session', 'util')]
            : []),
        ]);
      }
      for (const { library, pages } of features) {
        const kinds = pages.map((page) =>
          kindOfPage(page, `${area.name}/${domain.name}`),
        );
        const isIn = (list) =>
          pages.some((page) => list.includes(at(`feature-${slug(page)}`)));
        add(
          at(library),
          'area',
          'feature',
          [
            ...(isBlocks ? [] : shared),
            ...(hasUi ? [at('ui')] : []),
            ...(hasStore ? [at('data-access')] : []),
            ...rules,
            ...entities('ui'),
            ...entities('model'),
            core('localization', 'ui'),
            core('layout', 'ui'),
            core('seo', 'data-access'),
            core('errors', 'ui'),
            core('errors', 'util'),
            core('page-state', 'util'),
            core('navigation', 'ui'),
            core('navigation', 'data-access'),
            core('permissions', 'util'),
            core('api', 'util'),
            core('session', 'util'),
            core('configuration', 'util'),
            ...(isIn(ON_A_MAP)
              ? [core('maps', 'ui'), core('maps', 'util')]
              : []),
            ...(isIn(ON_SEARCH)
              ? [
                  core('search', 'data-access'),
                  core('search', 'ui'),
                  core('search', 'util'),
                  core('catalog', 'util'),
                ]
              : []),
            ...(kinds.includes('list')
              ? [
                  core('tables', 'ui'),
                  core('tables', 'util'),
                  'interactions/applying-filters',
                  ...(domain.entities.length
                    ? [core('processes', 'util')]
                    : []),
                ]
              : []),
            ...(kinds.includes('detail')
              ? [
                  core('actions', 'ui'),
                  core('processes', 'ui'),
                  ...(domain.entities.includes('listing')
                    ? [
                        core('catalog', 'ui'),
                        core('catalog', 'util'),
                        'entities/price/ui',
                      ]
                    : []),
                ]
              : []),
            ...area.core.map((name) => core(name, 'ui')),
            ...(area.core.includes('reporting')
              ? [core('charts', 'ui'), core('reporting', 'util')]
              : []),
            ...((domain.core ?? []).includes('processes')
              ? [core('processes', 'ui'), core('processes', 'util')]
              : []),
            ...((domain.core ?? []).includes('authentication')
              ? [
                  core('authentication', 'data-access'),
                  core('authentication', 'util'),
                ]
              : []),
            ...(kinds.includes('form')
              ? [
                  core('forms', 'data-access'),
                  core('forms', 'ui'),
                  core('forms', 'util'),
                ]
              : []),
            ...(sends('action', 'from') ? [core('actions', 'util')] : []),
            ...needs('ui', 'data-access', 'util'),
            ...(area.basics ? [core('localization', 'util')] : []),
            ...shows('ui', 'data-access'),
          ],
          kinds.flatMap((kind) => map.pageParts[kind] ?? OVERVIEW_PARTS),
        );
      }
      for (const widget of domain.widgets) {
        // Another widget with options of its own: nothing to build.
        if (domain.presets?.includes(widget)) continue;
        const choices = designsOf(area, domain, widget);
        const designs = choices.length ? choices : [widget];
        const family = domain.designs?.[widget]
          ? undefined
          : familyOf(`${area.name}/${domain.name}/${widget}`)?.name;
        add(
          at(`widget-${slug(widget)}`),
          'area',
          'widget',
          [
            ...shared,
            ...(hasUi ? [at('ui')] : []),
            ...(hasStore ? [at('data-access')] : []),
            ...rules,
            ...entities('ui'),
            ...entities('model'),
            core('localization', 'ui'),
            core('localization', 'util'),
            core('widgets', 'util'),
            core('page-state', 'util'),
            core('actions', 'util'),
            // Several things in one of the usual arrangements.
            ...(domain.entities.length || area.records
              ? [core('layout', 'ui')]
              : []),
            // They show any kind of record.
            ...(area.records
              ? [
                  ...recordParts,
                  core('charts', 'util'),
                  core('reporting', 'ui'),
                ]
              : []),
            core('errors', 'ui'),
            core('navigation', 'ui'),
            core('navigation', 'util'),
            core('forms', 'ui'),
            core('forms', 'util'),
            ...area.core.map((name) => core(name, 'ui')),
            ...drawsWith(widget, area, family).flatMap((name) => [
              core(name, 'ui'),
              core(name, 'util'),
            ]),
            core('configuration', 'util'),
            core('errors', 'util'),
            core('session', 'util'),
            // They fill in a form that is elsewhere on the page.
            ...((domain.core ?? []).includes('forms')
              ? [core('forms', 'data-access')]
              : []),
            // A list people can share: what they asked for is in the address.
            ...((domain.core ?? []).includes('navigation')
              ? [core('navigation', 'data-access')]
              : []),
            // They ask the search engine, or read what is asked from the address.
            ...((domain.core ?? []).includes('search')
              ? [
                  core('search', 'data-access'),
                  core('search', 'ui'),
                  core('search', 'util'),
                  core('catalog', 'ui'),
                  core('catalog', 'util'),
                  core('tables', 'ui'),
                  core('tables', 'util'),
                ]
              : []),
            // They take pictures in, if somebody may add some.
            ...((domain.core ?? []).includes('media')
              ? [core('media', 'data-access'), core('permissions', 'util')]
              : []),
            // They let people choose one, for whoever asks.
            ...((domain.core ?? []).includes('widgets')
              ? [core('widgets', 'data-access')]
              : []),
            // What a seller said about a listing is in its attributes.
            ...(domain.entities.includes('listing')
              ? [core('catalog', 'util')]
              : []),
            ...(area.basics ? [core('catalog', 'ui')] : []),
            ...(area.core.includes('reporting')
              ? [core('reporting', 'util')]
              : []),
            ...(isBlocks ? BLOCKS_NEED : []),
            // The ground to draw places on, or how far they are.
            ...((isBlocks &&
              drawsWith(widget, area, family).includes('maps')) ||
            widget === 'grouped results'
              ? [core('maps', 'data-access')]
              : []),
            ...reactsWith(widget, family),
            ...needs('ui', 'util'),
            ...shows('ui', 'data-access'),
          ],
          designs,
        );
      }
      if (hasUi) {
        add(
          at('ui'),
          'area',
          'ui',
          [
            ...rules,
            ...basics.filter((path) => !path.endsWith('/data-access')),
            ...entities('ui'),
            ...entities('model'),
            core('localization', 'ui'),
            core('navigation', 'ui'),
            core('processes', 'ui'),
            // These show and ask for what a kind of thing has.
            ...(area.name === 'product'
              ? ['catalog', 'forms'].flatMap((name) => [
                  core(name, 'ui'),
                  core(name, 'util'),
                ])
              : []),
            // Pages with one question each share the card around it.
            ...((domain.core ?? []).includes('authentication')
              ? [core('layout', 'ui')]
              : []),
            // Forms that more than one page or widget of a domain shows.
            ...((domain.core ?? []).includes('forms')
              ? [core('forms', 'ui'), core('forms', 'util')]
              : []),
            // Some blocks write a day their own way.
            ...(isBlocks ? [core('localization', 'util')] : []),
            ...needs('ui', 'util'),
            // Parts of theirs inside of ours, such as the form of a widget.
            ...shows('ui'),
          ],
          domain.parts,
        );
      }
      if (!hasStore) continue;
      add(at('data-access'), 'area', 'data-access', [
        ...rules,
        ...entities('data-access'),
        ...entities('model'),
        ...domain.uses
          .filter((used) => loadsSomething(find(area.domains, used)))
          .map((used) => `${area.name}/${used}/data-access`),
        core('api', 'util'),
        core('configuration', 'util'),
        ...[...area.core, ...(domain.core ?? [])].map((name) =>
          core(name, 'data-access'),
        ),
        // Who is asking, and what they may do in this market.
        ...['session', 'permissions', 'modules']
          .filter((name) => domain.core?.includes(name))
          .map((name) => core(name, 'util')),
        // Signing in fails in its own ways, and somebody has to explain them.
        ...((domain.core ?? []).includes('authentication')
          ? [core('authentication', 'util'), core('errors', 'util')]
          : []),
        ...(area.core.includes('reporting') ? [core('reporting', 'util')] : []),
        ...(sends('topic', 'from') || sends('topic', 'to')
          ? [core('notifications', 'util')]
          : []),
        ...(sends('action', 'to')
          ? [core('actions', 'util'), core('navigation', 'util')]
          : []),
        // What can be done next with one of these, and what others do with them.
        ...(domain.entities.length
          ? [core('processes', 'util'), core('realtime', 'util')]
          : []),
        ...(REMEMBERS.includes(`${area.name}/${domain.name}`)
          ? [core('storage', 'util'), core('consent', 'util')]
          : []),
        ...(domain.asks === 'browser' ? [core('storage', 'util')] : []),
        ...needs('data-access', 'util'),
        ...basics.filter((path) => !path.endsWith('/ui')),
      ]);
      // What only this browser keeps needs no fake of its own: "asks": "browser".
      // Others are tested with fakes that exist, of a domain or of core: "testedWith": "markets".
      if (domain.asks === 'browser' || domain.testedWith) continue;
      add(at('testing'), 'area', 'testing', [
        at('data-access'),
        ...entities('testing'),
        ...entities('model'),
        core('configuration', 'testing'),
        core('configuration', 'util'),
        core('session', 'testing'),
        ...rules,
        // For what isn't about one of its entities, such as settings.
        core('api', 'testing'),
        // Code by hand may run actions.
        core('actions', 'testing'),
        ...((domain.core ?? []).includes('authentication')
          ? [core('authentication', 'testing')]
          : []),
        ...(domain.pages.length
          ? [
              core('layout', 'util'),
              core('layout', 'testing'),
              core('tracking', 'testing'),
              core('widgets', 'testing'),
            ]
          : []),
        ...usedEntities(area, domain)
          .filter((entity) => entityHas(entity, 'contract'))
          .map((entity) => `entities/${entity}/testing`),
        ...needs('util', 'testing'),
        ...shows('testing'),
      ]);
    }
  }
  // What there is, for the app. It loads all of it, but only once it is needed.
  const under = (folder, ...types) =>
    [...libraries.values()]
      .filter((one) => one.path.startsWith(`${folder}/`))
      .filter(({ type }) => types.includes(type))
      .map(({ path }) => path);
  for (const { name } of map.areas) {
    const handlers = map.links
      .filter(({ via, to }) => via === 'action' && to.startsWith(`${name}/`))
      .map(({ to }) => `${to}/data-access`)
      .filter((path) => libraries.has(path));
    add(`${name}/registration`, 'area', 'registration', [
      // For those that are another widget with options of its own.
      core('widgets', 'util'),
      core('areas', 'util'),
      core('modules', 'data-access'),
      ...under(name, 'shell', 'widget'),
      ...handlers,
    ]);
  }
  add('layouts/registration', 'core', 'registration', [
    core('layout', 'util'),
    ...under('layouts', 'ui'),
  ]);
  add('fields/registration', 'core', 'registration', [
    core('catalog', 'util'),
    ...under('fields', 'ui'),
  ]);

  return libraries;
}

/**
 * What all of an area that is about one listing at a time shares: which one it
 * is, what its seller said, and how a widget shows that. `"basics": true`.
 *
 * @returns what its pages and widgets may import of it
 */
function addBasics({ name }, add) {
  const at = (library) => `${name}/basics/${library}`;
  const listing = (library) => `entities/listing/${library}`;
  const core = (...paths) => paths.map((path) => `core/${path}`);
  add(at('util'), 'area', 'util', [
    listing('model'),
    ...core('catalog/util', 'configuration/util', 'forms/util'),
  ]);
  add(
    at('ui'),
    'area',
    'ui',
    [
      at('util'),
      ...core('catalog/ui', 'catalog/util', 'errors/ui', 'forms/util'),
      ...core('localization/ui', 'localization/util'),
    ],
    ['frame', 'cell', 'lines table'],
  );
  add(at('data-access'), 'area', 'data-access', [
    at('util'),
    listing('data-access'),
    listing('model'),
    ...core('catalog/util', 'configuration/util', 'localization/util'),
    ...core('navigation/data-access', 'storage/util', 'widgets/util'),
  ]);
  add(at('testing'), 'area', 'testing', [
    at('data-access'),
    listing('model'),
    listing('testing'),
    ...core('configuration/testing', 'configuration/util', 'widgets/util'),
    ...core('catalog/testing', 'storage/testing', 'storage/util'),
    ...core('layout/util', 'tracking/testing', 'widgets/testing'),
  ]);
  return ['util', 'ui', 'data-access'].map(at);
}

/** Pages whose name says something else than what they are. */
const KINDS = JSON.parse(
  readFileSync(new URL('./page-kinds.json', import.meta.url), 'utf8'),
);

/**
 * What a page is: a `list`, a `form`, the `detail` of one thing with its id in
 * the address, or an `overview`, which needs no id. A `report` is about
 * everything, and a `report of one` about one thing.
 *
 * @param domain with its area, such as `orders/returns`
 */
export function kindOfPage(page, domain) {
  return KINDS[`${domain}/${slug(page)}`];
}

/** A few numbers over time. They all are `core/reporting/feature` with a description. */
export const isReport = (kind) => /^report/.test(kind);

/** Whether the address ends with the id of what the page is about. */
export const needsAnId = (kind) =>
  kind === 'detail' || kind === 'report of one';

/**
 * The libraries a domain's pages are in. Usually each has its own. Pages of one
 * thing that always change together can share one, such as a list and its detail
 * page: `"together": { "orders": ["orders", "order"] }` in the domain.
 * Reports have none: they are all the same page. Neither have pages that are
 * nothing but their arrangement: `"arranged": ["about us"]`. With `"sharesPages": true`
 * all of them are in the parts of the area.
 */
export function featuresOf(domain, area) {
  const { name, pages, together = {}, arranged = [], sharesPages } = domain;
  if (sharesPages) return [];
  const shared = Object.entries(together);
  const isAlone = (page) =>
    !arranged.includes(page) &&
    !shared.some(([, theirs]) => theirs.includes(page)) &&
    !isReport(kindOfPage(page, `${area}/${name}`));
  return [
    ...shared.map(([library, theirs]) => ({
      library: `feature-${slug(library)}`,
      pages: theirs,
    })),
    ...pages
      .filter(isAlone)
      .map((page) => ({ library: `feature-${slug(page)}`, pages: [page] })),
  ];
}

/** Who can open a domain's pages: its own setting, or its area's. */
export function accessTo(area, domain) {
  return domain.access ?? area.access;
}

/** Whether a market can't switch this domain off. */
export function isAlwaysOn(area, domain) {
  return Boolean(domain.alwaysOn ?? area.alwaysOn);
}

/** Everything wrong with the plan, as readable sentences. */
export function findProblems(libraries) {
  const problems = [];
  // Without its name there, an area could import any other one.
  const [, linted] = readFileSync(
    new URL('../../eslint.config.mjs', import.meta.url),
    'utf8',
  ).match(/AREAS = \[([^\]]*)\]/);
  for (const { name } of map.areas) {
    if (!linted.includes(`'${name}'`)) {
      problems.push(`eslint.config.mjs doesn't know the area ${name}`);
    }
  }
  for (const { path, layer, type, imports } of libraries.values()) {
    // The server code of an area follows the rules of its area.
    const [, serverOf] = /^server\/areas\/(.+)$/.exec(path) ?? [];
    const area = serverOf ?? path.split('/')[0];
    for (const target of imports) {
      const other = libraries.get(target);
      if (!other) {
        problems.push(`${path} imports ${target}, which doesn't exist`);
        continue;
      }
      const isOwnRule =
        layer === 'server' &&
        other.type === 'util' &&
        area === target.split('/')[0];
      if (LAYERS.indexOf(other.layer) < LAYERS.indexOf(layer) && !isOwnRule) {
        problems.push(`${path} imports ${target} from a layer above`);
      }
      if (
        other.layer === 'sources' &&
        layer !== 'server' &&
        target !== MADE_UP_WORLD &&
        path.split('/').slice(0, 2).join() !==
          target.split('/').slice(0, 2).join()
      ) {
        problems.push(`${path} imports ${target}, but only the server may`);
      }
      const [folder, mechanism] = target.split('/');
      const { onlyUsedBy } =
        (folder === 'core' && find(map.core, mechanism)) || {};
      if (
        onlyUsedBy &&
        other.type !== 'contract' &&
        // Sources and our server sign people in, so they speak its language.
        !(
          (layer === 'sources' || (layer === 'server' && !serverOf)) &&
          other.type === 'util'
        ) &&
        ![...onlyUsedBy, `core/${mechanism}`].some((allowed) =>
          `${serverOf ? `${serverOf}/server` : path}/`.startsWith(
            `${allowed}/`,
          ),
        )
      ) {
        problems.push(`${path} may not import ${target}`);
      }
      if (layer === 'shell' && !BELOW_SHELL.includes(other.layer)) {
        problems.push(`${path} imports ${target}, but knows no area`);
      }
      if (layer === 'area' && other.layer === 'area') {
        if (path.split('/')[0] !== target.split('/')[0]) {
          problems.push(`${path} imports ${target} from another area`);
        }
      }
      if (
        !ALLOWED_TYPES[type].includes(other.type) &&
        !(type === 'testing' && other.type === 'testing')
      ) {
        problems.push(`${path} (${type}) may not import ${target}`);
      }
    }
  }

  for (const path of families.widgets.keys()) {
    const [area, domain, widget] = path.split('/');
    const known = wholeMap.areas
      .find(({ name }) => name === area)
      ?.domains.find(({ name }) => name === domain);
    if (
      ![...(known?.widgets ?? []), ...(known?.laterWidgets ?? [])].includes(
        widget,
      )
    ) {
      problems.push(`widget-families.txt names ${path}, which doesn't exist`);
    }
  }
  for (const area of map.areas) {
    for (const domain of area.domains) {
      for (const widget of domain.widgets) {
        const path = `${area.name}/${domain.name}/${widget}`;
        if (domain.designs?.[widget] && familyOf(path)) {
          problems.push(`${path} has designs of its own and a family`);
        }
        if (designsOf(area, domain, widget).length === 1) {
          problems.push(
            `${path} has one design, so there is nothing to choose`,
          );
        }
      }
      for (const widget of [
        ...Object.keys(domain.designs ?? {}),
        ...(domain.presets ?? []),
      ]) {
        if (!domain.widgets.includes(widget)) {
          problems.push(`${area.name}/${domain.name} has no "${widget}"`);
        }
      }
      const name = `${area.name}/${domain.name}`;
      if (!ACCESS.includes(accessTo(area, domain))) {
        problems.push(`${name} doesn't say who can open it`);
      }
      for (const used of domain.uses) {
        const other = find(area.domains, used);
        if (other && isAlwaysOn(area, domain) && !isAlwaysOn(area, other)) {
          problems.push(`${name} is always on, but ${used} can be off`);
        }
      }
      const grouped = Object.values(domain.together ?? {}).flat();
      for (const page of grouped) {
        if (isReport(kindOfPage(page, name))) {
          problems.push(`${name} puts the report "${page}" in a library`);
        }
        if (!domain.pages.includes(page)) {
          problems.push(`${name} has no page "${page}" to put with others`);
        }
        if (grouped.filter((one) => one === page).length > 1) {
          problems.push(`${name} puts the page "${page}" in two libraries`);
        }
      }
      for (const page of domain.signedInPages ?? []) {
        if (!domain.pages.includes(page)) {
          problems.push(`${name} has no page "${page}"`);
        }
      }
    }
  }

  for (const { path, type } of libraries.values()) {
    const thing = path.slice(0, path.lastIndexOf('/'));
    if (
      type === 'contract' &&
      !map.sources.some(({ provides }) => provides.includes(thing))
    ) {
      problems.push(`No source provides ${thing}`);
    }
  }

  const done = new Set();
  const visit = (path, trail) => {
    if (trail.includes(path)) {
      problems.push(`Circular: ${[...trail, path].join(' > ')}`);
    } else if (!done.has(path)) {
      for (const target of libraries.get(path)?.imports ?? []) {
        visit(target, [...trail, path]);
      }
      done.add(path);
    }
  };
  for (const path of libraries.keys()) visit(path, []);

  for (const { via, name, from, to } of map.links) {
    for (const end of [from, to]) {
      const [area, domain] = end.split('/');
      if (!find(find(wholeMap.areas, area)?.domains ?? [], domain)) {
        problems.push(`The ${via} "${name}" names ${end}, which doesn't exist`);
      }
    }
    const isPreset = find(
      find(map.areas, from.split('/')[0])?.domains ?? [],
      from.split('/')[1],
    )?.presets?.includes(name);
    if (
      via === 'widget' &&
      !isPreset &&
      !libraries.has(`${from}/widget-${slug(name)}`)
    ) {
      problems.push(`${from} has no widget "${name}"`);
    }
  }
  return problems;
}

function find(list, name) {
  return list.find((item) => item.name === name);
}
