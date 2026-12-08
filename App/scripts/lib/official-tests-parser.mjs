import { b1t6FuentesReferences } from "../../src/data/b1t6-fuentes-references.mjs";
import { buildB1T6Explanation } from "./b1t6-official-explanations.mjs";
import { b3t7ArchitectureReferences } from "../../src/data/b3t7-architecture-references.mjs";
import { getB3T7OfficialNote } from "./b3t7-official-explanations.mjs";
import { formatOfficialExplanation } from "./official-question-note.mjs";
import { b3t6References } from "../../src/data/b3t6-references.mjs";
import { buildB3T6OfficialExplanation } from "./b3t6-official-explanations.mjs";
import { buildB1T7OfficialExplanation } from "./b1t7-official-explanations.mjs";
import { parseLayoutOfficialTest } from "./layout-official-test.mjs";

const optionIds = ["a", "b", "c", "d"];

const noisePatterns = [
  /^PABLO ARELLANO$/i,
  /^www\.theglobeformacion\.com$/i,
  /^P[aá]gina \d+$/i,
  /^TAI$/i,
  /^[A-Z0-9]+\s+test\d*$/i,
  /^CONSTITUCI[ÓO]N ESPAÑOLA$/i,
  /^ESTRUCTURAS DE DATOS$/i,
  /^EL GOBIERNO$/i,
  /^FUENTES DEL DERECHO$/i,
  /^ARQUITECTURAS Y SERVICIOS WEB$/i,
  /^JAKARTA EE Y \.NET$/i,
  /^POL[ÍI]TICAS DE IGUALDAD(?: DE G[ÉE]NERO)?$/i,
  /^PREPARACI[ÓO]N OPOSICIONES$/i,
  /^T[ÉE]CNICOS AUXILIARES DE INFORM[ÁA]TICA$/i,
  /^\d{4}-\d{4}$/i,
  /^Bloque \d+ - Tema \d+$/i,
];

