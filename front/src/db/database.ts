// Libraries
import * as SQLite from "expo-sqlite";

// Constants
import {
  DB_NAME,
  MIGRATION_V1_STATEMENTS,
  MIGRATION_V2_STATEMENTS,
  SCHEMA_MIGRATIONS_TABLE_STATEMENT,
  SCHEMA_VERSION,
} from "./schema";

const MIGRATIONS: Record<number, readonly string[]> = {
  1: MIGRATION_V1_STATEMENTS,
  2: MIGRATION_V2_STATEMENTS,
};

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

const runMigrations = async (db: SQLite.SQLiteDatabase): Promise<void> => {
  await db.execAsync(SCHEMA_MIGRATIONS_TABLE_STATEMENT);

  const row = await db.getFirstAsync<{ version: number }>(
    "SELECT version FROM schema_migrations ORDER BY version DESC LIMIT 1;",
  );
  const current = row?.version ?? 0;
  if (current >= SCHEMA_VERSION) {
    return;
  }

  await db.withTransactionAsync(async () => {
    for (let version = current + 1; version <= SCHEMA_VERSION; version += 1) {
      const statements = MIGRATIONS[version];
      if (!statements) {
        throw new Error(`Missing migration for schema version ${version}`);
      }
      for (const statement of statements) {
        await db.execAsync(statement);
      }
      await db.runAsync("INSERT OR REPLACE INTO schema_migrations (version) VALUES (?);", [version]);
    }
  });
};

export const getDatabase = async (): Promise<SQLite.SQLiteDatabase> => {
  if (!dbPromise) {
    dbPromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DB_NAME);
      await runMigrations(db);
      return db;
    })();
  }
  return dbPromise;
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
