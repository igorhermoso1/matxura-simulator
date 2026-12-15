# Estudios de viabilidad

## 1. Incidencias reales de la ikastola (solo profesores)

### Situación actual
- Los compañeros envían las incidencias con un Google Form, que solo pueden abrir quienes tienen cuenta de la ikastola. Las respuestas caen en una hoja de cálculo.
- Los dos profesores gestionan las incidencias editando esa hoja directamente.
- Problemas:
  - No hay estados ni prioridades fijos, ni historial de cambios.
  - Dos personas editan la misma hoja a la vez.
  - El compañero no sabe en qué estado está lo suyo.
  - Todo queda separado de la web donde trabajamos.

### Opciones

| | Opción | Cambia algo para los compañeros | Esfuerzo | Valoración |
|---|---|---|---|---|
| A | Mejorar la hoja: columnas con desplegables (estado, prioridad, responsable), filtros y formato condicional | No | Nulo (se hace en Sheets) | Arreglo rápido; sigue fuera de la web y sin historial |
| **B** | **Mantener el Google Form + Apps Script que envía cada respuesta a Supabase + panel «Intzidentziak» en la pestaña de profesor** | **No** | **Medio** | **Recomendada** |
| C | Los compañeros entran en la web con su cuenta Google de la ikastola (login de Google en Supabase limitado al dominio) y usan «📨 Matxura bidali» | Sí: dejan el Form | Alto (configurar OAuth en Google Cloud) | Buena para el futuro. Les permitiría ver el estado de lo suyo |
| D | Que la web lea la hoja directamente | No | Bajo | **Descartada**: habría que publicar la hoja, y los datos de los compañeros quedarían públicos |

### Recomendación: B, en dos fases

**Fase 1 — panel**
1. Los compañeros siguen usando el mismo formulario. Sus respuestas también siguen guardándose en la hoja, que queda como copia de seguridad.
2. Un Apps Script en el formulario (unas 25 líneas, que pegáis vosotros en Extensiones → Apps Script, con un activador «Al enviar el formulario») envía cada respuesta a Supabase.
   - La recibe una función que solo puede insertar.
   - Valida un token secreto que solo está en ese script.
3. Nueva tabla `intzidentziak`, que solo pueden ver y editar los profesores (RLS con `irakaslea_da()`). Los alumnos no la ven.
4. Pestaña «🏫 Intzidentziak» para el profesor:
   - **Lista** con filtros por estado y prioridad, y contadores arriba.
   - **Ficha** de cada incidencia, con estos campos:
     - fecha de recepción;
     - quién la envía (correo verificado por Google);
     - aula o ubicación, equipo, descripción original;
     - estado: Berria, Irekita, Zain (pieza o terceros), Konponduta, Itxita;
     - prioridad: Baxua, Normala, Altua, Larria;
     - responsable (uno de los dos profesores);
     - descripción técnica e informe de la solución.
   - Las fechas de apertura y cierre se ponen solas, con un trigger, como en las esleipenak.
   - Para el histórico, importación única del CSV de la hoja (Archivo → Descargar → CSV).

**Fase 2 — opcional**
- **Convertir en matxura:** crear una matxura de práctica a partir de la incidencia real, sin datos personales, para asignarla a un grupo.
- **Aviso al compañero por correo al cerrar:** lo puede enviar el mismo Apps Script, gratis, desde la cuenta de la ikastola.
- **Opción C**, si algún día se quiere que los compañeros vean el estado de lo suyo.

### Coste y esfuerzo
- 0 €. Supabase en el plan gratuito y Apps Script gratis.
- Por mi parte: una migración SQL (una tabla, una función y un trigger) y unas 150 líneas en `app.js`.
- Por la vuestra: ejecutar la migración y pegar el script en el Form.

### Riesgos
- **Datos personales (RGPD):** nombre y correo de los compañeros. Solo los profesores pueden verlos, y al convertir una incidencia en matxura no se copian.
- **Token filtrado:** cualquiera podría meter incidencias falsas, pero nunca leer ni borrar. Se arregla cambiando el token.
- **Pausa de Supabase:** el plan gratuito pausa el proyecto tras 7 días sin uso (vacaciones). Mientras esté pausado, el script falla, pero la respuesta sigue guardada en la hoja y se recupera con la importación CSV.

### Qué necesito para construirlo
1. Las preguntas exactas del formulario, o la fila de cabecera de la hoja. El formulario exige cuenta de la ikastola y no lo puedo abrir.
2. Que confirméis o cambiéis la lista de estados y prioridades.
3. Si queréis importar el histórico.

## 2. Fondo pixel art de la ikastola: dónde ponerlo

Ahora mismo está en el login (la imagen entera, oscurecida) y en la página principal de cada portal: «Gure matxurak», «Entregak» y, para los clientes, «Matxura bidali». En las principales se funde con el color de la página a partir de la mitad, para que las tablas se lean.

| Sitio | ¿Ponerlo? | Por qué |
|---|---|---|
| Login y página principal | ✅ Hecho | Primera impresión e identidad |
| Mensaje de «sin matxurak» (`hutsik`) | 🟡 Sí, pequeño | Rellena la pantalla vacía con algo amable |
| Banner de la cabecera de página, como tira recortada | 🟡 Alternativa | Si el fondo completo cansa, una franja de 120 px arriba en todas las páginas da identidad sin molestar |
| Matxurak, Entregak y fichas | ❌ | Tablas largas: el fondo resta legibilidad |
| Herramientas (red, PC muntaia) | ❌ | Tienen su propio lienzo; distrae |
| Impresión o PDF | ❌ | Gasta tinta; el CSS de impresión ya pone fondo blanco |

En móviles, `background-attachment: fixed` se ignora en iOS: la imagen se desplaza con la página. Es aceptable.

## 3. «Prevent use of leaked passwords»
Es de pago (plan Pro de Supabase): **descartado**. Lo compensa el cambio obligatorio de contraseña de los profesores en el primer acceso, con un mínimo de 10 caracteres.