function normalizeWhitespace(value) {
  return value
    .normalize("NFC")
    .replace(/\bB\d+T\d+\s*test\b/gi, "")
    .replace(/\bSISTEMAS OPERATIVOS\b/g, "")
    .replace(/\bFUENTES DEL DERECHO\s+TAI\b/g, "")
    .replace(/\bARQUITECTURAS Y SERVICIOS WEB\s+TAI\b/g, "")
    .replace(/\bJAKARTA EE Y \.NET\s+TAI\b/g, "")
    .replace(/\bPOL[ÍI]TICAS DE IGUALDAD(?: DE G[ÉE]NERO)?\s+TAI\b/g, "")
    .replace(/\s*PABLO ARELLANO\s+www\.theglobeformacion\.com\s+Página \d+\s*/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isNoiseLine(value) {
  return noisePatterns.some((pattern) => pattern.test(value));
}

function extractSolutions(value) {
  const answers = new Map();

  for (const match of value.matchAll(/(\d+)(?:\.)?\s+([A-D])\b/g)) {
    const questionNumber = Number.parseInt(match[1], 10);
    const optionIndex = optionIds.indexOf(match[2].toLowerCase());

    if (optionIndex >= 0) {
      answers.set(questionNumber, optionIds[optionIndex]);
    }
  }

  return answers;
}

function splitQuestionBlocks(value, spacedNumbering = false) {
  const lines = value
    .replace(/\r/g, "\n")
    .replace(/\f/g, "\n")
    .split("\n")
    .map((line) => normalizeWhitespace(line))
    .filter(Boolean)
    .filter((line) => !isNoiseLine(line));

  const blocks = [];
  let currentBlock = [];

  const startsQuestion = spacedNumbering ? /^\d+\.(?:\s|$)/ : /^\d+\./;
  for (const line of lines) {
    if (startsQuestion.test(line) || /^PREGUNTA\s+\d+\s*$/i.test(line)) {
      if (currentBlock.length > 0) {
        blocks.push(currentBlock.join("\n"));
      }

      currentBlock = [line];
      continue;
    }

    if (currentBlock.length > 0) {
      currentBlock.push(line);
    }
  }

  if (currentBlock.length > 0) {
    blocks.push(currentBlock.join("\n"));
  }

  return blocks;
}

function extractOptions(block) {
  // Some academy PDFs place a) and b) on the same visual row. The line
  // normalizer removes column spacing, so any whitespace may separate options.
  const rawMarkers = [
    ...block.matchAll(/(?:^|\n|\s)([a-d])\)\s*/gmi),
    ...block.matchAll(/(?:^|\n)([A-D])\s+/gm),
  ].sort((left, right) => (left.index ?? 0) - (right.index ?? 0));
  const markers = [];

  for (const marker of rawMarkers) {
    if (marker[1].toLowerCase() !== optionIds[markers.length]) {
      continue;
    }

    markers.push(marker);

    if (markers.length === optionIds.length) {
      break;
    }
  }

  if (markers.length !== 4) {
    return null;
  }

  const questionNumberMatch = block.match(/^(?:PREGUNTA\s+)?(\d+)(?:\.\s*)?/i);

  if (!questionNumberMatch) {
    return null;
  }

  const questionNumber = Number.parseInt(questionNumberMatch[1], 10);
  const prompt = normalizeWhitespace(block.slice(questionNumberMatch[0].length, markers[0].index));
  const options = markers.map((marker, index) => {
    const start = marker.index + marker[0].length;
    const end = markers[index + 1]?.index ?? block.length;
    return {
      id: optionIds[index],
      label: normalizeWhitespace(block.slice(start, end)),
    };
  });

  return { questionNumber, prompt, options };
}

const explanationRules = [
  {
    match: /Ley 19\/2013|publicidad activa|Portal de Transparencia|sociedades mercantiles|información institucional|información de relevancia jurídica|información económica/i,
    text: "La Ley 19/2013 distingue las obligaciones de publicidad activa y exige difundir de oficio la información relevante. La respuesta correcta aplica el ámbito subjetivo, el tipo de información o la obligación concreta que prevé el Título I.",
  },
  {
    match: /derecho de acceso|solicitud de acceso|información pública|terceros afectados|reelaboración|reelaboraci.n|datos personales|acceso parcial|inadmisión|inadmisi.n/i,
    text: "El derecho de acceso se ejerce respecto de información pública y está sujeto a límites, protección de datos y un procedimiento concreto. Hay que distinguir entre la admisión de la solicitud, la audiencia a terceros y la resolución de acceso.",
  },
  {
    match: /Consejo de Transparencia|buen gobierno|alto cargo|reclamación|reclamaci.n|abstención|abstenci.n/i,
    text: "El régimen de buen gobierno exige actuación responsable e imparcial de los altos cargos. El Consejo de Transparencia y Buen Gobierno vela por el cumplimiento de la Ley y garantiza el derecho de acceso en su ámbito de competencia.",
  },
  {
    match: /Agenda 2030|Objetivos de Desarrollo Sostenible|\bODS\b|desarrollo sostenible/i,
    text: "La Agenda 2030 articula 17 Objetivos de Desarrollo Sostenible y 169 metas con un enfoque universal, integrado e indivisible. Las cinco P son Personas, Planeta, Prosperidad, Paz y Alianzas.",
  },
  {
    match: /Gobierno Abierto|Alianza para el Gobierno Abierto|\bOGP\b|rendición de cuentas|rendicion de cuentas/i,
    text: "El Gobierno Abierto combina transparencia, participación, colaboración y rendición de cuentas para acercar las instituciones a la ciudadanía y mejorar la acción pública.",
  },
  {
    match: /árbol.*equilibrado/i,
    text: "Un árbol equilibrado exige que, en cada nodo, la diferencia de altura entre sus dos subárboles no sea superior a una unidad. Contar nodos no sustituye ese criterio de altura.",
  },
  {
    match: /árbol recubridor mínimo|kruskal/i,
    text: "Kruskal construye un árbol recubridor mínimo eligiendo aristas de menor peso que no formen ciclos, por lo que se aplica a grafos conexos y ponderados.",
  },
  {
    match: /Round Robin|quantum|time-slice/i,
    text: "Round Robin reparte el procesador en turnos de duración limitada mediante un quantum o time-slice. Al agotarse el turno, el proceso vuelve a la cola si todavía no ha terminado.",
  },
  {
    match: /paginación|paginacion|fragmentación interna|fragmentacion interna/i,
    text: "La paginación divide memoria y procesos en bloques de tamaño fijo. Evita la fragmentación externa, pero el último marco asignado puede quedar parcialmente desaprovechado y producir fragmentación interna.",
  },
  {
    match: /chmod|umask|permisos.*UNIX/i,
    text: "En UNIX los permisos se expresan en octal para propietario, grupo y otros. Los valores 4, 2 y 1 representan lectura, escritura y ejecución, respectivamente; umask elimina permisos del valor base de creación.",
  },
  {
    match: /daemon|zombie|proceso.*ejecución|proceso.*ejecucion/i,
    text: "Un proceso es una instancia de un programa en ejecución. Los daemons prestan servicios en segundo plano y un zombie ya ha terminado, pero conserva su entrada hasta que su padre recoge su estado de salida.",
  },
  {
    match: /i-nodo|inode|ext4|NTFS|APFS|JFS|Reiser|sistema de ficheros/i,
    text: "Los sistemas de ficheros organizan datos y metadatos de forma distinta. En UNIX el i-nodo guarda la información de control del fichero, mientras que cada formato tiene sus propios límites y mecanismos, como journaling o extensiones.",
  },
  {
    match: /Active Directory|registro de Windows|Windows Insider|App-V|Windows 10|Windows 8|Azure/i,
    text: "Windows integra servicios de directorio, registro, virtualización de aplicaciones y servicios cloud con funciones diferenciadas. La opción válida identifica el componente y la función concreta que le atribuye el temario.",
  },
  {
    match: /Android|iOS|Firefox OS|Cocoa Touch|Gonk|móviles|moviles/i,
    text: "Las plataformas móviles se organizan por capas y versiones propias. Conviene distinguir el núcleo y el runtime de Android de las capas Core OS, Core Services, Media y Cocoa Touch de iOS, así como la arquitectura de Firefox OS.",
  },
  {
    match: /gráficos vectoriales|\bSVG\b/i,
    text: "SVG describe gráficos mediante elementos vectoriales y no como una matriz fija de píxeles; por eso puede escalar sin la pérdida propia de una imagen ráster.",
  },
  {
    match: /nacionalidad española|español de origen/i,
    text: "La Constitución regula la nacionalidad en el artículo 11 y protege de forma reforzada a los españoles de origen: no pueden ser privados de su nacionalidad.",
  },
  {
    match: /moción de censura/i,
    text: "La moción de censura española es constructiva: debe ser propuesta al menos por una décima parte del Congreso e incluir un candidato a la Presidencia del Gobierno.",
  },
  {
    match: /cuestión de confianza/i,
    text: "La cuestión de confianza la plantea el Presidente del Gobierno ante el Congreso y se entiende otorgada con mayoría simple, tras deliberación del Consejo de Ministros.",
  },
  {
    match: /integridad referencial|claves foráneas/i,
    text: "La integridad referencial evita referencias huérfanas: una clave ajena debe corresponder a una clave existente en la tabla referenciada, salvo el valor nulo cuando esté permitido.",
  },
  {
    match: /primera forma normal|\b1FN\b/i,
    text: "La primera forma normal exige valores atómicos y ausencia de grupos repetitivos. Las dependencias parciales y transitivas se tratan en formas normales posteriores.",
  },
  {
    match: /segunda forma normal|\b2FN\b/i,
    text: "La segunda forma normal parte de la 1FN y elimina dependencias parciales de atributos no clave respecto de una parte de una clave compuesta.",
  },
  {
    match: /tercera forma normal|\b3FN\b/i,
    text: "La tercera forma normal exige estar en 2FN y evitar dependencias transitivas de atributos no clave respecto de una clave candidata.",
  },
  {
    match: /modelo Entidad-Relación|diagrama Entidad/i,
    text: "El modelo Entidad-Relación describe entidades, atributos y relaciones del dominio antes de decidir las tablas físicas; la cardinalidad y la participación expresan sus reglas de negocio.",
  },
  {
    match: /dominio/i,
    text: "En el modelo relacional y en E/R, el dominio es el conjunto de valores válidos que puede tomar un atributo, no una fila, una relación ni una clave.",
  },
  {
    match: /ROLLBACK|COMMIT|SAVEPOINT/i,
    text: "COMMIT confirma los cambios de una transacción; ROLLBACK los deshace, total o parcialmente si se usa junto a un punto de guardado, mientras la transacción no se haya confirmado.",
  },
  {
    match: /transacción|Atomicidad|ACID/i,
    text: "Las propiedades ACID garantizan que una transacción se ejecute de forma fiable: atomicidad, consistencia, aislamiento y durabilidad describen aspectos distintos y complementarios.",
  },
  {
    match: /reglas? de Codd|Codd/i,
    text: "Las reglas de Codd describen requisitos del modelo relacional. La integridad de entidad y la integridad referencial forman parte de ese marco; la denominada integridad de paridad no es una de las reglas de Codd.",
  },
  {
    match: /\b(?:NoSQL|BASE)\b|escalabilidad/i,
    text: "Los sistemas NoSQL suelen priorizar distribución y escalado horizontal. Según el modelo concreto, pueden trabajar con consistencia eventual en lugar de exigir todas las garantías ACID de una transacción relacional.",
  },
  {
    match: /orientado a objetos|Object DB|Zope/i,
    text: "Una base de datos orientada a objetos almacena objetos con identidad, estado y comportamiento, y normalmente admite conceptos como clases, encapsulación y herencia.",
  },
  {
    match: /\bDDL\b|CREATE|ALTER|TRUNCATE|DROP/i,
    text: "DDL define o modifica la estructura de la base de datos: esquemas, tablas, columnas, vistas y restricciones. No se usa para consultar o manipular filas concretas.",
  },
  {
    match: /\bDML\b|SELECT|INSERT|UPDATE|DELETE/i,
    text: "DML se ocupa de consultar o manipular los datos almacenados. SELECT consulta, INSERT añade filas, UPDATE las modifica y DELETE las elimina.",
  },
  {
    match: /\bJOIN\b|combinación/i,
    text: "Un JOIN combina filas relacionadas. INNER JOIN conserva coincidencias; LEFT, RIGHT y FULL OUTER JOIN incluyen además las filas sin pareja del lado que corresponda, rellenando con NULL.",
  },
  {
    match: /GROUP BY|HAVING|agregación/i,
    text: "GROUP BY forma grupos y HAVING filtra esos grupos tras aplicar agregaciones. WHERE actúa antes de agrupar y se aplica a las filas individuales.",
  },
  {
    match: /clave primaria|PRIMARY KEY/i,
    text: "Una clave primaria identifica de forma única cada fila y no admite valores nulos. Una clave ajena, en cambio, establece una referencia hacia otra tabla.",
  },
  {
    match: /referéndum|Cortes Generales|Congreso|Senado|Tribunal Constitucional|Defensor del Pueblo/i,
    text: "La respuesta se obtiene aplicando el precepto constitucional que regula la institución consultada. Es importante distinguir las funciones de las Cortes, el Congreso, el Senado, el Tribunal Constitucional y el Defensor del Pueblo.",
  },
  {
    match: /Rey|Corona|Regencia|refrendo/i,
    text: "La Corona se regula en el Título II de la Constitución. Los actos del Rey requieren refrendo salvo las excepciones expresamente previstas, y la responsabilidad recae en quien refrenda.",
  },
];

const topicFallbacks = {
  B1T1: "La cuestión se resuelve por la literalidad de la Constitución Española, especialmente de los Títulos Preliminar, I y II. La alternativa correcta es la única que respeta el derecho, garantía u órgano que establece el precepto aplicable.",
  B1T2: "La cuestión se resuelve aplicando la regulación constitucional de las Cortes Generales, el Tribunal Constitucional o el Defensor del Pueblo. Hay que contrastar competencias, mayorías y procedimientos sin trasladarlos de una institución a otra.",
  B1T3: "La cuestión se resuelve con los artículos constitucionales sobre el Gobierno y sus relaciones con las Cortes, junto con la Ley del Gobierno. Conviene diferenciar composición, investidura, funciones y control parlamentario.",
  B1T4: "La respuesta correcta aplica el apartado concreto del temario sobre Gobierno Abierto, Ley 19/2013, derecho de acceso, buen gobierno o Agenda 2030. Hay que distinguir la publicidad activa del acceso a solicitud y comprobar los plazos, órganos y límites previstos.",
  B1T5: "La respuesta correcta se comprueba en el apartado concreto del TREBEP sobre empleo publico. Hay que distinguir el ambito, la clase de empleado, el derecho o deber, el procedimiento de carrera y provision o la situacion administrativa que corresponda.",
  B2T1: "La cuestión se resuelve aplicando la definición concreta del temario sobre representación de la información, arquitectura del procesador, componentes internos o memoria. Las alternativas incorrectas confunden unidades, registros, arquitecturas o funciones diferentes.",
  B2T2: "La cuestión se resuelve comprobando la tecnología, interfaz, unidad o función concreta de los periféricos. Hay que separar conectividad, impresión, almacenamiento, visualización y digitalización, sin intercambiar especificaciones próximas.",
  B2T3: "La respuesta correcta aplica la definición técnica exacta de la estructura, algoritmo o formato preguntado. Las alternativas restantes cambian el criterio esencial, el ámbito de aplicación o la propiedad que se está evaluando.",
  B2T4: "La respuesta correcta aplica el concepto preciso de sistemas operativos, diferenciando la gestión de procesos, memoria, archivos, plataformas Windows, UNIX/Linux y sistemas móviles.",
  B2T5: "La respuesta correcta distingue la arquitectura y las propiedades propias de cada familia de SGBD. No deben confundirse los conceptos relacionales, orientados a objetos y NoSQL ni las garantías de una transacción.",
  B3T1: "La respuesta correcta se deduce de la semántica del modelo Entidad-Relación y de la transformación o validación del diseño conceptual. La clave está en respetar cardinalidades, atributos, entidades y restricciones del modelo.",
  B3T2: "La respuesta correcta aplica las reglas del modelo relacional y de normalización. Para descartar las demás hay que comprobar dependencias funcionales, claves, integridad y el nivel de diseño al que se refiere el enunciado.",
  B3T3: "La respuesta correcta se deduce del concepto concreto de lenguajes de programacion, tipos de datos o estructura de control preguntado. Hay que distinguir las fases de traduccion, los paradigmas, los operadores y el flujo de ejecucion sin mezclar sus funciones.",
  B3T4: "La respuesta correcta distingue con precisión entre definición de estructura, manipulación de datos, control de transacciones y privilegios, además de la semántica de consultas y uniones SQL.",
  B3T5: "La respuesta correcta aplica el principio, elemento orientado a objetos, patron de diseno o diagrama UML concreto. Hay que distinguir responsabilidades, relaciones entre clases y la finalidad de cada patron o vista de modelado.",
};

const temarioReferences = {
  B3T6: b3t6References,
  B3T7: b3t7ArchitectureReferences,
  B1T6: b1t6FuentesReferences,
  B1T1: {
    fallback: "Constitución Española: estructura, Título Preliminar, Título I, garantías y Corona",
    rules: [
      [/nacionalidad|extranjeros|españoles/i, "Título I · Capítulo I: Españoles y extranjeros"],
      [/amparo|garantía|suspensi|Defensor del Pueblo/i, "Garantía y suspensión"],
      [/Rey|Corona|Regencia|refrendo|sucesión/i, "La Corona y funciones constitucionales del Rey"],
      [/derecho|libertad|igualdad|huelga|asociaci|domicilio|detención|habeas/i, "Título I · Derechos y deberes fundamentales"],
    ],
  },
  B1T2: {
    fallback: "Cortes Generales, Tribunal Constitucional y Defensor del Pueblo",
    rules: [
      [/Congreso|Diputados/i, "El Congreso de los Diputados"],
      [/Senado|senadores/i, "El Senado"],
      [/ley orgánica|ley ordinaria|decreto-ley|delegación|iniciativa|referéndum/i, "Elaboración de las leyes"],
      [/tratado|convenio internacional/i, "Tratados internacionales"],
      [/Tribunal Constitucional|recurso de inconstitucionalidad|conflicto/i, "El Tribunal Constitucional"],
      [/Defensor del Pueblo/i, "El Defensor del Pueblo"],
    ],
  },
  B1T3: {
    fallback: "El Gobierno: composición, funciones y relaciones con las Cortes Generales",
    rules: [
      [/Consejo de Ministros|Vicepresidente|Ministro|Secretario de Estado|composición/i, "Composición del Gobierno y órganos de colaboración y apoyo"],
      [/investidura|nombramiento|cese|Gobierno en funciones/i, "Nombramiento y cese"],
      [/moción de censura|cuestión de confianza|Cortes|alarma|excepción|sitio/i, "Relaciones entre el Gobierno y las Cortes Generales"],
      [/potestad reglamentaria|función ejecutiva|Presidente del Gobierno/i, "Las funciones del Gobierno"],
    ],
  },
  B1T4: {
    fallback: "Gobierno Abierto, Ley 19/2013 y Agenda 2030",
    rules: [
      [/publicidad activa|Portal de Transparencia|organigrama|contrato|informaci.n econ.mica|informaci.n de relevancia jur.dica/i, "Publicidad activa"],
      [/acceso|solicitud|l.mite|tercero|reelaboraci.n|informaci.n p.blica|datos personales/i, "Derecho de acceso a la información pública"],
      [/Consejo de Transparencia|alto cargo|buen gobierno|reclamaci.n|abstenci.n/i, "Buen gobierno y Consejo de Transparencia"],
      [/Agenda 2030|ODS|Objetivo de Desarrollo Sostenible|Naciones Unidas|desarrollo sostenible/i, "Agenda 2030 y Objetivos de Desarrollo Sostenible"],
      [/Gobierno Abierto|OGP|participaci|colaboraci|rendici.n de cuentas/i, "Gobierno Abierto y principios informadores"],
    ],
  },
  B1T5: {
    fallback: "Texto Refundido del Estatuto Basico del Empleado Publico (TREBEP)",
    rules: [
      [/art.culo 2|TREBEP se aplica|Universidades P.blicas|Administraci.n de Justicia|Centro Nacional de Inteligencia|Fuerzas y Cuerpos de Seguridad/i, "Ambito de aplicacion y personal con legislacion especifica"],
      [/empleados p.blicos|funcionario de carrera|funcionario interino|personal laboral|personal eventual|personal directivo|potestades p.blicas/i, "Clases de empleados publicos"],
      [/teletrabajo|huelga|vacaciones|permisos|permiso parental|principio .tico|principios .ticos|derechos individuales|libertad sindical/i, "Derechos, jornada, permisos y codigo de conducta"],
      [/proceso selectivo|acceso al empleo|.rgano de selecci.n|toma de posesi.n|renuncia|jubilaci.n|p.rdida de la condici.n/i, "Acceso, seleccion y condicion funcionarial"],
      [/Oferta de Empleo P.blico|planificaci.n|cuerpos y escalas|t.tulo universitario|subgrupo/i, "Planificacion, OEP y clasificacion profesional"],
      [/carrera vertical|carrera horizontal|promoci.n interna|evaluaci.n del desempe.o|complemento de carrera/i, "Carrera profesional, promocion y evaluacion"],
      [/retribuci.n|trienio|complemento espec.fico|servicios extraordinarios/i, "Retribuciones"],
      [/provisi.n|concurso|libre designaci.n|movilidad/i, "Provision y movilidad"],
      [/servicios especiales|servicio en otras Administraciones|servicio activo|suspensi.n|excedencia/i, "Situaciones administrativas"],
      [/disciplinaria|falta muy grave|falta grave|falta leve|sanci.n|prescripci.n/i, "Regimen disciplinario"],
      [/incompatibilidades|compatibilidad|segundo puesto|actividades privadas|Registros de Personal/i, "Incompatibilidades"],
    ],
  },
  B2T1: {
    fallback: "Informática básica, representación de la información y arquitectura de ordenadores",
    rules: [
      [/SRAM|DRAM|ROM|PROM|EPROM|EEPROM|FLASH|memoria interna|cach.|localidad|asociativa|LRU|FIFO|LFU|condensador/i, "Componentes internos · Memoria interna y caché"],
      [/ASCII|Unicode|UTF-?8|UTF-?16|UTF-?32|codificaci.n/i, "Unicode y codificación de textos"],
      [/bit|byte|palabra|nibble|KiB|MiB|GiB|capacidad|FLOPS|hercio/i, "Informática básica y unidades de información"],
      [/binario|octal|decimal|hexadecimal|base numérica|conversión/i, "Sistemas de numeración"],
      [/puerta|\bAND\b|\bNAND\b|\bOR\b|\bNOR\b|\bXOR\b|\bXNOR\b|lógica/i, "Funciones lógicas básicas"],
      [/sistema de informaci.n|operacional|táctico|tactico|estratégico|estrategico|dato e informaci.n/i, "Elementos y niveles de los sistemas de información"],
      [/contador de programa|\bPC\b|registro de instrucci.n|\bIR\b|\bMAR\b|\bMBR\b|\bMDR\b|ciclo de instrucci.n|direccionamiento|ALU|unidad de control|pipelining|segmentaci.n/i, "Organización del procesador · Registros y ciclo de instrucción"],
      [/Von Neumann|Harvard|Flynn|SISD|SIMD|MISD|MIMD|RISC|CISC/i, "Arquitecturas de ordenadores"],
      [/placa base|bus de datos|bus de direcciones|chipset|Northbridge|Southbridge|socket|PGA|LGA|microprocesador|GPU/i, "Componentes internos · Placa base y microprocesadores"],
      [/BIOS|UEFI|POST|arranque|boot/i, "Componentes internos · Proceso de arranque"],
    ],
  },
  B2T2: {
    fallback: "Periféricos: conectividad, impresión, almacenamiento, visualización y digitalización",
    rules: [
      [/USB|Thunderbolt|FireWire|IEEE ?1394|DVI|DisplayPort|HDMI|PCIe|SATA|SAS|NVMe|conector|puerto|carriles/i, "Conectividad y administración de periféricos"],
      [/impresora|impresión|impresion|inyección|inyeccion|láser|laser|sublimación|sublimacion|FDM|SLA|SLS|3D|toner/i, "Elementos de impresión e impresión 3D"],
      [/disco|SSD|HDD|sector|pista|cilindro|latencia|clúster|cluster|plato/i, "Elementos de almacenamiento"],
      [/monitor|pantalla|resolución|resolucion|táctil|tactil|CRT|LCD|OLED|píxel|pixel|color/i, "Elementos de visualización"],
      [/escáner|escaner|digitalización|digitalizacion|NTI|imagen electrónica|imagen electronica|metadatos|QWERTY|teclado/i, "Digitalización y periféricos de entrada"],
    ],
  },
  B2T3: {
    fallback: "Tipos abstractos y estructuras de datos",
    rules: [
      [/array|vector|registro|lista enlazada/i, "Tipos abstractos y estructuras de datos · Arrays, registros y listas"],
      [/pila|stack|cola|FIFO|LIFO|hash|diccionario|mapa/i, "Tipos abstractos y estructuras de datos · Pilas, colas, mapas y tablas hash"],
      [/árbol|arbol|inorden|preorden|posorden|AVL/i, "Tipos abstractos y estructuras de datos · Árboles"],
      [/grafo|Kruskal|Floyd|Dijkstra/i, "Tipos abstractos y estructuras de datos · Grafos y algoritmos de teoría de grafos"],
      [/búsqueda|ordenación|burbuja|complejidad|recursiv/i, "Algoritmos"],
      [/fichero|JSON|SVG|JPEG|imagen|audio|vídeo|video|documento/i, "Formatos de información y ficheros"],
    ],
  },
  B2T4: {
    fallback: "Sistemas operativos: características y elementos constitutivos",
    rules: [
      [/proceso|thread|planific|Round Robin|SJF|FCFS|daemon|zombie|concurrencia/i, "Administración de procesos y planificación"],
      [/paginación|paginacion|segmentación|segmentacion|memoria|reemplazo de páginas|fallo de página/i, "Administración de la memoria"],
      [/fichero|archivo|i-nodo|inode|ext4|NTFS|APFS|JFS|Reiser|partici/i, "Administración de archivos y sistemas de ficheros"],
      [/Windows|Active Directory|registro|Azure|App-V|Insider/i, "Sistemas Windows"],
      [/UNIX|Linux|chmod|umask|Samba|\/(etc|bin|sbin|var)|redirecci|distribución|distribucion/i, "Sistemas UNIX y Linux"],
      [/Android|iOS|Firefox OS|Cocoa Touch|Gonk|ART|móvil|movil/i, "Sistemas operativos para dispositivos móviles"],
      [/microkernel|monolít|monolit|máquina virtual|maquina virtual|sistema operativo|kernel/i, "Definición, estructura y componentes del sistema operativo"],
    ],
  },
  B2T5: {
    fallback: "Sistemas de gestión de bases de datos",
    rules: [
      [/transacción|ACID|consistencia|aislamiento|serializable/i, "Sistemas de gestión de bases de datos (SGBD)"],
      [/Oracle|PostgreSQL|MySQL|MariaDB|SQLite|SQL Server|relacional|Codd/i, "SGBD relacionales"],
      [/orientado a objetos|Zope|Object DB|OID/i, "SGBD orientado a objetos"],
      [/NoSQL|MongoDB|Redis|Cassandra|Neo4j|Bigtable|HBase|BASE/i, "SGBD NoSQL"],
      [/serie temporal|geoespacial|multimedia/i, "Otros tipos de bases de datos"],
    ],
  },
  B3T1: {
    fallback: "Modelo Entidad-Relación extendido y validación del modelo ER",
    rules: [
      [/entidad|atributo|relación|relacion|dominio|cardinalidad|correspondencia/i, "Modelo Entidad-Relación extendido"],
      [/jerarquía|jerarquia|generalización|generalizacion|especialización|especializacion|supertipo|subtipo/i, "Extensiones del modelo Entidad-Relación"],
      [/construcción|construccion|validación|validacion|verificaci/i, "Construcción y validación del modelo ER"],
    ],
  },
  B3T2: {
    fallback: "Diseño de bases de datos y normalización",
    rules: [
      [/diseño lógico|diseño logico|transformación|transformacion|modelo conceptual/i, "Diseño lógico"],
      [/diseño físico|diseño fisico|índice|indice|organización de ficheros|optimización/i, "Diseño físico"],
      [/clave|integridad|tupla|relación|relacion|dominio|álgebra|algebra/i, "El modelo lógico relacional"],
      [/forma normal|1FN|2FN|3FN|FNBC|dependencia funcional|normalización/i, "Normalización"],
    ],
  },
  B3T3: {
    fallback: "Lenguajes de programacion, tipos de datos, control de flujo y estructura de programas",
    rules: [
      [/algoritmo|programa|instrucci.n|subprograma|compilador|int.rprete|intérprete|enlazado|transpilador|c.digo fuente|código fuente|c.digo objeto|código objeto/i, "Lenguajes de programacion y traductores"],
      [/m.quina|máquina|ensamblador|alto nivel|bajo nivel|paradigma|imperativo|orientad[oa] a objetos|funcional|l.gic[oa]|lógic[oa]|declarativ[oa]|herencia|polimorfismo|encapsulamiento/i, "Clasificacion de lenguajes y paradigmas"],
      [/tipo de dato|boolean|byte|char|short|int|long|float|double|casting|tipado est.tico|tipado din.mico|tipado estático|tipado dinámico/i, "Representacion y conversion de tipos de datos"],
      [/operador|m.dulo|módulo|preincremento|postincremento|relacional|ternario|precedencia|AND|OR|NOT|XOR|bits/i, "Operadores y precedencia"],
      [/if|else|switch|case|default|while|do while|for|bucle|iteraci.n|iteración|recursiv/i, "Instrucciones condicionales, bucles y recursividad"],
      [/funci.n|función|procedimiento|par.metro|parámetro|por valor|por referencia|vector|array|registro|variable local|estructura de un programa/i, "Funciones, parametros, vectores, registros y estructura de programa"],
    ],
  },
  B3T4: {
    fallback: "Lenguajes de interrogación de bases de datos",
    rules: [
      [/DDL|CREATE|ALTER|DROP|TRUNCATE|vista|dominio|esquema/i, "Estándar ANSI SQL · Lenguaje de definición de datos (DDL)"],
      [/SELECT|INSERT|UPDATE|DELETE|JOIN|GROUP BY|HAVING|consulta/i, "Estándar ANSI SQL · Lenguaje de manipulación de datos (DML)"],
      [/GRANT|REVOKE|COMMIT|ROLLBACK|SAVEPOINT|privilegio/i, "Estándar ANSI SQL · Lenguaje de control de datos (DCL)"],
      [/procedimiento almacenado|PL\/SQL|parámetro|parametro/i, "Procedimientos almacenados"],
      [/trigger|disparador|evento/i, "Eventos y disparadores"],
      [/ODBC|JDBC|driver/i, "Estándares de conectividad: ODBC y JDBC"],
    ],
  },
  B3T5: {
    fallback: "Diseno y programacion orientada a objetos, patrones de diseno y UML",
    rules: [
      [/especificaci.n|codificaci.n|implementaci.n|prueba|mantenimiento|claridad|eficiencia/i, "Proceso de desarrollo orientado a objetos"],
      [/SOLID|responsabilidad unica|open.?closed|abierto.*cerrado|Liskov|segregaci.n.*interfaz|inversi.n.*dependencia|DRY|YAGNI|KISS|Demeter|IoC/i, "Principios generales de programacion y SOLID"],
      [/clase|objeto|instancia|atributo|m.todo|metodo|mensaje|constructor|destructor|getter|setter|visibilidad|protocolo/i, "Elementos y componentes software"],
      [/herencia|subclase|superclase|composici.n|polimorfismo|sobrecarga|sobrescritura|signatura|abstracta/i, "Herencia, composicion, polimorfismo y sobrecarga"],
      [/Singleton|Factory|Builder|Prototype|Adapter|Bridge|Composite|Decorator|Facade|Flyweight|Proxy|Observer|Strategy|Visitor|Memento|Iterator|patr.n|patron/i, "Patrones de diseno"],
      [/UML|diagrama|asociaci.n|agregaci.n|despliegue|caso de uso|actor|secuencia|estado|componente|paquete/i, "Lenguaje de Modelado Unificado (UML)"],
    ],
  },
};

function resolveTemarioReference(code, prompt, correctLabel) {
  const reference = temarioReferences[code];

  if (!reference) {
    return "Referencia del temario: apartado correspondiente del tema.";
  }

  const source = `${prompt} ${correctLabel}`;
  const section = reference.rules.find(([pattern]) => pattern.test(source))?.[1] ?? reference.fallback;
  return `Referencia del temario: ${code} · ${section}.`;
}

const b2t1ExplanationRules = [
  {
    match: /FLOPS|operaciones de coma flotante por segundo/i,
    text: "FLOPS significa operaciones de coma flotante por segundo y mide rendimiento de cálculo numérico. No expresa la frecuencia del reloj, los accesos a memoria ni el número general de instrucciones, que son magnitudes distintas.",
  },
  {
    match: /hexadecimal 3B/i,
    text: "En hexadecimal, 3B equivale a 3 × 16 + 11, porque B representa 11. El resultado es 59 en decimal; no basta con leer las dos cifras como si pertenecieran a base diez.",
  },
  {
    match: /2048 palabras.*16 bits/i,
    text: "La capacidad se obtiene multiplicando 2048 palabras por 16 bits: son 32768 bits. Al dividir entre 8 se obtienen 4096 bytes, es decir, 4 KiB, que el test expresa como 4 KB.",
  },
  {
    match: /SRAM|Synchronous Random-Access Memory/i,
    text: "SRAM significa Static Random-Access Memory, no Synchronous RAM. Mantiene cada bit mediante biestables mientras recibe alimentación, no necesita refresco y por su rapidez y mayor coste se emplea habitualmente como caché.",
  },
  {
    match: /UTF-?8/i,
    text: "UTF-8 es una codificación Unicode de longitud variable: usa entre uno y cuatro bytes por carácter. Los caracteres ASCII conservan su representación de un byte, por lo que un texto ASCII no ocupa necesariamente más al codificarlo en UTF-8.",
  },
  {
    match: /sistema octal corresponde al decimal 53/i,
    text: "Para pasar 53 a octal se divide sucesivamente entre 8: 53 = 6 × 8 + 5. Leyendo cociente y resto se obtiene 65 en base ocho.",
  },
  {
    match: /mayor cantidad de información/i,
    text: "Hay que convertir todas las opciones a la misma unidad. 1042 MB supera 1 GB si el ejercicio adopta 1 GB = 1000 MB, y también supera claramente 100 millones de bits y 200000 KB.",
  },
  {
    match: /forma de acceso a la memoria principal/i,
    text: "La memoria principal es de acceso aleatorio porque puede leerse o escribirse una posición directamente a partir de su dirección, sin recorrer antes todas las posiciones anteriores como ocurriría en un acceso secuencial.",
  },
  {
    match: /interpretar y ejecutar directamente.*lenguaje m[aá]quina/i,
    text: "La CPU ejecuta directamente instrucciones codificadas en su lenguaje máquina. El pseudocódigo y los lenguajes interpretados necesitan traducción o la intervención de otro programa antes de convertirse en instrucciones ejecutables por el procesador.",
  },
  {
    match: /microprocesadores multinúcleo|clúster de servidores interconectados/i,
    text: "Un sistema multinúcleo o un clúster puede mantener varios flujos de instrucciones actuando sobre varios flujos de datos, por lo que encaja en MIMD. SISD solo contempla un flujo de cada tipo y SIMD comparte una instrucción sobre múltiples datos.",
  },
  {
    match: /supervisar la transferencia de información.*unidad aritmético-lógica|indica a la unidad aritmético-lógica/i,
    text: "La unidad de control interpreta la instrucción y genera las señales que coordinan registros, memoria, entrada/salida y ALU. La ALU realiza la operación aritmética o lógica indicada, pero no dirige por sí misma el ciclo completo.",
  },
  {
    match: /de entre los siguientes números.*cuál es el menor/i,
    text: "Al convertir todos los valores a decimal se pueden comparar sin mezclar bases: 2A0₁₆ es 672, 1226₈ es 662, 690 ya está en decimal y 1010110100₂ es 692. Por tanto, 1226 en octal es el menor.",
  },
  {
    match: /procesador de dos núcleos/i,
    text: "Un procesador de dos núcleos incorpora dos unidades de ejecución capaces de trabajar concurrentemente. Los núcleos no se reparten obligatoriamente RAM, disco ni operaciones lógicas y aritméticas; cada uno puede ejecutar su propio flujo de instrucciones.",
  },
  {
    match: /puerta l[oó]gica de tipo XOR/i,
    text: "XOR, u OR exclusiva, vale 1 exactamente cuando las dos entradas son distintas. Con dos entradas esto significa que solo una de ellas vale 1; si ambas coinciden, el resultado es 0.",
  },
  {
    match: /Windows 32 bits/i,
    text: "Con direcciones de 32 bits existen 2³² posiciones direccionables. Si cada posición representa un byte, el espacio máximo teórico es de 4 GiB, aunque parte puede quedar reservada para dispositivos.",
  },
  {
    match: /CISC dispone de un número escaso de modos de direccionamiento/i,
    text: "La afirmación incorrecta es atribuir a CISC pocos modos de direccionamiento: precisamente CISC suele ofrecer instrucciones complejas y numerosos modos. RISC favorece instrucciones simples de tamaño fijo, muchos registros y control cableado.",
  },
  {
    match: /decisiones a medio y largo plazo/i,
    text: "El nivel estratégico toma decisiones de alcance global y horizonte medio o largo. El nivel táctico concreta planes para áreas de la organización y el operacional se ocupa de la actividad cotidiana.",
  },
  {
    match: /puerta l[oó]gica de tipo XNOR/i,
    text: "XNOR es la negación de XOR y actúa como comparador de igualdad: produce 1 cuando ambas entradas tienen el mismo valor, tanto 0-0 como 1-1.",
  },
  {
    match: /modos de direccionamiento.*INCORRECTA|Direccionamiento asociativo/i,
    text: "Implícito, inmediato e indirecto son modos de direccionamiento de operandos. “Asociativo” describe una técnica de búsqueda o correspondencia de memoria, especialmente en caché, y no uno de los modos de direccionamiento enumerados en el tema.",
  },
  {
    match: /contador de programa|\bPC\b.*siguiente instrucción/i,
    text: "El contador de programa, PC, almacena la dirección de la siguiente instrucción que debe buscarse en memoria. Al realizar la búsqueda se actualiza; el registro de instrucción, IR, conserva en cambio la instrucción que se está decodificando o ejecutando.",
  },
  {
    match: /¿Qué contiene el registro IR|Registro de Instrucción/i,
    text: "El registro de instrucción, IR, conserva la instrucción que acaba de leerse y se está decodificando o ejecutando. La dirección de la siguiente instrucción pertenece al contador de programa, PC, no al IR.",
  },
  {
    match: /operaciones que se realizan durante la ejecución de una instrucción/i,
    text: "Cada transferencia u operación elemental realizada dentro del ciclo de una instrucción se denomina microoperación. Una instrucción máquina se descompone en varias microoperaciones coordinadas por la unidad de control.",
  },
  {
    match: /registro almacena la ALU el resultado/i,
    text: "El acumulador es el registro asociado tradicionalmente a la ALU para guardar resultados intermedios o finales. El MBR intercambia datos con memoria y el IR contiene la instrucción en curso.",
  },
  {
    match: /muchas instrucciones complejas.*longitud variable|arquitecturas de ordenadores RISC y CISC.*correcta/i,
    text: "CISC reúne muchas instrucciones, a menudo complejas y de longitud variable. RISC reduce y regulariza el repertorio, utiliza formatos normalmente fijos y favorece operaciones simples de tipo carga/almacenamiento.",
  },
  {
    match: /no existe el campo índice|totalmente.*asociativa/i,
    text: "En una caché totalmente asociativa cualquier bloque de memoria principal puede ocupar cualquier línea. Por eso no existe un campo índice que seleccione una línea concreta y se compara la etiqueta con todas las líneas.",
  },
  {
    match: /10 elevado a 24/i,
    text: "En el sistema decimal del SI, 10²⁴ bytes corresponde al prefijo yotta. Exa representa 10¹⁸, zetta 10²¹ y peta 10¹⁵.",
  },
  {
    match: /refresco.*memoria dinámica|memoria DRAM|reescritura periódica|condensador.*descarga/i,
    text: "En DRAM cada bit se representa mediante la carga de un condensador, que se pierde gradualmente. El refresco consiste en leer y reescribir periódicamente las celdas para restaurar esa carga antes de que desaparezca la información.",
  },
  {
    match: /Northbridge/i,
    text: "En el chipset clásico, el Northbridge gestionaba los enlaces de mayor velocidad y cercanos a la CPU, como la memoria RAM y el puerto gráfico AGP. IDE, SATA, USB, audio y otros periféricos dependían normalmente del Southbridge.",
  },
  {
    match: /técnica de segmentación|tiempo de ejecución de cada instrucción/i,
    text: "La segmentación solapa etapas de instrucciones distintas y mejora el rendimiento global o throughput. No reduce necesariamente la latencia de una instrucción individual; incluso mantiene sus etapas y puede añadir costes de control.",
  },
  {
    match: /característica de diseño.*RISC|No debe emplearse la microprogramación/i,
    text: "RISC busca una unidad de control sencilla y rápida, habitualmente cableada, por lo que evita la microprogramación propia de muchos diseños CISC. También favorece un repertorio reducido y regular y abundantes registros.",
  },
  {
    match: /Ejecución continua y en parte solapada|Pipelining/i,
    text: "Pipelining divide la ejecución en etapas y permite que varias instrucciones avancen simultáneamente por etapas diferentes. El solapamiento aumenta el número de instrucciones terminadas por unidad de tiempo.",
  },
  {
    match: /categorías de ordenadores.*Flynn|\bSIMD\b/i,
    text: "SIMD es una de las cuatro categorías de Flynn: una sola secuencia de instrucciones opera sobre múltiples flujos de datos. Las siglas SIDI, SDSP y MIMP no pertenecen a la taxonomía estándar.",
  },
  {
    match: /10 elevado a 21/i,
    text: "En el sistema decimal del SI, zetta equivale a 10²¹. Exa es 10¹⁸, peta 10¹⁵ y yotta 10²⁴, por lo que la potencia del enunciado identifica el zettabyte.",
  },
  {
    match: /2 elevado a 90/i,
    text: "El prefijo binario robi representa 2⁹⁰ bytes. Es distinto de yobi, que corresponde a 2⁸⁰, y de los prefijos binarios más pequeños exbi y zebi.",
  },
  {
    match: /2 elevado a 70/i,
    text: "Zebi corresponde a 2⁷⁰ bytes dentro de los prefijos binarios IEC. No debe confundirse con zetta, que es el prefijo decimal para 10²¹ bytes.",
  },
  {
    match: /puerta l[oó]gica de tipo NOR/i,
    text: "NOR es la negación de OR. Solo devuelve 1 cuando ninguna entrada está activa, es decir, cuando las dos entradas valen 0.",
  },
  {
    match: /dos memorias, una para instrucciones y otra para datos|arquitectura Harvard/i,
    text: "Harvard mantiene separados el almacenamiento y los caminos de acceso de datos e instrucciones, permitiendo acceder a ambos en paralelo. Von Neumann utiliza una memoria y un bus compartidos para los dos tipos de contenido.",
  },
  {
    match: /CPU está compuesta por/i,
    text: "La CPU reúne la unidad aritmético-lógica, la unidad de control y el conjunto de registros internos. La memoria principal se comunica con la CPU, pero no forma parte de ella.",
  },
  {
    match: /ejecución simultánea de diferentes etapas/i,
    text: "La ejecución simultánea de etapas pertenecientes a instrucciones distintas es segmentación o pipeline. No significa que cada instrucción termine antes, sino que se solapan sus fases para aumentar el rendimiento.",
  },
  {
    match: /contenido del registro PC|Direccionamiento relativo/i,
    text: "En direccionamiento relativo, la dirección efectiva se calcula sumando un desplazamiento al contenido del PC. Es frecuente en saltos porque permite expresar el destino respecto de la siguiente instrucción.",
  },
  {
    match: /La ALU es una parte/i,
    text: "La ALU forma parte de la CPU y ejecuta operaciones aritméticas, lógicas y comparaciones. No es memoria ni un bus, aunque intercambia operandos y resultados con los registros internos.",
  },
  {
    match: /modelo CISC|microprogramación es una característica esencial/i,
    text: "Los diseños CISC han empleado tradicionalmente control microprogramado para traducir instrucciones complejas en operaciones internas más simples. El repertorio reducido y la implementación directa y regular son rasgos asociados a RISC.",
  },
  {
    match: /agrupación de 4 bits|Nibble/i,
    text: "Un nibble es un grupo de cuatro bits, exactamente la mitad de un byte de ocho bits. Además, cuatro bits permiten representar una cifra hexadecimal.",
  },
  {
    match: /categoría SISD/i,
    text: "SISD significa Single Instruction, Single Data: un único flujo de instrucciones actúa sobre un único flujo de datos. Es el modelo secuencial clásico y no implica paralelismo de múltiples instrucciones o datos.",
  },
  {
    match: /orden correcto de velocidad.*cach|RAM, L3, L2, L1/i,
    text: "Al acercarse al núcleo aumenta la velocidad y disminuye normalmente la capacidad: la RAM es más lenta que la caché L3, L3 es más lenta que L2 y L2 es más lenta que L1. Por eso el orden ascendente es RAM, L3, L2 y L1.",
  },
  {
    match: /sigla GPU/i,
    text: "GPU significa Graphics Processing Unit, unidad de procesamiento gráfico. Está especializada en ejecutar muchas operaciones en paralelo, inicialmente para gráficos y también para cargas de cálculo general adecuadas.",
  },
  {
    match: /arquitectura de Von Neumman.*componentes|modelo de diseño para computadores digitales/i,
    text: "El modelo de Von Neumann integra unidad de procesamiento, unidad de control, memoria y mecanismos de entrada/salida, con almacenamiento externo como apoyo. A diferencia de Harvard, no separa la memoria de datos de la de instrucciones.",
  },
  {
    match: /función principal de la unidad de procesamiento central/i,
    text: "La función general de la CPU es buscar, decodificar y ejecutar las instrucciones de los programas. Los cálculos y el control de entrada/salida son partes de esa actividad, pero no describen por sí solos su función completa.",
  },
  {
    match: /pines de contacto.*incorporados al procesador|\bPGA\b/i,
    text: "En PGA, Pin Grid Array, los pines sobresalen del encapsulado del procesador y encajan en el zócalo. En LGA los contactos están en el socket y la superficie del procesador presenta zonas planas de contacto.",
  },
  {
    match: /CPU del chip M4/i,
    text: "La configuración de CPU del M4 a la que se refiere el material combina cuatro núcleos de rendimiento y seis de eficiencia. Los primeros priorizan potencia y los segundos reducen consumo en tareas menos exigentes.",
  },
  {
    match: /14ª generación de procesadores Intel Core/i,
    text: "El nombre en clave asociado en el material a la 14.ª generación Intel Core de escritorio es Raptor Lake S. Alder Lake corresponde a una generación anterior y Tiger Lake y Comet Lake a familias aún previas.",
  },
  {
    match: /procesadores Intel ordenados de menor a mayor prestaciones/i,
    text: "La progresión propuesta va de Atom, orientado a bajo consumo, a Celeron, después la familia Core y finalmente Xeon para estaciones y servidores. Las otras listas colocan familias de altas prestaciones por debajo de gamas básicas.",
  },
  {
    match: /litografía hace referencia/i,
    text: "La litografía es el proceso de fabricación con el que se dibujan e integran transistores y conexiones en un circuito integrado. Núcleos e hilos influyen en concurrencia y paralelismo, pero las otras afirmaciones los intercambian o generalizan incorrectamente.",
  },
  {
    match: /número 450.*base decimal/i,
    text: "450 en decimal se convierte en binario descomponiéndolo en potencias de dos: 256 + 128 + 64 + 2, lo que produce 111000010₂. Las representaciones octales y hexadecimales propuestas equivalen a otros valores.",
  },
  {
    match: /número hexadecimal válido|DECAFE/i,
    text: "Una cifra hexadecimal solo puede usar 0-9 y las letras A-F. DECAFE cumple esa restricción, mientras que las demás palabras contienen letras como G, H, I, L, R o T, que no existen en base dieciséis.",
  },
  {
    match: /sistemas vectoriales y matriciales/i,
    text: "Los procesadores vectoriales y matriciales aplican una misma instrucción a múltiples elementos de datos, por lo que son SIMD. MIMD ejecutaría varios flujos de instrucciones independientes.",
  },
  {
    match: /NOT\(A\).*B XOR|valor habría que asignarle a D/i,
    text: "Con A=0, NOT(A)=1; con B=0, para que el AND final sea verdadero el XOR debe valer 1. Eso exige que NOT(C≤D)=1, es decir, que 1≤D sea falso; entre las opciones, solo D=0 cumple la condición.",
  },
  {
    match: /a=1 y b=1|a XNOR b/i,
    text: "Con ambas entradas a 1, XNOR devuelve 1 porque comprueba igualdad. XOR y NOR devuelven 0, y NAND también devuelve 0 al negar el resultado 1 de AND.",
  },
];

function buildB2T1Explanation(prompt, correctLabel, options = []) {
  const optionLabels = options.map((option) => option.label).join(" ");
  const primarySource = `${prompt} ${correctLabel}`;
  const specificRule = b2t1ExplanationRules.find((rule) => rule.match.test(primarySource))
    ?? b2t1ExplanationRules.find((rule) => rule.match.test(`${primarySource} ${optionLabels}`));

  return specificRule?.text
    ?? "El enunciado exige identificar la definición exacta recogida en el B2T1. La alternativa válida conserva la unidad, arquitectura, componente o función que describe el tema, mientras que las restantes la confunden con conceptos próximos.";
}

const b2t2ExplanationRules = [
  [/unidades SSD|misma función que el disco duro/i, "Una unidad SSD es almacenamiento secundario no volátil y cumple la misma función general que un HDD: conservar datos y programas. La diferencia es que el SSD usa memoria flash y no platos ni cabezales mecánicos."],
  [/estructura física de un disco.*sector|qué es un sector/i, "Un sector es una división de una pista y es una unidad elemental de almacenamiento. Una pista es el círculo concéntrico; las pistas del mismo radio en varios platos forman un cilindro."],
  [/latencia media/i, "La latencia media es la espera debida al giro del plato hasta que el sector buscado queda bajo el cabezal. El desplazamiento del cabezal hasta la pista es el tiempo de búsqueda, no la latencia."],
  [/antiguos o muy valiosos|Cenital/i, "El escáner cenital digitaliza desde arriba sin apoyar ni forzar la apertura del libro. Por eso se emplea con fondos antiguos o valiosos que podrían deteriorarse en un escáner plano convencional."],
  [/velocidad del USB 3\.0|10 veces superior/i, "USB 3.0 alcanza 4,8 Gbit/s frente a los 480 Mbit/s de USB 2.0. La relación es diez a uno, de ahí que USB 3.0 sea diez veces más rápido."],
  [/pulso acústico|pantalla táctil/i, "El reconocimiento de pulso acústico detecta las ondas producidas al tocar una superficie. Por ello se relaciona con las pantallas táctiles, no con la RAM ni con el almacenamiento."],
  [/comunicación en serie|SATA/i, "SATA significa Serial ATA y transmite los datos en serie. PATA es la evolución paralela de ATA, por lo que no identifica la interfaz serie preguntada."],
  [/sublimación de tinta|calor para la transferencia/i, "La sublimación emplea calor para transferir el colorante de una cinta al soporte. No funciona por impacto, por agujas térmicas sobre papel sensible ni por microgotas de tinta."],
  [/discos SSD.*INCORRECTA|copia y duplicación.*más lenta/i, "La afirmación incorrecta es que un SSD copia más lentamente que un HDD. Al no tener partes mecánicas, el SSD ofrece accesos y transferencias normalmente superiores; a igual capacidad suele costar más."],
  [/impresoras de impacto.*NO es un tipo|inyección/i, "Las impresoras de margarita, matriciales y de bola son tecnologías de impacto porque golpean una cinta. La inyección expulsa gotas sin impacto mecánico y por eso no pertenece a ese grupo."],
  [/tecnología de impresión 3D|Inyección de aglutinante/i, "La inyección de aglutinante es una tecnología aditiva de impresión 3D: deposita un agente aglutinante sobre capas de material. El chorro continuo y la inyección térmica describen impresión convencional."],
  [/zonas de un disco duro.*respuesta FALSA|Sector es cada uno de los lados/i, "La afirmación falsa confunde sector y cara. Un sector es una parte de una pista; una cara es una superficie completa de un plato. Un clúster agrupa sectores contiguos a nivel lógico."],
  [/siglas NO corresponde a un tipo de monitor|ARP/i, "CRT, LCD y TFT son tecnologías o familias asociadas a la visualización. ARP es un protocolo de red para resolver direcciones IP en direcciones físicas, no una tecnología de monitor."],
  [/pines.*USB Tipo C|USB Tipo C.*24/i, "El conector USB Tipo C tiene 24 pines y es reversible: puede enchufarse en cualquiera de las dos orientaciones. El tipo de conector no determina por sí solo la versión USB ni su velocidad."],
  [/Thunderbolt 1 y Thunderbolt 2.*bidireccional|Thunderbolt.*INCORRECTA/i, "Thunderbolt 1 y 2 usan conector Mini DisplayPort y ofrecen 10 y 20 Gbit/s respectivamente mediante canales de 10 Gbit/s. La opción incorrecta simplifica de forma engañosa esa arquitectura como un único enlace bidireccional."],
  [/puerto DVI.*INCORRECTA|DVI-B/i, "DVI-A transporta señal analógica, DVI-D señal digital y DVI-I ambas. No existe un estándar DVI-B como variante habitual del conector, por lo que atribuirle señal digital es incorrecto."],
  [/velocidad de SAS-3|12 Gbps/i, "SAS-3 alcanza 12 Gbit/s por enlace. SAS-2 llega a 6 Gbit/s y SAS-4 eleva la tasa, de modo que 12 Gbit/s identifica específicamente la tercera generación."],
  [/fichero de vídeo de una hora.*1,2 Mbits|CD.*650 MBytes/i, "Un vídeo de 1,2 Mbit/s durante 3.600 segundos ocupa 4.320 Mbit, equivalentes a 540 MByte. El CD de 650 MByte es el soporte más barato de las opciones con capacidad suficiente."],
  [/resolución 1080p|1080 líneas de resolución vertical/i, "En 1080p, 1080 indica las líneas verticales y la letra p significa progressive scan: todas las líneas se dibujan de forma progresiva, no entrelazada. No describe la resolución horizontal."],
  [/NTI.*nivel de resolución mínimo|resolución mínimo.*imagen electrónica/i, "La Norma Técnica de Interoperabilidad de Digitalización fija una resolución mínima de 200 ppp para la imagen electrónica. Es un requisito de calidad de la digitalización y no debe confundirse con resoluciones habituales de pantalla."],
  [/NTI Digitalización.*INCORRECTA|membrete/i, "La imagen electrónica debe ser fiel al documento origen, respetar su geometría y tener al menos 200 ppp. No pueden añadirse caracteres ni gráficos ajenos al original, por lo que el membrete añadido hace incorrecta esa opción."],
  [/componentes digitales.*documento electrónico.*digitalización|Firma electrónica/i, "La NTI exige imagen electrónica, metadatos mínimos y, en su caso, metadatos del proceso de digitalización. La firma electrónica no es un componente obligatorio de todo documento digitalizado, por eso es la opción incorrecta."],
  [/conectores completamente simétricos|USB-C/i, "USB-C tiene diseño simétrico y reversible. USB-A y USB-B tienen orientación física determinada y USB-S no es una categoría estándar de conector USB."],
  [/velocidad de USB 4\.0|USB 4.*40 Gbps/i, "USB4 puede alcanzar 40 Gbit/s en su especificación inicial. Es una evolución basada en la arquitectura de Thunderbolt 3 y supera las tasas de USB 3.x."],
  [/USB 3\.2 Gen 2x1|USB 3\.1 Gen 2/i, "USB 3.2 Gen 2x1 mantiene un único carril a 10 Gbit/s, por lo que equivale a USB 3.1 Gen 2. La nomenclatura cambia, pero no la tasa máxima de ese modo."],
  [/DisplayPort.*INCORRECTA|Interfaz analógica/i, "DisplayPort es una interfaz digital de audio y vídeo, no analógica. DisplayPort 2.0 mejora su ancho de banda y el modo alternativo por USB-C permite resoluciones muy altas."],
  [/número máximo de carriles.*PCIe|PCIe.*16/i, "PCI Express puede agrupar hasta 16 carriles en un enlace x16, habitual en tarjetas gráficas. Los enlaces x1, x4 y x8 existen, pero no representan el máximo."],
  [/tecnología de impresión 3D FDM|polímero fundido/i, "FDM deposita polímero fundido sobre una base plana capa a capa hasta formar la pieza. La curación de resina con luz UV corresponde a SLA y la sinterización de polvo por láser a SLS."],
  [/SATA 3\.0 utiliza un cable de datos|7 pines exclusivo/i, "El cable de datos SATA tiene siete conductores y conecta de forma exclusiva un puerto SATA con una unidad. La alimentación llega mediante un conector SATA independiente."],
  [/16 Gbps|SATAe/i, "SATA Express, también llamado SATAe, combina SATA con carriles PCIe y ofrece hasta 16 Gbit/s en la comparación del temario. SATA 3.0 llega a 6 Gbit/s y no debe confundirse con SAS."],
  [/INCORRECTA.*NVMe|discos duros/i, "NVMe significa Non-Volatile Memory Express y está diseñado para medios no volátiles conectados por PCIe, especialmente SSD. No se utiliza de forma intensiva para discos duros mecánicos, que suelen emplear SATA o SAS."],
  [/mayor velocidad de lectura|SSD NVMe/i, "Un SSD NVMe usa PCIe y el protocolo NVMe, pensado para paralelismo y baja latencia. Por eso suele superar en lectura a un SSD conectado mediante SATA, incluso si ambos usan memoria flash."],
  [/tecnología de monitor NO existe|TLED/i, "CRT, LCD e IPS son denominaciones de tecnologías o paneles de monitor. TLED no es una tecnología de pantalla reconocida; probablemente se confunde con LED, la retroiluminación de muchos LCD."],
  [/disco duro SATA a la placa base|cable de alimentación SATA/i, "Un disco SATA necesita cable de datos hacia la placa base y cable de alimentación desde la fuente. El conector de datos no suministra por sí mismo la energía necesaria para la unidad."],
  [/velocidad de transferencia máxima ofrece SATA 3\.0|6 Gbps/i, "SATA 3.0 ofrece una tasa de señalización de 6 Gbit/s. SATA 1.0 y 2.0 se asocian a 1,5 y 3 Gbit/s; 12 Gbit/s corresponde a SAS-3, no a SATA 3.0."],
  [/a partir de qué versión de USB.*supera 1 Gbps|USB 3\.0/i, "USB 2.0 se limita a 480 Mbit/s, por debajo de 1 Gbit/s. USB 3.0 alcanza 4,8 Gbit/s, por lo que es la primera versión de la lista que supera ese umbral."],
  [/tecnología empleada para la impresión 3D|SLS/i, "SLS significa sinterización selectiva por láser y es una técnica de fabricación aditiva. CCD es un sensor de imagen y WIA una interfaz de adquisición para Windows, no procesos de impresión 3D."],
  [/NO es un espacio de color|HSM/i, "RGB y CMYK son espacios o modelos de color y HSB describe tono, saturación y brillo. HSM no es la denominación estándar del espacio de color que pretende incluir la pregunta."],
  [/bits utilizados para definir cada píxel|Profundidad de bit/i, "La profundidad de color expresa cuántos bits se usan para codificar cada píxel y cuántos colores o niveles puede representar. La resolución mide el número de píxeles, no los bits de cada uno."],
  [/640 x 480|480 líneas de exploración/i, "La notación 640 x 480 expresa 640 píxeles en horizontal y 480 en vertical. Por eso un monitor con esa resolución tiene 480 líneas de exploración verticales."],
  [/resolución interpolada|genera nuevos puntos/i, "La resolución interpolada se calcula por software creando puntos nuevos a partir de los píxeles reales próximos. No aumenta la resolución óptica del sensor, que es la capacidad física de captura del escáner."],
  [/almacenamiento en disco mediante bus serie|SATA/i, "SATA es una tecnología de almacenamiento que usa un bus serie. ATA paralelo y SCSI tradicional no identifican la interfaz serie de consumo que pregunta el enunciado."],
  [/norma USB.*respuesta INCORRECTA|USB Type-C es lo mismo que USB 3\.1/i, "USB Type-C describe la forma física del conector, mientras que USB 3.1 es una especificación de transferencia. Un puerto Type-C puede implementar distintas versiones USB; por eso no son equivalentes."],
  [/acceso más rápido.*datos en reposo|Disco SSD/i, "Entre los soportes de almacenamiento persistente propuestos, el SSD proporciona el acceso más rápido por usar memoria flash sin movimientos mecánicos. La RAM es más rápida, pero es volátil y no almacena datos en reposo."],
  [/impresión más económica|láser/i, "Una vez adquirido el equipo, la impresión láser suele tener menor coste por página que la inyección, especialmente en tiradas medias o altas. El cartucho de tóner rinde muchas más páginas."],
  [/discos mecánicos, SSD.s y NVMe.*capacidad|más rápidos son los NVMe/i, "Los discos mecánicos siguen ofreciendo grandes capacidades a menor coste, mientras que NVMe conectado por PCIe suele ser el más rápido. SSD SATA queda normalmente entre ambos en rendimiento."],
  [/término QWERTY|tipo de teclado/i, "QWERTY es la distribución de teclado denominada por las seis primeras letras de la fila superior alfabética. No designa un tipo de impresora, ratón ni pantalla."],
  [/Qué significa HDD|Hard Disk Drive/i, "HDD significa Hard Disk Drive, unidad de disco duro. Designa el dispositivo magnético de almacenamiento con platos giratorios y cabezales de lectura y escritura."],
  [/tarjeta gráfica.*placa base|PCI-Express/i, "Las tarjetas gráficas dedicadas se conectan habitualmente mediante una ranura PCI Express x16. SATA e IDE son interfaces de almacenamiento y COM es un puerto serie heredado."],
  [/periféricos de entrada|Teclado, ratón y escáner/i, "Teclado, ratón y escáner introducen datos en el ordenador, por lo que son periféricos de entrada. Impresora, altavoces y auriculares son periféricos de salida."],
  [/PCIe 5\.0|Thunderbolt 5\.0 ofrece.*80 Gbps/i, "Thunderbolt 5 ofrece por defecto 80 Gbit/s, con un modo de mayor ancho de banda en una dirección para vídeo. PCIe 5.0, HDMI 2.1 y USB4 2.0 tienen cifras distintas y no deben intercambiarse."],
];

function buildB2T2Explanation(prompt, correctLabel, options = []) {
  const optionLabels = options.map((option) => option.label).join(" ");
  const primarySource = `${prompt} ${correctLabel}`;
  const specificRule = b2t2ExplanationRules.find(([match]) => match.test(primarySource))
    ?? b2t2ExplanationRules.find(([match]) => match.test(`${primarySource} ${optionLabels}`));

  return specificRule?.[1]
    ?? "La respuesta se obtiene comprobando la especificación concreta de periféricos que plantea el enunciado: función, interfaz, velocidad, unidad o tecnología. Las demás alternativas cambian un dato técnico esencial del temario B2T2.";
}

const b1t4ExplanationRules = [
  {
    match: /sociedades mercantiles.*capital social|participación.*superior al 50/i,
    text: "El artículo 2 incluye a las sociedades mercantiles cuando la participación pública, directa o indirecta, supera el 50 %. No basta con una participación minoritaria ni con que exista cualquier vínculo con una Administración.",
  },
  {
    match: /derechos o intereses de terceros.*plazo|15 días.*alegaciones/i,
    text: "El artículo 19.3 protege la audiencia del tercero afectado: la Administración debe comunicarle la solicitud y concederle quince días para formular alegaciones. Mientras tanto, se suspende el plazo para resolver.",
  },
  {
    match: /Presidente del Consejo de Transparencia.*período|5 años, no renovable/i,
    text: "El artículo 37 fija un mandato de cinco años no renovable para la Presidencia del Consejo de Transparencia y Buen Gobierno. Por ello, no cabe ni reducirlo a cuatro años ni prever una renovación.",
  },
  {
    match: /infracciones.*constitutivas de delito|Fiscal General del Estado/i,
    text: "Si los hechos pudieran constituir delito, la Administración debe ponerlos en conocimiento del Fiscal General del Estado y abstenerse de continuar el procedimiento hasta que finalice el proceso penal. No es una mera facultad ni corresponde al Consejo de Transparencia.",
  },
  {
    match: /publicar las circulares|circulares.*efectos jurídicos/i,
    text: "El artículo 7 obliga a publicar circulares, instrucciones y documentos similares cuando interpretan el Derecho o producen efectos jurídicos. Esa trascendencia jurídica, no una simple conveniencia interna, activa la obligación de publicidad.",
  },
  {
    match: /considera altos cargos|normativa en materia de conflictos de intereses/i,
    text: "A efectos del Título II, la Ley remite a la normativa de conflictos de intereses para determinar quién tiene la condición de alto cargo. La calificación no depende de una denominación informal del puesto.",
  },
  {
    match: /intervención en un procedimiento administrativo.*causas de abstención|causas de abstención legalmente señaladas/i,
    text: "Intervenir pese a existir una causa legal de abstención vulnera el deber de imparcialidad. La Ley 19/2013 tipifica expresamente esta conducta como infracción grave dentro del régimen disciplinario.",
  },
  {
    match: /control del cumplimiento.*publicidad activa|obligaciones en materia de publicidad activa/i,
    text: "El Consejo de Transparencia y Buen Gobierno tiene entre sus fines velar por el cumplimiento de las obligaciones de publicidad activa. Por eso es el órgano de control, no el Ministerio ni una unidad administrativa ordinaria.",
  },
  {
    match: /prescripción.*infracciones muy graves|plazo de prescripción de las infracciones/i,
    text: "El artículo 30 establece una escala de prescripción: cinco años para las infracciones muy graves, tres para las graves y uno para las leves. La pregunta pide aplicar esa primera cifra de la escala.",
  },
  {
    match: /datos especialmente protegidos(?![\s\S]*datos personales que revelen la ideología)|consentimiento expreso y por escrito(?![\s\S]*datos genéticos o biométricos)/i,
    text: "Cuando la solicitud afecta a datos especialmente protegidos, el acceso requiere con carácter general consentimiento expreso y por escrito de la persona afectada. Es una garantía reforzada de protección de datos.",
  },
  {
    match: /Estatuto del Consejo de Transparencia|Real Decreto del Consejo de Ministros/i,
    text: "El artículo 39.2 reserva la aprobación del Estatuto del Consejo de Transparencia y Buen Gobierno al Consejo de Ministros mediante Real Decreto. El Estatuto regula su organización, estructura y funcionamiento.",
  },
  {
    match: /Portal de Transparencia.*solicite con mayor frecuencia|información.*acceso.*mayor frecuencia/i,
    text: "El Portal no se limita al catálogo mínimo de publicidad activa: incorpora también la información de la Administración General del Estado cuyo acceso se solicita con mayor frecuencia. Así se evita repetir solicitudes sobre contenidos muy demandados.",
  },
  {
    match: /Ley 19\/2013 tiene por objeto|objeto.*Ley 19\/2013/i,
    text: "El artículo 1 reúne tres finalidades: ampliar y reforzar la transparencia y la publicidad activa, reconocer y garantizar el acceso a la información pública y fijar obligaciones de buen gobierno. Por eso una respuesta que reúne esos tres planos es la completa.",
  },
  {
    match: /España.*Alianza para el Gobierno Abierto|\bOGP\b.*2011/i,
    text: "Según el material del tema, España se incorporó a la Alianza para el Gobierno Abierto en 2011. Esa adhesión explica la elaboración periódica de planes nacionales de Gobierno Abierto.",
  },
  {
    match: /principios informadores.*NO.*Reutilización|Reutilización.*NO se encuentra/i,
    text: "En el esquema de Gobierno Abierto del tema, la reutilización se trata como principio técnico de la información publicada, no como uno de los principios informadores de Gobierno Abierto. No deben mezclarse ambos listados.",
  },
  {
    match: /Foro de Gobierno Abierto.*II Plan|Foro se crea como compromiso/i,
    text: "La afirmación es incorrecta porque el Foro de Gobierno Abierto no nace como compromiso del II Plan en los términos indicados por el temario. El ejercicio exige distinguir el origen y la composición del Foro de los compromisos concretos de cada Plan.",
  },
  {
    match: /grupo de trabajo del Foro.*Ética y Reutilización|Ética y Reutilización de Datos/i,
    text: "El Foro organiza sus grupos de trabajo conforme a las materias previstas en el temario; “Ética y Reutilización de Datos” no figura como grupo autónomo. La opción mezcla ámbitos reales de Gobierno Abierto con una denominación no incluida en esa estructura.",
  },
  {
    match: /cinco ejes|cinco P|Medio ambiente/i,
    text: "La Agenda 2030 se explica mediante las cinco P: Personas, Planeta, Prosperidad, Paz y Alianzas. “Medio ambiente” es una materia relacionada, pero no es el nombre de uno de esos cinco ejes.",
  },
  {
    match: /estructura de gobernanza.*Agenda 2030|Alto Comisionado para la Agenda 2030/i,
    text: "Conforme al esquema temporal del tema, el Alto Comisionado no forma parte de la estructura de gobernanza que se pregunta. Hay que responder con la estructura recogida en el material de estudio, no con órganos de otras etapas organizativas.",
  },
  {
    match: /17 Objetivos de Desarrollo Sostenible.*169 metas|Agenda 2030 plantea/i,
    text: "La Agenda 2030 se compone de 17 Objetivos de Desarrollo Sostenible y 169 metas. Las metas concretan los objetivos y por eso ambas cifras deben aparecer juntas.",
  },
  {
    match: /NO es un Objetivo de Desarrollo Sostenible|Trabajo digno y crecimiento económico/i,
    text: "El ODS 8 se denomina oficialmente “Trabajo decente y crecimiento económico”. La alternativa cambia “decente” por “digno”, por lo que no reproduce el título oficial del objetivo.",
  },
  {
    match: /principios técnicos.*Portal de la Transparencia|Accesibilidad, interoperabilidad y reutilización/i,
    text: "El artículo 11 exige que las prescripciones técnicas del Portal se ajusten, entre otros, a accesibilidad, interoperabilidad y reutilización. Son criterios de publicación y aprovechamiento de la información, no principios políticos de Gobierno Abierto.",
  },
  {
    match: /Comisión de Transparencia.*Ninguno forma parte|NO forma parte de la Comisión/i,
    text: "El artículo 36 enumera Presidente, Diputado, Senador y representantes del Tribunal de Cuentas, Defensor del Pueblo, Agencia de Protección de Datos, Secretaría de Estado y AIReF. Si todos los cargos listados aparecen en ese artículo, la respuesta correcta es que ninguno queda excluido.",
  },
  {
    match: /Presidente del Consejo de Transparencia.*Cesará|separación acordada por el Gobierno/i,
    text: "El artículo 37 prevé el cese por expiración del mandato, petición propia o separación acordada por el Gobierno tras el procedimiento correspondiente y por causas tasadas. La separación no es libre: requiere una de esas causas legales.",
  },
  {
    match: /NO está prevista.*infracción|autor hubiera sido sancionado por dos infracciones graves/i,
    text: "La Ley tipifica de forma cerrada las infracciones de buen gobierno. La conducta descrita no aparece como tipo autónomo en ese catálogo, por lo que no puede añadirse por analogía como infracción muy grave.",
  },
  {
    match: /reclamación ante el Consejo.*sustitutiva|uso potestativo antes de acudir/i,
    text: "La reclamación del artículo 24 es potestativa y sustituye al recurso administrativo que proceda; se plantea antes de acudir a la jurisdicción contencioso-administrativa. Por tanto, no es obligatoria ni equivale a una demanda judicial.",
  },
  {
    match: /acceso a la información.*vía electrónica|preferentemente por vía electrónica/i,
    text: "El artículo 22 establece que el acceso se formaliza preferentemente por vía electrónica. La excepción opera cuando no sea posible o cuando el solicitante haya indicado expresamente otro medio.",
  },
  {
    match: /resolución.*motivada.*oposición de un tercero|acceso parcial/i,
    text: "La resolución debe motivarse en los supuestos que restringen o condicionan el derecho, incluidos el acceso parcial y el acceso concedido pese a la oposición de un tercero. La motivación permite conocer cómo se han ponderado los intereses afectados.",
  },
  {
    match: /incumplimiento.*resolver en plazo.*reiterado|obligación de resolver.*reiterado/i,
    text: "El incumplimiento del plazo de resolución adquiere relevancia disciplinaria cuando es reiterado. Un retraso aislado no se transforma automáticamente en la infracción grave prevista por la Ley.",
  },
  {
    match: /derecho de acceso.*artículo|105\.b\) de la Constitución/i,
    text: "La Ley 19/2013 desarrolla el derecho de acceso previsto en el artículo 105.b) de la Constitución. No debe confundirse con otros preceptos constitucionales sobre participación, tutela judicial o protección de datos.",
  },
  {
    match: /NO es un principio técnico.*Transversalidad|Transversalidad/i,
    text: "“Transversalidad” no forma parte de los principios técnicos del artículo 11. El listado legal se centra en accesibilidad, interoperabilidad, calidad, reutilización e identificación y localización de la información.",
  },
  {
    match: /¿Cómo se define el Gobierno Abierto|mecanismos que contribuyen a la gobernanza/i,
    text: "El Gobierno Abierto se entiende en el tema como un conjunto de mecanismos que mejoran la gobernanza pública y el buen gobierno. No es un órgano administrativo ni una mera política de publicación de datos.",
  },
  {
    match: /pilares se basa el Gobierno Abierto|Transparencia, participación y colaboración/i,
    text: "Los tres pilares que utiliza el temario son transparencia, participación y colaboración. La rendición de cuentas es una consecuencia y valor asociado, pero no sustituye esa tríada básica.",
  },
  {
    match: /principios informadores del Gobierno Abierto|Datos públicos abiertos/i,
    text: "Los datos públicos abiertos son una herramienta para facilitar la reutilización, pero el temario no los incluye como principio informador autónomo. La pregunta distingue principios de instrumentos o resultados.",
  },
  {
    match: /Respecto a la participación|involucrar al público/i,
    text: "La participación no consiste solo en informar: exige involucrar a la ciudadanía y tener en cuenta sus aportaciones en la acción pública. Esa es la diferencia frente a la transparencia puramente informativa.",
  },
  {
    match: /mecanismo de evaluación.*compromisos|Mecanismo Independiente de Evaluación/i,
    text: "El Mecanismo Independiente de Evaluación es el instrumento que valora de forma externa el avance de los compromisos asumidos por cada gobierno en la Alianza para el Gobierno Abierto.",
  },
  {
    match: /actual Plan de Gobierno Abierto.*V Plan|V Plan/i,
    text: "Según la versión del temario y del test, el plan de referencia es el V Plan de Gobierno Abierto. Las preguntas de planes deben responderse con la numeración que utiliza el material de la convocatoria.",
  },
  {
    match: /Gobernanza digital e inteligencia artificial/i,
    text: "La gobernanza digital y la inteligencia artificial figuran entre los objetivos del Plan que maneja el temario. La opción conecta la transformación digital con una gestión pública abierta y responsable.",
  },
  {
    match: /10 compromisos|diez compromisos/i,
    text: "El Plan de Acción citado se estructura en diez compromisos. El número se refiere a los compromisos formales del Plan, no al número de ejes, organismos participantes u objetivos generales.",
  },
  {
    match: /compromiso.*Estado abierto|Estado abierto/i,
    text: "“Estado abierto” aparece como uno de los compromisos del Plan mencionado en el tema. La idea amplía el enfoque más allá del Ejecutivo y busca implicar a las distintas instituciones públicas.",
  },
  {
    match: /Planes de Gobierno Abierto.*Alianza para el Gobierno Abierto|elaboración es un compromiso adquirido/i,
    text: "La elaboración de planes nacionales responde al compromiso asumido por España al participar en la Alianza para el Gobierno Abierto. No es una iniciativa aislada ni un requisito ajeno a esa adhesión.",
  },
  {
    match: /acceso a la tecnología.*Internet.*ODS 9|ODS 9\. Industria/i,
    text: "La meta sobre acceso asequible y universal a las tecnologías de la información y las comunicaciones se integra en el ODS 9, dedicado a industria, innovación e infraestructura.",
  },
  {
    match: /40% más pobre.*ODS 10|ODS 10\. Reducción/i,
    text: "El crecimiento de los ingresos del 40 % más pobre por encima de la media nacional es una meta del ODS 10, cuyo foco es reducir las desigualdades dentro de los países y entre ellos.",
  },
  {
    match: /capacidad científica y tecnológica.*consumo y producción.*ODS 12|ODS 12\. Producción/i,
    text: "Fortalecer la capacidad científica y tecnológica para modalidades sostenibles de consumo y producción corresponde al ODS 12. El enunciado une expresamente tecnología y producción responsable.",
  },
  {
    match: /condición del solicitante.*acceder|Todas las personas tienen derecho a acceder/i,
    text: "El artículo 12 reconoce el derecho de acceso a todas las personas. No depende de que el solicitante acredite una condición especial ni de que justifique un interés particular.",
  },
  {
    match: /contenidos o documentos.*formato o soporte.*información pública|¿qué se entiende.*información pública/i,
    text: "El artículo 13 define información pública como los contenidos o documentos, en cualquier formato o soporte, que obren en poder de los sujetos obligados y hayan sido elaborados o adquiridos en el ejercicio de sus funciones.",
  },
  {
    match: /información de publicación general|Se inadmitirán a trámite/i,
    text: "El artículo 18 permite inadmitir las solicitudes referidas a información que tenga carácter general de publicidad. La lógica es dirigir al solicitante a la información ya publicada, sin tramitar de nuevo un acceso individual.",
  },
  {
    match: /tercer compromiso.*Integridad y rendición de cuentas|Integridad y rendición de cuentas/i,
    text: "En el Plan al que se refiere el test, el tercer compromiso se dedica a integridad y rendición de cuentas. Ambos conceptos persiguen prevenir malas prácticas y hacer controlable la actuación pública.",
  },
  {
    match: /han de publicarse sólo los contratos públicos|todos los contratos, públicos y privados/i,
    text: "El artículo 8 incluye la publicación de todos los contratos, con la información que detalla la Ley, y también las decisiones de desistimiento y renuncia. Por eso no se limita a los contratos públicos sometidos a una única norma de contratación.",
  },
  {
    match: /datos meramente identificativos.*organización|datos meramente informativos/i,
    text: "Los datos meramente identificativos relacionados con la organización, funcionamiento o actividad pública se conceden con carácter general. Solo se desplaza esa regla si, en el caso concreto, prevalece la protección de datos u otro derecho constitucional.",
  },
  {
    match: /derecho de acceso.*perjuicio para|Se podrá limitar el derecho.*perjuicio/i,
    text: "Los límites del artículo 14 no operan automáticamente: debe apreciarse un perjuicio para alguno de los intereses protegidos y realizarse una ponderación proporcionada. Por eso pueden ser correctos varios límites legalmente enumerados.",
  },
  {
    match: /Portal de Transparencia.*prescripciones técnicas|Todas las respuestas son correctas.*GOBIERNO ABIERTO/i,
    text: "Las prescripciones técnicas del Portal deben facilitar accesibilidad, interoperabilidad, calidad, reutilización, identificación y localización. Cuando las opciones recogen varios de esos requisitos legales, la respuesta conjunta es la correcta.",
  },
  {
    match: /información de relevancia jurídica.*Todas las respuestas anteriores/i,
    text: "El artículo 7 reúne varios documentos de relevancia jurídica: directrices e instrucciones con efectos jurídicos, proyectos normativos y otros documentos previstos en sus apartados. Si las opciones reproducen esos grupos, todas integran el deber de publicación.",
  },
  {
    match: /Administración General del Estado desarrollará.*Portal de Transparencia|Portal de la Transparencia.*Ministerio de la Presidencia/i,
    text: "La Ley prevé un Portal de Transparencia de la Administración General del Estado, dependiente del Ministerio de la Presidencia según el material del test, para centralizar el acceso a su información pública.",
  },
  {
    match: /información sujeta a las obligaciones de transparencia.*formatos reutilizables|artículo 5/i,
    text: "El artículo 5 exige publicar la información en sedes electrónicas o páginas web, de manera clara, estructurada y entendible y, preferiblemente, en formatos reutilizables. Además han de facilitarse accesibilidad, interoperabilidad y localización.",
  },
  {
    match: /resolución.*notificarse.*plazo máximo de un mes|notificación.*plazo máximo de un mes/i,
    text: "La resolución de acceso debe notificarse al solicitante y, cuando corresponda, a los terceros afectados que lo hayan solicitado, en el plazo máximo de un mes desde que la solicitud llega al órgano competente.",
  },
  {
    match: /solicitud de acceso.*cualquier medio|constancia de/i,
    text: "La solicitud puede presentarse por cualquier medio que permita dejar constancia de la identidad, de la información solicitada y de una dirección de contacto, entre otros extremos. Por eso las respuestas que agrupan esos requisitos son compatibles.",
  },
  {
    match: /Indique la respuesta INCORRECTA:.*grado de cumplimiento y resultados|grado de cumplimiento y resultados.*podrán ser objeto/i,
    text: "La formulación correcta del artículo 6.2 no deja la evaluación y publicación del cumplimiento como una posibilidad: establece que el grado de cumplimiento y los resultados serán objeto de evaluación y publicación periódica. El verbo “podrán” es el detalle que hace incorrecta la opción.",
  },
  {
    match: /respuesta correcta en relación al Consejo de Transparencia.*personalidad jurídica propia|organismo público.*disposición adicional décima/i,
    text: "Las dos afirmaciones son correctas: el Consejo se crea como organismo público adscrito al Ministerio competente y, al mismo tiempo, tiene personalidad jurídica propia, plena capacidad de obrar, autonomía e independencia funcional.",
  },
  {
    match: /Frente a toda resolución o presunta en materia de acceso|carácter potestativo y previo a su impugnación/i,
    text: "Frente a una resolución expresa o presunta de acceso puede interponerse reclamación ante el Consejo de Transparencia y Buen Gobierno. Es potestativa y previa a la vía contencioso-administrativa; “facultativa” no es la expresión legal del precepto.",
  },
  {
    match: /resoluciones del Consejo de Transparencia.*disociación de los datos|una vez se hayan notificado/i,
    text: "Las resoluciones del Consejo se publican por medios electrónicos una vez notificadas a las personas interesadas, pero previamente deben disociarse los datos personales que contengan. La publicación no autoriza a difundir esos datos identificativos.",
  },
  {
    match: /NO es un principio de buen gobierno.*obteniéndose|dedicación al servicio público.*obteniéndose/i,
    text: "La opción es incorrecta por una alteración literal relevante: el principio exige abstenerse de cualquier conducta contraria a esos principios, no “obtenerse”. Las demás opciones reproducen deberes de imparcialidad, igualdad y reserva propios del buen gobierno.",
  },
  {
    match: /ámbito de la Administración General del Estado.*unidades especializadas|unidades especializadas.*funciones/i,
    text: "Las unidades de información de la Administración General del Estado recaban y difunden la información de publicidad activa, reciben y tramitan solicitudes y realizan los trámites internos necesarios para dar acceso. Por eso las tres funciones son compatibles.",
  },
  {
    match: /la información pública es:.*contenidos o documentos|contenidos o documentos.*elaborados o adquiridos/i,
    text: "La definición del artículo 13 no restringe la información pública al formato electrónico: abarca contenidos o documentos en cualquier soporte que obren en poder de los sujetos obligados y se hayan elaborado o adquirido en el ejercicio de sus funciones.",
  },
  {
    match: /datos personales que revelen la ideología[\s\S]*datos genéticos o biométricos/i,
    text: "Las dos reglas de protección reforzada son correctas: ideología, afiliación sindical, religión o creencias requieren consentimiento expreso y por escrito salvo publicidad manifiesta previa; para origen racial, salud, vida sexual, datos genéticos o biométricos e infracciones no públicas se exige consentimiento expreso o cobertura legal.",
  },
  {
    match: /¿es necesario motivar la inadmisión a trámite|motivar la inadmisión a trámite/i,
    text: "Sí. El artículo 18 exige que la inadmisión se formalice mediante resolución motivada en todo caso. Los límites del artículo 14 son una cuestión distinta: se aplican al fondo del acceso, no sustituyen la motivación de una inadmisión.",
  },
  {
    match: /Objetivos Desarrollo del Milenio.*Transformar nuestro mundo|Transformar Nuestro Mundo.*Agenda 2030/i,
    text: "Las dos afirmaciones describen correctamente la adopción de la Agenda 2030 por los Estados miembros de Naciones Unidas en 2015 y su lema “Transformar nuestro mundo”. Por ello la respuesta que las reúne es la correcta.",
  },
  {
    match: /Se inadmitirán a trámite.*resolución motivada|artículo 18.*causa de inadmisión/i,
    text: "El artículo 18 exige que la inadmisión se acuerde mediante resolución motivada y enumera sus causas, como información en curso de elaboración, auxiliar, que requiera reelaboración o de publicidad general. No puede inadmitirse sin explicar la causa legal.",
  },
  {
    match: /Consejo de Transparencia y Buen Gobierno estará compuesto por|Comisión de Transparencia.*Presidente/i,
    text: "El artículo 35 configura dos órganos: la Comisión de Transparencia y Buen Gobierno y su Presidente, que preside también la Comisión. No se trata de una lista abierta de órganos adicionales.",
  },
  {
    match: /reclamación.*plazo de.*Un mes|reclamación.*mes a contar/i,
    text: "La reclamación ante el Consejo se presenta en un mes desde el día siguiente a la notificación del acto impugnado o desde que se producen los efectos del silencio administrativo. Es un plazo específico de este recurso potestativo.",
  },
  {
    match: /unidades especializadas.*Administración General del Estado/i,
    text: "En la Administración General del Estado existen unidades de información especializadas para recibir solicitudes, tramitar las que les correspondan y apoyar la transparencia. Si las opciones describen funciones previstas para esas unidades, la respuesta conjunta es correcta.",
  },
  {
    match: /finalidad promover la transparencia.*garantizar la observancia|¿Quién tiene por finalidad promover la transparencia/i,
    text: "La finalidad legal del Consejo de Transparencia y Buen Gobierno comprende promover transparencia, vigilar la publicidad activa, salvaguardar el acceso y garantizar la observancia del buen gobierno. Esa acumulación de funciones identifica al Consejo.",
  },
  {
    match: /¿Se concederá siempre el acceso.*datos especialmente protegidos|ponderación del interés público/i,
    text: "Que los datos no sean especialmente protegidos no convierte el acceso en automático. El artículo 15 obliga a ponderar el interés público en la divulgación frente a los derechos de las personas afectadas, especialmente la protección de datos.",
  },
  {
    match: /NO son límites.*relaciones laborales|relaciones laborales/i,
    text: "Las relaciones laborales no figuran en el catálogo de límites del artículo 14. En cambio, sí aparecen, por ejemplo, seguridad, defensa, intereses económicos, secreto profesional o tutela judicial efectiva.",
  },
  {
    match: /incumplimiento reiterado.*publicidad activa/i,
    text: "El incumplimiento reiterado de las obligaciones de publicidad activa se considera infracción grave a efectos del régimen disciplinario aplicable. La reiteración es el elemento que eleva la relevancia de la conducta.",
  },
  {
    match: /actividades sujetas a derecho privado/i,
    text: "La afirmación es incorrecta porque las instituciones enumeradas quedan sometidas al Título I respecto de sus actividades sujetas a Derecho administrativo, no a Derecho privado. Ese límite material delimita el alcance de la Ley.",
  },
  {
    match: /igualdad de las partes.*tutela judicial efectiva/i,
    text: "La igualdad de las partes en los procesos judiciales y la tutela judicial efectiva aparecen expresamente entre los límites del derecho de acceso. Se protege así el correcto desarrollo de los procedimientos judiciales.",
  },
  {
    match: /acceso parcial/i,
    text: "Cuando una parte de la información está afectada por un límite pero el resto puede divulgarse, procede conceder acceso parcial previa omisión de la parte protegida. La Ley evita denegar íntegramente más información de la necesaria.",
  },
  {
    match: /no es un criterio.*solicitantes.*investigadores|criterios.*datos no especialmente protegidos/i,
    text: "Al ponderar datos no especialmente protegidos, la Ley valora factores como la menor afectación por datos meramente identificativos, fines históricos o científicos y la protección de menores. La condición de investigador sin motivar la solicitud no se formula como el criterio indicado en la opción.",
  },
  {
    match: /obligatorio que el solicitante motive|no, pero se podrán exponer los motivos/i,
    text: "La solicitud no necesita motivación obligatoria. El interesado puede exponer los motivos y el órgano puede tenerlos en cuenta al resolver, pero no puede exigirlos como requisito de admisión.",
  },
  {
    match: /tratamiento posterior.*derecho de acceso|normativa de protección de datos.*tratamiento posterior/i,
    text: "Obtener información mediante el derecho de acceso no elimina la aplicación posterior de la normativa de protección de datos. La reutilización o tratamiento de los datos obtenidos debe respetar esa normativa.",
  },
  {
    match: /¿Cómo se inicia el procedimiento.*solicitud|deberá dirigirse al titular del órgano/i,
    text: "El procedimiento se inicia por solicitud dirigida al titular del órgano o entidad que posee la información. La clave es acudir al poseedor de la información, no a un órgano que carece de ella.",
  },
  {
    match: /régimen jurídico específico de acceso|normativa específica.*carácter supletorio/i,
    text: "Cuando una materia tiene un régimen específico de acceso, se aplica primero esa normativa sectorial y la Ley 19/2013 actúa con carácter supletorio. Es una regla de especialidad, no una exclusión total de la transparencia.",
  },
  {
    match: /Congreso de los Diputados.*plazo.*respectivos reglamentos|No establece plazo específico/i,
    text: "La Ley remite a los reglamentos de las Cámaras y asambleas para concretar su aplicación, pero no fija en ese precepto un plazo específico para que aprueben esa regulación.",
  },
  {
    match: /Sólo cabrá la interposición de recurso contencioso-administrativo/i,
    text: "Frente a las resoluciones de las Asambleas Legislativas e instituciones análogas que cita la Ley solo cabe recurso contencioso-administrativo. No se abre una nueva reclamación administrativa ante el Consejo.",
  },
  {
    match: /solicitudes de información.*Casa Real|Secretaría General de la Presidencia del Gobierno/i,
    text: "Según la disposición adicional del material, las solicitudes sobre información de la Casa Real se tramitan a través de la Secretaría General de la Presidencia del Gobierno. La respuesta identifica ese cauce específico.",
  },
  {
    match: /Consejo de Transparencia.*Agencia Española de Protección de Datos.*conjuntamente/i,
    text: "La Ley prevé que el Consejo de Transparencia y la Agencia Española de Protección de Datos adopten conjuntamente criterios de aplicación para ponderar acceso, interés público y derechos de las personas afectadas.",
  },
  {
    match: /Comunidades Autónomas.*atribuir la competencia.*convenio|sufragará los gastos/i,
    text: "Las Comunidades Autónomas pueden atribuir al Consejo la resolución de reclamaciones mediante convenio con la Administración General del Estado. Ese convenio debe regular las condiciones y la financiación de la competencia asumida.",
  },
  {
    match: /Será gratuito.*plazo máximo.*1 mes|Derecho de acceso.*gratuito/i,
    text: "El acceso es gratuito, sin perjuicio de que puedan repercutirse determinados costes de expedición de copias o cambio de formato. La resolución debe dictarse y notificarse, con carácter general, en un mes.",
  },
  {
    match: /40%.*ingresos anuales.*5\.000 euros|entidades privadas.*cumplir/i,
    text: "Las entidades privadas quedan sujetas a estas obligaciones cuando las ayudas o subvenciones públicas alcancen al menos el 40 % de sus ingresos anuales y, además, un mínimo de 5.000 euros. Deben cumplirse ambos umbrales.",
  },
  {
    match: /Agencia Estatal de la Administración del Estado|NO forma parte.*Comisión/i,
    text: "La Comisión incluye un representante de la Agencia Española de Protección de Datos, no de una supuesta Agencia Estatal de la Administración del Estado. La diferencia de organismo es la que permite descartar la opción.",
  },
  {
    match: /convocará a los representantes.*Administración Local.*Federación Española de Municipios/i,
    text: "Al menos una vez al año, la Comisión convoca a los organismos autonómicos con funciones análogas. En esa reunión puede convocarse también a un representante de la Administración Local propuesto por la FEMP.",
  },
  {
    match: /Agenda 2030.*160 metas/i,
    text: "La afirmación es incorrecta porque la Agenda 2030 contiene 169 metas, no 160. Mantiene los 17 ODS, pero falla precisamente en la cifra de metas.",
  },
  {
    match: /Poner fin al hambre.*objetivo|Hambre cero/i,
    text: "Poner fin al hambre, lograr la seguridad alimentaria, mejorar la nutrición y promover una agricultura sostenible describe el ODS 2, “Hambre cero”.",
  },
  {
    match: /Poner fin a la pobreza.*objetivo.*número|Fin de la pobreza/i,
    text: "Poner fin a la pobreza en todas sus formas y en todo el mundo es el ODS 1, “Fin de la pobreza”.",
  },
  {
    match: /igualdad entre los géneros.*mujeres y las niñas|empoderar a todas las mujeres/i,
    text: "Lograr la igualdad de género y empoderar a todas las mujeres y niñas corresponde al ODS 5, “Igualdad de género”.",
  },
];

