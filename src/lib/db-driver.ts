import fs from "node:fs";
import path from "node:path";
import type { Pool, PoolClient } from "pg";

export type DbRow = Record<string, unknown>;

export interface SqlExecutor {
  queryAll<T = DbRow>(sql: string, params?: unknown[]): Promise<T[]>;
  queryOne<T = DbRow>(sql: string, params?: unknown[]): Promise<T | null>;
  execute(sql: string, params?: unknown[]): Promise<{ changes: number }>;
}

export interface DbDriver extends SqlExecutor {
  mode: "postgres" | "sqlite";
  withTransaction<T>(fn: (tx: SqlExecutor) => Promise<T>): Promise<T>;
}

declare global {
  // eslint-disable-next-line no-var
  var __remyPgPool: Pool | undefined;
  // eslint-disable-next-line no-var
  var __remySqliteDb: {
    exec: (sql: string) => void;
    prepare: (sql: string) => {
      all: (...params: unknown[]) => unknown[];
      get: (...params: unknown[]) => unknown;
      run: (...params: unknown[]) => { changes?: number | bigint };
    };
  } | undefined;
}

export function getDatabaseDriverMode(): "postgres" | "sqlite" {
  return process.env.DATABASE_URL ? "postgres" : "sqlite";
}

/**
 * Converts SQLite-style `?` positional parameters outside single-quoted
 * string literals into PostgreSQL `$1, $2, ...` parameters.
 */
function toPgParamsSql(sql: string): string {
  let out = "";
  let index = 1;
  let inSingleQuote = false;

  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") {
      if (inSingleQuote && sql[i + 1] === "'") {
        out += "''";
        i++;
        continue;
      }
      inSingleQuote = !inSingleQuote;
      out += ch;
    } else if (ch === "?" && !inSingleQuote) {
      out += `$${index++}`;
    } else {
      out += ch;
    }
  }
  return out;
}

async function getPgPool(): Promise<Pool> {
  if (!globalThis.__remyPgPool) {
    const { Pool: PgPool } = await import("pg");
    const connectionString = process.env.DATABASE_URL!;
    const isLocal =
      connectionString.includes("localhost") ||
      connectionString.includes("127.0.0.1");

    globalThis.__remyPgPool = new PgPool({
      connectionString,
      max: 8,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }
  return globalThis.__remyPgPool;
}

function makePgExecutor(client: Pool | PoolClient): SqlExecutor {
  return {
    async queryAll<T = DbRow>(sql: string, params: unknown[] = []): Promise<T[]> {
      const res = await client.query(toPgParamsSql(sql), params);
      return res.rows as T[];
    },
    async queryOne<T = DbRow>(
      sql: string,
      params: unknown[] = []
    ): Promise<T | null> {
      const res = await client.query(toPgParamsSql(sql), params);
      return (res.rows[0] as T | undefined) ?? null;
    },
    async execute(
      sql: string,
      params: unknown[] = []
    ): Promise<{ changes: number }> {
      const res = await client.query(toPgParamsSql(sql), params);
      return { changes: res.rowCount ?? 0 };
    },
  };
}

async function getSqliteInstance() {
  if (!globalThis.__remySqliteDb) {
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const { DatabaseSync } = await import("node:sqlite");
    const db = new DatabaseSync(path.join(dataDir, "remy.db"));
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA foreign_keys = ON;");
    globalThis.__remySqliteDb = db as unknown as typeof globalThis.__remySqliteDb;
  }
  return globalThis.__remySqliteDb!;
}

function makeSqliteExecutor(
  db: NonNullable<typeof globalThis.__remySqliteDb>
): SqlExecutor {
  return {
    async queryAll<T = DbRow>(sql: string, params: unknown[] = []): Promise<T[]> {
      const rows = db
        .prepare(sql)
        .all(...(params as Array<string | number | null>));
      return rows as T[];
    },
    async queryOne<T = DbRow>(
      sql: string,
      params: unknown[] = []
    ): Promise<T | null> {
      const row = db
        .prepare(sql)
        .get(...(params as Array<string | number | null>));
      return (row as T | undefined) ?? null;
    },
    async execute(
      sql: string,
      params: unknown[] = []
    ): Promise<{ changes: number }> {
      const res = db
        .prepare(sql)
        .run(...(params as Array<string | number | null>));
      return { changes: Number(res.changes ?? 0) };
    },
  };
}

export async function getDriver(): Promise<DbDriver> {
  if (getDatabaseDriverMode() === "postgres") {
    const pool = await getPgPool();
    const base = makePgExecutor(pool);
    return {
      mode: "postgres",
      ...base,
      async withTransaction<T>(fn: (tx: SqlExecutor) => Promise<T>): Promise<T> {
        const client = await pool.connect();
        try {
          await client.query("BEGIN");
          const result = await fn(makePgExecutor(client));
          await client.query("COMMIT");
          return result;
        } catch (err) {
          await client.query("ROLLBACK");
          throw err;
        } finally {
          client.release();
        }
      },
    };
  }

  const sqlite = await getSqliteInstance();
  const base = makeSqliteExecutor(sqlite);
  return {
    mode: "sqlite",
    ...base,
    async withTransaction<T>(fn: (tx: SqlExecutor) => Promise<T>): Promise<T> {
      sqlite.exec("BEGIN IMMEDIATE");
      try {
        const result = await fn(base);
        sqlite.exec("COMMIT");
        return result;
      } catch (err) {
        sqlite.exec("ROLLBACK");
        throw err;
      }
    },
  };
}
