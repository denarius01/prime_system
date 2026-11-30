import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";


/** Import this module only from server code: Server Components, Server Actions, Route Handlers, 
 * and Pages Router data functions. Don't import it into a Client Component (a file with 'use client').*/

if (!process.env.DATABASE_URL) {
  console.warn(
    "DATABASE_URL is not set: add it to your env file (.env, or .env.local if there is no .env)",
  );
}

 export const db = drizzle({ client: neon(process.env.DATABASE_URL!)})
