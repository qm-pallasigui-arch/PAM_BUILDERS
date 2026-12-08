import { test } from "node:test";
import assert from "node:assert/strict";

test("contact endpoint only confirms delivery when the email provider accepts the inquiry", async () => {
  const previousKey = process.env.RESEND_API_KEY;
  process.env.RESEND_API_KEY = "re_local_test_only";
  const originalFetch = globalThis.fetch;
  const originalError = console.error;
  try {
    const { default: handler } = await import("../api/contact");
    const request = {
      method: "POST",
      headers: { host: "localhost" },
      socket: { remoteAddress: "contact-test" },
      body: {
        name: "Test",
        email: "test@example.com",
        phone: "09123456789",
        projectType: "Renovation",
        message: "Local automated test",
      },
    };
    let status = 0;
    let body: any;
    const response = {
      status(value: number) {
        status = value;
        return this;
      },
      json(value: unknown) {
        body = value;
        return this;
      },
    };
    globalThis.fetch = async () =>
      new Response(
        JSON.stringify({
          name: "validation_error",
          message: "Rejected",
          statusCode: 422,
        }),
        { status: 422, headers: { "content-type": "application/json" } },
      );
    console.error = () => {};
    await handler(request, response);
    assert.equal(status, 502);
    assert.notEqual(body.success, true);
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ id: "accepted-test" }), {
        status: 200,
        headers: { "content-type": "application/json" },
      });
    await handler(request, response);
    assert.equal(status, 200);
    assert.equal(body.success, true);
  } finally {
    globalThis.fetch = originalFetch;
    console.error = originalError;
    if (previousKey === undefined) delete process.env.RESEND_API_KEY;
    else process.env.RESEND_API_KEY = previousKey;
  }
});
