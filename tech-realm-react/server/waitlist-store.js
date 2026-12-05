import { neon } from "@neondatabase/serverless";

let connection;
let schema;

export function database() {
  if (!process.env.DATABASE_URL)
    throw new Error("DATABASE_URL is not configured");
  return (connection ??= neon(process.env.DATABASE_URL));
}

export async function ensureSchema() {
  if (!schema) {
    const sql = database();
    schema = sql
      .transaction([
        sql`CREATE TABLE IF NOT EXISTS waitlist_signups (
        id UUID PRIMARY KEY,
        name VARCHAR(100) NOT NULL CHECK (length(trim(name)) > 0),
        email VARCHAR(254) NOT NULL UNIQUE CHECK (email = lower(trim(email))),
        consent_version TEXT NOT NULL,
        consented_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
        launch_email_sent_at TIMESTAMPTZ,
        unsubscribed_at TIMESTAMPTZ
      )`,
        sql`CREATE TABLE IF NOT EXISTS waitlist_rate_limits (
        key TEXT PRIMARY KEY,
        window_start TIMESTAMPTZ NOT NULL DEFAULT now(),
        attempts INTEGER NOT NULL DEFAULT 1
      )`,
      ])
      .catch((error) => {
        schema = undefined;
        throw error;
      });
  }
  await schema;
}

export async function saveSignup({ id, name, email, rateKey }) {
  await ensureSchema();
  const sql = database();
  const results = await sql.transaction([
    sql`DELETE FROM waitlist_rate_limits WHERE window_start < now() - interval '1 day'`,
    sql`WITH admission AS (
      INSERT INTO waitlist_rate_limits (key) VALUES (${rateKey})
      ON CONFLICT (key) DO UPDATE SET
        attempts = CASE WHEN waitlist_rate_limits.window_start < now() - interval '10 minutes'
          THEN 1 ELSE waitlist_rate_limits.attempts + 1 END,
        window_start = CASE WHEN waitlist_rate_limits.window_start < now() - interval '10 minutes'
          THEN now() ELSE waitlist_rate_limits.window_start END
      RETURNING attempts
    ), signup AS (
      INSERT INTO waitlist_signups (id, name, email, consent_version)
      SELECT ${id}::uuid, ${name}, ${email}, 'launch-invitation-v1'
      FROM admission WHERE attempts <= 10
      ON CONFLICT (email) DO NOTHING
      RETURNING id
    ) SELECT attempts <= 10 AS allowed FROM admission`,
  ]);
  return results[1][0].allowed;
}
