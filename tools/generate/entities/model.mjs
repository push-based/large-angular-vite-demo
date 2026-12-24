/** `entities/<entity>/model`: what one is, what may happen to it, and how to read it. */
import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  choiceType,
  constant,
  everyField,
  importLine,
  nestedChoices,
  nestedOptionsName,
  optionsName,
  quote,
  typeImports,
  typeOf,
  withNames,
} from './kinds.mjs';
import { camel, pascal } from '../names.mjs';
import { RULES } from './rules.mjs';

/** What only one entity knows, written by hand: `code/<entity>/*.ts.txt`. */
const OWN = fileURLToPath(new URL('./code', import.meta.url));
const ownFiles = ({ name }) =>
  Object.fromEntries(
    globSync('*.txt', { cwd: join(OWN, name) })
      .sort()
      .map((file) => [
        `lib/${file.replace(/\.txt$/, '')}`,
        readFileSync(join(OWN, name, file), 'utf8'),
      ]),
  );

export function modelFiles(entity) {
  const files = {
    ...ownFiles(entity),
    [`lib/${entity.name}.ts`]: interfaceFile(entity),
    [`lib/${entity.name}-options.ts`]: optionsFile(entity),
    [`lib/${entity.name}-rules.ts`]: rulesFile(entity),
    [`lib/read-${entity.name}.ts`]: readFile(entity),
    [`lib/select-${entity.plural}.ts`]: selectFile(entity),
    'lib/readers.ts': readersFile(entity),
    [`lib/${entity.name}-rules.spec.ts`]: rulesSpec(entity),
    [`lib/read-${entity.name}.spec.ts`]: readSpec(entity),
  };
  if (
    !choices(entity).length &&
    !nestedChoices(entity.fields).length &&
    !entity.statuses
  )
    delete files[`lib/${entity.name}-options.ts`];
  const index = Object.keys(files)
    .filter((name) => !/readers\.ts|spec\.ts/.test(name))
    .map((name) => `export * from './${name.replace(/\.ts$/, '')}';`);
  return { 'index.ts': index.join('\n'), ...files };
}

const choices = ({ fields }) => fields.filter(({ kind }) => kind === 'choice');

const property = (owner) => (field) =>
  `${field.name === 'attributes' ? "/** What the market's catalog asks about this type. */\n" : ''}${
    field.unit ? `/** In ${field.unit}s. */\n` : ''
  }${field.kind === 'percentage' ? '/** From 0 to 100. */\n' : ''}readonly ${field.name}${field.optional ? '?' : ''}: ${typeOf(field, owner)};`;

function interfaceFile({ name, typeName, label, fields, statuses }) {
  const all = withNames(fields);
  const nested = everyField(fields).filter(({ fields: own }) => own);
  const chosen = [
    ...choices({ fields }).map((one) => choiceType(typeName, one)),
    ...nestedChoices(fields).map(({ owner, field }) =>
      choiceType(owner, field),
    ),
    ...(statuses ? [`${typeName}Status`] : []),
  ];
  const system = [
    'id',
    ...all.filter((one) => one.system).map((one) => one.name),
    ...(statuses ? ['status'] : []),
  ];
  return `${typeImports(fields)}
${chosen.length ? importLine(chosen, `./${name}-options`).replace('import', 'import type') : ''}

${nested
  .map(
    (one) => `export interface ${one.type} {
${withNames(one.fields).map(property(one.type)).join('\n')}
}`,
  )
  .join('\n\n')}

/** ${label === 'Person' ? 'Somebody with an account' : `One ${label.toLowerCase()}`}, whichever source it comes from. */
export interface ${typeName} {
  /** With its source: \`demo:12\`. */
  readonly id: string;
  ${statuses ? `readonly status: ${typeName}Status;` : ''}
${all.map(property(typeName)).join('\n')}
}

/** What somebody fills in. Everything else is up to whoever keeps it. */
export type ${typeName}Draft = Omit<${typeName}, ${system.map(quote).join(' | ')}>${
    statuses
      ? ` & {\n  /** Without it, a new one starts as \`${statuses[0].value}\`. */\n  readonly status?: ${typeName}Status;\n}`
      : ''
  };
`;
}

