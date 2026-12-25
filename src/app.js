import express from "express";
import { facturas } from "./routes/facturas.js";

export function crearApp() {
  const app = express();
  app.use(express.json({ limit: "200kb" }));
  app.get("/salud", (_req, res) => res.json({ estado: "ok" }));
  app.use("/api/v1/facturas", facturas);
  app.use((err, _req, res, _next) => res.status(400).json({ error: err.message }));
  return app;
}
