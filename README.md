# BLACKWATER FALLS 404 — Complete Edition 1.0 GOLD

**La frecuencia de los ausentes** · aventura 3D de investigación y horror retro original · autor de proyecto: I. Roig / 404.

## Jugar

No se necesitan dependencias npm ni servicios externos. Descomprime el ZIP. En Linux, ejecuta `./start-linux.sh` (o `bash start-linux.sh`). En Windows, ejecuta `start-windows.bat` con Python 3 instalado. Abre <http://localhost:8080/>. Alternativa: desde la carpeta del juego, `python3 -m http.server 8080 --bind 127.0.0.1` (Windows: `py -3 -m http.server 8080 --bind 127.0.0.1`). No abrir `index.html` directamente: los módulos ES requieren un servidor HTTP.

- WASD: movimiento / conducción. Q/E o flechas izquierda/derecha: giro; W/S o flechas arriba/abajo: avanzar/retroceder.
- F: interactuar / examinar; I: entrar o salir de edificios; V: entrar/salir del coche; H: luces; M: mapa o plano interior; J: expediente; P: perspectiva; O: inventario; Esc: pausa.
- Mando: stick izquierdo para moverse, derecho para mirar; A confirma, B vuelve, X examina, Y vehículo, R3 perspectiva, RB luz, LB radio, LT/RT gatillos analógicos, cruceta para archivos y mapa, View deducción, Menu pausa. Controles táctiles visibles con puntero grueso. Pendiente de validar con hardware real.
- Sigue el objetivo dorado. El coche se indica en naranja. Interactúa cerca de la entrada de la gasolinera para repostar.
- Guardado local automático y manual; el botón de nueva investigación solicita confirmación si existe una partida. No hay cuentas ni telemetría.

## Publicar en GitHub Pages

Crea un repositorio público vacío `BLACKWATER-FALLS-404` desde <https://github.com/new>. En la carpeta del juego:

```bash
git init -b main
git add .
git commit -m "feat: initial playable Blackwater Falls RC1"
git remote add origin https://github.com/ivan7800/BLACKWATER-FALLS-404.git
git push -u origin main
```

Si el repositorio ya tiene contenido, clónalo y añade los archivos en una rama; revisa diferencias antes de fusionar, sin force push. En Settings > Pages > Build and deployment selecciona GitHub Actions. El workflow Pages ejecuta las pruebas y despliega solo los archivos del juego. Comprueba el resultado de Actions y la URL que publica GitHub. URL de GitHub Pages: `https://ivan7800.github.io/BLACKWATER-FALLS-404/`. La versión RC12 se publicó correctamente; consultar Actions para comprobar cada actualización.

## RC1: alcance real

Motor WebGL 1 original y fallback de proyección 3D Canvas 2D por CPU, escenario exterior de 310 × 310 unidades, 12 edificios/localizaciones, 5 habitantes con movimiento temporal, vehículo, combustible, iluminación, nieve y reloj, minimapa, expediente, cinco evidencias y dos desenlaces del capítulo I. Música ambiental mínima sintetizada, no banda sonora completa. Edificios interactivos desde la puerta; no hay interiores navegables. Los árboles y elementos decorativos no tienen colisión individual. Física arcade y cámara simple. La campaña completa de siete días, 35 habitantes, seis finales, arte premium, accesibilidad ampliada y demás sistemas de la propuesta inicial siguen pendientes.

### Validación

`npm test` (Node 20+), `node --check src/main.js`, `node --check src/render.js`, `node --check sw.js`.

`tests/browser.py` es un smoke test opcional con Python Playwright y Chromium (variable `CHROMIUM` para ruta). Inyecta los mismos módulos en un documento local, con fixtures de posición solo durante las pruebas, sin alterar el juego publicado. No prueba HTTP, PWA ni el guardado real del navegador cuando el origen es opaco; no sustituye una partida física completa. El navegador aislado bloqueó HTTP local y WebGL no estaba disponible; el recorrido UI se ejecutó en Canvas CPU. El motor WebGL, offline PWA, rendimiento GPU, controles móviles y mando quedan pendientes de validación real.

### Procedencia

Implementación original, inspirada en mecánicas generales de aventuras de investigación de finales de los 90. No incluye ROM, binario, gráficos, audio ni textos de Mizzurna Falls. No se ha analizado ni ejecutado el original. REA fue consultado documentalmente; el CLI no estaba disponible y la versión local de Node no cumple su mínimo documentado (22.19 para Node 22). Se usaron pruebas Node y Chromium, no REA.

