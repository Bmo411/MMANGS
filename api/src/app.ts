import express, {
  type Request,
  type Response,
  type NextFunction,
} from "express";
import compression from "compression";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { randomUUID, createHash } from "node:crypto";
import { resolve } from "node:path";
import { event } from "./event.js";
import { validateBallot, summarize, InputError } from "./ballots.js";
import type { Store } from "./store.js";

export function createApp(
  store: Store,
  options: { eventId?: string; votingOpen?: boolean; webDir?: string } = {},
) {
  const app = express();
  const eventId =
    options.eventId ?? process.env.EVENT_ID ?? "posada-no-gays-02";
  const votingOpen = options.votingOpen ?? process.env.VOTING_OPEN !== "false";
  app.disable("x-powered-by");
  app.set("trust proxy", Number(process.env.TRUST_PROXY || 0));
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          "img-src": ["'self'", "data:", "blob:"],
          "media-src": ["'self'", "blob:"],
          "style-src": ["'self'", "'unsafe-inline'"],
          "script-src": ["'self'"],
          "connect-src": ["'self'"],
          "upgrade-insecure-requests":
            process.env.NODE_ENV === "production" ? [] : null,
        },
      },
    }),
  );
  app.use(compression());
  app.use(express.json({ limit: "8kb" }));
  const asyncRoute =
    (fn: (req: Request, res: Response) => Promise<unknown>) =>
    (req: Request, res: Response, next: NextFunction) => {
      fn(req, res).catch(next);
    };
  const identity = (req: Request, res: Response) => {
    const cookie = req.headers.cookie
      ?.split(";")
      .map((c) => c.trim())
      .find((c) => c.startsWith("pfc_voter="))
      ?.slice(10);
    const id =
      cookie &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
        cookie,
      )
        ? cookie
        : randomUUID();
    if (id !== cookie)
      res.cookie("pfc_voter", id, {
        httpOnly: true,
        secure: req.secure,
        sameSite: "lax",
        maxAge: 365 * 24 * 60 * 60 * 1000,
        path: "/",
      });
    return createHash("sha256").update(`${eventId}:${id}`).digest("hex");
  };
  app.get(
    "/health",
    asyncRoute(async (_req, res) => {
      await store.ready();
      res.json({ status: "ok" });
    }),
  );
  app.use("/api", (_req, res, next) => {
    res.setHeader("Cache-Control", "no-store");
    next();
  });
  app.use(
    "/api",
    rateLimit({
      windowMs: 60_000,
      limit: 180,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { error: "Demasiadas solicitudes. Espera un momento." },
    }),
  );
  app.get("/api/event", (_req, res) =>
    res.json({ ...event, id: eventId, votingOpen }),
  );
  app.get(
    "/api/results",
    asyncRoute(async (_req, res) => {
      const ballots = await store.list(eventId);
      res.json({ ballots: ballots.length, results: summarize(ballots) });
    }),
  );
  app.get(
    "/api/ballot",
    asyncRoute(async (req, res) => {
      const ballot = await store.find(eventId, identity(req, res));
      res.json({
        ballot: ballot
          ? {
              alias: ballot.alias,
              picks: ballot.picks,
              updatedAt: ballot.updated_at,
            }
          : null,
      });
    }),
  );
  app.put(
    "/api/ballot",
    rateLimit({
      windowMs: 60_000,
      limit: 15,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: { error: "Espera un minuto antes de volver a guardar." },
    }),
    asyncRoute(async (req, res) => {
      const origin = req.get("origin");
      const allowed = new Set([
        `${req.protocol}://${req.get("host")}`,
        ...(process.env.WEB_URL
          ? [process.env.WEB_URL.replace(/\/$/, "")]
          : []),
      ]);
      if (origin && !allowed.has(origin)) {
        res.status(403).json({ error: "Origen no permitido." });
        return;
      }
      if (!votingOpen) {
        res.status(409).json({ error: "La quiniela ya está cerrada." });
        return;
      }
      const input = validateBallot(req.body);
      await store.save({
        ...input,
        event_id: eventId,
        voter_hash: identity(req, res),
        updated_at: new Date().toISOString(),
      });
      res.json({ saved: true, ballot: input });
    }),
  );
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "Ruta no encontrada." });
  });
  const webDir = resolve(options.webDir ?? "../web/dist");
  app.use(
    express.static(webDir, {
      maxAge: "1h",
      setHeaders: (res, path) => {
        if (/[\\/]assets[\\/]/.test(path))
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      },
    }),
  );
  app.get("*", (req, res) => {
    if (/\.[a-z0-9]+$/i.test(req.path)) {
      res.sendStatus(404);
      return;
    }
    res.setHeader("Cache-Control", "no-cache");
    res.sendFile(resolve(webDir, "index.html"));
  });
  app.use((error: Error, _req: Request, res: Response, _next: NextFunction) => {
    if (error instanceof InputError) {
      res.status(400).json({ error: error.message });
      return;
    }
    if ("type" in error && error.type === "entity.too.large") {
      res.status(413).json({ error: "La solicitud es demasiado grande." });
      return;
    }
    if (error instanceof SyntaxError) {
      res.status(400).json({ error: "JSON no válido." });
      return;
    }
    console.error("Request failed:", error.name);
    res.status(503).json({
      error: "No pudimos conectar con la quiniela. Intenta de nuevo.",
    });
  });
  return app;
}
