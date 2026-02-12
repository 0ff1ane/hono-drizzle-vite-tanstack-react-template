import { sql } from "drizzle-orm";
import { migrate } from "drizzle-orm/postgres-js/migrator";

import { db } from '../db'

// for migrations
export async function runMigrations() {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('clearDb should only be used in test environment')
  }
  await migrate(db, { migrationsFolder: "./server/migrations" });
  console.log("migration complete")
}

export async function clearDb() {
  if (process.env.NODE_ENV !== 'test') {
    throw new Error('clearDb should only be used in test environment')
  }

  const query = sql`SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'public' AND table_type = 'BASE TABLE';`;
  const tables = await db.execute(query);
  for (let table of tables.rows) {
    const query = sql.raw(`DROP TABLE ${table.table_name} CASCADE;`);
    await db.execute(query); // Truncate (clear all the data) the table
  }
  const drizzleTablesQuery = sql`SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'drizzle' AND table_type = 'BASE TABLE';`;
  const drizzleTables = await db.execute(drizzleTablesQuery);
  for (let table of drizzleTables.rows) {
    const query = sql.raw(`DROP TABLE drizzle.${table.table_name} CASCADE;`);
    await db.execute(query); // Truncate (clear all the data) the table
  }

  console.log('-- cleared tables')
}