function buildB1T4Explanation(prompt, correctLabel, options = []) {
  const optionLabels = options.map((option) => option.label).join(" ");
  const primarySource = `${prompt} ${correctLabel}`;
  // Las alternativas de descarte no deben desplazar la explicación del enunciado correcto.
  const specificRule = b1t4ExplanationRules.find((rule) => rule.match.test(primarySource))
    ?? b1t4ExplanationRules.find((rule) => rule.match.test(`${primarySource} ${optionLabels}`));

  if (specificRule) {
    return specificRule.text;
  }

  return `La pregunta se resuelve distinguiendo el supuesto concreto que plantea la Ley 19/2013 o el apartado de Gobierno Abierto y Agenda 2030 del temario. La opción válida reproduce ese requisito específico, mientras que las demás alteran el órgano, plazo, ámbito o condición aplicable.`;
}

const b1t5ExplanationRules = [
  [/TREBEP se aplica.*art.culo 2\.1/i, "El articulo 2.1 aplica el TREBEP al personal funcionario y, cuando proceda, al personal laboral de las Administraciones enumeradas. La clave es que no se limita al funcionariado ni se extiende automaticamente a cualquier entidad privada."],
  [/son empleados p.blicos/i, "El articulo 8 define como empleados publicos a quienes desempenan funciones retribuidas en las Administraciones Publicas al servicio de los intereses generales. La retribucion y esa finalidad publica son los dos elementos que identifica la respuesta."],
  [/Universidades P.blicas/i, "Las universidades publicas estan incluidas expresamente en el ambito general del articulo 2, por lo que no forman parte de los colectivos del articulo 4 con aplicacion directa solo cuando su normativa especifica lo disponga."],
  [/Entidades Locales/i, "El articulo 3 somete al personal funcionario local a la legislacion estatal aplicable y a la normativa de las comunidades autonomas, respetando la autonomia local. No existe un regimen aislado de las reglas basicas estatales."],
  [/Administraci.n de Justicia/i, "El personal funcionario al servicio de la Administracion de Justicia tiene legislacion especifica propia conforme al articulo 4. El TREBEP solo se aplica directamente cuando esa regulacion especifica lo prevea."],
  [/Centro Nacional de Inteligencia/i, "El personal del Centro Nacional de Inteligencia figura entre los colectivos con legislacion especifica del articulo 4. Por ello no se le aplica el TREBEP como regla comun sin atender primero a su normativa propia."],
  [/empleados p.blicos se clasifican/i, "El articulo 8.2 clasifica a los empleados publicos en funcionarios de carrera, funcionarios interinos, personal laboral y personal eventual. El personal directivo se regula aparte y no integra esa enumeracion cerrada."],
  [/potestades p.blicas|salvaguardia de los intereses generales/i, "El ejercicio de potestades publicas o la salvaguardia de intereses generales del Estado se reserva a funcionarios de carrera. Esa reserva protege la imparcialidad y la continuidad de las funciones publicas nucleares."],
  [/funcionario de carrera se define/i, "El articulo 9 exige nombramiento legal y una relacion estatutaria regulada por Derecho Administrativo para servicios profesionales retribuidos de caracter permanente. Esa permanencia separa al funcionario de carrera del interino."],
  [/exceso o acumulaci.n de tareas/i, "Para la acumulacion de tareas, el articulo 10 limita el nombramiento interino a nueve meses dentro de un periodo de dieciocho meses. Es una causa temporal distinta de la vacante o de la ejecucion de programas."],
  [/programas de car.cter temporal/i, "El nombramiento interino para programas temporales tiene una duracion maxima de tres anos y puede ampliarse hasta doce meses mas. El limite impide utilizar la interinidad para necesidades permanentes sin cobertura ordinaria."],
  [/plaza vacante.*interino/i, "Una plaza vacante cubierta por interino puede ser amortizada si desaparece la necesidad estructural. La cobertura interina no consolida la plaza ni obliga a mantenerla hasta que se cubra por funcionario de carrera."],
  [/personal laboral.*duraci.n del contrato/i, "El articulo 11 clasifica al personal laboral, segun la duracion de su contrato, como fijo, por tiempo indefinido o temporal. Estas categorias pertenecen al regimen laboral y no a las clases de funcionario."],
  [/personal eventual.*n.mero|condiciones retributivas/i, "El articulo 12 exige que el numero y las condiciones retributivas del personal eventual sean publicos. Esa transparencia es coherente con el caracter de confianza o asesoramiento especial de estos puestos."],
  [/personal eventual.*cesa|preste la funci.n de confianza/i, "El personal eventual cesa en todo caso cuando cesa la autoridad a la que presta la funcion de confianza o asesoramiento. Su vinculacion no crea una permanencia independiente de esa autoridad."],
  [/el personal eventual:/i, "El personal eventual es empleado publico, pero no personal funcionario: desempena funciones de confianza o asesoramiento especial con caracter no permanente. Esa naturaleza explica que no adquiera la condicion estatutaria de funcionario de carrera."],
  [/personal eventual.*m.rito|puesto de trabajo como personal eventual/i, "La condicion o el desempeno como personal eventual no puede constituir merito para acceder a la funcion publica ni para promocionar internamente. El puesto de confianza no se convierte asi en una ventaja selectiva."],
  [/personal directivo.*publicidad y concurrencia|relaci.n con el personal directivo/i, "La designacion del personal directivo ha de respetar merito y capacidad y utilizar procedimientos con publicidad y concurrencia. Aunque tenga funciones directivas, no se le puede seleccionar mediante un sistema opaco."],
  [/personal directivo profesional:/i, "El personal directivo profesional desarrolla funciones directivas en las Administraciones y queda sometido a evaluacion conforme a eficacia y eficiencia, responsabilidad por su gestion y control de resultados. Si ninguna alternativa recoge ese regimen, la correcta es que ninguna es cierta."],
  [/NO se clasifica como empleados p.blicos.*directivo/i, "El articulo 8 enumera cuatro clases de empleados publicos: carrera, interinos, laborales y eventuales. El personal directivo profesional se regula en el articulo 13, pero no aparece como clase en esa enumeracion."],
  [/teletrabajo/i, "El articulo 47 bis obliga a la Administracion a proporcionar y mantener los medios tecnologicos necesarios para teletrabajar. Esta modalidad debe ser voluntaria y reversible y mantiene los derechos y deberes ordinarios del puesto."],
  [/derechos individuales.*forma colectiva|ejercicio de huelga|libertad sindical/i, "El articulo 15 considera la libertad sindical, la negociacion colectiva, la huelga, los conflictos colectivos y la reunion como derechos individuales ejercidos colectivamente. Se diferencian de los derechos que cada empleado disfruta de manera estrictamente individual."],
  [/servicios esenciales.*huelga/i, "El derecho de huelga se ejerce con garantia del mantenimiento de los servicios esenciales de la comunidad. El TREBEP reconoce la huelga, pero la concilia con la continuidad de los servicios esenciales."],
  [/vacaciones anuales/i, "El articulo 50 fija, como regla basica, veintidos dias habiles de vacaciones por cada ano completo de servicio. Los dias habiles excluyen los descansos semanales y los festivos conforme a la regulacion aplicable."],
  [/fallecimiento de un familiar|enfermedad grave de un familiar/i, "El articulo 48 gradua el permiso por fallecimiento, accidente o enfermedad grave segun el grado de parentesco y si el hecho ocurre en la misma o distinta localidad. La opcion correcta reproduce esa combinacion de dias y circunstancias."],
  [/permiso parental/i, "El permiso parental para cuidado de menor hasta los ocho anos tiene una duracion no superior a ocho semanas, continuas o discontinuas. Por eso la opcion que lo limita a seis semanas es la incorrecta."],
  [/art.culo 49.*NO se encuentran/i, "El articulo 49 regula permisos de conciliacion, nacimiento, adopcion, acogimiento y violencia de genero. La paternidad de quince dias es una formulacion derogada que no corresponde al regimen actual de este articulo."],
  [/principio .tico|trato de favor|trato con atenci.n/i, "El articulo 53 recoge principios eticos, como no aceptar tratos de favor o ventajas injustificadas. El trato atento y respetuoso se integra entre los principios de conducta del articulo 54, y no debe confundirse con los eticos."],
  [/proceso selectivo.*art.culo 55|acceso al empleo p.blico/i, "El articulo 55 exige igualdad, merito, capacidad, publicidad, transparencia e imparcialidad en el acceso. La eficacia y la celeridad se valoran como adecuacion y agilidad del proceso, pero la economia procesal no es el literal del TREBEP."],
  [/determinada nacionalidad/i, "La nacionalidad es un requisito general de acceso en los terminos previstos por el articulo 56 y las reglas de acceso de nacionales de otros Estados. No equivale a exigir siempre y sin excepcion nacionalidad espanola."],
  [/n.mero superior de aprobados/i, "Los organos de seleccion no pueden proponer mas aprobados que plazas convocadas, salvo que la convocatoria lo prevea expresamente. La regla evita que se generen expectativas de nombramiento sin plaza disponible."],
  [/pertenecer a un .rgano de selecci.n/i, "Los organos de seleccion deben ser colegiados y ajustarse a imparcialidad, profesionalidad y especializacion. No pueden integrarlos el personal de eleccion o designacion politica, los temporales ni el personal eventual."],
  [/composici.n y el funcionamiento de los .rganos de selecci.n/i, "La composicion y funcionamiento de los organos de seleccion debe respetar imparcialidad, profesionalidad y especializacion de sus integrantes. Esas garantias evitan tanto la intervencion politica como la falta de competencia tecnica."],
  [/condici.n de un funcionario.*adquiere|toma de posesi.n/i, "El articulo 62 exige superar el proceso selectivo, nombramiento, acatamiento de la Constitucion y el ordenamiento y toma de posesion dentro de plazo. Si falta la toma de posesion, no se adquiere la condicion funcionarial."],
  [/renuncia a la condici.n/i, "La renuncia debe manifestarse por escrito y ser aceptada expresamente. No puede aceptarse si el funcionario esta sujeto a expediente disciplinario o procesamiento judicial, y volver a ingresar exige superar un nuevo proceso selectivo."],
  [/NO constituye una causa de p.rdida|pierden su condici.n.*renuncia/i, "El articulo 63 enumera como causas de perdida la renuncia, la perdida de nacionalidad, la jubilacion total, la sancion firme de separacion del servicio y la pena principal o accesoria de inhabilitacion. La suspension firme no equivale a separacion del servicio."],
  [/cuando se pierde la condici.n.*renuncia/i, "La renuncia extingue la condicion funcionarial, pero no impide presentarse de nuevo a la funcion publica. El reingreso solo sera posible superando los procesos selectivos que correspondan, sin recuperar automaticamente la plaza anterior."],
  [/NO podr. ser aceptada la renuncia/i, "La renuncia no puede aceptarse cuando el funcionario esta sujeto a expediente disciplinario o ha sido dictado auto de procesamiento o apertura de juicio oral por delito. La mera comision de una falta muy grave no basta por si sola sin ese expediente en curso."],
  [/jubilaci.n forzosa/i, "La jubilacion forzosa se declara de oficio al cumplir sesenta y cinco anos, sin perjuicio de que pueda solicitarse la prolongacion en servicio activo segun la normativa aplicable. Es una causa de perdida de la condicion funcionarial."],
  [/planificaci.n de los recursos humanos/i, "El articulo 69 orienta la planificacion de recursos humanos a la eficacia en la prestacion de los servicios y a la eficiencia en la utilizacion de los recursos economicos. No es un mecanismo ajeno a las necesidades de personal."],
  [/Oferta de Empleo P.blico|oferta de empleo p.blico/i, "La OEP incorpora necesidades de recursos humanos con asignacion presupuestaria y obliga a convocar los procesos selectivos de las plazas comprometidas. El plazo y las reservas de promocion interna se fijan en la normativa aplicable vigente."],
  [/objetivo de efectivos totales.*personas con discapacidad|porcentaje de plazas.*discapacidad intelectual/i, "La normativa de funcion publica establece objetivos y reservas especificas para el acceso de personas con discapacidad. En la Administracion del Estado, el objetivo de efectivos totales y la reserva para discapacidad intelectual se expresan ambos con el minimo del dos por ciento que recoge el temario."],
  [/cuerpos y escalas.*crean|cuerpos y escalas.*clasifican|t.tulo universitario|subgrupo C1|subgrupo A2/i, "Los cuerpos y escalas se ordenan por la titulacion exigida para el acceso. Para el grupo A se exige titulo universitario de Grado; los intervalos de niveles de cada subgrupo proceden de la regulacion de funcion publica aplicable."],
  [/carrera vertical|carrera horizontal|promoci.n interna|complemento de carrera|evaluaci.n del desempe.o/i, "La carrera vertical supone ascender en la estructura de puestos por procedimientos de provision; la horizontal progresa en grado, categoria o escalon sin cambiar de puesto. La promocion interna vertical asciende a un subgrupo superior y exige, con caracter general, dos anos de servicio activo en el inferior."],
  [/relaciones de puestos de trabajo|retribuciones b.sicas/i, "Las RPT deben reflejar, entre otros elementos, denominacion, grupos de clasificacion, cuerpos o escalas, sistemas de provision y retribuciones complementarias. Las retribuciones basicas se fijan legalmente y no son un contenido propio de cada puesto."],
  [/lactancia/i, "El permiso de lactancia se reconoce por cuidado de hijo menor de doce meses. La regulacion permite distintas modalidades de disfrute, pero no altera esa edad maxima basica indicada por el TREBEP."],
  [/servicios extraordinarios|trienio|retribuciones b.sicas|complemento espec.fico/i, "Las retribuciones basicas son sueldo y trienios; las complementarias remuneran las caracteristicas del puesto, la carrera o el rendimiento. La especial dificultad tecnica, responsabilidad, dedicacion o incompatibilidad se compensa con el complemento especifico."],
  [/procedimientos de provisi.n|libre designaci.n|concurso|movilidad/i, "El articulo 78 exige merito, capacidad, igualdad y publicidad en la provision. El concurso es el sistema normal; la libre designacion con convocatoria publica se basa en valorar discrecionalmente la idoneidad respecto de los requisitos del puesto."],
  [/art.culo 78.*principios/i, "La provision de puestos se basa en merito, capacidad, igualdad y publicidad. Esos principios rigen tanto el concurso como la libre designacion, aunque esta ultima permita apreciar discrecionalmente la idoneidad para puestos de especial responsabilidad."],
  [/suspensi.n provisional/i, "La suspension provisional en un expediente disciplinario no puede exceder, con caracter general, de seis meses. Debe distinguirse de la suspension firme, que es una sancion y puede alcanzar una duracion superior dentro de sus limites legales."],
  [/excedencia.*violencia de g.nero/i, "La excedencia por violencia de genero computa inicialmente seis meses para antiguedad, carrera y Seguridad Social, con posibles prorrogas hasta dieciocho meses; durante los dos primeros meses se perciben retribuciones integras."],
  [/v.ctima de violencia de g.nero.*retribuciones .ntegras/i, "En la excedencia por violencia de genero, la funcionaria tiene derecho a percibir retribuciones integras durante los dos primeros meses. Es una medida de proteccion distinta del periodo de seis meses computable para antiguedad y carrera."],
  [/excedencia.*agrupaci.n familiar|excedencia.*inter.s particular|excedencia.*cuidado/i, "Las modalidades de excedencia tienen efectos distintos: interes particular exige servicios previos y no devenga retribuciones; agrupacion familiar tampoco devenga ni computa; cuidado de hijos o familiares protege la formacion y puede alcanzar hasta tres anos."],
  [/servicios especiales|Servicio en otras Administraciones/i, "Los servicios especiales se reservan a los supuestos tasados del articulo 87 y conservan efectos de carrera y trienios. Obtener destino en otra Administracion por movilidad da lugar, en cambio, a la situacion de servicio en otras Administraciones Publicas."],
  [/falta muy grave|falta leve|falta disciplinaria|sanci.n|prescripci.n|desobediencia|ausencia injustificada/i, "El TREBEP tipifica faltas muy graves, remite las graves y leves a las leyes de funcion publica y establece reglas propias de sancion y prescripcion. La separacion del servicio solo puede imponerse por faltas muy graves."],
  [/Ley 53\/1984|incompatibilidades|compatibilidad|segundo puesto|actividades privadas|Registros de Personal/i, "La Ley 53/1984 regula las incompatibilidades para preservar imparcialidad y dedicacion al servicio publico. Una segunda actividad publica o privada requiere, cuando proceda, reconocimiento previo de compatibilidad e inscripcion en los Registros de Personal."],
  [/Fuerzas y Cuerpos de Seguridad/i, "Las disposiciones del TREBEP se aplican directamente al personal de las Fuerzas y Cuerpos de Seguridad solo cuando asi lo disponga su legislacion especifica. El articulo 4 no los integra sin matices en el regimen comun."],
  [/Sociedad Estatal de Correos/i, "El personal laboral de la Sociedad Estatal de Correos y Telegrafos se rige por la legislacion laboral y las normas convencionalmente aplicables. No adquiere por ese hecho el regimen estatutario general de los funcionarios."],
];