### Siguientes etapas

RC2: arte, interiores, colisiones y cámara. RC3: agendas y relaciones. RC4: deducción no lineal. RC5: campaña de siete días. RC6+: terror, audio, finales, optimización, accesibilidad y aceptación.

## RC2 — Winter of Silence
- I cerca de una puerta: entrar; I de nuevo o F cerca de la salida: regresar. B en mando; botón I táctil. F conserva las interacciones exteriores de RC1.
- Las doce localizaciones tienen espacios interiores separados, con mobiliario específico, colisiones y mesa de investigación. No son recreaciones arquitectónicas completas: comparten dimensiones y estructura.
- Mejora de detalles de edificios, nieve en los arcenes, materiales, vehículo, personaje y cámara con comprobación de obstáculos.
- Las partidas RC1 conservan su formato; al guardar dentro de un edificio se conserva la posición exterior y al continuar se vuelve a la entrada. El minimapa sigue mostrando el exterior.
- Pendiente: inspección visual real GPU/CPU, prueba manual de todos los interiores, mando físico y rendimiento. No se ha ejecutado REA.

## RC3 — The Town That Forgot
35 habitantes con nombre, ocupación, vínculos y agendas vespertinas. Sus rutas exteriores se calculan sobre una cuadrícula con comprobación de obstáculos; los interiores siguen siendo instancias sin residentes simulados. T o Expediente > Censo permite revisar habitantes, entrevistas, testimonios contradictorios y seguir a un testigo conocido en el mapa. F abre conversaciones; preguntar por la noche registra la coartada y cambia la confianza una sola vez. Señalar una discrepancia reduce la confianza una sola vez. No se penaliza la campaña principal por estas decisiones. A las 23:17 y 23:30 desaparecen dos personajes secundarios y se incorporan incidencias al censo. Esc > Esperar 15 min permite avanzar el reloj; nunca supera las 23:59 del día 1. Las partidas RC1/RC2 se cargan sin perder pistas ni posición. Los testimonios son intencionadamente contradictorios, no evidencias verificadas; la deducción narrativa avanzada corresponde a RC4.

## RC4 — The Missing Truth
La investigación principal deja de ser lineal: motel, diner y comisaría son accesibles en cualquier orden; la fotografía requiere el informe o el recibo. La señal final requiere cuatro pruebas y las deducciones de hora y origen. B abre el tablero (también J > Tablero); selecciona dos pruebas y una hipótesis. Las elecciones incorrectas pueden repetirse sin perder progreso. Cinco archivos secundarios se encuentran en interiores de tienda, iglesia, observatorio, cabaña y casa Voss. Dos deducciones adicionales son opcionales. Se incluyen una ilustración vectorial original de la fotografía y reproducción sintetizada de los tres pulsos (no voces grabadas). El modo guiado está desactivado inicialmente; se puede activar en Ajustes. Los guardados RC1–RC3 se migran, incluyendo los finales ya alcanzados. La campaña sigue siendo el primer día. Las preguntas y confrontaciones son ramas de diálogo preescritas.

## RC5 — Seven Days of Darkness
La historia continúa del 25 al 31 de diciembre. C o J > Diario de campaña muestra los capítulos accesibles, sus tres documentos diarios y decisiones. Tras resolver el primer día, el botón Comenzar día 2 inicia la continuación; cada día requiere sus tres documentos y una elección para avanzar. Las desapariciones de Noel e Isaac persisten. Las 18 nuevas evidencias se encuentran en las localizaciones existentes, en puerta o mesa del interior. Cuatro desenlaces de campaña dependen de elecciones acumuladas. No se han añadido escenarios nuevos ni IA diaria específica; las agendas exteriores se repiten con los desaparecidos excluidos. El reloj sigue limitado a la franja nocturna y cambiar de día requiere una decisión, no la medianoche. Guardados RC1–RC4 compatibles.

## RC6 — Beyond the Frequency
Una anomalía por noche, siete observaciones opcionales, figuras y distorsiones geométricas originales en ambos renderizadores, bruma progresiva, cordura limitada a 15–100 y recuperación en interiores y zonas seguras. X documenta anomalías o abre su archivo; también disponible en el expediente y en mando X. La distorsión del día 6 permite regresar voluntariamente al cruce una vez; nunca bloquea la campaña. Ajustes permite desactivar la viñeta y la oscilación de las figuras. La cordura no causa muerte ni impide recoger pistas. Las apariciones son fenómenos estáticos/ambientales, no enemigos con IA de combate. Persistencia compatible con RC1–RC5.

