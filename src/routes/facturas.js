import { randomInt } from "node:crypto";
import { Router } from "express";
import { claveAcceso } from "../sri/clave-acceso.js";
import { xmlFactura } from "../xml/factura.js";

export const facturas = Router();

/** Genera la clave de acceso y el XML sin firmar, para revisar antes de emitir. */
facturas.post("/preview", (req, res) => {
  const { emisor, comprador, items, pagos, fechaEmision } = req.body ?? {};
  if (!emisor || !comprador || !items?.length || !pagos?.length) {
    return res.status(422).json({ error: "Faltan emisor, comprador, ítems o pagos" });
  }
  const ambiente = Number(process.env.SRI_AMBIENTE ?? 1);
  const fecha = fechaEmision ?? new Date().toISOString().slice(0, 10);
  const clave = claveAcceso({
    fecha, ruc: emisor.ruc, ambiente, estab: emisor.estab, ptoEmi: emisor.ptoEmi,
    secuencial: emisor.secuencial, codigoNumerico: randomInt(0, 1e8),
  });
  res.json({ clave, xml: xmlFactura({ clave, emisor, comprador, items, pagos, fechaEmision: fecha, ambiente }) });
});
