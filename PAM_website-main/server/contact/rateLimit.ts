import { createHmac } from "node:crypto";
import type { Queryable } from "../portal/db.js";

// Atomic and shared across serverless instances. No raw IP or inquiry content is stored.
export async function consumeContactLimit(
  db: Queryable,
  ip: string,
  secret: string,
  scope = "inquiry",
  maxAttempts = 5,
) {
  const key = createHmac("sha256", secret)
    .update(`${scope}:${ip}`)
    .digest("hex");
  await db.query("DELETE FROM contact_rate_limits WHERE resets_at <= now()");
  const { rows } = await db.query(
    `
    INSERT INTO contact_rate_limits (key_hash, attempts, resets_at)
    VALUES ($1, 1, now() + interval '10 minutes')
    ON CONFLICT (key_hash) DO UPDATE SET
      attempts = CASE WHEN contact_rate_limits.resets_at <= now() THEN 1 ELSE contact_rate_limits.attempts + 1 END,
      resets_at = CASE WHEN contact_rate_limits.resets_at <= now() THEN now() + interval '10 minutes' ELSE contact_rate_limits.resets_at END
    RETURNING attempts, GREATEST(1, CEIL(EXTRACT(EPOCH FROM (resets_at - now())))) AS retry_after
  `,
    [key],
  );
  return {
    allowed: rows[0].attempts <= maxAttempts,
    retryAfter: Number(rows[0].retry_after),
  };
}