function optionsFile(entity) {
  const { typeName, name, statuses } = entity;
  const option = ({ value, label, tone }) =>
    `{ value: ${quote(value)}, label: ${quote(label)}, tone: ${quote(tone)} }`;
  const all = [
    ...choices(entity).map((field) => ({
      field,
      type: choiceType(typeName, field),
      name: optionsName(entity, field),
    })),
    ...nestedChoices(entity.fields).map(({ owner, field }) => ({
      field,
      type: choiceType(owner, field),
      name: nestedOptionsName(owner, field),
    })),
  ];
  const blocks = all.map(
    ({
      field,
      type,
      name,
    }) => `export type ${type} = ${field.options.map(({ value }) => quote(value)).join(' | ')};

export const ${name}: readonly ${typeName}Option<${type}>[] = [
${field.options.map(option).join(',\n')}
];`,
  );
  if (statuses)
    blocks.unshift(`export type ${typeName}Status = ${statuses.map(({ value }) => quote(value)).join(' | ')};

/** In the order things usually go. */
export const ${constant(name)}_STATUSES: readonly ${typeName}Option<${typeName}Status>[] = [
${statuses.map(option).join(',\n')}
];`);
  return `/** One of a few answers. The label is in English, for the \`text\` pipe. */
export interface ${typeName}Option<Value extends string = string> {
  readonly value: Value;
  readonly label: string;
  /** The tone of its badge. */
  readonly tone: 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
}

${blocks.join('\n\n')}

/** How to show an answer: \`${entity.propertyName}Option(${constant(name)}_${statuses ? 'STATUSES' : '…_OPTIONS'}, ${entity.propertyName}.${statuses ? 'status' : '…'})\`. */
export function ${entity.propertyName}Option<Value extends string>(
  options: readonly ${typeName}Option<Value>[],
  value: Value,
): ${typeName}Option<Value> {
  return (
    options.find((option) => option.value === value) ?? {
      value,
      label: value,
      tone: 'neutral',
    }
  );
}
`;
}

/** \`{street}, {city}\` → a template literal. */
const titleCode = (title, item) =>
  title.includes('{')
    ? `\`${title.replace(/\{(\w+)\}/g, (_, name) => `\${${item}.${name}}`)}\``
    : `${item}.${title}`;

function rulesFile(entity) {
  const {
    typeName,
    name,
    propertyName: item,
    variable: it,
    statuses,
    title,
  } = entity;
  const special = RULES[name];
  const from = `./${name}`;
  return `${special?.imports ?? ''}
import type { ${[typeName, ...(special?.types ?? [])].sort().join(', ')} } from '${from}';
${statuses ? `import type { ${typeName}Status } from './${name}-options';` : ''}

/** What to call one, in a list or a page title. */
export function ${item}Title(${it}: ${typeName}): string {
  return ${titleCode(title, it)};
}
${
  statuses
    ? `
/** What may come after what. Whoever keeps it checks this again. */
const NEXT: Readonly<Record<${typeName}Status, readonly ${typeName}Status[]>> = {
${statuses.map(({ value, next }) => `${quote(value)}: [${next.map(quote).join(', ')}]`).join(',\n')}
};

const OPEN: readonly ${typeName}Status[] = [${statuses
        .filter(({ open }) => open)
        .map(({ value }) => quote(value))
        .join(', ')}];

export function next${typeName}Statuses({ status }: Pick<${typeName}, 'status'>): readonly ${typeName}Status[] {
  return NEXT[status];
}

/** Staying the same is always fine. */
export function can${typeName}Become({ status }: Pick<${typeName}, 'status'>, next: ${typeName}Status): boolean {
  return status === next || NEXT[status].includes(next);
}

/** Whether somebody still has to do something, or something still happens by itself. */
export function is${typeName}Open({ status }: Pick<${typeName}, 'status'>): boolean {
  return OPEN.includes(status);
}`
    : ''
}
${special?.code ?? ''}
`;
}