function buildB1T5Explanation(prompt, correctLabel, options = []) {
  const source = `${prompt} ${correctLabel}`;
  const optionLabels = options.map((option) => option.label).join(" ");
  const rule = b1t5ExplanationRules.find(([match]) => match.test(source))
    ?? b1t5ExplanationRules.find(([match]) => match.test(`${source} ${optionLabels}`));

  return rule?.[1]
    ?? `El enunciado identifica un supuesto concreto del TREBEP. La opcion valida reproduce la regla aplicable a ${prompt.replace(/\?$/u, "").toLowerCase()}, mientras que las demas alteran el ambito, el requisito, el plazo o el efecto juridico previsto.`;
}

const b3t3ExplanationRules = [
  [/orientad[oa] a objetos/i, "La programacion orientada a objetos organiza el software mediante clases y objetos; Java, Smalltalk, Ada, C++ y Objective-C son ejemplos habituales. C, Prolog y Pascal no pertenecen a ese paradigma en el sentido que plantea el test."],
  [/genericidad|polimorfismo param.trico/i, "La genericidad permite definir funciones o tipos que trabajan con datos de distintos tipos sin reescribir su logica. ML, Haskell y Miranda incorporan polimorfismo parametrico; Pascal no es el lenguaje que se asocia a esa caracteristica."],
  [/x=5.*y=6|y=x--/i, "En y = x-- se asigna primero a y el valor actual de x y solo despues se decrementa x. Si x empieza en 6, y recibe 6 y x queda en 5; esa es la unica secuencia que cumple ambos valores finales."],
  [/resultado =|resultado tras ejecutar/i, "El operador condicional ternario evalua primero a > c; como 10 es mayor que 6, se evalua b < c. Como 8 no es menor que 6, se escoge b y resultado toma el valor 8."],
  [/printf.*y=\+\+x|ejecuci.n del c.digo en C/i, "El preincremento ++x aumenta x antes de usar su valor en la asignacion. Con x inicial igual a 5, y = ++x deja tanto x como y con valor 6, que es lo que imprime printf."],
  [/lenguaje.*interpretado|lenguaje interpretado/i, "Un lenguaje interpretado se ejecuta mediante un interprete a partir de su codigo fuente; Python es el ejemplo esperado frente a Fortran, Haskell u Objective-C en las opciones de este test."],
  [/dado el siguiente algoritmo|valores finales de la variable X/i, "El algoritmo inicializa X a 0 y dentro del bucle solo modifica N mediante N = N + X; como X nunca recibe otra asignacion, mantiene el valor 0 para cualquiera de las entradas indicadas."],
  [/qu. es Kotlin|Kotlin\?/i, "Kotlin es un lenguaje de programacion de tipado estatico interoperable con Java y compatible con su ecosistema, especialmente en la plataforma JVM. No es una aplicacion KDE, una shell ni un gestor de bases de datos."],
  [/an.lisis estad.stico|herramientas estad.sticas y gr.ficas/i, "R fue concebido para el analisis estadistico y la representacion grafica de datos. Por ello es la opcion que encaja con la descripcion, no Swift, Objective-C ni Python."],
  [/x\^y|operaci.n x\^y|\^ realiza/i, "En Java, ^ es XOR a nivel de bits, no una potencia. En binario, 6 es 110 y 3 es 011; su XOR es 101, que equivale a 5 en decimal."],
  [/an.lisis sint.ctico|parser|expresiones mal organizadas|tokens faltantes/i, "El analisis sintactico comprueba que los tokens se agrupen en expresiones y sentencias validas conforme a la gramatica. Los tipos incompatibles o parametros erroneos pertenecen al analisis semantico."],
  [/an.lisis l.xico|scanner|componentes l.xicos/i, "El analisis lexico separa el texto fuente en tokens con significado, como identificadores, operadores y palabras reservadas. La sintaxis y la semantica se verifican en fases posteriores, por lo que no deben confundirse."],
  [/an.lisis sem.ntico|variables no declaradas|tipos incompatibles|par.metros incorrectos/i, "El analisis semantico verifica el significado de construcciones ya bien formadas: tipos de operandos, variables definidas y compatibilidad de parametros. No se limita a leer caracteres o a construir el arbol sintactico."],
  [/int.rprete|intérprete|programa interpretado|sobrecarga interpretativa/i, "Un interprete ejecuta el codigo fuente a medida que lo traduce, normalmente instruccion por instruccion, sin conservar un programa objeto equivalente. Esa traduccion repetida en ejecucion explica la sobrecarga interpretativa frente al codigo ya compilado."],
  [/compilador cruzado|cross compiler|transpilador|compilador/i, "Un compilador transforma codigo fuente en codigo objeto o de menor nivel. El compilador cruzado genera ejecutables para una plataforma distinta de aquella donde se ejecuta, mientras que un transpilador traduce entre lenguajes fuente de nivel parecido."],
  [/lenguaje ensamblador|lenguaje m.quina|alto nivel|bajo nivel/i, "El lenguaje maquina se ejecuta directamente en binario; el ensamblador lo representa con mnemotecnicos y sigue ligado a la arquitectura. Los lenguajes de alto nivel aportan mayor abstraccion y portabilidad respecto del hardware."],
  [/paradigma|orientada a objetos|polimorfismo|herencia|encapsulamiento|funcional|declarativo|l.gica|lógica/i, "El paradigma identifica el estilo para estructurar el programa. La orientacion a objetos gira en torno a clases y objetos; el funcional evita efectos secundarios; el logico combina hechos y reglas, y el declarativo expresa que resultado se busca."],
  [/casting|tipo.*dato|long|short|char|boolean|tipado/i, "Los tipos de datos determinan como se reserva y manipula memoria. El casting convierte de un tipo a otro y puede ser explicito si existe posible perdida de precision; el tipado estatico fija el tipo de la variable y el dinamico atiende al valor que contiene."],
  [/operador|preincremento|postincremento|m.dulo|módulo|XOR|==|AND|NOT/i, "Cada operador tiene una funcion concreta: % calcula el resto, == compara igualdad, ++ puede incrementar antes o despues de devolver el valor y ^ realiza XOR a nivel de bits. La precedencia solo ordena esas operaciones si no se usan parentesis."],
  [/switch|case|default|\bif\b|while|\bfor\b|do while|bucle/i, "Las estructuras condicionales seleccionan caminos y los bucles repiten instrucciones. while y for comprueban su condicion antes de entrar, mientras que do while la comprueba despues y por eso ejecuta el cuerpo al menos una vez."],
  [/funci.n|función|procedimiento|par.metro|parámetro|recursiv|vector|array|registro/i, "Las funciones y procedimientos son subprogramas que dividen el problema; los parametros formales pertenecen a su cabecera y pueden recibirse por valor o referencia. Un vector agrupa elementos homogeneos por indice, mientras que un registro puede reunir campos de tipos distintos."],
];

