// GET  /api/hearts -> { count }
// POST /api/hearts -> { count, counted }   (adds one heart, limited per visitor)
//
// runs as a Vercel serverless function. needs two environment variables in Vercel:
//   DATABASE_URL  your Neon connection string (use a role that can only touch the two tables below)
//   HEART_SALT    any long random string; mixed in before the visitor's address is hashed
//
// privacy: the visitor's ip is never stored. only a salted hash of it, for at most a day,
// just to stop one person from adding hearts over and over. heart_places keeps only
// running totals per place (e.g. US / NJ / Passaic: 3), with no times and nothing per person.

import { neon } from "@neondatabase/serverless";
import { createHash } from "node:crypto";

const sql = neon(process.env.DATABASE_URL);

const PER_DAY = 1; // one counted heart per visitor per day (the browser also remembers forever)
const ORIGINS = [
  /^https:\/\/(www\.)?cassielebauer\.com$/,
  /^https:\/\/[a-z0-9-]+\.vercel\.app$/, // preview deploys
  /^http:\/\/localhost(:\d+)?$/,
];

const current = async () => {
  const [row] = await sql`select count from site_hearts where id = 1`;
  return Number(row?.count ?? 0);
};

export default async function handler(req, res) {
  try {
    if (req.method === "GET") {
      res.setHeader("Cache-Control", "s-maxage=15, stale-while-revalidate=60");
      return res.status(200).json({ count: await current() });
    }

    if (req.method === "POST") {
      res.setHeader("Cache-Control", "no-store");

      const origin = req.headers.origin;
      if (origin && !ORIGINS.some((re) => re.test(origin))) {
        return res.status(403).json({ error: "not allowed" });
      }

      const ip = String(req.headers["x-forwarded-for"] ?? req.socket?.remoteAddress ?? "")
        .split(",")[0]
        .trim();
      const visitor = createHash("sha256")
        .update(ip + (process.env.HEART_SALT ?? ""))
        .digest("hex");

      await sql`delete from heart_hits where at < now() - interval '1 day'`;
      const [{ n }] = await sql`
        select count(*)::int as n from heart_hits
        where visitor = ${visitor} and at > now() - interval '1 day'`;

      if (n >= PER_DAY) {
        return res.status(200).json({ count: await current(), counted: false });
      }

      // rough place only (country / region / city, from Vercel's request headers); never the ip
      const place = (name) => {
        try {
          return decodeURIComponent(String(req.headers[name] ?? "")).slice(0, 80) || "unknown";
        } catch {
          return "unknown";
        }
      };
      const country = place("x-vercel-ip-country");
      const region = place("x-vercel-ip-country-region");
      const city = place("x-vercel-ip-city");

      await sql`insert into heart_hits (visitor) values (${visitor})`;
      await sql`
        insert into heart_places (country, region, city, count) values (${country}, ${region}, ${city}, 1)
        on conflict (country, region, city) do update set count = heart_places.count + 1`;
      const [row] = await sql`update site_hearts set count = count + 1 where id = 1 returning count`;
      return res.status(200).json({ count: Number(row.count), counted: true });
    }

    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "use GET or POST" });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: "something went wrong" });
  }
}