## RC7 — Ghost Frequencies
Audio original procedural Web Audio: siete motivos musicales, mezcla adaptativa según cordura y proximidad paranormal, viento filtrado, motor, pasos, puertas y pulsos. R o botón RADIO abre KBF-97 (boletín textual y pulsos), KBF-101 (música sintetizada), banda vacía y apagado. Estéreo de interferencia orientado hacia la torre cuando se admite StereoPannerNode. Ajustes independientes de volumen general, música, ambiente, efectos y radio, persistidos fuera de la partida. No requiere archivos de audio, cuentas ni red. No contiene voces grabadas ni pistas comerciales. El navegador debe permitir Web Audio tras interacción; si no está disponible el juego sigue funcionando. La calidad acústica y el balance requieren escucha física.

## RC8 — The Forgotten Secrets
Doce documentos ocultos en interiores y tres investigaciones secundarias. Los documentos aparecen a partir de su día y pueden recuperarse hasta la decisión final. Entra con I, acércate a la mesa y pulsa F; si coincide con una prueba principal, archívala primero y vuelve a pulsar F. Las investigaciones se cierran examinando la mesa del lugar de entrega después de reunir los documentos. U o Expediente > Archivo de los olvidados muestra el progreso. Dos opciones finales alternativas aparecen únicamente al completar sus requisitos narrativos; cuatro finales anteriores siguen disponibles. Las partidas RC1–RC7 no pierden su desenlace. No se requieren secretos para terminar la campaña. 

## RC9 — Definitive Polish
HUD y minimapa actualizados como máximo a 10 Hz durante juego continuo; audio a 20 Hz; fondo de diálogos limitado a 5 FPS; modo CPU limitado a 30 FPS; pasos de simulación acotados de hasta 50 ms y límite de 200 ms ante retrasos. Menos partículas en modos Classic y Rendimiento. Ratón con arrastre para girar a pie, ajustes visuales persistentes, navegación de botones del menú/diálogo mediante mando (cruceta, A, B/Start), recuperación CPU si se pierde WebGL, silencio al ocultar pestaña y salida de vehículo unificada. Mejoras menores de geometría, contraste y distribución de botones; no es una renovación artística completa. Pruebas de lógica y navegador; sin medición comparativa de FPS en GPU física.

## RC10 — Cinematic Edition
Original procedural architectural profiles for all 12 locations, distinct rooflines and observatory dome, facade accents, differentiated floor treatments, room details on existing furniture, character facial/clothing detail, vehicle grille and mirrors, directional lights in WebGL and Canvas, reversed snow on day 3 and refreshed title treatment. Collision footprints and story remain unchanged. Geometry audit tests and existing HTTP campaign checks; no physical GPU benchmark or claim of authored photorealistic textures.

## RC11 — Character Overhaul
Original modular articulated low-poly characters, 35 deterministic resident profiles and separate Daniel/Evelyn designs. Jointed tapered limbs, knees, elbows, boots, layered coats, accessories and facial geometry. Distance-driven gait, acceleration and braking, visual facing independent of camera, interior walking, exterior sprint with Shift or controller stick click, and touch RUN. No external models or rigging dependencies. Save schema unchanged; movement state is transient. Both WebGL and Canvas use the same characters. Visual acceptance on physical hardware remains necessary.

RC11 orientation hotfix: models now face actual movement in every direction, including reverse and sideways travel. Stopping retains the last facing unless the player turns explicitly. Corrected vehicle visual heading as well.

## RC12 — Immersive First Person (integration candidate)
Default first-person camera and P/R3 alternate perspective; horizontal FOV 70–110°, vertical mouse and stick look, explicit Pointer Lock capture button plus drag/touch fallback, optional bob and minimal HUD. Separate camera-space low-poly equipment/cockpit mesh in both renderers, 3D flashlight and adjustable focus. Progressive driving and analog triggers, normalized sticks, controller profiles, remapping, menu focus/scroll, haptics when supported and neutral reconnection gate. B or X near a door enters a room; B exits rooms; X near an anomaly documents it. A interacts with evidence. O or right d-pad equips existing items; RT uses equipment or accelerates when driving. Persistent preferences separate from save schema. No physical hardware certification. Four graphics profiles. Existing campaign unchanged.