function buildB3T3Explanation(prompt, correctLabel, options = []) {
  const source = `${prompt} ${correctLabel}`;
  const optionLabels = options.map((option) => option.label).join(" ");
  const rule = b3t3ExplanationRules.find(([match]) => match.test(source))
    ?? b3t3ExplanationRules.find(([match]) => match.test(`${source} ${optionLabels}`));

  const specificReason = rule?.[1]
    ?? `El enunciado pregunta por una propiedad concreta de programacion: ${prompt.replace(/\?$/u, "").toLowerCase()}. La opcion valida conserva esa propiedad y las demas cambian el nivel de abstraccion, el tipo, el operador o el flujo de control que corresponde.`;
  const questionKey = prompt.replace(/\s+/g, " ").trim();

  return specificReason + " La pista decisiva de esta pregunta es: «" + questionKey + "».";
}

const b3t5ExplanationRules = [
  [/Liskov|subtipo.*supertipo|superclase.*subclase/i, "La sustitucion de Liskov exige que una instancia de una subclase pueda ocupar el lugar de su superclase sin alterar el comportamiento correcto del programa. Por eso una herencia valida debe respetar el contrato esperado por los clientes del tipo base."],
  [/responsabilidad unica|una.*raz.n.*cambiar|single responsibility/i, "El principio de responsabilidad unica indica que cada clase debe tener una sola razon para cambiar. Separar responsabilidades reduce el impacto de las modificaciones y evita mezclar logica de negocio, persistencia o presentacion en una misma clase."],
  [/abierto.*cerrado|open.?closed|extensi.n.*modificaci.n/i, "Abierto/cerrado busca extender el comportamiento sin modificar una interfaz estable. El polimorfismo permite introducir nuevas implementaciones y evita que cada ampliacion obligue a retocar los clientes existentes."],
  [/segregaci.n.*interfaz|interface segregation|m.todos.*no usa/i, "La segregacion de interfaces recomienda ofrecer contratos pequenos y especificos. Asi ningun cliente depende de operaciones que no necesita, lo que reduce acoplamiento innecesario y limita las consecuencias de futuros cambios."],
  [/inversi.n.*dependencia|depender.*abstracciones|implementaciones concretas/i, "La inversion de dependencias hace que los modulos dependan de abstracciones y no de implementaciones concretas. De este modo se pueden sustituir colaboradores, probar aisladamente y reducir el acoplamiento entre capas."],
  [/clase|objeto|instancia|atributo|m.todo|metodo|mensaje|constructor|getter|setter|visibilidad/i, "Una clase es la plantilla que agrupa atributos y metodos; un objeto es una instancia concreta con estado, comportamiento e identidad. Los metodos definen la interfaz y permiten acceder o modificar el estado de forma controlada."],
  [/herencia|composici.n|polimorfismo|sobrecarga|sobrescritura|signatura|abstracta/i, "La herencia expresa una relacion es-un y permite especializar una superclase; la composicion expresa tiene-un. El polimorfismo selecciona el comportamiento apropiado del objeto real y la sobrecarga se distingue por nombre y argumentos, no por el retorno."],
  [/Singleton|Factory|Builder|Prototype|Adapter|Bridge|Composite|Decorator|Facade|Flyweight|Proxy|Observer|Strategy|Visitor|Memento|Iterator|patr.n|patron/i, "Los patrones de diseno son soluciones reutilizables a problemas recurrentes. La respuesta correcta identifica el patron por su objetivo concreto, como controlar la creacion, componer estructuras o distribuir responsabilidades entre objetos."],
  [/UML|diagrama|asociaci.n|agregaci.n|despliegue|caso de uso|actor|secuencia|estado|componente|paquete/i, "UML representa el sistema desde vistas estructurales y de comportamiento. Cada diagrama tiene una finalidad concreta: clases para estructura estatica, secuencia para mensajes en el tiempo, despliegue para nodos fisicos y casos de uso para interacciones externas."],
];

