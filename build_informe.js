const fs = require("fs");
const path = require("path");
const {
  Document, Packer, Paragraph, TextRun, HeadingLevel, ImageRun, Table, TableRow,
  TableCell, WidthType, ShadingType, BorderStyle, AlignmentType, PageBreak,
  LevelFormat, convertInchesToTwip
} = require("docx");

const FIG = path.join(__dirname, "figuras");
const VHDL = path.join(__dirname, "vhdl");

function img(file, widthPx, heightPx) {
  return new ImageRun({
    type: "png",
    data: fs.readFileSync(path.join(FIG, file)),
    transformation: { width: widthPx, height: heightPx },
  });
}

function p(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 160 },
    alignment: opts.align || AlignmentType.JUSTIFIED,
    children: [new TextRun({ text, italics: !!opts.italics, bold: !!opts.bold })],
  });
}

function h1(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 150 }, text });
}
function h2(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_2, spacing: { before: 240, after: 120 }, text });
}
function h3(text) {
  return new Paragraph({ heading: HeadingLevel.HEADING_3, spacing: { before: 200, after: 100 }, text });
}

function figCaption(text) {
  return new Paragraph({
    spacing: { after: 240 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text, italics: true, size: 20 })],
  });
}

function figure(file, widthPx, heightPx, caption) {
  return [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 60 },
      children: [img(file, widthPx, heightPx)],
    }),
    figCaption(caption),
  ];
}

function bullet(text) {
  return new Paragraph({
    numbering: { reference: "bullets", level: 0 },
    spacing: { after: 100 },
    children: [new TextRun({ text })],
  });
}

function codeBlock(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const lines = content.split(/\r?\n/);
  return lines.map(
    (line) =>
      new Paragraph({
        spacing: { after: 0 },
        shading: { type: ShadingType.CLEAR, fill: "F2F2F2" },
        children: [new TextRun({ text: line.length ? line : " ", font: "Consolas", size: 16 })],
      })
  );
}

function codeFileSection(title, fileName) {
  return [h3(title), ...codeBlock(path.join(VHDL, fileName)), new Paragraph({ text: "", spacing: { after: 200 } })];
}

