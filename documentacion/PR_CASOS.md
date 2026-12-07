# PR-01–PR-04 · protocolos académicos para ejecutar

**No son pull requests de GitHub.** Cada identificador corresponde a un caso de prueba de la maqueta. Esta tabla describe pasos y resultados esperados, **no** resultados observados por el equipo. Para cada ejecución independiente, reiniciar la demostración o preparar los datos por interfaz; anotar fecha, ejecutor, resultado observado, versión, enlace y captura en el registro privado del equipo. Estados permitidos: `Cumple`, `No cumple`, `No ejecutado`, `No aplica al entregable autorizado`.

| Caso | Preparación y acción | Esperado |
|---|---|---|
| PR-01.a | Reiniciar; registrar Ana Pérez / SOC-004 | Confirmación con nombre, ID y botón a fechas |
| PR-01.b | Reiniciar; Ana Pérez e ID vacío; registrar | «Identificador obligatorio» junto al ID, nombre conservado, sin confirmación |
| PR-01.c | Reiniciar; intentar SOC-001 con otro nombre | Rechazo simulado; ficha inicial sin cambios |
| PR-02.a | Crear SOC-004; asociar 01/12/2026–31/12/2026 | Fechas y confirmación, acceso a consulta |
| PR-02.b | Crear SOC-004; asociar 31/12/2026–01/12/2026 | Error textual, conservar fechas, sin confirmación |
| PR-03.a | Reiniciar; registrar SOC-004 y asociar 01/12/2026–31/12/2026; fecha simulada de consulta 15/12/2026 | Ficha y estado Vigente |
| PR-03.b | Reiniciar; registrar SOC-004 y asociar 01/12/2026–31/12/2026; fecha simulada de consulta 30/11/2026 | Pendiente |
| PR-03.c | Reiniciar; registrar SOC-004 y asociar 01/12/2026–31/12/2026; fecha simulada de consulta 01/01/2027 | Vencida |
| PR-03.d | Reiniciar; registrar SOC-004 y asociar 01/12/2026–31/12/2026; fecha simulada de consulta 15/12/2026; consultar SOC-004 y luego SOC-999 sin recarga | No encontrado; sin ficha anterior |
| PR-04.a | Ana Pérez, ID vacío; corregir SOC-004 | Error «Identificador obligatorio» vinculado al campo; registro tras corrección |

**PR-03.e** (`01/12/2026` y `31/12/2026` inclusivos) es una comprobación técnica adicional, no un undécimo caso académico.

Los controles de unicidad persistida, validación de servidor y cálculo productivo **no aplican al entregable autorizado**; los mensajes visuales sí aplican y no se excluyen. Las capturas automáticas o ejecuciones del agente no rellenan el registro académico ni deciden ACT-01.
