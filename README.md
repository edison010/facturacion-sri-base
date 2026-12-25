<p align="center">
  <img src="./docs/banner.svg" width="100%" alt="Facturación SRI base: motor de comprobantes electrónicos para Ecuador" />
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Node.js-22-339933?style=flat-square&logo=nodedotjs&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/Express-4-000000?style=flat-square&logo=express&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/SRI-Factura_v1.1.0-14B8A6?style=flat-square" alt="Factura v1.1.0" />
  <img src="https://img.shields.io/badge/Firma-XAdES--BES-475569?style=flat-square" alt="XAdES-BES" />
  <img src="https://img.shields.io/badge/Pruebas-node:test-22C55E?style=flat-square" alt="Pruebas" />
</p>

# Facturación electrónica SRI · base pública

Motor para emitir **facturas electrónicas en Ecuador** siguiendo la ficha técnica del SRI: arma el XML, calcula la clave de acceso, lo firma, lo envía a recepción, consulta la autorización y genera el RIDE.

Este repositorio es **la base pública** del motor que usa [LavaCloud](https://github.com/edison010/lavacloud-base). Incluye la clave de acceso, el XML de la factura y la estructura del flujo. La firma con certificado, los datos de emisores y las credenciales están en la versión privada.

## Flujo de emisión

```mermaid
sequenceDiagram
    participant App as Sistema del negocio
    participant M as Motor de facturación
    participant SRI as Web services del SRI
    App->>M: POST /api/v1/facturas (cliente, ítems, pagos)
    M->>M: clave de acceso (49 dígitos, módulo 11)
    M->>M: XML factura v1.1.0
    M->>M: firma XAdES-BES con el certificado .p12
    M->>SRI: RecepcionComprobantes (SOAP)
    SRI-->>M: RECIBIDA
    M->>SRI: AutorizacionComprobantes (SOAP)
    SRI-->>M: AUTORIZADO + fecha
    M-->>App: clave de acceso, estado y RIDE en PDF
```

## Qué incluye esta base

| Pieza | Archivo | Estado |
| :--- | :--- | :--- |
| Clave de acceso con dígito verificador módulo 11 | `src/sri/clave-acceso.js` | ✅ con pruebas |
| XML de factura v1.1.0 (info tributaria, detalles, impuestos, pagos) | `src/xml/factura.js` | ✅ con pruebas |
| Cálculo de impuestos por ítem (IVA 0 % y 15 %) | `src/xml/impuestos.js` | ✅ con pruebas |
| Cliente de web services de recepción y autorización | `src/sri/web-services.js` | 🔧 interfaz y endpoints públicos |
| Firma XAdES-BES | `src/firma/index.js` | 🔒 solo la interfaz |
| API REST | `src/routes/facturas.js` | ✅ genera clave y XML |

## Cómo correrlo

```bash
git clone https://github.com/edison010/facturacion-sri-base.git
cd facturacion-sri-base
cp .env.example .env
npm install
npm test
npm run dev      # API en :3000
```

Ejemplo:

```bash
curl -X POST localhost:3000/api/v1/facturas/preview \
  -H "content-type: application/json" \
  -d @docs/ejemplo-factura.json
```

## Seguridad

Sin certificados `.p12`, contraseñas, RUC reales ni datos de clientes. El ejemplo usa datos ficticios. El certificado y su clave se leen de variables de entorno en la versión privada.

---

<sub>Quito, Ecuador · <a href="https://github.com/edison010">@edison010</a></sub>
