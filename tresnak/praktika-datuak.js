// Datuak: IGORHARDWARE (Igor Hermoso, github.com/igorhermoso1/IGORHARDWARE), ES modulu gisa.
/* ============================================
   RESOLUTORIO DE INCIDENCIAS
   Cada incidencia es una secuencia de pasos.
   En cada paso se ofrecen 2-4 acciones.
   Una es la correcta (suma puntos),
   otras son aceptables o erróneas.
   ============================================ */

const INCIDENCES = [

  /* ============== INCIDENCIA 1: NO ENCIENDE ============== */
  {
    id: 'inc-no-enciende',
    icon: '🔌',
    title: 'PC que no enciende',
    difficulty: 'basic',
    rewardBase: 50,
    customer: '👨 Roberto',
    presentation: 'Mi PC ayer iba perfecto. Hoy lo enciendo y nada. Ningún ruido, ningún LED. Lo enchufo y al darle al botón... muerto. Ayúdame.',
    steps: [
      {
        situation: '🤔 Estás frente al PC. Pulsas el botón de encendido: nada. Ni ventiladores, ni LEDs. ¿Por dónde empezarías?',
        options: [
          { text: 'Abrir directamente la caja y mirar la placa base', verdict: 'wrong', feedback: 'Saltarte la inspección externa es perder tiempo y puede ser peligroso. Antes hay que descartar lo simple.' },
          { text: 'Verificar que el cable de alimentación esté bien conectado y el interruptor trasero de la PSU en ON', verdict: 'correct', feedback: '✅ Correcto. Siempre se empieza por lo más simple: cable de pared, interruptor de la fuente y regleta. El 30% de las "averías" son cables sueltos.' },
          { text: 'Cambiar la fuente de alimentación directamente', verdict: 'wrong', feedback: 'Sustituir piezas sin diagnosticar es lo peor que puedes hacer. Pierdes tiempo y dinero.' },
          { text: 'Reformatear el disco duro', verdict: 'wrong', feedback: '😅 Si no enciende, el disco es lo de menos. Imposible formatear algo apagado.' }
        ]
      },
      {
        situation: '✓ El cable está bien y el interruptor en ON. Sigue muerto. ¿Siguiente paso?',
        options: [
          { text: 'Probar otra toma de corriente y otro cable de alimentación', verdict: 'correct', feedback: '✅ Bien pensado. Una toma con falsa fase o un cable IEC C13 roto puede dar este síntoma. Toma 30 segundos descartarlo.' },
          { text: 'Cambiar la placa base inmediatamente', verdict: 'wrong', feedback: 'No descartamos primero alimentación. Es prematuro.' },
          { text: 'Conectar el PC a un monitor diferente', verdict: 'wrong', feedback: 'No enciende: ningún monitor te va a mostrar nada.' }
        ]
      },
      {
        situation: '✓ Con otro cable y otra toma, sigue sin dar señal. Abres el lateral. ¿Qué miras primero?',
        options: [
          { text: 'Verificar que el conector ATX 24-pin y el EPS 8-pin estén bien insertados', verdict: 'correct', feedback: '✅ Perfecto. El EPS 8-pin (alimentación CPU) es el OLVIDADO más común. Sin él, el PC no arranca aunque la placa parpadee.' },
          { text: 'Quitar la RAM y mirarla con lupa', verdict: 'wrong', feedback: 'No tiene sentido en este punto. Sin alimentación, la RAM da igual.' },
          { text: 'Quitar la GPU primero', verdict: 'wrong', feedback: 'No es prioritario. Primero alimentación, después componentes.' }
        ]
      },
      {
        situation: '✓ Cables ATX y EPS bien. ¿Cómo verificas si la FUENTE realmente funciona?',
        options: [
          { text: 'Hacer el "paperclip test": cortocircuitar el pin verde con un negro del ATX 24-pin', verdict: 'correct', feedback: '✅ Genial. Si los ventiladores de la fuente arrancan al cortocircuitar verde-negro, la PSU enciende. Si no, está muerta.' },
          { text: 'Conectar la fuente a un secador para probar la potencia', verdict: 'wrong', feedback: '😱 NO. Eso quemaría el secador, la fuente o tu mano.' },
          { text: 'Medir el voltaje de la pared con un multímetro', verdict: 'wrong', feedback: 'Ya descartamos pared antes. Ahora toca la fuente.' }
        ]
      },
      {
        situation: '✓ La fuente SÍ arranca con el paperclip. El problema no es la PSU. ¿Qué pruebas ahora?',
        options: [
          { text: 'Probar Clear CMOS: quitar la pila CR2032 unos 60 segundos', verdict: 'correct', feedback: '✅ Buena. Una BIOS corrupta o configuración mala puede impedir arranque. Clear CMOS devuelve a valores de fábrica.' },
          { text: 'Llamar al cliente y decir que es la placa, hay que cambiarla', verdict: 'wrong', feedback: 'No hay diagnóstico aún. Solo decir "la placa" sin pruebas es chapuza.' },
          { text: 'Aplicar pasta térmica nueva', verdict: 'wrong', feedback: 'No tiene sentido aún. Y la pasta no se cambia por capricho.' }
        ]
      },
      {
        situation: '✓ Clear CMOS hecho. Reconectas todo. Al pulsar Power... ¡Bingo! Arranca normalmente. ¿Qué le dirías al cliente?',
        options: [
          { text: '"Era la BIOS, le he hecho un Clear CMOS. Mire que las configuraciones de XMP/overclock estén bien si configuró algo recientemente."', verdict: 'correct', feedback: '✅ Excelente diagnóstico. Comunicas el problema y explicas cómo evitar que se repita.' },
          { text: '"Esto es magia, no me pregunte."', verdict: 'wrong', feedback: 'Un técnico no es brujo. Hay que comunicar.' },
          { text: '"Le he cambiado la placa base." (sin haberla cambiado)', verdict: 'wrong', feedback: 'NUNCA mientas al cliente. Es ilegal y rompe la confianza.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 2: BSOD ============== */
  {
    id: 'inc-bsod',
    icon: '💀',
    title: 'Pantallazos azules aleatorios',
    difficulty: 'medium',
    rewardBase: 70,
    customer: '👩 Marta',
    presentation: 'Mi PC va bien, pero CADA POCO me sale el pantallazo azul. A veces juego una hora y se cuelga. A veces solo navegando. Esto pasa desde hace 3 semanas. ¿Qué hago?',
    steps: [
      {
        situation: '¿Qué pides al cliente para empezar el diagnóstico?',
        options: [
          { text: 'El código del BSOD que aparece en pantalla (ej. MEMORY_MANAGEMENT)', verdict: 'correct', feedback: '✅ Imprescindible. Cada código apunta a un origen probable: RAM, drivers, kernel, disco...' },
          { text: 'Una foto del techo de su casa', verdict: 'wrong', feedback: 'Igor está orgulloso de tu creatividad pero esto no.' },
          { text: 'Que reinstale Windows ya', verdict: 'wrong', feedback: 'Formato directo sin diagnóstico = chapuza. Y a veces no soluciona nada si es hardware.' },
          { text: 'Que apague el PC y no lo use más', verdict: 'wrong', feedback: 'Resolutorio significa resolver, no esconder.' }
        ]
      },
      {
        situation: 'Marta dice: "Pone MEMORY_MANAGEMENT". ¿Qué herramienta usarías para confirmar fallo de RAM?',
        options: [
          { text: 'Memtest86+ desde USB durante mínimo 1 pasada completa', verdict: 'correct', feedback: '✅ El test de RAM definitivo. Funciona sin SO, fuera de Windows. Detecta el 99% de errores de memoria.' },
          { text: 'Comprobador de memoria de Windows (mdsched.exe)', verdict: 'acceptable', feedback: '👍 Aceptable. Es menos riguroso que Memtest86+ pero hace una primera comprobación rápida sin USB.' },
          { text: 'CrystalDiskInfo', verdict: 'wrong', feedback: 'CrystalDiskInfo es para SSDs/HDDs, no RAM.' },
          { text: 'Ejecutar Furmark', verdict: 'wrong', feedback: 'Furmark prueba la GPU. Aquí queremos RAM.' }
        ]
      },
      {
        situation: 'Memtest86+ detecta MUCHOS errores en una de las dos barritas de RAM. ¿Cuál es el siguiente paso?',
        options: [
          { text: 'Identificar qué módulo falla: probar cada uno por separado en el slot A2', verdict: 'correct', feedback: '✅ Procedimiento correcto. Confirmas qué módulo (de 2) tiene el problema antes de pedir RMA o sustituirlo.' },
          { text: 'Reinstalar Windows', verdict: 'wrong', feedback: 'No arregla RAM defectuosa.' },
          { text: 'Cambiar pasta térmica', verdict: 'wrong', feedback: 'No relacionado.' },
          { text: 'Subir voltaje de RAM a 1.5V', verdict: 'wrong', feedback: 'Eso puede dañar más. Y no soluciona un módulo defectuoso.' }
        ]
      },
      {
        situation: 'Confirmado: una barra de RAM está defectuosa. ¿Qué le ofreces al cliente?',
        options: [
          { text: 'RMA / cambio de la barra defectuosa con la marca (suele tener garantía de por vida)', verdict: 'correct', feedback: '✅ Casi todas las RAM gaming (Corsair, Kingston, G.Skill, Crucial) tienen garantía de 10 años o vitalicia. El cambio es gratis.' },
          { text: 'Quitar la barra y dejarlo con 16GB en lugar de 32GB', verdict: 'acceptable', feedback: '👍 Solución provisional si tiene urgencia. Pero pierde dual channel y RAM. Mejor RMA.' },
          { text: 'Comprar un kit nuevo de DDR5 sin más', verdict: 'wrong', feedback: 'Carísimo y sin necesidad si hay garantía vigente.' },
          { text: 'Echar la culpa al windows update', verdict: 'wrong', feedback: 'No.' }
        ]
      },
      {
        situation: '¿Qué le dejas dicho al cliente para PREVENIR fallos similares?',
        options: [
          { text: 'Que envíe el módulo a garantía, mantenga Windows actualizado y haga backups regulares', verdict: 'correct', feedback: '✅ Buen cierre. El backup es la red de seguridad ante CUALQUIER fallo futuro de hardware.' },
          { text: 'Que no use nunca más el PC para jugar', verdict: 'wrong', feedback: 'Innecesario. La RAM falla por ser defectuosa, no por jugar.' },
          { text: 'Que apague el PC cada hora durante 10 minutos', verdict: 'wrong', feedback: 'Mito sin base. Los PCs modernos no necesitan eso.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 3: SE CALIENTA ============== */
  {
    id: 'inc-calienta',
    icon: '🌡',
    title: 'PC se cuelga y se apaga por temperatura',
    difficulty: 'medium',
    rewardBase: 65,
    customer: '👨‍🦰 Manolo',
    presentation: 'Estoy jugando y al rato el PC se reinicia solo. Lo enciendo y a los pocos minutos se vuelve a apagar de golpe. No hay BSOD. ¿Qué le pasa?',
    steps: [
      {
        situation: 'Apagado abrupto sin BSOD durante carga. ¿Cuál es la PRIMERA hipótesis?',
        options: [
          { text: 'Sobrecalentamiento → corte térmico de protección', verdict: 'correct', feedback: '✅ El apagado SIN BSOD bajo carga es señal clásica de protección térmica de CPU o GPU. La máquina se apaga para no quemarse.' },
          { text: 'Virus', verdict: 'wrong', feedback: 'Un virus daría síntomas distintos: lentitud, popups, no apagado abrupto.' },
          { text: 'Disco duro lleno', verdict: 'wrong', feedback: 'Eso da lentitud, no apagados.' },
          { text: 'Problema de drivers de gráfica', verdict: 'acceptable', feedback: '👍 Posible pero menos probable. Suele dar BSOD o pantalla negra con recovery, no apagado total.' }
        ]
      },
      {
        situation: '¿Qué herramienta usarías para monitorizar temperaturas en tiempo real durante la carga?',
        options: [
          { text: 'HWInfo64 (Sensors-only mode)', verdict: 'correct', feedback: '✅ Es la herramienta más completa: lee todos los sensores, te muestra max/min/avg.' },
          { text: 'CPU-Z', verdict: 'acceptable', feedback: '👍 Muestra info de CPU pero no es la mejor para temperaturas en tiempo real.' },
          { text: 'CCleaner', verdict: 'wrong', feedback: 'CCleaner limpia archivos, no mide temperaturas.' },
          { text: 'Visor de eventos de Windows', verdict: 'wrong', feedback: 'No da temperaturas.' }
        ]
      },
      {
        situation: 'HWInfo muestra: CPU 98°C en idle (sin hacer nada). ¿Qué significa?',
        options: [
          { text: 'Problema GRAVE de refrigeración: disipador mal montado, pasta térmica seca, o ventilador parado', verdict: 'correct', feedback: '✅ Una CPU en idle no debería pasar de 40-50°C. 98°C en idle = el disipador no está haciendo NADA su trabajo.' },
          { text: 'Es normal en verano', verdict: 'wrong', feedback: 'No. Nunca es normal pasar de 90°C en idle.' },
          { text: 'La CPU está envejeciendo', verdict: 'wrong', feedback: 'Las CPUs no "envejecen" así. Esto es problema mecánico.' }
        ]
      },
      {
        situation: 'Abres la caja para inspeccionar. ¿Qué revisas primero?',
        options: [
          { text: 'Si el ventilador del disipador de CPU está girando y bien conectado a CPU_FAN', verdict: 'correct', feedback: '✅ Si el ventilador no gira, la CPU se cocina en segundos. Revisar conexión a CPU_FAN.' },
          { text: 'Si la fuente está conectada', verdict: 'wrong', feedback: 'Si lo estuviera ya no encendería. Vamos al ventilador.' },
          { text: 'Si la RAM está bien insertada', verdict: 'wrong', feedback: 'No es lo prioritario.' }
        ]
      },
      {
        situation: 'El ventilador SÍ gira, pero el disipador se nota suelto (se mueve un poco al tocarlo). Diagnóstico:',
        options: [
          { text: 'Tornillos del disipador flojos o backplate suelto: la presión sobre la CPU es insuficiente', verdict: 'correct', feedback: '✅ Sin presión uniforme entre disipador y CPU, la pasta térmica no transfiere bien el calor. Hay que reapretar.' },
          { text: 'La placa base está rota', verdict: 'wrong', feedback: 'Apretar es la primera prueba.' },
          { text: 'Hay que cambiar la CPU', verdict: 'wrong', feedback: '😱 La CPU casi seguro está bien. Aprieta los tornillos primero.' }
        ]
      },
      {
        situation: '¿Cómo aprietas correctamente el disipador?',
        options: [
          { text: 'En diagonal, alternando tornillos opuestos, en varias pasadas hasta firme', verdict: 'correct', feedback: '✅ La presión debe ser UNIFORME. Apretar uno a tope y luego el siguiente deforma el IHS y empeora el contacto.' },
          { text: 'Un tornillo a tope, luego el siguiente, etc.', verdict: 'wrong', feedback: 'Deforma el bloque. Mal.' },
          { text: 'Sin tornillos, usar pegamento térmico', verdict: 'wrong', feedback: '😱 No, no, NO. La fijación mecánica es esencial.' }
        ]
      },
      {
        situation: 'Apretado correctamente. Vuelves a HWInfo: CPU 38°C idle, 75°C bajo carga. ¿Qué más recomendarías?',
        options: [
          { text: 'Aprovechar para limpiar polvo del disipador y caja con aire comprimido', verdict: 'correct', feedback: '✅ Mantenimiento preventivo. Polvo acumulado reduce eficiencia 10-15°C fácilmente.' },
          { text: 'Bajar el reloj de la CPU para siempre', verdict: 'wrong', feedback: 'No es necesario si la refrigeración funciona.' },
          { text: 'Mantener la caja sin laterales para ventilar mejor', verdict: 'wrong', feedback: 'Mito. El airflow diseñado funciona MEJOR con la caja cerrada.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 4: LENTO ============== */
  {
    id: 'inc-lento',
    icon: '🐢',
    title: 'Windows tarda 5 minutos en arrancar',
    difficulty: 'basic',
    rewardBase: 55,
    customer: '👵 Doña Carmen',
    presentation: 'Hijo, mi ordenador antes era rapidísimo. Ahora tarda como 5 minutos en encenderse. Y todo va lento. ¿Me lo puedes arreglar?',
    steps: [
      {
        situation: '¿Qué le preguntas para entender el contexto?',
        options: [
          { text: '"¿En qué unidad está instalado Windows: HDD mecánico o SSD?"', verdict: 'correct', feedback: '✅ Pregunta clave. Si Windows está en HDD, esa es el 80% del problema. SSD lo arregla en minutos.' },
          { text: '"¿Cuánto tiempo lleva encendido?"', verdict: 'wrong', feedback: 'No es tan relevante para este síntoma.' },
          { text: '"¿Ha tocado la BIOS?"', verdict: 'acceptable', feedback: '👍 Podría haber XMP mal o boot raros, pero no es la primera pregunta.' }
        ]
      },
      {
        situation: 'Carmen: "Pues no sé, hijo, mira tú". Abres el Administrador de tareas. Ves disco al 100% constante. ¿Qué deduces?',
        options: [
          { text: 'El cuello de botella es el almacenamiento. Casi seguro es un HDD.', verdict: 'correct', feedback: '✅ "Disco al 100%" durante minutos en arranque es el síntoma clásico de HDD lento + Windows pesado.' },
          { text: 'Hay un virus minando criptomonedas', verdict: 'wrong', feedback: 'Eso daría CPU al 100%, no disco.' },
          { text: 'Falta RAM', verdict: 'wrong', feedback: 'Falta de RAM se vería como uso de memoria al 90%+ y swap. No es el caso aquí.' }
        ]
      },
      {
        situation: 'Confirmas: tiene HDD de 1TB de 2014. ¿Qué le ofreces?',
        options: [
          { text: 'Clonar Windows a un SSD nuevo (SATA o NVMe según placa) con Macrium Reflect Free', verdict: 'correct', feedback: '✅ Clonar es rápido y NO pierde datos ni configuración. El cliente notará un PC nuevo.' },
          { text: 'Formatear y reinstalar Windows en el mismo HDD', verdict: 'wrong', feedback: 'Mejora algo, pero sigue siendo HDD. No soluciona el problema raíz.' },
          { text: 'Decirle que se compre un PC nuevo', verdict: 'wrong', feedback: 'Un SSD de 60€ revive un PC viejo. No hay que tirarlo.' },
          { text: 'Desfragmentar el HDD', verdict: 'acceptable', feedback: '👍 Algo ayudaría, pero el cambio a SSD es la solución de verdad.' }
        ]
      },
      {
        situation: 'Doña Carmen acepta. Tras clonar Windows al SSD, el PC arranca en 12 segundos. ¿Qué haces con el HDD viejo?',
        options: [
          { text: 'Dejarlo como almacenamiento secundario (D:) tras formatearlo', verdict: 'correct', feedback: '✅ Aprovechas 1TB para fotos, documentos, backups. Mejor que tirarlo.' },
          { text: 'Tirarlo a la basura', verdict: 'wrong', feedback: 'No funciona, contamina y aún tiene utilidad. Si lo vas a tirar, RAEE.' },
          { text: 'Dejarlo conectado pero ignorarlo', verdict: 'wrong', feedback: 'Ocupa espacio y consume electricidad sin función. Reformatéalo.' }
        ]
      },
      {
        situation: '¿Algo más antes de devolver el PC?',
        options: [
          { text: 'Limpiar polvo, comprobar SMART del SSD y dejarle creada una imagen del sistema en el HDD por si acaso', verdict: 'correct', feedback: '✅ Mantenimiento completo + backup automático. Un servicio impecable.' },
          { text: 'Instalar 10 programas que ella no ha pedido', verdict: 'wrong', feedback: 'Bloatware = enemigo.' },
          { text: 'Subir todos sus datos a tu nube personal', verdict: 'wrong', feedback: '😱 Eso es ilegal y antiético. NUNCA.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 5: NO HAY IMAGEN ============== */
  {
    id: 'inc-no-imagen',
    icon: '📺',
    title: 'PC enciende pero no da imagen',
    difficulty: 'medium',
    rewardBase: 60,
    customer: '👩‍🦱 Vero',
    presentation: 'El PC enciende, escucho ventiladores girando, pero el monitor sigue en negro. ¿No será la pantalla?',
    steps: [
      {
        situation: '¿Cuál es lo PRIMERO que verificas?',
        options: [
          { text: 'Que el cable de vídeo vaya conectado a la salida de la GPU dedicada (no a la placa)', verdict: 'correct', feedback: '✅ Error #1 con GPU dedicada: conectar al HDMI/DP de la placa base. La iGPU está desactivada cuando hay GPU dedicada.' },
          { text: 'Cambiar la pasta térmica', verdict: 'wrong', feedback: 'Nada que ver con el síntoma.' },
          { text: 'Llamar a Microsoft', verdict: 'wrong', feedback: 'Microsoft no arregla hardware.' }
        ]
      },
      {
        situation: '✓ Cable conectado correctamente a la GPU. Sigue sin imagen. ¿Siguiente?',
        options: [
          { text: 'Probar otro cable (HDMI o DisplayPort) y verificar input del monitor', verdict: 'correct', feedback: '✅ Descartas cable y monitor. El monitor puede estar en input HDMI 2 cuando el PC va al HDMI 1.' },
          { text: 'Cambiar la GPU', verdict: 'wrong', feedback: 'Demasiado pronto. Primero descartar lo simple.' },
          { text: 'Reinstalar Windows desde un USB', verdict: 'wrong', feedback: 'Sin imagen no puedes ver el instalador.' }
        ]
      },
      {
        situation: 'Cable y monitor descartados. Abres el lateral. ¿Qué buscas?',
        options: [
          { text: 'LEDs de debug en la placa (CPU/DRAM/VGA/BOOT) o el Q-Code en placas premium', verdict: 'correct', feedback: '✅ Los LEDs de debug te dicen EXACTAMENTE qué subsistema falla. Si queda iluminado VGA: problema GPU. Si DRAM: RAM. Si CPU: CPU.' },
          { text: 'Si la GPU está completamente insertada y con su cable PCIe 8-pin o 12VHPWR conectado', verdict: 'correct', feedback: '✅ Una GPU sin alimentación PCIe da pantalla negra. También conviene reasentar la GPU.' },
          { text: 'Cambiar la fuente', verdict: 'wrong', feedback: 'No descartas eso aún.' },
          { text: 'Cortocircuitar la BIOS con una moneda', verdict: 'wrong', feedback: '😱 NO HAGAS ESO NUNCA. Eso freiría la placa.' }
        ],
        multi: true
      },
      {
        situation: 'El LED de DRAM queda iluminado fijo. ¿Qué significa?',
        options: [
          { text: 'La placa no detecta la RAM correctamente', verdict: 'correct', feedback: '✅ DRAM LED encendido = error de detección de RAM. Posibles causas: módulo mal asentado, sucio, defectuoso, en slot equivocado.' },
          { text: 'La GPU está rota', verdict: 'wrong', feedback: 'El LED VGA cubriría eso.' },
          { text: 'Falta alimentación', verdict: 'wrong', feedback: 'Eso lo cubriría el LED CPU o BOOT.' }
        ]
      },
      {
        situation: '¿Qué intentas para la RAM?',
        options: [
          { text: 'Quitar todos los módulos, limpiar contactos con goma de borrar blanca, y reasentar uno solo en el slot A2', verdict: 'correct', feedback: '✅ Procedimiento estándar. Limpiar contactos + probar con UN solo módulo te dice si es problema de contacto, slot o módulo.' },
          { text: 'Cambiar la placa', verdict: 'wrong', feedback: 'Muy prematuro.' },
          { text: 'Aumentar voltaje VDIMM en BIOS', verdict: 'wrong', feedback: 'Sin imagen no puedes acceder a BIOS. Y subir voltaje no soluciona contactos sucios.' }
        ]
      },
      {
        situation: 'Con un solo módulo en A2 ya arranca y da imagen. ¿Qué deduces?',
        options: [
          { text: 'El otro módulo o el slot pueden estar defectuosos. Probar el segundo módulo SOLO en A2 para diferenciar', verdict: 'correct', feedback: '✅ Procedimiento divide y vencerás. Identificas si el problema es el módulo o el slot.' },
          { text: 'Quedarse con un módulo y ya', verdict: 'acceptable', feedback: '👍 Solución parcial: pierdes capacidad y dual channel. Mejor identificar exactamente qué falla.' },
          { text: 'Reinstalar Windows', verdict: 'wrong', feedback: 'No es de software.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 6: RANSOMWARE ============== */
  {
    id: 'inc-ransomware',
    icon: '🔐',
    title: 'Posible ransomware: archivos cifrados',
    difficulty: 'hard',
    rewardBase: 90,
    customer: '👨‍💼 José Luis',
    presentation: 'Encendí el PC esta mañana y todos mis archivos tienen extensión rara (.LOCKED). Hay un README pidiéndome 1500€ en Bitcoin. ¿Qué hago?',
    steps: [
      {
        situation: '¿Qué es lo PRIMERO que haces nada más recibir la llamada?',
        options: [
          { text: 'Pedir que DESCONECTE el cable de red INMEDIATAMENTE (cable o Wi-Fi)', verdict: 'correct', feedback: '✅ Aislar el equipo para evitar que el ransomware se propague a otros equipos de la red local (NAS, compañeros, servidor).' },
          { text: 'Pedir que pague el rescate rápido para recuperar', verdict: 'wrong', feedback: '😱 NUNCA pagar. No garantiza recuperación, financia más ataques y te marca como pagador para futuros ataques.' },
          { text: 'Pedir que apague el PC tirando del cable', verdict: 'wrong', feedback: 'Tirar del cable puede empeorar la corrupción. Mejor apagar normal, o forzar con botón si urge.' },
          { text: 'Pedir que reinstale Windows YA', verdict: 'wrong', feedback: 'Si formateas pierdes evidencia y la posibilidad de descifrar.' }
        ]
      },
      {
        situation: 'PC aislado. ¿Cuál es el siguiente paso?',
        options: [
          { text: 'Identificar la cepa del ransomware mediante la extensión, README y servicios como NoMoreRansom.org', verdict: 'correct', feedback: '✅ Algunas cepas tienen descifrador GRATUITO publicado por las fuerzas de seguridad (No More Ransom es proyecto de Europol).' },
          { text: 'Negociar con los atacantes para bajar el precio', verdict: 'wrong', feedback: 'Nunca negociar. Ya lo dijimos.' },
          { text: 'Reinstalar Windows directamente', verdict: 'wrong', feedback: 'Sin antes intentar recuperar archivos. Pierdes datos.' }
        ]
      },
      {
        situation: 'La cepa NO tiene descifrador conocido. ¿Cómo proceder?',
        options: [
          { text: 'Verificar si hay BACKUPS recientes (locales, cloud, Volume Shadow Copies de Windows)', verdict: 'correct', feedback: '✅ El backup salva la vida en estos casos. Volume Shadow Copies a veces sobreviven si el ransomware no las borró.' },
          { text: 'Pagar el rescate', verdict: 'wrong', feedback: 'NO.' },
          { text: 'Decir al cliente que ha perdido todo', verdict: 'wrong', feedback: 'Aún no. Hay opciones.' }
        ]
      },
      {
        situation: 'José Luis tiene un backup en disco externo de hace 5 días. ¿Cómo procedes?',
        options: [
          { text: 'Formatear el SSD del PC infectado, reinstalar Windows desde cero, restaurar el backup VERIFICADO en el equipo limpio', verdict: 'correct', feedback: '✅ Reinstalación completa garantiza que no queda nada del malware. Verificar backup antes de conectar disco externo.' },
          { text: 'Restaurar el backup encima del Windows infectado', verdict: 'wrong', feedback: 'El malware puede sobrevivir y volver a cifrar todo, incluyendo el backup recién restaurado.' },
          { text: 'Conectar el disco externo al PC infectado para copiar', verdict: 'wrong', feedback: '😱 NUNCA conectes el backup a un PC infectado. Lo cifrarías también.' }
        ]
      },
      {
        situation: '¿Cómo evitas que vuelva a ocurrir? Recomendaciones al cliente:',
        options: [
          { text: 'Backups 3-2-1, Windows Defender activo, NO abrir adjuntos sospechosos, NO usar KMSPico ni cracks', verdict: 'correct', feedback: '✅ La regla 3-2-1: 3 copias, 2 medios, 1 fuera de casa. Más higiene digital. Imprescindible.' },
          { text: 'Comprar antivirus carísimo de la marca X', verdict: 'wrong', feedback: 'Windows Defender es de los mejores en 2026 y es gratis. No hace falta gastar.' },
          { text: 'Desconectarse de internet para siempre', verdict: 'wrong', feedback: 'No es práctico.' }
        ]
      },
      {
        situation: '¿Hay que avisar a alguna autoridad?',
        options: [
          { text: 'Denunciar a Policía Nacional / Guardia Civil. Si afecta datos de terceros (empresa), notificar a la AEPD en 72h', verdict: 'correct', feedback: '✅ El RGPD obliga a notificar brechas de seguridad. Y la denuncia ayuda a perseguir a los criminales.' },
          { text: 'No avisar a nadie', verdict: 'wrong', feedback: 'Si hay datos de terceros, es ilegal NO notificar.' },
          { text: 'Publicarlo en Twitter para que la gente sepa', verdict: 'wrong', feedback: 'Innecesario y posible mal asunto reputacional.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 7: WIFI ============== */
  {
    id: 'inc-wifi',
    icon: '📶',
    title: 'Internet va lento solo en un PC',
    difficulty: 'basic',
    rewardBase: 45,
    customer: '👦 Hugo',
    presentation: 'Mi PC va lentísimo por internet. Sin embargo, en el móvil voy a 400 Mbps. ¿Qué pasa con mi PC?',
    steps: [
      {
        situation: '¿Qué le preguntas primero?',
        options: [
          { text: '¿Estás conectado por cable Ethernet o Wi-Fi?', verdict: 'correct', feedback: '✅ Esta es la pregunta clave. La diferencia entre cable y Wi-Fi puede ser brutal.' },
          { text: '¿Has reiniciado el router?', verdict: 'acceptable', feedback: '👍 Buena pregunta de troubleshooting básico, pero antes hay que conocer el contexto.' },
          { text: '¿Has llamado a Movistar?', verdict: 'wrong', feedback: 'Si el móvil va a 400, la línea va bien. No es problema del proveedor.' }
        ]
      },
      {
        situation: 'Hugo: "Por Wi-Fi". ¿Qué compruebas con cmd?',
        options: [
          { text: 'Ejecutar speedtest.net y, en cmd, "netsh wlan show interfaces" para ver la velocidad de conexión real al router', verdict: 'correct', feedback: '✅ El "Receive Rate" en netsh te dice la velocidad real negociada con el AP. Si va a 72 Mbps, ahí está el límite.' },
          { text: 'Reinstalar Windows', verdict: 'wrong', feedback: 'Excesivo.' },
          { text: 'Cambiar la GPU', verdict: 'wrong', feedback: '¿Qué tiene que ver?' }
        ]
      },
      {
        situation: 'netsh muestra: "Receive Rate: 72 Mbps". Sin embargo el router es Wi-Fi 6. ¿Por qué?',
        options: [
          { text: 'La tarjeta Wi-Fi del PC es antigua (Wi-Fi 4) o conectada a banda 2.4 GHz', verdict: 'correct', feedback: '✅ A 72 Mbps suena a Wi-Fi 4/n. El PC se está enganchando al 2.4 GHz aunque el router emita 5 GHz/6 GHz.' },
          { text: 'El router está roto', verdict: 'wrong', feedback: 'No, el móvil va a 400. El router está bien.' },
          { text: 'Falta RAM', verdict: 'wrong', feedback: 'No tiene que ver.' }
        ]
      },
      {
        situation: '¿Cuál es la mejor solución?',
        options: [
          { text: 'Conectar por cable Ethernet (Cat5e o superior)', verdict: 'correct', feedback: '✅ Cable Ethernet siempre será más rápido, más estable y con menos latencia que Wi-Fi.' },
          { text: 'Cambiar la tarjeta Wi-Fi por una Wi-Fi 6/7 con antenas externas', verdict: 'acceptable', feedback: '👍 Buena alternativa si no puede llevar cable. Hay PCIe Wi-Fi 6E/7 por ~30-50€.' },
          { text: 'Hacer un repetidor con un router viejo', verdict: 'acceptable', feedback: '👍 Solución posible pero engorrosa. Mejor el cable o la tarjeta nueva.' },
          { text: 'Cambiar el ordenador entero', verdict: 'wrong', feedback: '😅 Por una tarjeta de red no se cambia un PC.' }
        ]
      },
      {
        situation: '¿Alguna recomendación adicional?',
        options: [
          { text: 'Si tiene que ir por Wi-Fi: asegurarse de conectar a la red de 5 GHz (o 6 GHz si Wi-Fi 6E) y mover el PC más cerca del router si es posible', verdict: 'correct', feedback: '✅ La banda 5/6 GHz es mucho más rápida pero tiene menos alcance. El cable sigue siendo lo ideal.' },
          { text: 'Apagar el Wi-Fi del móvil', verdict: 'wrong', feedback: 'No tiene sentido.' },
          { text: 'Cambiar el SSID a "PRESTAME WIFI"', verdict: 'wrong', feedback: 'Igor no entiende eso.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 8: PC LENTO TRAS UPDATE ============== */
  {
    id: 'inc-lento-update',
    icon: '🐌',
    title: 'PC va lento tras actualización de Windows',
    difficulty: 'medium',
    rewardBase: 60,
    customer: '👨‍🏫 Don Bartolo',
    presentation: 'Mira hijo, mi PC iba volando. Pero ayer Windows hizo una actualización y desde entonces tarda en arrancar 5 minutos y todo va a cámara lenta. ¿Lo he roto?',
    steps: [
      {
        situation: '¿Qué pides para empezar?',
        options: [
          { text: 'El KB de la actualización instalada (Configuración → Windows Update → Historial)', verdict: 'correct', feedback: '✅ Identificar el KB exacto te permite buscar bugs conocidos en la KB de Microsoft y foros.' },
          { text: 'Formatear ya', verdict: 'wrong', feedback: 'Demasiado pronto. Hay opciones menos drásticas.' },
          { text: 'Que compre RAM nueva', verdict: 'wrong', feedback: 'La RAM no se "agota" por una actualización.' }
        ]
      },
      {
        situation: 'Tiene el KB5034123 instalado. Confirmas en Reddit/foros que hay bugs reportados de lentitud con ciertos drivers de chipset. ¿Qué haces?',
        options: [
          { text: 'Desinstalar el KB problemático: wusa /uninstall /kb:5034123', verdict: 'correct', feedback: '✅ Excelente. Desinstalas el KB, reinicias, comprobas que va bien, y ocultas el KB para que NO se reinstale.' },
          { text: 'Esperar a que Microsoft saque otro update', verdict: 'acceptable', feedback: '👍 Solución pasiva válida si el cliente puede vivir con lentitud unas semanas.' },
          { text: 'Reinstalar Windows desde cero', verdict: 'wrong', feedback: 'Excesivo. Primero desinstalar el KB problemático.' }
        ]
      },
      {
        situation: 'Tras desinstalar el KB, el PC vuelve a ir bien. ¿Cómo evitas que Windows Update lo reinstale automáticamente?',
        options: [
          { text: 'Usar PSWindowsUpdate: Hide-WindowsUpdate -KBArticleID "KB5034123" -Confirm:$false', verdict: 'correct', feedback: '✅ Lo ocultas. Windows no lo ofrecerá hasta que tú lo muestres de nuevo.' },
          { text: 'Desactivar Windows Update completamente', verdict: 'wrong', feedback: 'Mal. Las actualizaciones de SEGURIDAD son críticas. Solo oculta el problemático.' },
          { text: 'Pausar actualizaciones por 5 semanas y olvidarse', verdict: 'acceptable', feedback: '👍 Funciona temporalmente, pero a las 5 semanas reaparece.' }
        ]
      },
      {
        situation: 'Recomendación final al cliente:',
        options: [
          { text: 'Avísale: "En 2-3 semanas Microsoft suele sacar parche del parche. Vuelve para volver a habilitar el KB cuando lo arreglen"', verdict: 'correct', feedback: '✅ Comunicación clara. El cliente sabe el plan.' },
          { text: 'Decir "esto pasa siempre, no preocuparse"', verdict: 'wrong', feedback: 'Subestimas el problema. Comunica el plan.' },
          { text: 'Vender un PC nuevo', verdict: 'wrong', feedback: 'Inmoral y absurdo.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 9: BSOD CRITICAL PROCESS DIED ============== */
  {
    id: 'inc-bsod-critical',
    icon: '⚰️',
    title: 'BSOD CRITICAL_PROCESS_DIED al arrancar',
    difficulty: 'hard',
    rewardBase: 85,
    customer: '👩 Lourdes',
    presentation: 'Mi PC dejó de arrancar. Sale una pantalla azul que dice CRITICAL_PROCESS_DIED y se reinicia. Una y otra vez. He intentado todo. Help.',
    steps: [
      {
        situation: 'BSOD CRITICAL_PROCESS_DIED en bucle. ¿Primer paso?',
        options: [
          { text: 'Forzar entrada al WinRE: apagar a fuerza 3 veces durante el arranque', verdict: 'correct', feedback: '✅ Tras 3 fallos consecutivos, Windows ofrece "Modo Recuperación" automáticamente. Desde ahí entras al modo seguro o reparas.' },
          { text: 'Tirar el PC por la ventana', verdict: 'wrong', feedback: 'Tentador, pero no soluciona.' },
          { text: 'Comprar SSD nuevo', verdict: 'wrong', feedback: 'Sin diagnosticar primero.' }
        ]
      },
      {
        situation: 'En WinRE → Solución → Avanzadas. ¿Qué pruebas primero?',
        options: [
          { text: 'Modo seguro: arrancar Windows con solo lo esencial', verdict: 'correct', feedback: '✅ Si arranca en modo seguro, el problema es un driver o servicio externo, no el sistema base.' },
          { text: 'Restablecer el PC (borrando todo)', verdict: 'wrong', feedback: 'Última opción, no primera. Pierdes datos.' },
          { text: 'Símbolo del sistema → format C:', verdict: 'wrong', feedback: '😱 Borrar Windows no es diagnosticar.' }
        ]
      },
      {
        situation: 'En modo seguro arranca bien. ¿Qué sospechas?',
        options: [
          { text: 'Un driver o programa instalado recientemente', verdict: 'correct', feedback: '✅ Pregunta al cliente qué instaló últimamente. Driver gráfico, antivirus exótico, programa raro: lo desinstalas y reinicias en modo normal.' },
          { text: 'Hardware roto', verdict: 'wrong', feedback: 'Si fuera hardware, ni en modo seguro arrancaría.' },
          { text: 'Memoria RAM defectuosa', verdict: 'wrong', feedback: 'Igual, en modo seguro fallaría también.' }
        ]
      },
      {
        situation: 'Lourdes confirma: instaló un antivirus chino la semana pasada. Lo desinstalas en modo seguro. Reinicias en modo normal. ¿Y si SIGUE el BSOD?',
        options: [
          { text: 'Símbolo del sistema en WinRE: sfc /scannow y DISM /Online /Cleanup-Image /RestoreHealth', verdict: 'correct', feedback: '✅ Repara archivos del sistema corruptos. El antivirus chino pudo borrar/modificar archivos críticos.' },
          { text: 'chkdsk C: /f /r', verdict: 'acceptable', feedback: '👍 También útil si sospechas corrupción de disco. Hazlo después.' },
          { text: 'Reinstalar Windows ya', verdict: 'wrong', feedback: 'Aún hay margen.' }
        ]
      },
      {
        situation: 'Tras sfc + DISM + chkdsk, el PC arranca normalmente. ¿Qué le recomiendas a Lourdes?',
        options: [
          { text: 'Usar Windows Defender (gratuito, integrado, suficiente). Crear punto de restauración. Y backup regular', verdict: 'correct', feedback: '✅ Defender es uno de los mejores antivirus en 2026 y NO te rompe el sistema. Backup salva vidas.' },
          { text: 'Instalar el antivirus chino otra vez con cuidado', verdict: 'wrong', feedback: 'No. Software dudoso = adiós sistema.' },
          { text: 'No usar antivirus para no romperlo', verdict: 'wrong', feedback: 'Sin Defender o equivalente, expones el PC.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 10: 2 MONITORES ============== */
  {
    id: 'inc-dos-monitores',
    icon: '🖥',
    title: 'Cuelgues al usar 2 monitores',
    difficulty: 'medium',
    rewardBase: 55,
    customer: '🧑‍💼 Carlos',
    presentation: 'Tengo un monitor principal y uno secundario por HDMI. Funcionan bien individualmente, pero cuando los conecto a la vez, el PC se congela cada 10-20 minutos. ¿Por qué?',
    steps: [
      {
        situation: 'Cuelgues solo con 2 monitores. ¿Primera hipótesis?',
        options: [
          { text: 'Problema de driver de GPU + carga de doble pantalla', verdict: 'correct', feedback: '✅ Los cuelgues con multi-monitor son MUY típicamente drivers gráficos antiguos o bugueados.' },
          { text: 'Su PC es demasiado viejo', verdict: 'wrong', feedback: 'Un PC con GPU mínima debe mover 2 monitores sin problema.' },
          { text: 'El cable HDMI', verdict: 'acceptable', feedback: '👍 Posible pero menos probable que driver.' }
        ]
      },
      {
        situation: '¿Cómo verificas la versión del driver de GPU?',
        options: [
          { text: 'GPU-Z, ó NVIDIA Control Panel / AMD Adrenalin / Intel Arc Control', verdict: 'correct', feedback: '✅ Comparas con la versión más reciente en la web del fabricante.' },
          { text: 'CPU-Z', verdict: 'wrong', feedback: 'CPU-Z es para procesador, no gráfica.' },
          { text: 'systeminfo', verdict: 'acceptable', feedback: '👍 Da info pero no específica.' }
        ]
      },
      {
        situation: 'Driver antiguo confirmado. ¿Cómo actualizas correctamente?',
        options: [
          { text: 'DDU (Display Driver Uninstaller) en modo seguro → reiniciar → instalar último driver oficial', verdict: 'correct', feedback: '✅ Procedimiento limpio. DDU borra TODOS los restos de drivers antiguos. Luego instalación limpia.' },
          { text: 'Instalar el nuevo encima del viejo', verdict: 'acceptable', feedback: '👍 Funciona a veces. Pero acumula problemas con el tiempo.' },
          { text: 'Reinstalar Windows', verdict: 'wrong', feedback: 'Excesivo.' }
        ]
      },
      {
        situation: 'Drivers actualizados, sigue colgándose con 2 monitores. ¿Qué más compruebas?',
        options: [
          { text: 'Frecuencias y resoluciones: a veces 144Hz + 60Hz en distintas salidas causa conflictos', verdict: 'correct', feedback: '✅ La GPU puede tener problemas sincronizando. Probar ambos a 60Hz / misma resolución como test.' },
          { text: 'Cambiar GPU por otra más cara', verdict: 'wrong', feedback: 'Sin justificar.' },
          { text: 'Echar la culpa al monitor', verdict: 'wrong', feedback: 'Sin probar.' }
        ]
      },
      {
        situation: 'Cuelgue persiste. Pruebas con HWInfo y ves temperaturas GPU 92°C en uso intenso. Diagnóstico:',
        options: [
          { text: 'La GPU se sobrecalienta al manejar 2 monitores: limpiar polvo, repastear pasta térmica, mejorar airflow', verdict: 'correct', feedback: '✅ 2 monitores aumentan carga de GPU. Si la refrigeración estaba justa, ahora colapsa. Termal throttling = cuelgues.' },
          { text: 'Aumentar la velocidad de los ventiladores al 100% siempre', verdict: 'acceptable', feedback: '👍 Quick fix válido si no quiere abrir el PC.' },
          { text: 'Comprar GPU nueva', verdict: 'wrong', feedback: 'Primero limpia. La actual probablemente está bien.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 11: VENTILADOR RUIDOSO ============== */
  {
    id: 'inc-fan-ruidoso',
    icon: '🌀',
    title: 'Ventilador hace un ruido infernal',
    difficulty: 'basic',
    rewardBase: 40,
    customer: '👵 Doña Pilar',
    presentation: 'Hijo, mi ordenador últimamente hace un ruido como un avión despegando. Cuando lo enciendo VRRRRR todo el rato. Antes era silencioso. ¿Qué le pasa?',
    steps: [
      {
        situation: '¿Tu primera reacción?',
        options: [
          { text: 'Preguntar cuándo empezó y si abrió el PC recientemente', verdict: 'correct', feedback: '✅ Información clave. Si empezó tras limpieza o golpe → ventilador descolocado.' },
          { text: 'Decir que el ordenador está poseído', verdict: 'wrong', feedback: 'La santa compaña no arregla ventiladores.' },
          { text: 'Comprar PC nuevo', verdict: 'wrong', feedback: 'Doña Pilar te mira con cara mala.' }
        ]
      },
      {
        situation: '¿Por dónde empiezas físicamente?',
        options: [
          { text: 'Abrir el PC, inspeccionar ventiladores visualmente y verificar si hay polvo o algún cable rozando aspas', verdict: 'correct', feedback: '✅ El 90% de los ruidos extremos son: polvo acumulado, cable de ventilador rozando aspas, o ventilador con rodamiento gastado.' },
          { text: 'Cambiar la fuente entera', verdict: 'wrong', feedback: 'Sin diagnosticar primero.' },
          { text: 'Bajar el volumen de Windows', verdict: 'wrong', feedback: '😅 No es ruido digital.' }
        ]
      },
      {
        situation: 'Al abrir, ves MUCHO polvo y un cable rozando el ventilador delantero. ¿Cómo procedes?',
        options: [
          { text: 'Limpiar con aire comprimido + reorganizar cables con bridas para que no rocen', verdict: 'correct', feedback: '✅ Solución limpia. El aire comprimido se sopla con la PSU apagada y los ventiladores BLOQUEADOS para que no giren (un palillo, dedo).' },
          { text: 'Aspirar con aspiradora', verdict: 'wrong', feedback: '😱 NO. Genera estática. Daña componentes.' },
          { text: 'Soplar con la boca', verdict: 'wrong', feedback: 'Saliva = humedad = corto.' }
        ]
      },
      {
        situation: 'Tras limpiar, sigue oyéndose un ruido distinto, más como un click-click suave. ¿Qué sospechas?',
        options: [
          { text: 'Rodamiento del ventilador desgastado: hay que sustituir el ventilador', verdict: 'correct', feedback: '✅ Click-click rítmico = rodamiento muriendo. Un ventilador de 120mm cuesta 5-15€. Cámbialo.' },
          { text: 'Pasta térmica seca', verdict: 'wrong', feedback: 'No genera ruido.' },
          { text: 'Disco duro mecánico', verdict: 'acceptable', feedback: '👍 Posible si tiene HDD. Comprueba con CrystalDiskInfo el estado.' }
        ]
      },
      {
        situation: 'Recomendación final:',
        options: [
          { text: 'Limpieza completa cada 6-12 meses con aire comprimido. Y avísale del ventilador a sustituir', verdict: 'correct', feedback: '✅ Mantenimiento preventivo + información clara.' },
          { text: 'No tocar nada nunca', verdict: 'wrong', feedback: 'El polvo se acumula. Mantenimiento es necesario.' },
          { text: 'Vender el PC a otro', verdict: 'wrong', feedback: 'Inmoral.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 12: IMPRESORA NO IMPRIME ============== */
  {
    id: 'inc-impresora',
    icon: '🖨',
    title: 'Impresora no imprime',
    difficulty: 'medium',
    rewardBase: 50,
    customer: '🧑‍🎓 Mireya',
    presentation: 'Mi impresora está en red, comparten 3 ordenadores. De repente uno de ellos NO imprime, los otros sí. He probado de todo. Auxilio.',
    steps: [
      {
        situation: '¿Por dónde empiezas el diagnóstico?',
        options: [
          { text: 'Ping a la IP de la impresora desde el PC afectado', verdict: 'correct', feedback: '✅ Si responde el ping, la red está bien. Si no, ahí está el problema.' },
          { text: 'Reinstalar Windows', verdict: 'wrong', feedback: 'Excesivo y prematuro.' },
          { text: 'Comprar nueva impresora', verdict: 'wrong', feedback: 'Las otras sí imprimen. La impresora está bien.' }
        ]
      },
      {
        situation: 'Ping OK. ¿Siguiente paso?',
        options: [
          { text: 'Revisar el servicio "Cola de impresión" (Print Spooler): probablemente parado o atascado', verdict: 'correct', feedback: '✅ El servicio Spooler se cuelga con frecuencia. Causa #1 de problemas de impresión.' },
          { text: 'Cambiar el cable de red', verdict: 'wrong', feedback: 'Ping va. No es cable.' },
          { text: 'Echar la culpa al usuario', verdict: 'wrong', feedback: '😅 Tentador pero no.' }
        ]
      },
      {
        situation: '¿Cómo reinicias el Spooler?',
        options: [
          { text: 'CMD admin: net stop spooler && net start spooler', verdict: 'correct', feedback: '✅ Comando rápido. También por services.msc → Cola de impresión → Reiniciar.' },
          { text: 'Reiniciar el PC', verdict: 'acceptable', feedback: '👍 Reinicia el servicio entre otras cosas. Pero más lento.' },
          { text: 'Apagar y encender la impresora', verdict: 'acceptable', feedback: '👍 A veces ayuda pero el problema es del PC, no de la impresora.' }
        ]
      },
      {
        situation: 'Reiniciaste Spooler, sigue sin imprimir. ¿Qué más miras?',
        options: [
          { text: 'Limpiar la cola de impresión: borrar todo de C:\\Windows\\System32\\spool\\PRINTERS', verdict: 'correct', feedback: '✅ Un trabajo de impresión corrupto puede atascar el Spooler entero. Detén el servicio, vacía la carpeta, arranca el servicio.' },
          { text: 'Reformatear el PC', verdict: 'wrong', feedback: 'Sigues siendo extremista.' },
          { text: 'Cambiar la red WiFi', verdict: 'wrong', feedback: 'Ping iba bien.' }
        ]
      },
      {
        situation: 'Tras limpiar la cola, imprime un trabajo de prueba y SALE. ¿Recomendación?',
        options: [
          { text: 'Actualizar drivers de impresora a los más recientes del fabricante', verdict: 'correct', feedback: '✅ Drivers viejos = problemas frecuentes con Windows actualizado. Web del fabricante.' },
          { text: 'Decir que esto no volverá a pasar', verdict: 'wrong', feedback: 'No prometas eso. Spooler se atasca de vez en cuando.' },
          { text: 'Apagar Windows Update para siempre', verdict: 'wrong', feedback: 'No.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 13: OUTLOOK NO ENVÍA ============== */
  {
    id: 'inc-outlook',
    icon: '📧',
    title: 'Outlook recibe pero no envía',
    difficulty: 'medium',
    rewardBase: 55,
    customer: '👨‍💼 Manolo',
    presentation: 'Mi Outlook está raro. Recibo correos perfectamente, pero cuando intento enviar uno, se queda en "Bandeja de salida" para siempre. ¿Qué pasa?',
    steps: [
      {
        situation: 'Outlook recibe pero NO envía. ¿Qué deduces?',
        options: [
          { text: 'Problema con SMTP (envío). POP/IMAP (recepción) funcionan. Posibles: puerto, autenticación, contraseña', verdict: 'correct', feedback: '✅ Has separado correctamente. Recepción usa puerto 110/993. Envío usa 25/465/587. Si solo el envío falla, mira SMTP.' },
          { text: 'Internet no funciona', verdict: 'wrong', feedback: 'Si recibe, internet funciona.' },
          { text: 'Outlook está roto', verdict: 'wrong', feedback: 'Probablemente no.' }
        ]
      },
      {
        situation: '¿Qué revisas primero?',
        options: [
          { text: 'Configuración de cuenta → servidor SMTP → puerto y método de cifrado', verdict: 'correct', feedback: '✅ Verifica: SMTP normalmente es puerto 587 con STARTTLS, o 465 con SSL/TLS. El puerto 25 está MUERTO en mayoría de ISPs.' },
          { text: 'Reinstalar Office', verdict: 'wrong', feedback: 'Sin diagnosticar.' },
          { text: 'Cambiar de email', verdict: 'wrong', feedback: 'Drástico.' }
        ]
      },
      {
        situation: 'Ves puerto 25 sin cifrado. ¿Cambias a?',
        options: [
          { text: 'Puerto 587 con STARTTLS y "Mi servidor saliente requiere autenticación" marcado', verdict: 'correct', feedback: '✅ Configuración moderna estándar. STARTTLS upgrade a conexión cifrada.' },
          { text: 'Puerto 80', verdict: 'wrong', feedback: 'Es HTTP, no SMTP.' },
          { text: 'Puerto 443', verdict: 'wrong', feedback: 'Es HTTPS.' }
        ]
      },
      {
        situation: 'Configurado bien, intenta enviar y da error "535 Authentication failed". ¿Qué significa?',
        options: [
          { text: 'Usuario o contraseña incorrectos', verdict: 'correct', feedback: '✅ El servidor rechaza la autenticación. Pide al usuario que verifique credenciales, especialmente si cambió contraseña recientemente.' },
          { text: 'Internet muerto', verdict: 'wrong', feedback: 'Si llega el "535" el servidor responde. Internet OK.' },
          { text: 'Email cancelado', verdict: 'wrong', feedback: '535 es código específico de auth.' }
        ]
      },
      {
        situation: 'Manolo recuerda que cambió la contraseña hace 1 semana en webmail. La actualiza en Outlook. ¿Y si tiene 2FA?',
        options: [
          { text: 'Generar una "App password" desde la configuración de seguridad del proveedor (Gmail, Outlook.com)', verdict: 'correct', feedback: '✅ Con 2FA, las apps clásicas como Outlook necesitan una contraseña específica generada en la web del proveedor. La normal NO sirve.' },
          { text: 'Desactivar 2FA', verdict: 'wrong', feedback: '😱 Comprometes la seguridad. Mejor app password.' },
          { text: 'Decir al usuario que use solo webmail', verdict: 'wrong', feedback: 'Quitarle Outlook es solución pobre.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 14: USB-C CARGA LENTA ============== */
  {
    id: 'inc-usbc-lento',
    icon: '🔌',
    title: 'Portátil carga lentísimo por USB-C',
    difficulty: 'medium',
    rewardBase: 50,
    customer: '🧑‍💻 Aitor',
    presentation: 'Mi portátil tarda 6 horas en cargar al 100% con el cargador USB-C oficial. Antes tardaba 90 minutos. ¿Está la batería rota?',
    steps: [
      {
        situation: 'Carga muy lenta por USB-C. ¿Primera hipótesis?',
        options: [
          { text: 'Cable USB-C deteriorado o no soporta la potencia necesaria', verdict: 'correct', feedback: '✅ Los cables USB-C NO son iguales. Pueden ir desde 60W hasta 240W. Un cable viejo o low-quality limita.' },
          { text: 'La batería está rota seguro', verdict: 'wrong', feedback: 'Posible pero no es lo primero a sospechar.' },
          { text: 'El portátil ha envejecido', verdict: 'wrong', feedback: 'No es así.' }
        ]
      },
      {
        situation: '¿Cómo verificas si el cable es el problema?',
        options: [
          { text: 'Probar con OTRO cable USB-C marcado para 100W/240W', verdict: 'correct', feedback: '✅ Cambia variable, mantén el resto. Si carga rápido con el nuevo cable: ahí está.' },
          { text: 'Cambiar la batería', verdict: 'wrong', feedback: 'Sin antes descartar cable.' },
          { text: 'Reinstalar Windows', verdict: 'wrong', feedback: 'Esto es 100% hardware.' }
        ]
      },
      {
        situation: 'Mismo cable. ¿Qué más miras?',
        options: [
          { text: 'Salud de la batería: powercfg /batteryreport', verdict: 'correct', feedback: '✅ Genera un HTML con capacidad de diseño vs capacidad actual. Si actual &lt; 60% de diseño → batería degradada.' },
          { text: 'Cambiar la pantalla', verdict: 'wrong', feedback: '¿?' },
          { text: 'Updatear BIOS', verdict: 'acceptable', feedback: '👍 A veces hay updates de gestión de energía que ayudan. Pero el powercfg te da info concreta.' }
        ]
      },
      {
        situation: 'Battery report dice: Capacidad diseño 56000 mWh, capacidad actual 22000 mWh. ¿Diagnóstico?',
        options: [
          { text: 'Batería degradada al 39%: hay que cambiarla. La batería envejece con ciclos de carga', verdict: 'correct', feedback: '✅ Con &lt;50% de capacidad la autonomía y velocidad de carga se ven afectadas. Es momento de cambiar.' },
          { text: 'Es normal, no hay que hacer nada', verdict: 'wrong', feedback: '39% no es normal. Es bateria fin de vida.' },
          { text: 'Calibrar la batería', verdict: 'wrong', feedback: 'La calibración recalcula porcentaje, no recupera capacidad real.' }
        ]
      },
      {
        situation: 'Cliente acepta cambiar batería. ¿Recomendación de uso?',
        options: [
          { text: 'Mantener carga entre 20-80% diariamente, evitar 0% y 100% prolongados, usar el modo "Battery Care" si lo tiene', verdict: 'correct', feedback: '✅ Las baterías Li-Ion duran más con cargas parciales. Muchas marcas (Lenovo, HP, ASUS) tienen modo de salud.' },
          { text: 'Cargar al 100% siempre y dejar enchufado', verdict: 'wrong', feedback: 'Reduce vida útil.' },
          { text: 'Dejar agotar al 0% antes de cargar (mito viejo)', verdict: 'wrong', feedback: 'Eso era para baterías de Níquel. Las Li-Ion sufren con descarga total.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 15: WIFI INESTABLE ============== */
  {
    id: 'inc-wifi-cae',
    icon: '📡',
    title: 'WiFi se cae cada 30 minutos',
    difficulty: 'medium',
    rewardBase: 55,
    customer: '👨‍🦱 Rubén',
    presentation: 'Mi WiFi se desconecta cada 25-35 minutos como un reloj. Tengo que desactivar y reactivar adaptador. Lleva 1 mes así. ¿Qué hago?',
    steps: [
      {
        situation: 'WiFi cae con patrón regular. ¿Hipótesis inicial?',
        options: [
          { text: 'Driver de WiFi con problema, o gestión de energía desconectando adaptador', verdict: 'correct', feedback: '✅ Caídas regulares apuntan a software/configuración, no a interferencias aleatorias.' },
          { text: 'El vecino te está hackeando', verdict: 'wrong', feedback: 'Igor no se cree los conspiranoicos.' },
          { text: 'Mover el router', verdict: 'wrong', feedback: 'Posible factor, pero no de patrón regular.' }
        ]
      },
      {
        situation: '¿Qué configuración revisas primero?',
        options: [
          { text: 'Administrador dispositivos → adaptador WiFi → Propiedades → Administración energía → desmarcar "Permitir apagar este dispositivo para ahorrar energía"', verdict: 'correct', feedback: '✅ Es la #1 causa de WiFi cayéndose en portátiles. Windows apaga el adaptador para ahorrar batería.' },
          { text: 'Reinstalar Windows', verdict: 'wrong', feedback: 'Sin diagnóstico.' },
          { text: 'Comprar router nuevo', verdict: 'wrong', feedback: 'Igual mola pero no es eso.' }
        ]
      },
      {
        situation: 'Desmarcado. ¿Otra config útil?',
        options: [
          { text: 'Opciones de energía → Configuración avanzada → Configuración adaptador inalámbrico → Modo ahorro energía → "Rendimiento máximo"', verdict: 'correct', feedback: '✅ Hay dos sitios. Ambos pueden apagar el WiFi. Pon rendimiento máximo en ambos.' },
          { text: 'Cambiar la frecuencia del router a 2.4GHz', verdict: 'wrong', feedback: 'No relacionado.' },
          { text: 'Apagar Bluetooth', verdict: 'acceptable', feedback: '👍 Si está en banda 2.4GHz interfiere. Pero no causa caídas regulares.' }
        ]
      },
      {
        situation: 'WiFi sigue cayéndose tras cambios. ¿Qué pruebas ahora?',
        options: [
          { text: 'Actualizar el driver de WiFi desde la web del fabricante del portátil/módulo', verdict: 'correct', feedback: '✅ Drivers antiguos = bugs conocidos. Especialmente Intel AX200/AX210 con WiFi 6 tienen historial.' },
          { text: 'Echar al perro de casa', verdict: 'wrong', feedback: 'Igor te observa con cara seria.' },
          { text: 'Apagar el router 1 minuto', verdict: 'acceptable', feedback: '👍 Reseteo básico que mola probar, pero si el patrón es regular del PC, no es router.' }
        ]
      },
      {
        situation: 'Driver actualizado, sigue cayendo. Plan B:',
        options: [
          { text: 'Hacer netsh wlan show wlanreport y revisar el HTML para ver tipo y momento exacto de la desconexión', verdict: 'correct', feedback: '✅ El report te dice EXACTAMENTE: desconexión por roaming, por señal débil, por mismo PC pidiendo desconexión, etc.' },
          { text: 'Ir al fabricante del router', verdict: 'wrong', feedback: 'Sin antes diagnosticar.' },
          { text: 'Comprar tarjeta USB WiFi externa', verdict: 'acceptable', feedback: '👍 Solución si todo falla, pero antes diagnostica.' }
        ]
      }
    ]
  },

  /* ============== INCIDENCIA 16: NTFS PERMISOS ============== */
  {
    id: 'inc-permisos-ntfs',
    icon: '🚫',
    title: 'Carpeta compartida da "Acceso denegado"',
    difficulty: 'medium',
    rewardBase: 55,
    customer: '👩‍💼 Cristina',
    presentation: 'En la oficina tenemos una carpeta compartida en el servidor. Un compañero nuevo entró y le doy permisos pero le sigue diciendo "Acceso denegado". Llevo 1 hora.',
    steps: [
      {
        situation: '¿Qué le preguntas primero?',
        options: [
          { text: '"¿Qué permisos diste exactamente, NTFS o compartido, y a qué nivel?"', verdict: 'correct', feedback: '✅ Pregunta clave. Hay DOS niveles de permisos en carpetas compartidas: Compartido (Sharing) Y NTFS. Los DOS se aplican.' },
          { text: 'Que el usuario reinicie el PC', verdict: 'wrong', feedback: 'No suele resolver problemas de permisos.' },
          { text: 'Echar al usuario nuevo', verdict: 'wrong', feedback: 'Inmoral.' }
        ]
      },
      {
        situation: 'Cristina solo añadió al usuario en "Permisos de uso compartido" pero no en pestaña Seguridad (NTFS). ¿Le explicas?',
        options: [
          { text: 'Sí: ambos permisos se aplican, prevalece el MÁS RESTRICTIVO. Hay que dar acceso EN AMBAS pestañas', verdict: 'correct', feedback: '✅ Concepto clave. Si Sharing dice "Lectura" y NTFS dice "Modificar", el usuario tendrá "Lectura". Si NTFS no le da NADA, no entra.' },
          { text: 'Decirle que es problema del servidor', verdict: 'wrong', feedback: 'No.' },
          { text: 'Reformatear el servidor', verdict: 'wrong', feedback: '😱 No.' }
        ]
      },
      {
        situation: '¿Qué pestaña en propiedades de carpeta?',
        options: [
          { text: 'Pestaña "Seguridad" → Editar → Agregar usuario o grupo', verdict: 'correct', feedback: '✅ Ahí están los permisos NTFS. Agrega al usuario o mejor, al grupo del que es miembro.' },
          { text: 'Pestaña "General" → Solo lectura', verdict: 'wrong', feedback: 'Otra cosa.' },
          { text: 'Pestaña "Compartir" → ya lo hizo', verdict: 'wrong', feedback: 'Ya lo hizo, falta NTFS.' }
        ]
      },
      {
        situation: 'Le añade permisos NTFS. ¿Qué nivel le das al compañero?',
        options: [
          { text: 'Lo mínimo necesario para su trabajo (principio de menor privilegio). Modificar si necesita editar, Lectura si solo consume', verdict: 'correct', feedback: '✅ Principio de menor privilegio. NUNCA Control Total a usuarios normales. Ese permiso permite cambiar permisos.' },
          { text: 'Control total para que no haya problemas', verdict: 'wrong', feedback: 'MAL. Compromete seguridad. Si su cuenta es comprometida, malware tiene control total.' },
          { text: 'Nada, que se las apañe', verdict: 'wrong', feedback: '😅 Eso no resuelve.' }
        ]
      },
      {
        situation: 'Funciona. Recomendación organizativa:',
        options: [
          { text: 'Crear grupos en AD/local por rol (Contabilidad, Ventas, etc.) y dar permisos al GRUPO, no a usuarios individuales', verdict: 'correct', feedback: '✅ Gestión profesional. Cuando alguien cambia de rol, lo añades/quitas del grupo. No tienes que tocar permisos de carpetas.' },
          { text: 'Dar permisos uno por uno a cada usuario', verdict: 'wrong', feedback: 'Caos a medio plazo.' },
          { text: 'Compartir todo con Todos', verdict: 'wrong', feedback: 'Catastrófico para seguridad.' }
        ]
      }
    ]
  }

];

export { INCIDENCES };
