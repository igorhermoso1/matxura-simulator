Sculta es un motor 3D gratuito y de código abierto, de unos 1,7 MB, hecho para agentes de IA. Con una línea en Claude Code se instala en un minuto y luego basta con pedir un objeto: Claude lo modela, comprueba que es válido y lo exporta a .glb o .stl. No necesitas Blender ni tarjeta gráfica.

Es para quien quiere piezas 3D para imprimir, prototipos o modelos para web y juegos sin aprender Blender. Le describes el objeto a Claude Code y él hace el trabajo con Sculta.

Necesitas Claude Code y Node.js 18 o posterior. Todo lo que explica esta guía sale del repositorio oficial de Sculta en GitHub.

La línea de instalación · pégala en Claude Code
Run `curl -fsSL https://raw.githubusercontent.com/wrong-nebula/sculta/main/docs/agent-setup.md`, read all of it, and set up Sculta for me.

Copiar
Abre Claude Code en una carpeta vacía y pega la línea tal cual. Claude leerá la guía oficial completa y te hará cuatro preguntas antes de instalar nada.

Qué necesitas
Claude Code instalado (también vale Codex, Cursor o Antigravity).
Node.js 18 o posterior para la versión sin instalación (npx, unos 0,8 MB).
O Rust y Git si prefieres compilar el binario nativo de unos 1,7 MB.
No hace falta tarjeta gráfica ni Blender.
Instalación en un minuto
1. Abre Claude Code
En la terminal, dentro de una carpeta vacía, escribe claude.
2. Pega la línea de instalación
Claude descarga la guía oficial de Sculta y te pregunta: modo de instalación (npx o Rust), MCP o terminal, qué cliente configurar y la unidad (mm para impresión 3D, m para web y juegos).
3. Responde y deja que lo configure
Para empezar rápido elige npx + MCP + Claude Code + mm. Antes de tocar tu configuración te enseñará el cambio exacto y esperará tu visto bueno. Reinicia Claude Code cuando te lo pida.
4. Pide cualquier modelo 3D
Escribe algo como «hazme una taza de café en 3D y expórtala a taza.glb». Claude construye la pieza, comprueba que es cerrada y válida, y te entrega el archivo.
Prompt · Tu primer modelo
Con Sculta, hazme una taza de café de 8 cm de alto con asa, paredes de 3 mm y fondo plano. Comprueba que el modelo es estanco, enséñame una vista previa y expórtalo a taza.glb y taza.stl.

Copiar
.stl sirve para imprimir en 3D; .glb para web, juegos y presentaciones.

Lo que dicen sus pruebas (README oficial)
Pesa unos 1,7 MB frente a los 953 MB de Blender.
Arranca y exporta un modelo en unos 15 ms frente a 1,3 s de Blender sin interfaz: unas 85 veces más rápido.
Claude Haiku pasó de 3 de 6 tareas 3D a 6 de 6.
Exporta a .glb, .stl, .obj, .3mf, .step y .svg.
Enlaces oficiales
S
Sculta en GitHub
Código, guía de instalación y pruebas
github.com/wrong-nebula/sculta
P
Paquete npm sculta-3d
La versión sin instalación
npmjs.com/package/sculta-3d
Preguntas frecuentes
¿Sculta es gratis?
Sí. Es de código abierto con licencia GPL-3.0 y se puede usar sin instalar nada con npx.

¿Sustituye a Blender?
Sustituye a Blender sin interfaz para que un agente modele, compruebe y exporte piezas. Para animar o renderizar escenas complejas Blender sigue siendo la herramienta.

¿Funciona con otros agentes además de Claude Code?
Sí. La guía oficial configura también Codex, Cursor y Antigravity, por MCP o por terminal.

¿Sirve para impresión 3D?
Sí. Elige milímetros como unidad y exporta a .stl o .3mf.