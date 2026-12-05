import { createHmac, randomUUID } from "node:crypto";
import { saveSignup } from "../server/waitlist-store.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Use POST to join the waitlist." });
  }
  const origin = req.headers.origin;
  const allowedHosts = new Set([
    "techrealm.lk",
    "www.techrealm.lk",
    req.headers.host,
    process.env.VERCEL_URL,
  ]);
  if (origin) {
    try {
      if (!allowedHosts.has(new URL(origin).host)) {
        return res
          .status(403)
          .json({ error: "Please join through the Tech Realm website." });
      }
    } catch {
      return res.status(403).json({ error: "Invalid request origin." });
    }
  }
  if (
    !req.headers["content-type"]?.toLowerCase().startsWith("application/json")
  ) {
    return res
      .status(415)
      .json({ error: "Please submit the signup form as JSON." });
  }
  let body;
  try {
    const raw =
      typeof req.body === "string" ? req.body : JSON.stringify(req.body);
    if (!raw || Buffer.byteLength(raw, "utf8") > 4096) {
      return res
        .status(413)
        .json({ error: "The signup request is too large." });
    }
    body = JSON.parse(raw);
  } catch {
    return res.status(400).json({ error: "Please check the signup details." });
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "Please check the signup details." });
  }
  if (body.website) return res.status(200).json({ ok: true });
  const name =
    typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!name || name.length > 100 || /[\u0000-\u001f\u007f]/.test(name)) {
    return res
      .status(400)
      .json({ error: "Please enter your name (up to 100 characters)." });
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res
      .status(400)
      .json({ error: "Please enter a valid email address." });
  }
  if (body.consent !== true) {
    return res
      .status(400)
      .json({ error: "Please agree to receive your launch invitation." });
  }
  try {
    if (!process.env.DATABASE_URL) throw new Error("Database unavailable");
    const ip = String(
      req.headers["x-vercel-forwarded-for"] ||
        req.headers["x-forwarded-for"] ||
        req.socket?.remoteAddress ||
        "unknown",
    )
      .split(",")[0]
      .trim();
    const rateKey = createHmac("sha256", process.env.DATABASE_URL)
      .update(ip)
      .digest("hex");
    const allowed = await saveSignup({
      id: randomUUID(),
      name,
      email,
      rateKey,
    });
    if (!allowed) {
      res.setHeader("Retry-After", "600");
      return res
        .status(429)
        .json({ error: "Too many attempts. Please try again in 10 minutes." });
    }
    return res.status(200).json({ ok: true });
  } catch {
    console.error("Waitlist database write failed");
    return res
      .status(503)
      .json({
        error: "We could not save your signup. Please try again shortly.",
      });
  }
}
