import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
vi.mock("../server/waitlist-store.js", () => ({ saveSignup: vi.fn() }));
import { saveSignup } from "../server/waitlist-store.js";
import handler from "../api/waitlist.js";

function request(overrides = {}) {
  return {
    method: "POST",
    headers: {
      host: "www.techrealm.lk",
      origin: "https://www.techrealm.lk",
      "content-type": "application/json",
      "x-vercel-forwarded-for": "192.0.2.1",
    },
    body: { name: " Asha Perera ", email: " ASHA@example.com ", consent: true },
    ...overrides,
  };
}
async function run(req) {
  const res = {
    statusCode: 200,
    headers: {},
    setHeader(key, value) {
      this.headers[key] = value;
    },
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
  await handler(req, res);
  return res;
}
beforeEach(() => {
  vi.stubEnv("DATABASE_URL", "postgresql://test-only");
  saveSignup.mockReset().mockResolvedValue(true);
});
afterEach(() => vi.unstubAllEnvs());
describe("waitlist submission API", () => {
  it("normalizes email and stores only valid consented signups with a hashed rate key", async () => {
    expect((await run(request())).body).toEqual({ ok: true });
    expect(saveSignup).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Asha Perera",
        email: "asha@example.com",
        rateKey: expect.stringMatching(/^[a-f0-9]{64}$/),
        id: expect.any(String),
      }),
    );
  });
  it.each([{ name: "   " }, { email: "not-an-email" }, { consent: false }])(
    "rejects invalid signup details %j without writing",
    async (changes) => {
      const req = request();
      Object.assign(req.body, changes);
      expect((await run(req)).statusCode).toBe(400);
      expect(saveSignup).not.toHaveBeenCalled();
    },
  );
  it("rejects cross-origin requests and public reads without exposing records", async () => {
    const req = request();
    req.headers.origin = "https://unrelated.example";
    expect((await run(req)).statusCode).toBe(403);
    const res = await run(request({ method: "GET" }));
    expect(res.statusCode).toBe(405);
    expect(res.headers.Allow).toBe("POST");
    expect(saveSignup).not.toHaveBeenCalled();
  });
  it("rejects malformed and oversized payloads", async () => {
    expect((await run(request({ body: "{" }))).statusCode).toBe(400);
    expect((await run(request({ body: "x".repeat(5000) }))).statusCode).toBe(
      413,
    );
    expect(saveSignup).not.toHaveBeenCalled();
  });
  it("does not store honeypot submissions", async () => {
    const req = request();
    req.body.website = "spam.example";
    expect((await run(req)).statusCode).toBe(200);
    expect(saveSignup).not.toHaveBeenCalled();
  });
  it("returns a retryable rate-limit response", async () => {
    saveSignup.mockResolvedValue(false);
    const res = await run(request());
    expect(res.statusCode).toBe(429);
    expect(res.headers["Retry-After"]).toBe("600");
  });
  it("does not report success or leak database errors when storage fails", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    saveSignup.mockRejectedValue(new Error("private connection details"));
    const res = await run(request());
    expect(res.statusCode).toBe(503);
    expect(JSON.stringify(res.body)).not.toContain("private");
    expect(res.body.ok).toBeUndefined();
    log.mockRestore();
  });
});
