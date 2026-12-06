# QA — 1.0.0-rc.1

- Node 22.16.0: 10/10 pruebas unitarias, 0 fallos.
- `node --check`: main, render, service worker correctos.
- Chromium headless, documento con módulos inyectados: modo Canvas CPU, menú, HUD, movimiento con teclado, mapa, expediente, entrada/salida de coche, cinco interacciones de evidencia, final de transmisión. Sin excepciones de página durante el recorrido. Se usaron fixtures de posición para las evidencias; no fue una partida completa recorrida a pie/coche.
- El segundo final se verifica en la lógica de persistencia, no mediante recorrido UI completo.
- Capturas reales en el modo CPU. El render por orden de profundidad puede presentar solapamientos de polígonos y menor rendimiento; arte de prototipo.
- HTTP localhost bloqueado por política de Chromium; WebGL no disponible. No se verificaron los módulos servidos por HTTP, service worker, instalación PWA, persistencia real, GPU física, mando y dispositivos táctiles.
- REA CLI ausente; se consultó su documentación, no se ejecutó ni se analizó el binario original. No se utilizaron recursos del juego original.
- GitHub: consulta a `ivan7800/BLACKWATER-FALLS-404` devolvió 404. La herramienta conectada no ofrece creación de repositorios. No hay commit remoto ni publicación verificada.
