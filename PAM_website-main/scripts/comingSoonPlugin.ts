import { readFile } from "node:fs/promises";
import path from "node:path";
import { loadEnv, type Connect, type Plugin, type ResolvedConfig } from "vite";
import { comingSoonGate } from "../server/comingSoon/gate.js";

// Mirror the deployed gate for local testing. This module is never part of the browser bundle.
export function comingSoonPlugin(): Plugin {
  let config: ResolvedConfig;
  const install = (middlewares: Connect.Server, preview: boolean) => {
    const env = loadEnv(config.mode, config.envDir, "");
    const settings = {
      enabled: env.COMING_SOON_ENABLED === "true",
      secret: env.PREVIEW_ACCESS_SECRET,
    };
    const pageFile = path.resolve(
      config.root,
      preview ? config.build.outDir : "public",
      "coming-soon.html",
    );
    middlewares.use(async (req, res, next) => {
      try {
        const url = new URL(
          req.url ?? "/",
          `http://${req.headers.host ?? "127.0.0.1"}`,
        );
        const headers = new Headers();
        for (const [name, value] of Object.entries(req.headers)) {
          if (typeof value === "string") headers.set(name, value);
        }
        const response = comingSoonGate(
          new Request(url, { method: req.method, headers }),
          settings,
        );
        response.headers.forEach((value, name) => {
          if (!name.startsWith("x-middleware-")) res.setHeader(name, value);
        });
        if (response.headers.get("x-middleware-rewrite")) {
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(req.method === "HEAD" ? undefined : await readFile(pageFile));
          return;
        }
        if (response.headers.get("x-middleware-next") !== "1") {
          res.statusCode = response.status;
          res.end(Buffer.from(await response.arrayBuffer()));
          return;
        }
        if (
          ["/coming-soon", "/coming-soon.html"].includes(url.pathname) &&
          ["GET", "HEAD"].includes(req.method ?? "GET")
        ) {
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          res.end(req.method === "HEAD" ? undefined : await readFile(pageFile));
          return;
        }
        next();
      } catch {
        res.statusCode = 500;
        res.end("Unable to load the local preview.");
      }
    });
  };
  return {
    name: "pam-coming-soon",
    configResolved(resolved) {
      config = resolved;
    },
    configureServer(server) {
      install(server.middlewares, false);
    },
    configurePreviewServer(server) {
      install(server.middlewares, true);
    },
  };
}