## RC13 — Living World
All twelve existing interiors retain their original clue desk and entrance. Each now has a connected, separately themed annex with distinct dimensions, solid furniture, original low-poly objects, ambient inspectable detail, switchable interior lighting, and a live interior map. Press F/A near an object or switch; M/d-pad up opens the interior plan. The new ambient details are optional and do not change story gates or the save schema. WebGL and Canvas use shared room geometry and layout. Materials remain procedural, not photographed textures. Interior lights reset on re-entry. No physical acceptance claimed.

## RC14 — The Living Town
35 residents now have varied evening destinations and departure times across the seven days, occupy selected collision-safe interior slots, and remain discoverable through the census, indoor map and exterior tracking. Stationary activity poses include work with documents/tools, watch, rest, talk and unease. Optional contextual exchanges and memory of interviews use existing social data; no new required clues, save schema changes, or physical hardware claims. Indoor/outdoor transitions occur at scheduled phases; NPCs are non-solid to preserve access. No autonomous voice dialogue or full seated animation in this phase.

## RC15 — Beyond Reality
Seven existing anomalies now have distinct presentation; shadow and borrowed figures relocate only outside the horizontal view cone after a delay, with collision checks. Optional site-triggered incidents have captions and original synthesized cues. Directional anomaly noise uses stereo panning when available. Reduced effects freezes moving apparitions and suppresses incidental sound/haptics, while preserving captions. Session incident state resets on continue/day change. Original anomaly interaction radii, save schema and story gates unchanged. No spoken dialogue, forced teleport or real-time date changes.

## RC16 — The Complete Investigation
Six new evidence-based reconstructions for days 2–7 (identity, circuit, chronology, authenticity, evacuation and final protocol), each with three or four structured checks, reviewable evidence, nonpunitive retry, optional hint and conclusion. New games require them before the daily decision; pre-RC16 saves keep existing progression and may solve them optionally from the campaign journal before choosing. Solutions are validated during save restoration; no forced resets. Six original endings retain their gates, with additional consequence-based epilogue passages and authored chapter scenes. Day 1 retains its existing deduction board. This phase is a structured dossier expansion, not new real-time scripted locations or a measured 8–10 hour campaign.

## RC17 — Ghost Frequencies
Seven existing motifs now use extended harmonic phrases, bass and tension-dependent layers. KBF-101 has four original instrumental pieces with independent tempo and deterministic programming by in-game time. Twelve indoor acoustic profiles, synthesized room hum, convolution reverb (when supported), five footstep surfaces, speed-dependent engine and road noise, and three persistent acoustic presets (cinematic, night, direct). All original Web Audio synthesis, no recordings or copyrighted samples. Boletins remain text and synthesized cues. Offline cache includes the new module. Physical listening acceptance pending.

## RC18 — Cinematic Experience
Original layered title illustration in CSS, optional decorative motion with reduced-motion support, save summary, equipment illustrations and selected-state controls, dossier progress cards, evidence registration codes and icons, connection status board, seven-day timeline, personal journal derived from the actual investigation, enhanced chapter and ending panels, and credits. No changes to campaign gates, save schema, input bindings or rendering engine. Equipment uses vector illustrations, not rotatable 3D models. Transitions are player-controlled narrative panels, not rendered cutscenes. No external assets.

## RC19 — Definitive Polish
Rolling validated previous-save backup, independent manual recovery point, local JSON import/export with explicit restore confirmation and size limit. Existing save key and schema retained. Version-pinned offline assets with normal service-worker activation (close all game tabs to update), restricted CSP, rendering exception fallback, capped low-quality rendering, small-screen controls. No production dependencies or backend. Backups are browser-local unless exported; not encrypted or cloud-synced. Physical hardware and end-to-end cross-browser acceptance remain pending.

Release validation: `npm test` checks the canonical rules including all 64 standard choices in both legacy and required-reconstruction modes. GitHub Actions also runs the full Chromium HTTP scenario and shorter Firefox/WebKit compatibility scenarios. Passing WebKit on Linux is not equivalent to testing Safari on macOS or iOS. See QA-RC19.md for limits.

## Complete Edition 1.0 GOLD
Stable release promotion of the verified RC19 baseline, following the project owner's positive acceptance. No gameplay, narrative, rendering, audio, input or save-format changes. Runtime changes are limited to release identifiers and the service-worker cache namespace. RC19 baseline: 113 unit tests, full Chromium scenario, Firefox/WebKit smoke checks and successful Pages deployment (run 47863178544). The detailed physical-controller, device-specific performance, Safari and complete unassisted campaign checks remain unverified; GOLD does not imply hardware certification. Close all game tabs and reopen after the new deployment to activate the updated service worker.
