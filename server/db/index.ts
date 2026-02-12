import { z } from "zod";
import { drizzle } from 'drizzle-orm/node-postgres';

import * as schema from "./models";


const PostgresEnv = z.object({
  DATABASE_URL: z.url(),
  NODE_ENV: z.string(),
});
const ProcessEnv = PostgresEnv.parse(process.env);

export const db = drizzle({
  schema,
  connection: {
    connectionString: ProcessEnv.DATABASE_URL,
    ssl: false
  },
});

export type Transaction = Parameters<Parameters<(typeof db)["transaction"]>[0]>[0]
