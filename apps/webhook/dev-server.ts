// Local runner for the webhook. In production the handler runs as a Vercel function;
// this wraps the same handler in Express so the whole flow can be tested on one machine.
import { existsSync } from "fs";
// Local overrides (gitignored), e.g. a DATABASE_URL for a local Postgres.
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

import express from "express";
import handler from "./api/webhook/payment";

const app = express();
app.use(express.json());
app.post("/api/webhook/payment", (req, res) => handler(req as any, res as any));
app.get("/api/health", (_req, res) => res.json({ ok: true }));

const port = Number(process.env.PORT ?? 3005);
app.listen(port, () => console.log(`Webhook listening on http://localhost:${port}/api/webhook/payment`));
