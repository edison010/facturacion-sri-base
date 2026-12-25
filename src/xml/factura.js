import { esc } from "./escape.js";
import { calcularDetalle, totalizar } from "./impuestos.js";

const f2 = (v) => v.toFixed(2);

/** Genera el XML de una factura v1.1.0 (sin firmar). */
export function xmlFactura({ clave, emisor, comprador, items, pagos, fechaEmision, ambiente }) {
  const detalles = items.map((i) => ({ ...i, ...calcularDetalle(i) }));
  const t = totalizar(detalles);
  const [a, m, d] = fechaEmision.split("-");

  return `<?xml version="1.0" encoding="UTF-8"?>
<factura id="comprobante" version="1.1.0">
  <infoTributaria>
    <ambiente>${ambiente}</ambiente>
    <tipoEmision>1</tipoEmision>
    <razonSocial>${esc(emisor.razonSocial)}</razonSocial>
    <ruc>${emisor.ruc}</ruc>
    <claveAcceso>${clave}</claveAcceso>
    <codDoc>01</codDoc>
    <estab>${emisor.estab}</estab>
    <ptoEmi>${emisor.ptoEmi}</ptoEmi>
    <secuencial>${String(emisor.secuencial).padStart(9, "0")}</secuencial>
    <dirMatriz>${esc(emisor.direccion)}</dirMatriz>
  </infoTributaria>
  <infoFactura>
    <fechaEmision>${d}/${m}/${a}</fechaEmision>
    <obligadoContabilidad>NO</obligadoContabilidad>
    <tipoIdentificacionComprador>${comprador.tipoIdentificacion}</tipoIdentificacionComprador>
    <razonSocialComprador>${esc(comprador.razonSocial)}</razonSocialComprador>
    <identificacionComprador>${comprador.identificacion}</identificacionComprador>
    <totalSinImpuestos>${f2(t.sinImpuestos)}</totalSinImpuestos>
    <totalDescuento>${f2(items.reduce((s, i) => s + (i.descuento ?? 0), 0))}</totalDescuento>
    <totalConImpuestos>
${t.impuestos.map((i) => `      <totalImpuesto><codigo>2</codigo><codigoPorcentaje>${i.codigoPorcentaje}</codigoPorcentaje><baseImponible>${f2(i.base)}</baseImponible><valor>${f2(i.valor)}</valor></totalImpuesto>`).join("\n")}
    </totalConImpuestos>
    <propina>0.00</propina>
    <importeTotal>${f2(t.importeTotal)}</importeTotal>
    <moneda>DOLAR</moneda>
    <pagos>
${pagos.map((p) => `      <pago><formaPago>${p.formaPago}</formaPago><total>${f2(p.total)}</total></pago>`).join("\n")}
    </pagos>
  </infoFactura>
  <detalles>
${detalles.map((x) => `    <detalle><codigoPrincipal>${esc(x.codigo)}</codigoPrincipal><descripcion>${esc(x.descripcion)}</descripcion><cantidad>${x.cantidad}</cantidad><precioUnitario>${f2(x.precioUnitario)}</precioUnitario><descuento>${f2(x.descuento ?? 0)}</descuento><precioTotalSinImpuesto>${f2(x.base)}</precioTotalSinImpuesto><impuestos><impuesto><codigo>2</codigo><codigoPorcentaje>${x.codigoPorcentaje}</codigoPorcentaje><tarifa>${x.tarifa}</tarifa><baseImponible>${f2(x.base)}</baseImponible><valor>${f2(x.valorIva)}</valor></impuesto></impuestos></detalle>`).join("\n")}
  </detalles>
</factura>`;
}
