import { createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE = "sessao";
const MAX_AGE = 60 * 60 * 24 * 180; // 180 dias

const sign = (v: string) => createHmac("sha256", process.env.AUTH_SECRET!).update(v).digest("base64url");

export function makeToken() {
  const exp = String(Math.floor(Date.now() / 1000) + MAX_AGE);
  return { value: `${exp}.${sign(exp)}`, maxAge: MAX_AGE };
}

export function validToken(token: string | undefined) {
  if (!token) return false;
  const [exp, mac] = token.split(".");
  if (!exp || !mac) return false;
  const a = Buffer.from(mac), b = Buffer.from(sign(exp));
  return a.length === b.length && timingSafeEqual(a, b) && Number(exp) > Date.now() / 1000;
}

export function checkPassword(pw: string) {
  const a = Buffer.from(sign(pw)), b = Buffer.from(sign(process.env.APP_PASSWORD!));
  return timingSafeEqual(a, b);
}
