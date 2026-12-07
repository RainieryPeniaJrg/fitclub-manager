# Plan de implementación · MVP-01

**Estado:** maqueta v1.0 implementada y disponible en `docs/`. Este documento explica la construcción y reproducción técnica; no afirma validación humana o de negocio.

## Arquitectura y alcance

- SPA estática de tres rutas hash: `#/socios/nuevo`, `#/membresias/asociar`, `#/socios/consultar`.
- `index.html` + `assets/styles.css` ofrecen estructura, accesibilidad y estilo; `src/app.js` conecta formularios y navegación; `src/views.js` muestra pantallas, errores y mensajes; `src/rules.js` contiene reglas puras y validadores; `src/state.js` mantiene datos ficticios de sesión.
- Las rutas, imágenes y módulos son relativos: la misma web funciona bajo el subdirectorio de Pages. `scripts/build.js` copia seis archivos exactos a `dist/` y `docs/` contiene esos bytes para publicación. Tests con `node:test` y Playwright solo para desarrollo.
- No hay API, base de datos, login, almacenamiento de navegador ni llamadas de negocio. Los datos desaparecen al recargar.

## Recorrido esperado

1. Registro válido `Ana Pérez`/`SOC-004`; campos faltantes y `SOC-001` duplicado muestran alternativas.
2. Asociación de `01/12/2026` a `31/12/2026`; rango invertido muestra error conservando los valores.
3. Consulta con fecha editable: `15/12/2026` Vigente, `30/11/2026` Pendiente, `01/01/2027` Vencida. `SOC-999` oculta la ficha anterior y muestra no encontrado. Límites 01/12 y 31/12 son inclusivos.
4. El reinicio confirmado devuelve fixture y fecha inicial. Pantallas responsive y controles etiquetados se recorren con teclado.

## Gates

`npm ci && npm test && npm run build && PLAYWRIGHT_SITE=dist npm run test:e2e`. Comparar `docs/` byte a byte con `dist/`. Verificar la URL Pages en sesión sin iniciar sesión, las tres vistas, ausencia de errores de consola y los seis recursos 200. Conservar registro de fallos reales; no afirmar que una prueba automática es la ficha firmada del equipo.

## Límites de aceptación

RF-01, RF-02 y RF-03 representan solo el recorrido visual. RC-01 es el mensaje de ID obligatorio. PR-01–PR-04 deben ejecutarse y registrarse por el equipo antes de atribuirles resultado académico. La autorización del incremento es **maqueta navegable sin persistencia real**; unicidad en base de datos, validación servidor y estado productivo quedan fuera. ACT-01 permanece una decisión humana.
