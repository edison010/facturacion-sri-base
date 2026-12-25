import { crearApp } from "./app.js";

const puerto = Number(process.env.PORT ?? 3000);
crearApp().listen(puerto, () => console.log(`Motor de facturación en http://localhost:${puerto}`));
