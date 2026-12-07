# BeatBase React

Desde esta carpeta: `npm ci` y `npm run dev`. Requiere backend Spring Boot en localhost:8080. Vite utiliza /api como proxy. Desarrollo: localhost:5173. Producción local: `npm run build` y `npm run preview` (localhost:4173).

Para Jasmine/Karma: configurar CHROME_BIN con la ruta de Chrome y ejecutar `npm run test:coverage`. El reporte queda en coverage/html/index.html. Los reportes adjuntos corresponden a los módulos instrumentados por las suites, no a todo el repositorio.

Backend y configuración de MySQL: https://github.com/juice999k/beatbase-backend

Primero iniciar MySQL y Spring Boot siguiendo el README del backend. Después ejecutar este frontend. Ambos repositorios deben clonarse por separado; no hace falta alojar la página para ejecutarla localmente.

Cuentas ficticias de demostración: `admin.beatbase@gmail.com / admin123`, `vendedor.beatbase@gmail.com / vendor123` y `cliente.beatbase@gmail.com / cliente123`. El pago y la credencial musical son simulados. No se realizan cobros ni se envían correos.
