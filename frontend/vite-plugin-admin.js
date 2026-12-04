// Dev-only file saver for the admin pages (/admin, /admin/resume).
// It only exists while `npm run dev` is running: `apply: "serve"` keeps it out of
// the production build, so nothing on cassielebauer.com can write to your files.
//
// To let another admin page save a json file, add it to FILES below.
// (everything.json keeps using its own /__everything endpoint.)

import fs from "node:fs/promises";
import path from "node:path";

// name -> path from the project root. CHECK THESE PATHS match your project.
const FILES = {
  resume: "src/features/resume/resume.json",
};

const send = (res, code, body) => {
  res.statusCode = code;
  res.setHeader("Content-Type", typeof body === "string" ? "text/plain" : "application/json");
  res.end(typeof body === "string" ? body : JSON.stringify(body));
};

const readBody = (req) =>
  new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (c) => {
      raw += c;
      if (raw.length > 5_000_000) reject(new Error("too big"));
    });
    req.on("end", () => resolve(raw));
    req.on("error", reject);
  });

export default function adminFiles() {
  let root = process.cwd();
  return {
    name: "admin-files",
    apply: "serve",
    configResolved(config) {
      root = config.root;
    },
    configureServer(server) {
      server.middlewares.use("/__admin", async (req, res) => {
        try {
          const url = new URL(req.url, "http://localhost");
          const name = url.searchParams.get("file");

          // list what's connected (the /admin page uses this to show a green check)
          if (req.method === "GET" && !name) {
            const status = {};
            for (const [key, rel] of Object.entries(FILES)) {
              status[key] = await fs.access(path.join(root, rel)).then(() => true, () => false);
            }
            return send(res, 200, status);
          }

          const rel = FILES[name];
          if (!rel) return send(res, 404, `unknown file "${name}"`);
          const full = path.join(root, rel);

          if (req.method === "GET") {
            return send(res, 200, await fs.readFile(full, "utf8"));
          }

          if (req.method === "POST") {
            // a custom header means other websites can't trigger a save while your dev server is open
            if (req.headers["x-admin"] !== "1") return send(res, 403, "missing x-admin header");
            const body = await readBody(req);
            JSON.parse(body); // refuse anything that isn't valid json
            const pretty = JSON.stringify(JSON.parse(body), null, 2) + "\n";
            await fs.copyFile(full, `${full}.bak`).catch(() => {}); // one-step undo
            await fs.writeFile(full, pretty);
            return send(res, 200, { ok: true });
          }

          return send(res, 405, "use GET or POST");
        } catch (err) {
          return send(res, 500, String(err.message ?? err));
        }
      });
    },
  };
}