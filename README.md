# FitClub Manager · maqueta académica v1.0

Tres vistas navegables para recepción: registrar socio, asociar fechas de membresía y consultar estado. **Todos los datos son ficticios.** Esta versión demuestra interfaz y reglas en memoria; no es un servicio comercial ni acredita pruebas o aceptación académicas del equipo.

[**Abrir la maqueta**](https://rainierypeniajrg.github.io/fitclub-manager/#/socios/nuevo) · [Plan técnico](documentacion/PLAN_IMPLEMENTACION.md) · [Casos PR-01–PR-04](documentacion/PR_CASOS.md)

## Uso

1. Abrir el enlace; escribir `Ana Pérez` y `SOC-004`; pulsar «Registrar socio». `SOC-001` es un socio de ejemplo ya existente.
2. Asociar `01/12/2026` a `31/12/2026`; la interfaz mostrará una confirmación.
3. Consultar `SOC-004` con fecha simulada `15/12/2026`: «Vigente». Cambiar a `30/11/2026`: «Pendiente»; a `01/01/2027`: «Vencida». Buscar `SOC-999` muestra «No se encontró un socio con ese identificador».
4. «Reiniciar demostración» restablece los datos ficticios iniciales. Recargar también reinicia el estado de memoria. No introducir datos personales reales.

## Desarrollo y verificación técnica

Requiere Python 3, Node.js/npm y, para los tests de navegador, Chromium de Playwright:

```sh
npm ci
npx playwright install chromium
npm test
npm run build
PLAYWRIGHT_SITE=dist npm run test:e2e
cd dist && python3 -m http.server 4173 --bind 127.0.0.1
```

Abrir `http://127.0.0.1:4173/#/socios/nuevo`. La web no necesita npm ni conexión externa para ejecutarse, solo un servidor HTTP estático. El sitio publicado en GitHub Pages usa `docs/`, copia de los seis archivos de `dist/`; `node --test tests/publication.test.js` verifica su equivalencia. La ejecución automatizada es **técnica del agente**, nunca sustituye fichas de PR-01–PR-04 ejecutadas por el equipo.

## Alcance

HTML5, CSS y JS ES modules, tres pantallas y estado por pestaña. Sin backend, almacenamiento persistente, acceso autenticado, cobros, integración o datos reales. La regla de estado usa un calendario de demostración, no un cálculo productivo. El error de ID duplicado solo se representa en memoria. El enlace público no protege datos introducidos en el navegador: utilizar únicamente los ejemplos ficticios. La decisión académica ACT-01 corresponde al equipo.

**Nota de autoría:** el código y las pruebas técnicas de esta maqueta se prepararon con asistencia de un agente; los aportes individuales y la revisión humana del equipo se documentan por separado. No se concede licencia de reutilización mediante este repositorio.
