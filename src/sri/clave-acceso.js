/**
 * Clave de acceso de 49 dígitos según la ficha técnica del SRI.
 * fecha(8) + tipo(2) + RUC(13) + ambiente(1) + serie(6) + secuencial(9) + código(8) + emisión(1) + verificador(1)
 */
export const TIPOS = { factura: "01", notaCredito: "04", notaDebito: "05", guiaRemision: "06", retencion: "07" };

export function modulo11(digitos) {
  let factor = 2;
  let suma = 0;
  for (let i = digitos.length - 1; i >= 0; i--) {
    suma += Number(digitos[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const r = 11 - (suma % 11);
  return r === 11 ? 0 : r === 10 ? 1 : r;
}

const pad = (v, n) => String(v).padStart(n, "0");

export function claveAcceso({ fecha, tipo = TIPOS.factura, ruc, ambiente, estab, ptoEmi, secuencial, codigoNumerico, tipoEmision = 1 }) {
  if (!/^\d{13}$/.test(ruc)) throw new Error("El RUC debe tener 13 dígitos");
  if (![1, 2].includes(Number(ambiente))) throw new Error("Ambiente debe ser 1 (pruebas) o 2 (producción)");
  const [a, m, d] = fecha.split("-");
  const base =
    `${d}${m}${a}${tipo}${ruc}${ambiente}${pad(estab, 3)}${pad(ptoEmi, 3)}` +
    `${pad(secuencial, 9)}${pad(codigoNumerico, 8)}${tipoEmision}`;
  if (!/^\d{48}$/.test(base)) throw new Error("Datos inválidos para la clave de acceso");
  return base + modulo11(base);
}
