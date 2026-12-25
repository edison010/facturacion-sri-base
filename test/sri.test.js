import { test } from "node:test";
import assert from "node:assert/strict";
import { claveAcceso, modulo11 } from "../src/sri/clave-acceso.js";
import { calcularDetalle, totalizar } from "../src/xml/impuestos.js";
import { xmlFactura } from "../src/xml/factura.js";

test("módulo 11 aplica los casos 10 y 11", () => {
  assert.equal(modulo11("0"), 0);
  assert.equal(modulo11("41261533"), 6);
});

test("la clave de acceso tiene 49 dígitos y un verificador válido", () => {
  const clave = claveAcceso({ fecha: "2026-12-01", ruc: "1790000000001", ambiente: 1, estab: 1, ptoEmi: 1, secuencial: 1, codigoNumerico: 12345678 });
  assert.match(clave, /^\d{49}$/);
  assert.equal(clave.slice(0, 8), "01122026");
  assert.equal(Number(clave[48]), modulo11(clave.slice(0, 48)));
});

test("rechaza un RUC incompleto", () => {
  assert.throws(() => claveAcceso({ fecha: "2026-12-01", ruc: "123", ambiente: 1, estab: 1, ptoEmi: 1, secuencial: 1, codigoNumerico: 1 }));
});

test("totaliza IVA 15 % y 0 % por separado", () => {
  const t = totalizar([calcularDetalle({ cantidad: 2, precioUnitario: 10 }), calcularDetalle({ cantidad: 1, precioUnitario: 5, iva: 0 })]);
  assert.equal(t.sinImpuestos, 25);
  assert.equal(t.importeTotal, 28);
  assert.equal(t.impuestos.length, 2);
});

test("el XML escapa texto y lleva la clave", () => {
  const xml = xmlFactura({
    clave: "1".repeat(49), ambiente: 1, fechaEmision: "2026-12-01",
    emisor: { razonSocial: "A & B", ruc: "1790000000001", estab: "001", ptoEmi: "001", secuencial: 7, direccion: "Quito" },
    comprador: { tipoIdentificacion: "07", razonSocial: "CONSUMIDOR FINAL", identificacion: "9999999999999" },
    items: [{ codigo: "X", descripcion: "Servicio <básico>", cantidad: 1, precioUnitario: 10 }],
    pagos: [{ formaPago: "01", total: 11.5 }],
  });
  assert.match(xml, /A &amp; B/);
  assert.match(xml, /Servicio &lt;básico&gt;/);
  assert.match(xml, /<secuencial>000000007<\/secuencial>/);
  assert.match(xml, /<importeTotal>11.50<\/importeTotal>/);
});
