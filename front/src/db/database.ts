// Libraries
import * as SQLite from "expo-sqlite";

// Constants
import {
  DB_NAME,
  MIGRATIONS,
  SCHEMA_MIGRATIONS_TABLE_STATEMENT,
  SCHEMA_VERSION,
} from "./schema";

// SCHEMA_VERSION 6 (Slices D–E) is applied by the loop below via MIGRATIONS[5–6].

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;
let dbSerial: Promise<void> = Promise.resolve();
let serialDepth = 0;

const ASYNC_DB_METHODS = [
  "execAsync",
  "runAsync",
  "getFirstAsync",
  "getAllAsync",
  "prepareAsync",
  "closeAsync",
] as const satisfies readonly (keyof SQLite.SQLiteDatabase)[];

const runMigrations = async (db: SQLite.SQLiteDatabase): Promise<void> => {
  await db.execAsync(SCHEMA_MIGRATIONS_TABLE_STATEMENT);

  const row = await db.getFirstAsync<{ version: number }>(
    "SELECT version FROM schema_migrations ORDER BY version DESC LIMIT 1;",
  );
  const current = row?.version ?? 0;
  if (current >= SCHEMA_VERSION) {
    return;
  }

  const versions = Object.keys(MIGRATIONS)
    .map(Number)
    .sort((a, b) => a - b);

  for (const version of versions) {
    if (version <= current) {
      continue;
    }
    const statements = MIGRATIONS[version];
    if (!statements) {
      continue;
    }
    await db.withTransactionAsync(async () => {
      for (const statement of statements) {
        await db.execAsync(statement);
      }
      await db.runAsync("INSERT OR REPLACE INTO schema_migrations (version) VALUES (?);", [
        version,
      ]);
    });
  }
};

const openRawDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await runMigrations(db);
      return db;
    })();
  }
  return dbPromise;
};

const serialProxy = (raw: SQLite.SQLiteDatabase): SQLite.SQLiteDatabase => {
  const queued = Object.create(raw) as SQLite.SQLiteDatabase;
  for (const method of ASYNC_DB_METHODS) {
    const call = raw[method].bind(raw) as (...args: unknown[]) => Promise<unknown>;
    (queued as unknown as Record<string, unknown>)[method] = (...args: unknown[]) =>
      withDatabase(() => call(...args));
  }
  queued.withTransactionAsync = (task: () => Promise<void>) =>
    withDatabase((db) => db.withTransactionAsync(task));
  return queued;
};

/** Serialize native SQLite async work (expo-sqlite prepareAsync is not concurrency-safe). */
export const withDatabase = async <T>(fn: (db: SQLite.SQLiteDatabase) => Promise<T>): Promise<T> => {
  const raw = await openRawDatabase();
  if (serialDepth > 0) {
    return fn(raw);
  }
  const run = dbSerial.then(async () => {
    serialDepth += 1;
    try {
      return await fn(raw);
    } finally {
      serialDepth -= 1;
    }
  });
  dbSerial = run.then(
    () => undefined,
    () => undefined,
  );
  return run;
};

export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  const raw = await openRawDatabase();
  if (serialDepth > 0) {
    return raw;
  }
  return serialProxy(raw);
};

export const isoNow = (): string => new Date().toISOString();

export const todayIsoDate = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const offsetIsoDate = (base: string, dayDelta: number): string => {
  const [y, m, d] = base.split("-").map(Number);
  const date = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1);
  date.setDate(date.getDate() + dayDelta);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const randomId = (): string =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

export const getMeta = async (key: string): Promise<string | null> =>
  withDatabase(async (db) => {
    const row = await db.getFirstAsync<{ value: string }>(
      "SELECT value FROM sync_metadata WHERE key = ?;",
      [key],
    );
    return row?.value ?? null;
  });

export const setMeta = async (key: string, value: string): Promise<void> =>
  withDatabase(async (db) => {
    await db.runAsync("INSERT OR REPLACE INTO sync_metadata (key, value) VALUES (?, ?);", [
      key,
      value,
    ]);
  });