const READER = {
  text: 'text',
  'long-text': 'text',
  reference: 'text',
  number: 'number',
  percentage: 'number',
  rating: 'number',
  money: 'money',
  date: 'moment',
  flag: 'flag',
  picture: 'picture',
  attributes: 'record',
  record: 'record',
  coordinates: 'coordinates',
};

const readerName = (type) => `read${type}`;

function readerOf(entity, field, owner) {
  if (field.kind === 'choice')
    return `oneOf(${owner === entity.typeName ? optionsName(entity, field) : nestedOptionsName(owner, field)})`;
  if (field.kind === 'format') {
    // Several of them read as none when they are missing, which isn't the same.
    return field.many
      ? `(value) => (Array.isArray(value) ? ${field.read}(value) : undefined)`
      : field.read;
  }
  if (field.kind === 'list') return 'listOf(text)';
  if (field.kind === 'pictures') return 'listOf(picture)';
  if (field.kind === 'object') return readerName(field.type);
  if (field.kind === 'items') return `listOf(${readerName(field.type)})`;
  return READER[field.kind];
}

function objectReader(entity, type, fields, extra = '') {
  const all = withNames(fields);
  const lines = (some) =>
    some
      .map((one) => `${one.name}: ${readerOf(entity, one, type)}`)
      .join(',\n');
  const optionalFields = all.filter((one) => one.optional);
  return `object<${type}>({
${extra}${lines(all.filter((one) => !one.optional))}
}, {
${lines(optionalFields)}
})`;
}

function readFile(entity) {
  const { typeName, name, fields, statuses } = entity;
  const nested = everyField(fields).filter(({ fields: own }) => own);
  const code = `${nested
    .map(
      (one) =>
        `const ${readerName(one.type)} = ${objectReader(entity, one.type, one.fields)};`,
    )
    .join('\n\n')}

const read = ${objectReader(entity, typeName, fields, `id: text,\n${statuses ? `status: oneOf(${constant(name)}_STATUSES),\n` : ''}`)};

/**
 * Reads what arrived over the network. Without a part that is always there,
 * it is \`undefined\`, so nothing half-finished gets on a page.
 */
export function read${typeName}(value: unknown): ${typeName} | undefined {
  return read(value);
}
`;
  const readers = [
    'coordinates',
    'flag',
    'listOf',
    'moment',
    'money',
    'number',
    'object',
    'oneOf',
    'picture',
    'record',
    'text',
  ].filter((one) =>
    new RegExp(`\\b${one}[,()<\\s]`).test(code.replace(/\b\w+: /g, '')),
  );
  const constants = [...code.matchAll(/oneOf\((\w+)\)/g)].map(([, one]) => one);
  return `import type { ${[typeName, ...nested.map(({ type }) => type)].sort().join(', ')} } from './${name}';
${importLine(constants, `./${name}-options`)}
${importLine(readers, './readers')}
${everyField(fields)
  .filter(({ kind }) => kind === 'format')
  .map(({ read, from }) => importLine([read], from))
  .filter((line, at, lines) => lines.indexOf(line) === at)
  .join('\n')}

${code}`;
}

