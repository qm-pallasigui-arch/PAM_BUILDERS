import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import {
  createContactHandler,
  type ContactDependencies,
} from "../server/contact/handler";
import { consumeContactLimit } from "../server/contact/rateLimit";
import { contactConfig } from "../api/contact";
import { inquirySchema } from "../src/shared/inquiry";

const valid = {
  name: "Test Visitor",
  phone: "+63 912 345 6789",
  email: "visitor@example.com",
  projectType: "Renovation",
  projectLocation: "Test city",
  message: "Test inquiry <script> & details",
  consent: true,
  honeypot: "",
};
function harness(overrides: Partial<ContactDependencies> = {}) {
  const sent: Parameters<ContactDependencies["send"]>[0][] = [];
  const ips: string[] = [];
  const handler = createContactHandler({
    config: () => ({
      from: "PAM <inquiries@pambuilderscorp.com>",
      origin: "https://example.com",
      vercel: false,
    }),
    limit: async (ip) => {
      ips.push(ip);
      return { allowed: true, retryAfter: 600 };
    },
    send: async (email) => {
      sent.push(email);
      return true;
    },
    ...overrides,
  });
  return {
    sent,
    ips,
    request: async (
      body: unknown = valid,
      options: { method?: string; headers?: Record<string, string> } = {},
    ) => {
      let status = 200;
      let result: any;
      const headers: Record<string, string> = {};
      const req = {
        method: options.method ?? "POST",
        headers: {
          "content-type": "application/json",
          origin: "https://example.com",
          ...options.headers,
        },
        socket: { remoteAddress: "127.0.0.1" },
        body,
      } as VercelRequest;
      const res = {
        setHeader(key: string, value: string) {
          headers[key] = value;
        },
        status(code: number) {
          status = code;
          return this;
        },
        json(data: unknown) {
          result = data;
          return this;
        },
      } as unknown as VercelResponse;
      await handler(req, res);
      return { status, body: result, headers };
    },
  };
}

test("inquiry sends to the company with visitor Reply-To and escaped HTML", async () => {
  const h = harness();
  assert.equal((await h.request()).status, 200);
  const mail = h.sent[0];
  assert.equal(mail.to, "admin@pambuilderscorp.com");
  assert.equal(mail.replyTo, valid.email);
  assert.equal(mail.from, "PAM <inquiries@pambuilderscorp.com>");
  assert.match(mail.html, /&lt;script&gt; &amp;/);
  assert.doesNotMatch(mail.html, /<script>/);
  assert.match(mail.text, /Test city/);
  assert.match(mail.text, /Privacy consent/);
  assert.match(mail.text, /2026-12-08-draft/);
});

test("all fields and explicit consent are required; malformed, overlong and header-injection values fail", async () => {
  for (const key of [
    "name",
    "phone",
    "email",
    "projectType",
    "projectLocation",
    "message",
    "consent",
  ]) {
    const missing: Record<string, unknown> = { ...valid };
    delete missing[key];
    assert.equal(inquirySchema.safeParse(missing).success, false, key);
    assert.equal((await harness().request(missing)).status, 400, key);
  }
  for (const patch of [
    { consent: false },
    { consent: "true" },
    { email: "test@example.com\r\nBcc: attacker@example.com" },
    { name: "Test\r\nBcc: x" },
    { name: " " },
    { email: "invalid" },
    { phone: "abc09123456789" },
    { phone: "123" },
    { projectType: "Anything" },
    { projectLocation: "x".repeat(201) },
    { message: "x".repeat(4001) },
    { name: {} },
  ]) {
    const h = harness();
    assert.equal(
      (await h.request({ ...valid, ...patch })).status,
      400,
      JSON.stringify(patch).slice(0, 100),
    );
    assert.equal(h.sent.length, 0);
  }
});

test("rejects unsupported methods, media types, malformed bodies, oversized requests and foreign origins", async () => {
  const h = harness();
  assert.equal((await h.request(valid, { method: "GET" })).status, 405);
  assert.equal(
    (await h.request(valid, { headers: { "content-type": "text/plain" } }))
      .status,
    415,
  );
  for (const body of [null, [], "text"])
    assert.equal((await h.request(body)).status, 400);
  assert.equal(
    (await h.request({ ...valid, message: "x".repeat(16001) })).status,
    413,
  );
  assert.equal(
    (
      await h.request(valid, {
        headers: {
          origin: "https://attacker.example",
          host: "attacker.example",
        },
      })
    ).status,
    403,
  );
  assert.equal(
    (await h.request(valid, { headers: { "sec-fetch-site": "cross-site" } }))
      .status,
    403,
  );
  assert.equal(h.sent.length, 0);
});

test("honeypot suppresses email and still consumes the rate limit", async () => {
  const h = harness();
  assert.equal((await h.request({ ...valid, honeypot: "spam" })).status, 200);
  assert.equal(h.sent.length, 0);
  assert.equal(h.ips.length, 1);
});

test("provider rejection or exception never returns success", async () => {
  for (const send of [
    async () => false,
    async () => {
      throw new Error("private provider error");
    },
  ]) {
    const result = await harness({ send }).request();
    assert.equal(result.status, 502);
    assert.notEqual(result.body.success, true);
    assert.doesNotMatch(JSON.stringify(result), /private provider/);
  }
});