function buildB3T5Explanation(prompt, correctLabel, options = []) {
  const source = `${prompt} ${correctLabel}`;
  const optionLabels = options.map((option) => option.label).join(" ");
  const rule = b3t5ExplanationRules.find(([match]) => match.test(source))
    ?? b3t5ExplanationRules.find(([match]) => match.test(`${source} ${optionLabels}`));
  const specificReason = rule?.[1]
    ?? `El enunciado se resuelve aplicando el concepto concreto de programacion orientada a objetos que pregunta: ${prompt.replace(/\?$/u, "").toLowerCase()}. Las alternativas incorrectas confunden principios, relaciones entre clases, patrones o tipos de diagramas.`;

  return specificReason + " La pista decisiva de esta pregunta es: «" + prompt.replace(/\s+/g, " ").trim() + "».";
}

function buildExplanation(code, prompt, correctOptionId, correctLabel, options = [], context = {}) {
  if (code === "B3T7") {
    const note = getB3T7OfficialNote(context.slug, context.questionNumber);
    if (note) return formatOfficialExplanation(code, correctOptionId, correctLabel, note);
  }
  if (code === "B1T7") {
    const explanation = buildB1T7OfficialExplanation(context.slug, context.questionNumber, correctLabel);
    if (explanation) return explanation;
  }
  const specificReason = code === "B3T6"
    ? buildB3T6OfficialExplanation(context.slug, context.questionNumber)
    : code === "B1T6"
    ? buildB1T6Explanation(prompt)
    : code === "B1T4"
    ? buildB1T4Explanation(prompt, correctLabel, options)
    : code === "B1T5"
      ? buildB1T5Explanation(prompt, correctLabel, options)
      : code === "B3T3"
        ? buildB3T3Explanation(prompt, correctLabel, options)
        : code === "B3T5"
          ? buildB3T5Explanation(prompt, correctLabel, options)
    : code === "B2T1"
      ? buildB2T1Explanation(prompt, correctLabel, options)
      : code === "B2T2"
        ? buildB2T2Explanation(prompt, correctLabel, options)
        : explanationRules.find((rule) => rule.match.test(`${prompt} ${correctLabel}`))?.text;
  const fallback = topicFallbacks[code] ?? "La respuesta correcta es la que cumple de forma exacta la definición o regla que plantea el enunciado; las demás modifican algún requisito esencial.";
  const suffix = /[.!?…]$/.test(correctLabel) ? "" : ".";

  return `Por qué: ${specificReason ?? fallback} La respuesta correcta es «${correctLabel}${suffix}». ${resolveTemarioReference(code, prompt, correctLabel)}`;
}

