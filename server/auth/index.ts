import { betterAuth } from 'better-auth'
import { admin } from "better-auth/plugins"
import { drizzleAdapter } from 'better-auth/adapters/drizzle'

import { db } from '../db'
import * as authSchema from '../db/models/auth'

export const auth = betterAuth({
  plugins: [
    admin()
  ],
  emailAndPassword: {
    enabled: true,
  },
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: {
      ...authSchema,
      user: authSchema.user,
    },
  }),
  user: {
    additionalFields: {
      isActive: {
        type: "boolean",
        defaultValue: true,
      },
    },
  },
})
