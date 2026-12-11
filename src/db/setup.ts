/**
 * Post-push database setup.
 *
 * Run AFTER `db:push`. These statements can't live in the Drizzle schema because
 * the gin_trgm_ops operator class doesn't exist until the pg_trgm extension is
 * installed, and drizzle-kit has no way to order those two things.
 *
 *   npm run db:setup
 *
 * Safe to run repeatedly — every statement is IF NOT EXISTS.
 */
import { neon } from "@neondatabase/serverless";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. Copy .env.example to .env.local and fill it in.");
}

const sql = neon(process.env.DATABASE_URL);

const statements: Array<[label: string, statement: string]> = [
  // Trigram matching powers the locality typeahead in Phase 5 without needing
  // Meilisearch/Typesense. Handles "andher" -> "Andheri West" and typos.
  ["extension: pg_trgm", `CREATE EXTENSION IF NOT EXISTS pg_trgm`],
  [
    "index: localities.name (gin_trgm)",
    `CREATE INDEX IF NOT EXISTS idx_localities_name_trgm
       ON localities USING gin (name gin_trgm_ops)`,
  ],
  [
    "index: cities.name (gin_trgm)",
    `CREATE INDEX IF NOT EXISTS idx_cities_name_trgm
       ON cities USING gin (name gin_trgm_ops)`,
  ],
  [
    "index: properties.title (gin_trgm)",
    `CREATE INDEX IF NOT EXISTS idx_properties_title_trgm
       ON properties USING gin (title gin_trgm_ops)`,
  ],
  // Partial index: almost every public query filters on is_published = true,
  // so indexing only those rows keeps the index small and hot.
  [
    "index: properties published (partial)",
    `CREATE INDEX IF NOT EXISTS idx_properties_published_created
       ON properties (created_at DESC)
       WHERE is_published = true`,
  ],
];

async function main() {
  console.log("Running database setup...\n");

  for (const [label, statement] of statements) {
    process.stdout.write(`  ${label} ... `);
    await sql.query(statement);
    console.log("ok");
  }

  console.log("\nDatabase setup complete.");
}

main().catch((error) => {
  console.error("\nDatabase setup failed:", error);
  process.exit(1);
});