const PRIMITIVES = {
  text: `export const text: Reader<string> = (value) =>
  typeof value === 'string' ? value : undefined;`,
  number: `export const number: Reader<number> = (value) =>
  typeof value === 'number' && Number.isFinite(value) ? value : undefined;`,
  flag: `export const flag: Reader<boolean> = (value) =>
  typeof value === 'boolean' ? value : undefined;`,
  moment: `/** Such as \`2026-03-09T12:00:00Z\`. */
export const moment: Reader<string> = (value) =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value))
    ? value
    : undefined;`,
  record: `export const record: Reader<Readonly<Record<string, unknown>>> = (value) =>
  typeof value === 'object' && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;`,
  object: `export function object<T extends object>(
  required: Readers<Omit<T, OptionalOf<T>>>,
  optional: Readers<Pick<T, OptionalOf<T>>>,
): Reader<T> {
  const readAll = (readers: object, from: Readonly<Record<string, unknown>>) =>
    Object.entries(readers as Record<string, Reader<unknown>>)
      .map(([name, read]) => [name, read(from[name])] as const);
  return (value) => {
    const from = record(value);
    if (!from) return undefined;
    const known = readAll(required, from);
    if (known.some(([, one]) => one === undefined)) return undefined;
    const extra = readAll(optional, from).filter(([, one]) => one !== undefined);
    return Object.fromEntries([...known, ...extra]) as T;
  };
}`,
  money: `export const money: Reader<Money> = object<Money>(
  { amount: number, currency: text },
  {},
);`,
  coordinates: `export const coordinates: Reader<Coordinates> = object<Coordinates>(
  { latitude: number, longitude: number },
  {},
);`,
  picture: `export const picture: Reader<Picture> = readPicture;`,
  listOf: `/** Leaves out the ones that don't make sense. */
export function listOf<T>(read: Reader<T>): Reader<readonly T[]> {
  return (value) =>
    Array.isArray(value)
      ? value.map(read).filter((one) => one !== undefined)
      : undefined;
}`,
  oneOf: `export function oneOf<Value extends string>(
  options: readonly { readonly value: Value }[],
): Reader<Value> {
  return (value) => options.find((option) => option.value === value)?.value;
}`,
};

const NEEDS = {
  money: ['number', 'text'],
  coordinates: ['number'],
  picture: ['number', 'text'],
};

function readersFile(entity) {
  const code = readFile(entity);
  const used = new Set(['text', 'record', 'object']);
  const [, imported = ''] =
    /import \{([^}]*)\} from '\.\/readers'/.exec(code) ?? [];
  for (const one of imported
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)) {
    used.add(one);
    for (const need of NEEDS[one] ?? []) used.add(need);
  }
  const wanted = Object.keys(PRIMITIVES).filter((name) => used.has(name));
  return `${typeImports(
    ['money', 'picture', 'coordinates']
      .filter((kind) => used.has(kind))
      .map((kind) => ({ kind })),
  )}

/** Gives back what it understands, or \`undefined\`. */
export type Reader<T> = (value: unknown) => T | undefined;

type OptionalOf<T> = {
  [Name in keyof T]-?: undefined extends T[Name] ? Name : never;
}[keyof T];

type Readers<T> = {
  readonly [Name in keyof T]-?: Reader<NonNullable<T[Name]>>;
};

${wanted.map((name) => PRIMITIVES[name]).join('\n\n')}
`;
}

