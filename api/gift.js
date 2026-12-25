const notes = [
  "Your hottie body",
  "Your loyalty to me and only me (if you go to another girl I will kill you)",
  "Your cutie patootie smile",
  "Your stupid old-fashioned dad jokes",
  "Your giggles when you start blushing because I made you blush",
  "You always listen to me and all the crap I say everyday",
  "You take the time to learn about the things I love",
  "Your efforts to make our relationship easy and loving",
  "Your laugh after you have rage-baited me (I don’t like that you laugh, but your laughs are cute)",
  "you learn every dance so that we can do the dances together",
  "Your intelligence and wisdom",
  "You love trying new food and making me eat",
  "You making me take my time to enjoy new experiences, so that I can come back and tell you all about them in our video calls",
  "The fact that you never cut our calls when there is nothing to talk about, you always find something to talk about.",
  "Your competitive spirit (does not help that I have a similar competitive spirit)",
  "Your amazing talents and zeal (drawing, gaming, learning, pottery - yes I admit that you have a pottery talent)",
  "Your words of affirmation to me (especially around my body insecurities)",
  "Your developed emotional intelligence (over the course of our relationship, you have become more emotionally intelligent)",
  "Your respect to my needs and my time (especially if I am hanging out with my family and friends)",
  "Your support when I want to buy more stationary",
  "Our shared love for our Japanese honeymoon (we need to start saving up for it btw)",
  "I love listening to you talk and I love that you feel comfortable enough to feel vulnerable with me",
  "Your love and affection for me.",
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
  send(200, {
    notes,
    letter: [
      "Dear adi baby",
      "These 23 reasons aren’t even all the reasons why I love you, but I hope this small game made you smile today. I know you don’t like celebrating your birthday that much but I hope you do know how much I care for you. Regardless of wherever we are in the world, we are always connected together through our love for each other.",
      "Happy Birthday sweetie. Have an amazing day today!! Love you so so so so much <3",
    ],
  });
}
