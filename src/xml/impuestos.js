/** Códigos de porcentaje de IVA de la ficha técnica (tabla 17). */
export const IVA = { 0: { codigo: "0", tarifa: 0 }, 15: { codigo: "4", tarifa: 15 } };

const r2 = (v) => Math.round((v + Number.EPSILON) * 100) / 100;

export function calcularDetalle({ cantidad, precioUnitario, descuento = 0, iva = 15 }) {
  const tabla = IVA[iva];
  if (!tabla) throw new Error(`Tarifa de IVA no soportada: ${iva}`);
  const base = r2(cantidad * precioUnitario - descuento);
  return { base, codigoPorcentaje: tabla.codigo, tarifa: tabla.tarifa, valorIva: r2((base * tabla.tarifa) / 100) };
}

export function totalizar(detalles) {
  const porCodigo = new Map();
  for (const d of detalles) {
    const acc = porCodigo.get(d.codigoPorcentaje) ?? { codigoPorcentaje: d.codigoPorcentaje, base: 0, valor: 0 };
    acc.base = r2(acc.base + d.base);
    acc.valor = r2(acc.valor + d.valorIva);
    porCodigo.set(d.codigoPorcentaje, acc);
  }
  const impuestos = [...porCodigo.values()];
  const sinImpuestos = r2(detalles.reduce((s, d) => s + d.base, 0));
  const iva = r2(impuestos.reduce((s, i) => s + i.valor, 0));
  return { impuestos, sinImpuestos, importeTotal: r2(sinImpuestos + iva) };
}
