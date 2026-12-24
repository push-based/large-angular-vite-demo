/** Everything the server takes from its environment. See `docs/adopting.md`. */
export interface Environment {
  readonly port: number;
  readonly host: string;
  readonly logLevel: string;
  /** Without one, everything is forgotten when the server stops. */
  readonly dataFile?: string;
  /** Anybody can sign in as one of the demo people. */
  readonly isDemo: boolean;
  /** Made-up people bid, buy and answer while somebody looks. */
  readonly isLively: boolean;
  readonly admin?: { readonly email: string; readonly password: string };
  readonly sessions: { readonly length?: number; readonly idle?: number };
  /** See Fastify's `trustProxy`. */
  readonly trustProxy:
    | boolean
    | string
    | ((address: string, hop: number) => boolean);
  /** The addresses of the markets to serve. All of them without one. */
  readonly markets?: readonly string[];
  /** A folder with a JSON file for each market of your own. */
  readonly marketsFolder?: string;
}

type Variables = Readonly<Record<string, string | undefined>>;

/** Throws on a value that makes no sense, so it is noticed at the start. */
export function readEnvironment(variables: Variables): Environment {
  const read = (name: string) => variables[name]?.trim() || undefined;

  const number = (name: string): number | undefined => {
    const value = read(name);
    if (value === undefined) return undefined;
    const found = Number(value);
    if (!(found > 0)) throw new Error(`${name} has to be a number above 0`);
    return found;
  };

  const flag = (name: string, otherwise: boolean): boolean => {
    const value = read(name);
    if (value === undefined) return otherwise;
    if (value !== 'true' && value !== 'false') {
      throw new Error(`${name} has to be true or false`);
    }
    return value === 'true';
  };

  const isDemo = flag('DEMO', true);
  const email = read('ADMIN_EMAIL');
  const password = variables['ADMIN_PASSWORD'];
  if (!isDemo && (!email || (password?.length ?? 0) < 10)) {
    throw new Error(
      'With DEMO=false, set ADMIN_EMAIL and an ADMIN_PASSWORD of at least 10 characters',
    );
  }
  const hours = number('SESSION_HOURS');
  const minutes = number('SESSION_IDLE_MINUTES');

  return {
    port: number('PORT') ?? 4000,
    host: read('HOST') ?? '0.0.0.0',
    logLevel: read('LOG_LEVEL') ?? 'warn',
    dataFile: read('DATA_FILE'),
    isDemo,
    // Never among real people.
    isLively: isDemo && flag('LIVELY', true),
    admin: !isDemo && email && password ? { email, password } : undefined,
    sessions: {
      ...(hours && { length: hours * 60 * 60 * 1000 }),
      ...(minutes && { idle: minutes * 60 * 1000 }),
    },
    trustProxy: proxies(read('TRUST_PROXY')),
    markets: read('MARKETS')
      ?.split(',')
      .map((one) => one.trim())
      .filter(Boolean),
    marketsFolder: read('MARKETS_DIR'),
  };
}

/** `true`, a number of proxies in front, or their addresses. */
function proxies(value = 'false'): Environment['trustProxy'] {
  if (value === 'true' || value === 'false') return value === 'true';
  // So many proxies in front: the hops closest to us.
  if (/^\d+$/.test(value)) return (_address, hop) => hop < Number(value);
  return value;
}