function selectFile(entity) {
  const {
    typeName,
    plural,
    propertyName: item,
    variable: it,
    search,
    fields,
    sort,
    name,
  } = entity;
  const all = withNames(fields);
  // What the search finds is called `items` already.
  const many = plural === 'items' ? 'all' : camel(plural);
  const textOf = (one) => {
    const field = all.find((other) => other.name === one);
    if (field?.kind === 'items')
      return withNames(field.fields)
        .filter(
          ({ kind, name: own }) =>
            ['text', 'long-text'].includes(kind) && own !== 'id',
        )
        .map((own) => `...${it}.${one}.map((one) => one.${own.name})`)
        .join(', ');
    if (field?.kind === 'list') return `...${it}.${one}`;
    if (field?.kind === 'format') return `${field.words}(${it}.${one})`;
    return `${it}.${one}`;
  };
  const values =
    name === 'listing'
      ? '{ ...listing.attributes, ...listing.location, ...listing }'
      : `{ ...${it} }`;
  return `import type { ListRequest, Page } from '@marketplace/core/api/util';
import { askedFilters, searchWithin } from '@marketplace/core/search/util';
import type { ${typeName} } from './${name}';
${search
  .map((one) => all.find((other) => other.name === one))
  .filter((field) => field?.kind === 'format')
  .map(({ words, from }) => importLine([words], from))
  .join('\n')}

/** ${sort.startsWith('-') ? 'The newest or highest first' : 'From the start'}, unless asked otherwise. */
export const STANDARD_${constant(name)}_SORT = ${quote(sort)};

/** The words one is found by. */
export function ${item}Words(${it}: ${typeName}): string {
  return [${search.map(textOf).join(', ')}].filter(Boolean).join(' ');
}

/**
 * Answers a request from a list that is already here: words, filters,
 * order and pages. Sources and fakes share it, so they agree.
 */
export function select${pascal(plural)}(
  ${many}: readonly ${typeName}[],
  { text = '', sort = STANDARD_${constant(name)}_SORT, page = 1, pageSize = 24, filters = {} }: ListRequest = {},
): Page<${typeName}> {
  const { items, total } = searchWithin(
    ${many},
    {
      text,
      sort,
      page,
      filters: askedFilters(filters),
    },
    { text: ${item}Words, values: (${it}) => (${values}), pageSize },
  );
  return { items, total, page, pageSize };
}
`;
}

/** Believable JSON for the specs, which can't use the mother: that needs this library. */
export function sampleJson(entity, changes = {}) {
  const value = (field) => {
    switch (field.kind) {
      case 'number':
      case 'percentage':
      case 'rating':
        return field.range?.[0] ?? 1;
      case 'money':
        return { amount: field.range?.[0] ?? 10, currency: 'EUR' };
      case 'date':
        return '2026-03-09T12:00:00Z';
      case 'flag':
        return false;
      case 'choice':
        return field.options[0].value;
      case 'list':
        return field.entity ? ['demo:1'] : [field.examples[0]];
      case 'picture':
        return { src: '/a.svg', alt: '', width: 4, height: 3 };
      case 'pictures':
        return [];
      case 'attributes':
        return { color: 'Red' };
      case 'record':
        return field.example;
      case 'coordinates':
        return { latitude: 40, longitude: -30 };
      case 'object':
        return record(field.fields);
      case 'format':
        return field.sample;
      case 'items':
        return [record(field.fields)];
      case 'reference':
        return 'demo:1';
      default:
        return field.examples?.[0] ?? 'Somebody';
    }
  };
  const record = (fields) =>
    Object.fromEntries(
      withNames(fields)
        .filter((one) => !one.optional)
        .map((one) => [one.name, value(one)]),
    );
  return {
    id: 'demo:1',
    ...(entity.statuses ? { status: entity.statuses[0].value } : {}),
    ...record(entity.fields),
    ...changes,
  };
}

const literal = (value) => JSON.stringify(value);