test("rate limits provide retry timing; missing configuration and database failure fail closed", async () => {
  const result = await harness({
    limit: async () => ({ allowed: false, retryAfter: 123 }),
  }).request();
  assert.equal(result.status, 429);
  assert.equal(result.headers["Retry-After"], "123");
  for (const override of [
    {
      config: () => {
        throw new Error("missing key");
      },
    },
    {
      limit: async () => {
        throw new Error("database down");
      },
    },
  ]) {
    const h = harness(override);
    assert.equal((await h.request()).status, 503);
    assert.equal(h.sent.length, 0);
  }
});

test("local IP cannot be spoofed through forwarded headers; Vercel uses its trusted header", async () => {
  const local = harness();
  await local.request(valid, {
    headers: {
      "x-forwarded-for": "1.1.1.1",
      "x-vercel-forwarded-for": "2.2.2.2",
    },
  });
  assert.deepEqual(local.ips, ["127.0.0.1"]);
  const vercel = harness({
    config: () => ({
      from: "test",
      origin: "https://example.com",
      vercel: true,
    }),
  });
  await vercel.request(valid, {
    headers: {
      "x-forwarded-for": "1.1.1.1",
      "x-vercel-forwarded-for": "2.2.2.2",
    },
  });
  assert.deepEqual(vercel.ips, ["2.2.2.2"]);
  assert.equal((await vercel.request()).status, 503);
});

test("database rate limit is atomic, expires, separates clients and stores only hashes", async () => {
  const pg = new PGlite();
  try {
    const migration = await readFile(
      new URL("../db/migrations/005_contact_rate_limits.sql", import.meta.url),
      "utf8",
    );
    await pg.exec(migration);
    await pg.exec(migration);
    const db = {
      query: async (sql: string, values?: any[]) => pg.query(sql, values),
    };
    const results = await Promise.all(
      Array.from({ length: 8 }, () =>
        consumeContactLimit(db, "127.0.0.1", "test-secret"),
      ),
    );
    assert.equal(results.filter((r) => r.allowed).length, 5);
    assert.ok(results.every((r) => r.retryAfter > 0 && r.retryAfter <= 600));
    assert.equal(
      (await consumeContactLimit(db, "127.0.0.2", "test-secret")).allowed,
      true,
    );
    const rows = (
      await pg.query<{ key_hash: string }>(
        "SELECT key_hash FROM contact_rate_limits",
      )
    ).rows;
    assert.ok(rows.every((r) => /^[a-f0-9]{64}$/.test(r.key_hash)));
    await pg.exec(
      "UPDATE contact_rate_limits SET resets_at = now() - interval '1 second'",
    );
    assert.equal(
      (await consumeContactLimit(db, "127.0.0.1", "test-secret")).allowed,
      true,
    );
    assert.equal(
      (await pg.query("SELECT * FROM contact_rate_limits")).rows.length,
      1,
    );
  } finally {
    await pg.close();
  }
});

test("sender configuration requires a company domain, secrets and explicit origin", () => {
  const names = [
    "RESEND_API_KEY",
    "DATABASE_URL",
    "FROM_EMAIL",
    "CONTACT_SITE_ORIGIN",
    "CONTACT_RATE_LIMIT_SECRET",
    "VERCEL",
  ];
  const previous = Object.fromEntries(
    names.map((key) => [key, process.env[key]]),
  );
  try {
    Object.assign(process.env, {
      RESEND_API_KEY: "test",
      DATABASE_URL: "test",
      FROM_EMAIL: "inquiries@pambuilderscorp.com",
      CONTACT_SITE_ORIGIN: "https://example.com",
      CONTACT_RATE_LIMIT_SECRET: "x".repeat(32),
      VERCEL: "1",
    });
    assert.match(contactConfig().from, /pambuilderscorp.com/);
    for (const from of [
      "onboarding@resend.dev",
      "visitor@example.com",
      "a@pambuilderscorp.com\r\nBcc: x@y.com",
      "a@evilpambuilderscorp.com",
    ]) {
      process.env.FROM_EMAIL = from;
      assert.throws(contactConfig);
    }
    process.env.FROM_EMAIL = "inquiries@pambuilderscorp.com";
    process.env.CONTACT_SITE_ORIGIN = "http://example.com";
    assert.throws(contactConfig);
    process.env.CONTACT_SITE_ORIGIN = "https://example.com";
    delete process.env.RESEND_API_KEY;
    assert.throws(contactConfig);
  } finally {
    for (const key of names) {
      if (previous[key] === undefined) delete process.env[key];
      else process.env[key] = previous[key];
    }
  }
});

test("Resend adapter preserves Reply-To and checks acceptance (mocked provider)", async () => {
  const { sendInquiryEmail } = await import("../api/contact");
  const originalFetch = globalThis.fetch;
  const previousKey = process.env.RESEND_API_KEY;
  process.env.RESEND_API_KEY = "re_test_only";
  const email = {
    from: "PAM <inquiries@pambuilderscorp.com>",
    to: "admin@pambuilderscorp.com",
    replyTo: "visitor@example.com",
    subject: "Test",
    html: "<p>Test</p>",
    text: "Test",
  };
  try {
    globalThis.fetch = async (_url, options) => {
      const body = JSON.parse(options?.body as string);
      assert.equal(body.reply_to, email.replyTo);
      assert.equal(body.from, email.from);
      assert.equal(body.to, email.to);
      return new Response(JSON.stringify({ id: "test-accepted" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    };
    assert.equal(await sendInquiryEmail(email), true);
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          name: "validation_error",
          message: "Test rejection",
          statusCode: 422,
        }),
        { status: 422, headers: { "content-type": "application/json" } },
      );
    assert.equal(await sendInquiryEmail(email), false);
  } finally {
    globalThis.fetch = originalFetch;
    if (previousKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousKey;
  }
});
