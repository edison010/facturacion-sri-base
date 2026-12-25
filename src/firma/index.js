/**
 * Interfaz de la firma XAdES-BES. La implementación real lee el certificado .p12
 * desde FIRMA_P12_PATH / FIRMA_P12_CLAVE y vive en la versión privada.
 */
export async function firmarXml(_xml) {
  throw new Error("La firma XAdES-BES no está incluida en la base pública");
}