function rulesSpec(entity) {
  const {
    typeName,
    name,
    propertyName: item,
    variable: it,
    statuses,
    title,
  } = entity;
  const special = RULES[name];
  const first = statuses?.find(({ next }) => next.length);
  const last = statuses?.find(
    ({ next, value }) => !next.length && value !== first?.value,
  );
  const impossible = statuses?.find(
    ({ value }) => value !== first.value && !first.next.includes(value),
  );
  const imports = [
    ...(statuses
      ? [`can${typeName}Become`, `is${typeName}Open`, `next${typeName}Statuses`]
      : [`${item}Title`]),
    ...(special?.exports ?? []).filter((one) =>
      new RegExp(`\\b${one}\\b`).test(special.tests),
    ),
  ];
  const sample = sampleJson(entity);
  const expected = title.includes('{')
    ? title.replace(/\{(\w+)\}/g, (_, one) => sample[one])
    : sample[title];
  return `import type { ${typeName} } from './${name}';
import { ${imports.sort().join(', ')} } from './${name}-rules';

const ${it}: ${typeName} = ${literal(sample)};
const create = (changes: Partial<${typeName}> = {}): ${typeName} => ({ ...${it}, ...changes });

describe('the rules of ${/^[aeiou]/.test(entity.label.toLowerCase()) ? 'an' : 'a'} ${entity.label.toLowerCase()}', () => {
${
  statuses
    ? `  it('goes from ${first.value} only where it may', () => {
    const one = create({ status: ${quote(first.value)} });

    expect(next${typeName}Statuses(one)).toEqual([${first.next.map(quote).join(', ')}]);
    expect(can${typeName}Become(one, ${quote(first.next[0])})).toBe(true);
    ${impossible ? `expect(can${typeName}Become(one, ${quote(impossible.value)})).toBe(false);` : ''}
  });

  it('knows when there is nothing left to do', () => {
    expect(is${typeName}Open(create({ status: ${quote((statuses.find(({ open }) => open) ?? statuses[0]).value)} }))).toBe(${Boolean(statuses.find(({ open }) => open))});
    expect(is${typeName}Open(create({ status: ${quote((last ?? statuses.find(({ open }) => !open)).value)} }))).toBe(false);
  });
`
    : `  it('has a readable title', () => {
    expect(${item}Title(create())).toBe(${quote(expected)});
  });
`
}
${special?.tests ?? ''}
});
`;
}

function readSpec(entity) {
  const {
    typeName,
    name,
    plural,
    propertyName: item,
    variable: it,
    fields,
    statuses,
  } = entity;
  const sample = sampleJson(entity);
  const required = withNames(fields).find(
    (one) => !one.optional && !['list', 'pictures'].includes(one.kind),
  );
  const optionalField = fields.find(
    (one) => one.optional && one.kind !== 'reference',
  );
  const words = `${item}Words(${it})`;
  const text = entity.search
    .map((one) => sample[one])
    .find((one) => typeof one === 'string');
  return `import { read${typeName} } from './read-${name}';
import { ${item}Words, select${pascal(plural)} } from './select-${plural}';
import type { ${typeName} } from './${name}';

const ${it}: ${typeName} = ${literal(sample)};

describe(read${typeName}, () => {
  it('reads what we send, and nothing else', () => {
    expect(read${typeName}({ ...${it}, surprise: true })).toEqual(${it});
  });

  it('refuses it without ${required.name}', () => {
    expect(read${typeName}({ ...${it}, ${required.name}: undefined })).toBeUndefined();
    ${statuses ? `expect(read${typeName}({ ...${it}, status: 'made-up' })).toBeUndefined();` : ''}
    expect(read${typeName}('a text')).toBeUndefined();
  });
${
  optionalField
    ? `
  it('leaves out an optional part it does not understand', () => {
    expect(read${typeName}({ ...${it}, ${optionalField.name}: Symbol() })).toEqual(${it});
  });
`
    : ''
}});

describe(select${pascal(plural)}, () => {
  it('finds by words and exact values, in pages', () => {
    const others = [2, 3, 4].map((id) => ({ ...${it}, id: \`demo:\${id}\` }));
    const all = [${it}, ...others];

    expect(${words}).toContain(${quote(text)});
    expect(select${pascal(plural)}(all, { text: ${quote(text.split(' ')[0].toLowerCase())}, sort: '-id', pageSize: 3 })).toMatchObject({
      items: [{ id: 'demo:4' }, { id: 'demo:3' }, { id: 'demo:2' }],
      total: 4,
    });
    expect(select${pascal(plural)}(all, { filters: { id: 'demo:3' } }).items).toEqual([others[1]]);
    expect(select${pascal(plural)}(all, { text: 'zebra crossing' }).total).toBe(0);
  });
${(entity.neverFoundBy ?? [])
  .map(
    (field) => `
  it('finds nobody by their ${field}', () => {
    const one = { ...${it}, ${field}: 'zebra-crossing' };

    expect(select${pascal(plural)}([one], { text: 'zebra-crossing' }).total).toBe(0);
  });
`,
  )
  .join('')}});
`;
}