function splitQuestionsAndSolutions(source) {
  const solutionsHeadingMatch = source.match(/(?:^|[\n\f])\s*SOLUCIONES\s*(?:[\n\f]|$)/i);

  if (!solutionsHeadingMatch || solutionsHeadingMatch.index === undefined) {
    return [source, ""];
  }

  const headingStart = solutionsHeadingMatch.index;
  const headingEnd = headingStart + solutionsHeadingMatch[0].length;
  return [source.slice(0, headingStart), source.slice(headingEnd)];
}

export function extractOfficialAnswerKey(source) {
  const [, solutionsSource] = splitQuestionsAndSolutions(source);
  return extractSolutions(solutionsSource);
}

export function parseOfficialTestText(source, meta) {
  const [questionsSource = "", solutionsSource = ""] = splitQuestionsAndSolutions(source);
  if (meta.slug === "b2t3-test-oficial-estructuras-de-datos" || ["B1T8", "B1T9", "B1T10", "B3T8", "B3T9", "B3T10"].includes(meta.code) || /^B4T\d+$/.test(meta.code)) {
    return parseLayoutOfficialTest(questionsSource, solutionsSource, meta);
  }
  const solutions = extractSolutions(solutionsSource);
  const questions = [];

  const spacedNumbering = meta.code === "SIMULACRO" && Number(meta.slug.split("-")[1]) >= 8;
  for (const block of splitQuestionBlocks(questionsSource, spacedNumbering)) {
    const parsedBlock = extractOptions(block);

    if (!parsedBlock) {
      continue;
    }

    const correctOption = solutions.get(parsedBlock.questionNumber);

    if (!correctOption) {
      continue;
    }

    const correctLabel = parsedBlock.options.find((option) => option.id === correctOption)?.label ?? "";

    questions.push({
      id: `${meta.slug}-${parsedBlock.questionNumber}`,
      section: "test-oficial",
      prompt: parsedBlock.prompt,
      options: parsedBlock.options,
      correctOption,
      explanation: buildExplanation(meta.code, parsedBlock.prompt, correctOption, correctLabel, parsedBlock.options, {
        slug: meta.slug,
        questionNumber: parsedBlock.questionNumber,
      }),
    });
  }

  return {
    ...meta,
    questions,
  };
}