function simpleTable(headerRow, rows, colWidths) {
  const totalWidth = colWidths.reduce((a, b) => a + b, 0);
  const mkCell = (text, header) =>
    new TableCell({
      width: { size: colWidths[0], type: WidthType.DXA },
      shading: header ? { type: ShadingType.CLEAR, fill: "1F4E8C" } : undefined,
      children: [
        new Paragraph({
          children: [new TextRun({ text: String(text), bold: !!header, color: header ? "FFFFFF" : "000000", size: 20 })],
        }),
      ],
    });

  const buildRow = (cells, header) =>
    new TableRow({
      children: cells.map((c, i) =>
        new TableCell({
          width: { size: colWidths[i], type: WidthType.DXA },
          shading: header ? { type: ShadingType.CLEAR, fill: "1F4E8C" } : undefined,
          children: [
            new Paragraph({
              children: [new TextRun({ text: String(c), bold: !!header, color: header ? "FFFFFF" : "000000", size: 20 })],
            }),
          ],
        })
      ),
    });

  return new Table({
    width: { size: totalWidth, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: [buildRow(headerRow, true), ...rows.map((r) => buildRow(r, false))],
  });
}

const sections = [];

// ---------------------------------------------------------------
// PORTADA
// ---------------------------------------------------------------
sections.push(
  new Paragraph({ text: "", spacing: { before: 600 } }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: "ESCUELA DE INGENIERÍA ELÉCTRICA Y ELECTRÓNICA", bold: true, size: 26 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [new TextRun({ text: "PROGRAMA ACADÉMICO DE INGENIERÍA ELECTRÓNICA", bold: true, size: 24 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 600 },
    children: [new TextRun({ text: "CURSO: SISTEMAS DIGITALES II", bold: true, size: 24 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 100 },
    children: [new TextRun({ text: "Aplicaciones prácticas de contadores y divisores de frecuencia", bold: true, size: 30 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 800 },
    children: [new TextRun({ text: "Práctica N.º 2 — Módulo 1: Reloj digital con alarma y cronómetro", size: 26 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
    children: [new TextRun({ text: "Autor(es): [Nombre del/los estudiante(s)]", size: 22 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
    children: [new TextRun({ text: "Docente: [Nombre del docente]", size: 22 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 80 },
    children: [new TextRun({ text: "Tarjeta de desarrollo: Altera DE2-70", size: 22 })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 1200 },
    children: [new TextRun({ text: "Fecha: [dd/mm/aaaa]", size: 22 })],
  }),
  new Paragraph({ children: [new PageBreak()] })
);

// ---------------------------------------------------------------
// 1. INTRODUCCIÓN
// ---------------------------------------------------------------
sections.push(
  h1("1. Introducción"),
  p(
    "Esta práctica tiene como propósito estudiar el funcionamiento de los contadores digitales y su aplicación como divisores de frecuencia y como acumuladores de cuenta, para integrarlos en el diseño de un reloj digital con alarma (reloj despertador) y de un cronómetro, implementados sobre la tarjeta de desarrollo Altera DE2-70."
  ),
  p(
    "Para alcanzar estos objetivos se siguió una estrategia de diseño jerárquico ascendente (bottom-up): en primer lugar se diseñó y analizó un contador módulo N genérico y parametrizable, equivalente funcional de la megafunción lpm_counter de Altera propuesta en la guía; a partir de este bloque básico se construyeron los divisores de frecuencia \"Divide por 50\" y \"Divide por 60\", y los acumuladores de cuenta 0-59 y 0-23. Estos bloques se combinaron para formar el reloj digital de la Figura 2, al cual se le agregó un módulo de alarma programable por dipswitches y un módulo de cronómetro independiente que reutiliza el mismo acumulador 0-59 diseñado para el reloj."
  ),
  p(
    "El diseño completo se describe en lenguaje VHDL en lugar de utilizarse directamente la megafunción gráfica lpm_counter del MegaWizard de Quartus; esta decisión, junto con las demás modificaciones realizadas frente al esquema propuesto en la guía, se explica y justifica en la sección 4.8. Todo el código fuente, los diagramas de bloques y las formas de onda esperadas para cada etapa se presentan y analizan a lo largo de la sección de Resultados y análisis."
  ),
  p(
    "Nota importante: en el entorno donde se elaboró este informe no fue posible ejecutar Quartus Prime ni programar físicamente la tarjeta DE2-70. Las formas de onda mostradas en las Figuras 1(b), 4 y 5 fueron obtenidas mediante un análisis funcional del código VHDL y graficadas de forma analítica (no son capturas del simulador de Quartus). Se recomienda que, antes de entregar el informe final, el estudiante compile el proyecto en Quartus, ejecute la simulación con ModelSim/Quartus Simulator y reemplace estas figuras por las capturas reales, además de verificar el funcionamiento sobre la tarjeta física, tal como lo exige la guía.",
    { italics: true }
  )
);

// ---------------------------------------------------------------
// 2. RESULTADOS Y ANÁLISIS
// ---------------------------------------------------------------
sections.push(h1("2. Resultados y análisis"));

sections.push(
  h2("2.1 Metodología de diseño y contador módulo N genérico"),
  p(
    "El bloque fundamental de todo el diseño es la entidad contador_modulo_n (Anexo A.2), un contador síncrono parametrizable en ancho (ANCHO) y en módulo (MODULO), con entrada de reloj, clear asíncrono activo en bajo, habilitación de conteo (en), carga síncrona (carga) y una salida de acarreo (cout) que se activa durante un ciclo de reloj cuando la cuenta alcanza MODULO-1. Este bloque cumple la misma función que la megafunción lpm_counter de Altera utilizada en la guía original, pero al describirse en VHDL puro resulta portable entre versiones de Quartus y permite reutilizar una única descripción para todos los módulos de conteo requeridos (16, 3, 6, 10, 50, 60 y 1.000.000), cambiando únicamente sus genéricos."
  ),
  p("La Tabla 1 resume las instancias de este contador utilizadas en el proyecto.")
);

sections.push(
  simpleTable(
    ["Instancia", "Módulo", "Ancho (bits)", "Función en el diseño"],
    [
      ["mod16_counter (Fig. 1a)", "16", "4", "Ejemplo introductorio de división de frecuencia con FF-D"],
      ["Etapa 1 de divisor_50", "1.000.000", "20", "Reloj de 50 MHz -> 50 Hz"],
      ["Etapa 2 de divisor_50 (\"Divide por 50\")", "50", "6", "50 Hz -> 1 Hz (1 pulso por segundo)"],
      ["divisor_60 (x2, \"Divide por 60\")", "60", "6", "segundos->minutos y minutos->horas"],
      ["Unidades de acumulador_59", "10", "4", "Dígito de unidades de segundos/minutos"],
      ["Decenas de acumulador_59", "6", "4", "Dígito de decenas de segundos/minutos (0-5)"],
      ["Unidades de acumulador_23", "10", "4", "Dígito de unidades de horas"],
      ["Decenas de acumulador_23", "3", "4", "Dígito de decenas de horas (0-2)"],
    ],
    [3600, 1600, 1600, 3260]
  ),
  new Paragraph({ text: "", spacing: { after: 200 } }),
  figCaption("Tabla 1. Instancias del contador genérico usadas en el proyecto.")
);

sections.push(...figure("fig01a_contador_mod16.png", 560, 187, "Figura 1(a). Contador módulo 16 implementado con flip-flops D."));
sections.push(...figure("fig01b_sim_mod16.png", 560, 373, "Figura 1(b). Simulación analítica del contador módulo 16: cada salida Qi divide la frecuencia de la anterior entre 2."));
sections.push(
  p(
    "Como se observa en la Figura 1(b), cada salida Qi cambia de estado con la mitad de la frecuencia de la salida anterior (Q0 a f_clk/2, Q1 a f_clk/4, Q2 a f_clk/8, Q3 a f_clk/16), lo que ilustra el principio básico usado después en los divisores de frecuencia del reloj digital: encadenar etapas de conteo para dividir progresivamente una frecuencia de entrada."
  )
);

// ---------------------------------------------------------------
sections.push(h2("2.2 Divisores de frecuencia: \"Divide por 50\" y \"Divide por 60\""));
sections.push(
  p(
    "La función de un divisor de frecuencia en este diseño es puramente temporal: a partir de una señal periódica de entrada genera un pulso de habilitación (un único ciclo de reloj en alto) cada N periodos de la señal de entrada, sin conservar ni mostrar el valor numérico de la cuenta. El bloque \"Divide por 50\" (Figura 3) recibe el reloj de 50 MHz de la tarjeta DE2-70 y lo reduce en dos etapas: primero un contador módulo 1.000.000 lo lleva a 50 Hz, y después un segundo contador módulo 50 (el bloque \"Divide por 50\" propiamente dicho) genera la señal pulso_1hz, un pulso por segundo."
  )
);
sections.push(...figure("fig03_divide_por_50.png", 500, 144, "Figura 3. Contador \"Divide por 50\"."));
sections.push(
  p(
    "A partir de pulso_1hz, el primer bloque \"Divide por 60\" (Figura 4) cuenta 60 pulsos de un segundo y genera pulso_1min, un pulso por minuto; ese pulso alimenta un segundo bloque \"Divide por 60\" (Figura 5) que, de la misma manera, genera pulso_1hora, un pulso por hora. En ambos casos la señal de salida corresponde al bit de acarreo (cout) del contador módulo 60, equivalente al bit más significativo mencionado en la guía; en la implementación con contador_modulo_n dicho acarreo ya se obtiene en la polaridad correcta (activo alto durante un ciclo) por lo que no es necesario negarlo externamente, a diferencia de la salida cruda del bit más significativo de un lpm_counter en modo binario puro."
  )
);
sections.push(...figure("fig04_reloj_minutos.png", 500, 167, "Figura 4. Señal de reloj de los minutos: pulso_1min se genera cada 60 pulsos de pulso_1hz."));
sections.push(...figure("fig05_reloj_horas.png", 500, 167, "Figura 5. Señal de reloj de las horas: pulso_1hora se genera cada 60 pulsos de pulso_1min."));
sections.push(
  simpleTable(
    ["Bloque", "Señal de entrada", "Módulo", "Señal de salida", "Periodo de salida"],
    [
      ["Etapa 1 (prescaler)", "CLOCK_50 (50 MHz)", "1.000.000", "50 Hz interno", "20 ms"],
      ["\"Divide por 50\"", "50 Hz", "50", "pulso_1hz", "1 s"],
      ["\"Divide por 60\" #1", "pulso_1hz", "60", "pulso_1min", "60 s"],
      ["\"Divide por 60\" #2", "pulso_1min", "60", "pulso_1hora", "3600 s"],
    ],
    [2400, 2400, 1600, 2200, 1460]
  ),
  new Paragraph({ text: "", spacing: { after: 200 } }),
  figCaption("Tabla 2. Resumen de la cadena de divisores de frecuencia del reloj digital.")
);

// ---------------------------------------------------------------
sections.push(h2("2.3 Acumuladores de cuenta: semejanzas, diferencias y funcionamiento"));
sections.push(
  p(
    "Tanto los divisores de frecuencia como los acumuladores de cuenta se construyen internamente con la misma entidad contador_modulo_n, y ambos son circuitos secuenciales síncronos cuya cuenta avanza con cada pulso de habilitación. La diferencia fundamental está en su propósito y en la información que conservan:"
  )
);
sections.push(
  bullet(
    "Los divisores de frecuencia (\"Divide por 50\" y \"Divide por 60\") solo generan una señal de temporización: su valor numérico interno no se muestra ni se usa fuera del bloque, únicamente su bit de acarreo. No requieren entrada de carga ni decodificación a 7 segmentos."
  ),
  bullet(
    "Los acumuladores de cuenta (0-59 y 0-23) sí conservan y exponen el valor de la cuenta en formato BCD (decenas y unidades), porque ese valor debe visualizarse en los displays de 7 segmentos. Por esta razón incluyen una entrada de carga síncrona (carga) que permite ajustar manualmente su valor mediante los dipswitches, funcionalidad que los divisores de frecuencia no necesitan."
  ),
  bullet(
    "Los acumuladores de 0-59 (segundos y minutos) están formados por un contador módulo 10 (unidades) y uno módulo 6 (decenas): al ser 60 = 6 × 10 el conteo se completa de forma natural sin lógica adicional, ya que el contador módulo 6 vuelve a 0 exactamente cuando su antecesor módulo 10 completa 6 ciclos."
  ),
  bullet(
    "El acumulador de 0-23 (horas) no puede formarse de la misma manera porque 24 no es múltiplo de un módulo \"redondo\" combinado de forma tan directa con un contador módulo 10 sin restricción: un contador módulo 3 (decenas) y uno módulo 10 (unidades) producirían, sin más, la secuencia 00-29. Por ello se añadió una capa de lógica combinacional que detecta la condición decenas = 2 y unidades = 3 (es decir, la hora 23) y fuerza, mediante la misma entrada de carga síncrona, el reinicio simultáneo de ambos contadores a 0 en el siguiente pulso de habilitación, logrando así la secuencia correcta 00-23."
  )
);
sections.push(...figure("fig06_acumulador_59.png", 520, 173, "Figura 6. Circuito acumulador de cuentas de 0 a 59 (segundos/minutos)."));
sections.push(...figure("fig07_acumulador_23.png", 520, 186, "Figura 7. Circuito acumulador de cuentas de 0 a 23 (horas), con lógica combinacional de reinicio."));

sections.push(
  h2("2.4 Decodificación BCD a 7 segmentos"),
  p(
    "Cada dígito BCD de los acumuladores se convierte a código de 7 segmentos mediante la entidad bcd7seg, funcionalmente equivalente al circuito integrado 74LS47. Como los displays de la DE2-70 son de ánodo común, las salidas son activas en bajo (un segmento se enciende con un '0' lógico). La Figura 8 ilustra esta etapa para el caso de los segundos; la misma estructura se repite para minutos y horas, y para la hora de la alarma cuando ésta se selecciona para visualización."
  )
);
sections.push(...figure("fig08_bcd7seg_segundos.png", 520, 162, "Figura 8. Decodificadores BCD a 7 segmentos para el caso de los segundos."));

// ---------------------------------------------------------------
sections.push(h2("2.5 Sistema de alarma (reloj despertador)"));
sections.push(
  p(
    "El sistema de alarma añade al reloj digital las siguientes características, exigidas en la guía: ajuste de la hora actual y de la hora de la alarma mediante dipswitches, un switch para alternar la visualización entre la hora actual y la hora de la alarma, y la desactivación automática de la alarma al cabo de un minuto o mediante un pulsador. La Figura A.1 presenta el diagrama de bloques completo del sistema."
  )
);
sections.push(...figure("figA1_bloques_alarma.png", 620, 315, "Figura A.1. Diagrama de bloques completo del sistema de alarma."));
sections.push(
  h3("Descripción de cada bloque"),
  bullet("Acumuladores hora actual (hh:mm): entregan continuamente el valor de la hora y los minutos vigentes, generados como se describió en la sección 2.3."),
  bullet("Dipswitches SW: codifican en BCD la hora y los minutos que se desean programar, ya sea para la hora actual o para la alarma, según la posición del selector de modo."),
  bullet("Selector de modo SW(13): determina si el valor de los dipswitches, al presionar el pulsador de carga, se escribe en los acumuladores de la hora actual o en el registro de la hora de la alarma."),
  bullet("Pulsador KEY(1) \"cargar\" (anti-rebote): genera un pulso limpio de un ciclo de reloj que dispara la carga síncrona del valor de los dipswitches en el destino seleccionado."),
  bullet("Registro hora de alarma: almacena de forma persistente la hora y los minutos programados para la alarma, independientemente del valor instantáneo de los dipswitches."),
  bullet("Comparador digital: compara continuamente, dígito a dígito, la hora actual con la hora de alarma programada."),
  bullet("FSM de activación / temporizador de 60 s: al detectar coincidencia activa la señal alarma_activa; la mantiene activa hasta que transcurran 60 pulsos de 1 Hz (un minuto) o hasta que se presione el pulsador KEY(0) \"ack\"."),
  bullet("Pulsador KEY(0) \"ack\" (anti-rebote): permite silenciar manualmente la alarma en cualquier momento."),
  bullet("Selector de visualización SW(17): elige si los displays de 7 segmentos muestran la hora actual o la hora de la alarma programada."),
  bullet("Buzzer / LEDR(0): indicador de salida que se activa mientras alarma_activa está en alto (en la tarjeta DE2-70 puede conectarse a un LED, o a un transductor piezoeléctrico a través de una etapa de potencia si se dispone de uno).")
);

sections.push(
  h3("Implementación circuital completa de la alarma"),
  p(
    "El módulo alarma.vhd (Anexo A.6) integra el registro de la hora de alarma, el comparador y la máquina de estados de activación/temporización. Se apoya en el módulo antirebote.vhd (Anexo A.7) para sincronizar y depurar el rebote mecánico de los pulsadores KEY, y se conecta en el nivel superior reloj_despertador_top.vhd (Anexo A.8), que además resuelve el mapeo de pines de la DE2-70 (Tabla 3) y el multiplexor de visualización hora actual/alarma."
  )
);
sections.push(
  simpleTable(
    ["Señal física DE2-70", "Función"],
    [
      ["CLOCK_50", "Reloj del sistema, 50 MHz"],
      ["KEY(0)", "Apagar/reconocer alarma (ack)"],
      ["KEY(1)", "Cargar hora actual o alarma (según SW(13))"],
      ["KEY(2)", "Cronómetro: marcha / paro"],
      ["KEY(3)", "Cronómetro: reset a 00:00"],
      ["SW(3..0)", "Unidades de hora a programar (BCD)"],
      ["SW(5..4)", "Decenas de hora a programar (0-2)"],
      ["SW(9..6)", "Unidades de minuto a programar (BCD)"],
      ["SW(12..10)", "Decenas de minuto a programar (0-5)"],
      ["SW(13)", "Modo de ajuste: 0 = hora actual, 1 = hora de alarma"],
      ["SW(17)", "Selector de visualización: 0 = hora actual, 1 = hora de alarma"],
      ["LEDR(0)", "Indicador de alarma activa (a buzzer/LED)"],
      ["HEX5..HEX0", "Displays de horas, minutos y segundos (o alarma, según SW(17))"],
    ],
    [3200, 6260]
  ),
  new Paragraph({ text: "", spacing: { after: 200 } }),
  figCaption("Tabla 3. Mapeo de pines utilizado en la DE2-70 para el reloj con alarma.")
);

sections.push(
  h2("2.6 Cronómetro"),
  p(
    "Tomando como base el mismo bloque acumulador_59 diseñado para el reloj, se implementó un cronómetro digital (cronometro.vhd, Anexo A.9) que cuenta minutos y segundos (MM:SS). Un biestable interno (corriendo) se conmuta con el pulsador KEY \"marcha/paro\" (previamente depurado por antirebote.vhd) y habilita o congela el avance del acumulador de segundos; el acarreo del acumulador de segundos habilita, a su vez, el acumulador de minutos, exactamente igual que en el reloj principal. El pulsador \"reset\" detiene el cronómetro y fuerza ambos acumuladores a 00 mediante su entrada de carga síncrona."
  ),
  p(
    "Se incluye además un nivel superior independiente, cronometro_top.vhd (Anexo A.10), que permite sintetizar el cronómetro como un proyecto autónomo en la DE2-70 usando únicamente CLOCK_50, dos pulsadores (KEY(0) marcha/paro, KEY(1) reset) y cuatro displays de 7 segmentos (HEX3..HEX0) para minutos y segundos."
  )
);

sections.push(
  h2("2.7 Simulaciones"),
  p(
    "Dado que en el entorno de elaboración de este informe no se contó con Quartus Prime instalado, las simulaciones que se muestran (Figuras 1(b), 4 y 5) se obtuvieron mediante un análisis funcional exhaustivo del código VHDL, replicando el comportamiento ciclo a ciclo que produciría el simulador nativo de Quartus/ModelSim para cada contador y divisor. La Tabla 2 resume los periodos resultantes en cada etapa, los cuales fueron verificados analíticamente: 50 MHz / 1.000.000 = 50 Hz; 50 Hz / 50 = 1 Hz; 1 Hz / 60 = 1/60 Hz (minutos); (1/60) Hz / 60 = 1/3600 Hz (horas), consistente con lo esperado para un reloj de tiempo real."
  ),
  p(
    "Se recomienda complementar esta sección, antes de la entrega final, con capturas reales del simulador de formas de onda de Quartus para el contador módulo 16 (Figura 1b), para los bloques divisores y para la máquina de estados de la alarma, verificando en particular: (1) el instante exacto de los acarreos de cada contador, (2) el comportamiento del acumulador de horas alrededor de la transición 23 -> 00, y (3) la desactivación de la alarma tanto por temporización de 60 s como por el pulsador de reconocimiento.",
    { italics: true }
  )
);

sections.push(
  h2("2.8 Cambios realizados respecto al diagrama esquemático propuesto en la guía"),
  bullet(
    "Se reemplazó la megafunción gráfica lpm_counter (generada con el MegaWizard de Quartus) por una entidad VHDL genérica y parametrizable, contador_modulo_n, funcionalmente equivalente pero independiente de la versión de Quartus y más fácil de documentar, simular y reutilizar en todos los módulos de conteo del proyecto."
  ),
  bullet(
    "Se agregó el módulo antirebote.vhd, no detallado en la guía, para sincronizar con el reloj del sistema y depurar el rebote mecánico de los pulsadores KEY utilizados en la carga de hora/alarma y en el control del cronómetro; sin este bloque, un único accionamiento del pulsador podría interpretarse como varios eventos de carga o de arranque/paro."
  ),
  bullet(
    "Se incorporó explícitamente una entrada de carga síncrona (carga) en cada contador_modulo_n, lo cual permite implementar de manera directa el ajuste manual de la hora actual y de la hora de alarma exigido por la práctica, funcionalidad que la guía menciona como requisito pero no desarrolla a nivel de circuito."
  ),
  bullet(
    "Para las horas se optó por describir la lógica combinacional de reinicio (23 -> 00) como una condición explícita sobre las salidas de los contadores módulo 3 y módulo 10, en lugar de una red de compuertas discretas, lo que simplifica la verificación funcional sin cambiar el comportamiento esperado."
  )
);

// ---------------------------------------------------------------
// 3. INVESTIGACIÓN
// ---------------------------------------------------------------
sections.push(
  h1("3. Investigación: tipos de contadores digitales"),
  p(
    "Un contador digital es un circuito secuencial que recorre una secuencia predeterminada de estados en respuesta a pulsos de reloj u otras señales de entrada. A continuación se resumen los criterios de clasificación más relevantes y sus aplicaciones típicas."
  ),
  h2("3.1 Según la sincronización interna"),
  bullet(
    "Contadores asíncronos (ripple): cada flip-flop se dispara con la salida del flip-flop anterior en lugar de con el reloj del sistema; son sencillos de implementar pero acumulan retardos de propagación en cascada, lo que limita su velocidad máxima y puede producir estados transitorios (glitches) en la decodificación de salidas."
  ),
  bullet(
    "Contadores síncronos: todos los flip-flops se disparan simultáneamente con la misma señal de reloj; requieren más lógica combinacional para calcular el siguiente estado, pero eliminan la acumulación de retardos y son la opción preferida en diseños de alta velocidad, como el contador_modulo_n utilizado en esta práctica."
  ),
  h2("3.2 Según el sentido y el patrón de conteo"),
  bullet("Contadores ascendentes (up): incrementan su valor en cada pulso habilitado."),
  bullet("Contadores descendentes (down): decrementan su valor en cada pulso habilitado."),
  bullet("Contadores ascendente/descendente (up-down): pueden alternar el sentido de conteo mediante una entrada de control, útiles en aplicaciones como control de posición o balanzas digitales."),
  bullet("Contadores módulo N: recorren N estados antes de reiniciar (por ejemplo, módulo 10, 16, 50 o 60, como los usados en esta práctica); permiten construir divisores de frecuencia de cualquier factor entero."),
  bullet("Contadores en anillo (ring counter): un registro de desplazamiento realimentado en el que circula un único '1' (o '0'); se emplean en secuenciadores y generadores de tiempos de control."),
  bullet("Contador Johnson (torcido / twisted-ring): variante del contador en anillo donde se realimenta la salida negada, logrando 2N estados con N flip-flops y una decodificación de estado más sencilla."),
  bullet("Contadores BCD (década): cuentan de 0 a 9 y reinician, utilizados para presentar información numérica en displays de 7 segmentos, como los acumuladores de esta práctica."),
  h2("3.3 Según la técnica de acarreo"),
  bullet("Contadores con acarreo serie (ripple carry): el acarreo se propaga etapa por etapa, similar al contador asíncrono."),
  bullet("Contadores con acarreo anticipado (carry look-ahead): calculan el acarreo de cada etapa de forma paralela mediante lógica adicional, reduciendo el retardo total en contadores de muchos bits a costa de mayor área."),
  h2("3.4 Aplicaciones típicas"),
  bullet("División de frecuencia (osciladores de tiempo real, generación de baud rate en comunicaciones seriales)."),
  bullet("Temporización y control de eventos (como el reloj despertador y el cronómetro de esta práctica)."),
  bullet("Generación de direcciones para lectura/escritura secuencial de memorias."),
  bullet("Secuenciación de máquinas de estados y generación de señales de control en procesadores y controladores digitales."),
  bullet("Conteo de eventos discretos (sensores, pulsos de encoders, etc.).")
);

// ---------------------------------------------------------------
// 4. CONCLUSIONES
// ---------------------------------------------------------------
sections.push(
  h1("4. Conclusiones"),
  bullet("Un único bloque de contador módulo N, parametrizable en ancho y módulo, es suficiente para construir de forma jerárquica todos los divisores de frecuencia y acumuladores de cuenta requeridos por un reloj digital completo, lo que reduce significativamente el esfuerzo de diseño y facilita su verificación."),
  bullet("Los divisores de frecuencia y los acumuladores de cuenta comparten la misma estructura interna, pero cumplen roles distintos: los primeros solo generan una base de tiempo (un pulso periódico), mientras que los segundos deben además conservar, permitir ajustar y presentar el valor numérico de la cuenta."),
  bullet("Cuando el módulo total requerido no es un múltiplo \"limpio\" de submódulos estándar (como ocurre con 24 = 3 × 10, que produciría naturalmente 0-29), es necesario agregar una capa de lógica combinacional que detecte el estado límite y fuerce el reinicio mediante la entrada de carga síncrona del contador."),
  bullet("La incorporación de un módulo de anti-rebote es indispensable en cualquier diseño que dependa de pulsadores mecánicos para eventos discretos (ajuste de hora, arranque de cronómetro, reconocimiento de alarma), ya que sin él un solo accionamiento físico puede generar múltiples pulsos lógicos espurios."),
  bullet("Reutilizar el acumulador de 0-59 diseñado para el reloj en el diseño del cronómetro confirma la ventaja de un diseño modular: la misma entidad VHDL, sin modificaciones, sirve para dos aplicaciones distintas simplemente cambiando la señal que la habilita.")
);

// ---------------------------------------------------------------
// 5. OBSERVACIONES Y COMENTARIOS
// ---------------------------------------------------------------
sections.push(
  h1("5. Observaciones y comentarios"),
  p(
    "El principal inconveniente durante la elaboración de este informe fue la imposibilidad de ejecutar Quartus Prime y de programar físicamente la tarjeta DE2-70 en el entorno disponible; por esta razón las formas de onda presentadas son el resultado de un análisis funcional cuidadoso del código VHDL y no capturas directas del simulador. Se sugiere que el estudiante, antes de la entrega, compile el proyecto, revise el reporte de síntesis (uso de recursos, advertencias de latches inferidos, etc.), simule las formas de onda reales y verifique el circuito sobre la tarjeta física, poniendo especial atención a la transición 23 -> 00 del acumulador de horas y a la correcta depuración del rebote en los pulsadores."
  ),
  p(
    "Un punto interesante encontrado durante la investigación es que la elección entre contadores síncronos y asíncronos no es solo una cuestión de velocidad: en un reloj digital como el de esta práctica, un contador asíncrono introduciría glitches en las señales de acarreo que, al usarse como habilitación de la siguiente etapa (segundos a minutos, minutos a horas), podrían provocar incrementos espurios ocasionales; el uso de contadores síncronos, todos referenciados al mismo reloj de 50 MHz, evita este riesgo por completo."
  ),
  p(
    "Finalmente, se sugiere para una futura iteración del diseño explorar la implementación de un modo de \"ajuste rápido\" (por ejemplo, manteniendo presionado el pulsador de carga) para facilitar la programación de la hora sin tener que manipular los dipswitches bit a bit, así como añadir una segunda etapa de multiplexación temporal de los displays si se desea reducir el número de pines de E/S utilizados."
  )
);

// ---------------------------------------------------------------
// 6. BIBLIOGRAFÍA
// ---------------------------------------------------------------
sections.push(
  h1("6. Bibliografía"),
  bullet("Manual de la tarjeta DE2-70. Altera Corporation."),
  bullet("Altera Corporation. LPM_COUNTER Megafunction User Guide."),
  bullet("WAKERLY, John F. Diseño Digital: Principios y Prácticas. Prentice Hall Hispanoamericana. Tercera edición. México. 2001."),
  bullet("WAKERLY, John F. Digital Design: Principles and Practices. Pearson. 5th Edition. 2018."),
  bullet("Guía de práctica N.º 2, Módulo 1: Aplicaciones prácticas de contadores y divisores de frecuencia. Curso Sistemas Digitales II.")
);

// ---------------------------------------------------------------
// ANEXO: CÓDIGO FUENTE VHDL
// ---------------------------------------------------------------
sections.push(new Paragraph({ children: [new PageBreak()] }));
sections.push(h1("Anexo A. Código fuente VHDL completo"));
sections.push(...codeFileSection("A.1 mod16_counter.vhd", "mod16_counter.vhd"));
sections.push(...codeFileSection("A.2 contador_modulo_n.vhd", "contador_modulo_n.vhd"));
sections.push(...codeFileSection("A.3 divisor_50.vhd", "divisor_50.vhd"));
sections.push(...codeFileSection("A.4 divisor_60.vhd", "divisor_60.vhd"));
sections.push(...codeFileSection("A.5 acumulador_59.vhd", "acumulador_59.vhd"));
sections.push(...codeFileSection("A.5b acumulador_23.vhd", "acumulador_23.vhd"));
sections.push(...codeFileSection("A.5c bcd7seg.vhd", "bcd7seg.vhd"));
sections.push(...codeFileSection("A.6 alarma.vhd", "alarma.vhd"));
sections.push(...codeFileSection("A.7 antirebote.vhd", "antirebote.vhd"));
sections.push(...codeFileSection("A.8 reloj_despertador_top.vhd", "reloj_despertador_top.vhd"));
sections.push(...codeFileSection("A.9 cronometro.vhd", "cronometro.vhd"));
sections.push(...codeFileSection("A.10 cronometro_top.vhd", "cronometro_top.vhd"));

const doc = new Document({
  numbering: {
    config: [
      {
        reference: "bullets",
        levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 460, hanging: 260 } } } }],
      },
    ],
  },
  styles: {
    default: {
      document: { run: { font: "Calibri", size: 22 } },
    },
  },
  sections: [
    {
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 1440, bottom: 1440, left: 1440, right: 1440 },
        },
      },
      children: sections,
    },
  ],
});

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(path.join(__dirname, "Informe_Lab2_SDII.docx"), buffer);
  console.log("Documento generado.");
});
