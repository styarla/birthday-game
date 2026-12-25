const notes = [
  "Your hottie body",
  "Your loyalty to me and only me (if you go to another girl I will kill you)",
  "Your cutie patootie smile",
];
import { createHmac, timingSafeEqual } from "node:crypto";

const lifetime = 86400;
export default async function gift(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  const password = process.env.GAME_PASSWORD;
  const secret = process.env.SESSION_SECRET;
  const send = (status, data = {}) => {
    res.setHeader("Content-Type", "application/json");
    res.statusCode = status;
    res.end(JSON.stringify(data));
  };
  if (!password?.trim() || !secret || secret.length < 32) return send(503);
  const sign = (value) =>
    createHmac("sha256", secret).update(value).digest("hex");
  const matches = (a, b) =>
    timingSafeEqual(Buffer.from(sign(a)), Buffer.from(sign(b)));
  const token = (expires) =>
    expires + "." + sign(JSON.stringify([expires, password]));
  const now = Math.floor(Date.now() / 1000);
  if (req.method === "GET") {
    const cookie =
      req.headers.cookie?.match(/(?:^|;\s*)gift=([^;]+)/)?.[1] ?? "";
    const expires = Number(cookie.split(".")[0]);
    if (!(expires > now && matches(cookie, token(expires)))) return send(401);
  } else if (req.method === "POST") {
    if (req.headers["content-type"] !== "application/json") return send(415);
    let body = req.body;
    if (body === undefined) {
      let raw = "";
      req.setEncoding("utf8");
      for await (const chunk of req) {
        raw += chunk;
        if (raw.length > 4096) return send(413);
      }
      try {
        body = JSON.parse(raw);
      } catch {
        return send(400);
      }
    }
    if (typeof body?.password !== "string" || !matches(body.password, password))
      return send(401);
    const secure =
      process.env.VERCEL || req.headers["x-forwarded-proto"] === "https"
        ? "; Secure"
        : "";
    res.setHeader(
      "Set-Cookie",
      `gift=${token(now + lifetime)}; Path=/api; HttpOnly; SameSite=Strict; Max-Age=${lifetime}${secure}`,
    );
  } else return send(405);
  send(200, { notes });
}
