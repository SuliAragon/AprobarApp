import type { TestPreset } from "./question-bank";
import { b3t6PracticeGroups } from "./b3t6-config.mjs";
import { b3t8PracticeGroups, b3t9PracticePresets, b3t9Sections } from "./b3t8-config.mjs";
import { b3t10PracticePresets, b3t10Sections } from "./b3t10-practice.mjs";
import { blockFourOverrides } from "./bloque-4-practice.mjs";
import { blockOneDigitalOverrides } from "./b1t8-b1t10-practice.mjs";

export interface TopicPracticeGroup {
  slug: string;
  title: string;
  description: string;
  sourceFilename: string;
  reviewSourceFilename?: string;
  testPresets: TestPreset[];
}

export interface TopicVisualScheme {
  title: string;
  description: string;
  assetPath: string;
  sourceFilename: string;
}

export interface TopicOverride {
  title: string;
  shortTitle: string;
  description: string;
  summary: string[];
  sections: string[];
  accent: "emerald" | "amber" | "coral" | "azure";
  testPresets: TestPreset[];
  practiceGroups?: TopicPracticeGroup[];
  visualScheme?: TopicVisualScheme;
}

export const topicOverrides: Record<string, TopicOverride> = {
  ...(blockFourOverrides as Record<string, TopicOverride>),
  ...(blockOneDigitalOverrides as Record<string, TopicOverride>),
  B3T10: {
    title: "Metodologías de desarrollo, pruebas y colaboración de software",
    shortTitle: "Metodologías, pruebas y colaboración",
    description: "Herramientas CASE y de desarrollo, mantenimiento, Métrica v3, métodos ágiles, pruebas de software, Git y plataformas colaborativas.",
    summary: [
      "Repositorios y herramientas CASE, generación de código y documentación, ingeniería inversa, reingeniería y refactorización.",
      "RAD, Proceso Unificado, Scrum, Kanban y XP. Procesos e interfaces de Métrica v3.",
      "Caja negra, caja blanca, particiones de equivalencia, valores límite y cobertura.",
      "Pruebas unitarias, integración, sistema, implantación, aceptación y regresión.",
      "Control de versiones centralizado y distribuido, ramas y remotos Git, revisión de cambios y CI/CD.",
    ],
    sections: b3t10Sections.map(([, title]) => title),
    accent: "azure",
    testPresets: b3t10PracticePresets,
  },
  B3T8: {
    title: "Aplicaciones web: arquitecturas, marcado y lenguajes de scripting",
    shortTitle: "Aplicaciones web",
    description: "Siete apartados independientes con temario, repaso en PDF y diez tests propios por apartado. Incluye práctica de marcado, estilos y lectura de código.",
    summary: [
      "Aplicaciones nativas, web, híbridas y PWA; arquitecturas de presentación, renderizado y XML.",
      "HTML: estructura, semántica, contenidos, tablas y formularios. CSS: selectores, cascada, cajas y diseño adaptable.",
      "JavaScript: sintaxis, funciones, clases, DOM, eventos y AJAX.",
      "PHP, Python y Ruby: tipos, funciones, colecciones, orientación a objetos y ecosistemas web.",
      "El test de academia se corrige con su plantilla original y es independiente de los tests propios.",
    ],
    sections: b3t8PracticeGroups.map((group) => group.title),
    accent: "azure",
    testPresets: [],
    practiceGroups: b3t8PracticeGroups,
  },
  B3T9: {
    title: "Accesibilidad, diseño universal, usabilidad y seguridad de las aplicaciones",
    shortTitle: "Accesibilidad y seguridad",
    description: "Accesibilidad web y móvil, diseño universal, usabilidad, confidencialidad y disponibilidad de la información, y desarrollo seguro.",
    summary: [
      "WAI y WCAG: principios, criterios y niveles de conformidad del temario.",
      "Evaluación automática y manual, lectores de pantalla, magnificación, diseño universal y usabilidad.",
      "Real Decreto 1112/2018: ámbito, revisión, declaración y comunicación según el material facilitado.",
      "Confidencialidad, disponibilidad, autenticación, factores y biometría.",
      "Seguridad desde el diseño, validación, controles de acceso y análisis SAST, DAST y SCA.",
    ],
    sections: b3t9Sections.map(([, title]) => title),
    accent: "emerald",
    testPresets: b3t9PracticePresets,
  },
  B1T7: {
    title: "Políticas de igualdad y contra la violencia de género. Discapacidad y dependencia",
    shortTitle: "Igualdad, discapacidad y dependencia",
    description: "Repaso de la documentación aportada: igualdad efectiva, protección frente a la violencia, no discriminación, derechos LGTBI, discapacidad y Sistema para la Autonomía y Atención a la Dependencia.",
    summary: [
      "LO 3/2007: igualdad directa e indirecta, acoso, acciones positivas, planes de igualdad, empleo público y sociedad de la información.",
      "LO 1/2004 y LO 10/2022: prevención, derechos de las víctimas, tutela institucional, violencia de género y libertad sexual.",
      "Ley 15/2022 y Ley 4/2023: no discriminación, decisiones automatizadas, derechos LGTBI y rectificación registral.",
      "IV Plan de igualdad de la AGE, Pacto de Estado y Convenio de Estambul.",
      "RDL 1/2013: discapacidad, normalización, inclusión social, accesibilidad universal, ajustes razonables y empleo.",
      "Ley 39/2006: autonomía personal, SAAD, servicios, prestaciones, grados del esquema del PDF, valoración y PIA.",
      "Estudio vinculado a la versión del material facilitado. El test oficial conserva su plantilla original, incluidas redacciones y denominaciones históricas.",
    ],
    sections: [
      "Igualdad efectiva y empleo público: LO 3/2007",
      "Violencia de género y libertad sexual: LO 1/2004 y LO 10/2022",
      "No discriminación, derechos LGTBI e IV Plan de la AGE",
      "Discapacidad, inclusión y accesibilidad: RDL 1/2013",
      "Autonomía personal, dependencia y SAAD: Ley 39/2006",
    ],
    accent: "coral",
    testPresets: [
      { slug: "igualdad-y-empleo-publico", title: "Test 1 · Igualdad efectiva y empleo público", description: "Distingue discriminación directa e indirecta, acoso, planes, transversalidad y medidas de igualdad en la AGE.", focusSections: ["igualdad-y-empleo-publico"] },
      { slug: "violencia-y-libertad-sexual", title: "Test 2 · Violencia de género y libertad sexual", description: "Repasa prevención, asistencia, protección laboral, órganos, consentimiento, Pacto de Estado y Convenio de Estambul.", focusSections: ["violencia-y-libertad-sexual"] },
      { slug: "no-discriminacion-lgtbi-y-plan-age", title: "Test 3 · No discriminación, LGTBI y plan de la AGE", description: "Trabaja tipos de discriminación, algoritmos, identidad y orientación sexual, rectificación registral y ejes del IV Plan.", focusSections: ["no-discriminacion-lgtbi-y-plan-age"] },
      { slug: "discapacidad-y-accesibilidad", title: "Test 4 · Discapacidad y accesibilidad", description: "Entrena definiciones, derechos, inclusión, ajustes razonables, accesibilidad y cuota de reserva empresarial.", focusSections: ["discapacidad-y-accesibilidad"] },
      { slug: "dependencia-y-saad", title: "Test 5 · Dependencia y SAAD", description: "Diferencia discapacidad y dependencia y repasa el sistema, servicios, prestaciones, valoración y PIA del material.", focusSections: ["dependencia-y-saad"] },
    ],
  },
  B3T6: {
    title: "Jakarta EE y .NET: plataformas y lenguajes C, C#, C++ y Java",
    shortTitle: "Plataformas y lenguajes",
    description: "Cinco documentos de estudio con diez tests exclusivos por apartado: arquitecturas empresariales, persistencia, seguridad y programación práctica.",
    summary: [
      "Jakarta EE y .NET: contenedores, componentes, servicios, persistencia, seguridad e interfaces.",
      "C: tipos, operadores, control, arrays, punteros, funciones, estructuras, E/S y preprocesador.",
      "C#: tipos, clases, propiedades, genéricos, herencia, interfaces y excepciones.",
      "C++: referencias, sobrecarga, memoria dinámica, constructores, herencia y plantillas.",
      "Java: tipos, arrays, clases, paquetes, herencia, interfaces, excepciones y entrada/salida.",
    ],
    sections: ["Jakarta EE y .NET", "Lenguaje C", "Lenguaje C#", "Lenguaje C++", "Lenguaje Java"],
    accent: "azure",
    testPresets: [],
    practiceGroups: b3t6PracticeGroups,
  },
  B1T1: {
    title: "La Constitución Española de 1978, derechos y deberes, garantías y Corona",
    shortTitle: "Constitución Española",
    description:
      "Tema específico del bloque constitucional con estructura de la CE, Título Preliminar, Título I, garantías, suspensión de derechos y funciones del Rey.",
    summary: [
      "Fechas clave de la Constitución de 1978: aprobación, referéndum, sanción, publicación y entrada en vigor.",
      "Estructura interna y material de la CE: Título Preliminar, Título I y títulos orgánicos.",
      "Derechos fundamentales, derechos y deberes de los ciudadanos y principios rectores.",
      "Garantías del artículo 53, Defensor del Pueblo y suspensión del artículo 55.",
      "Corona, sucesión, Regencia, tutela del Rey y funciones constitucionales del monarca.",
    ],
    sections: [
      "Introducción y características",
      "Estructura y Título Preliminar",
      "Derechos fundamentales y libertades públicas",
      "Derechos y deberes de los ciudadanos",
      "Principios rectores",
      "Garantías, suspensión y tutela",
      "Corona y funciones del Rey",
    ],
    accent: "emerald",
    testPresets: [
      {
        slug: "fundamentos-y-estructura",
        title: "Test 1 · Fundamentos y estructura",
        description: "Refuerza fechas clave, características de la Constitución y organización del Título Preliminar.",
        focusSections: ["introduccion", "caracteristicas", "estructura", "titulo-preliminar"],
      },
      {
        slug: "derechos-fundamentales",
        title: "Test 2 · Derechos fundamentales",
        description: "Entrena artículos 14 a 29, libertades públicas y tutela judicial efectiva.",
        focusSections: ["derechos-fundamentales"],
      },
      {
        slug: "ciudadania-y-principios",
        title: "Test 3 · Ciudadanía y principios rectores",
        description: "Combina artículos 30 a 52 con enfoque en deberes, trabajo, vivienda y consumo.",
        focusSections: ["derechos-ciudadanos", "principios-rectores"],
      },
      {
        slug: "garantias-y-suspension",
        title: "Test 4 · Garantías y suspensión",
        description: "Se centra en artículo 53, Defensor del Pueblo y suspensión de derechos.",
        focusSections: ["garantias-suspension"],
      },
      {
        slug: "corona-y-rey",
        title: "Test 5 · Corona y funciones del Rey",
        description: "Repasa sucesión, Regencia, tutela y funciones constitucionales del monarca.",
        focusSections: ["corona"],
      },
    ],
  },
  B1T2: {
    title: "Las Cortes Generales, el Tribunal Constitucional y el Defensor del Pueblo",
    shortTitle: "Cortes Generales",
    description:
      "Tema del bloque constitucional centrado en Congreso y Senado, elaboración de las leyes, tratados internacionales, Tribunal Constitucional y Defensor del Pueblo.",
    summary: [
      "Estructura y funciones de las Cortes Generales, con reglas sobre sesiones, órganos, inmunidad parlamentaria y adopción de acuerdos.",
      "Composición, sistema electoral y atribuciones generales del Congreso de los Diputados y del Senado.",
      "Producción normativa: leyes orgánicas, ordinarias, delegación legislativa, decretos-leyes, iniciativa legislativa y referéndum.",
      "Marco constitucional de los tratados internacionales y control de su compatibilidad con la Constitución.",
      "Composición, atribuciones y legitimación del Tribunal Constitucional, junto con la regulación básica del Defensor del Pueblo.",
    ],
    sections: [
      "Cortes Generales: estructura, funcionamiento y garantías",
      "Congreso de los Diputados",
      "Senado y representación territorial",
      "Elaboración de las leyes y referéndum",
      "Tratados internacionales",
      "Tribunal Constitucional",
      "Defensor del Pueblo",
    ],
    accent: "emerald",
    testPresets: [
      {
        slug: "fundamentos-y-camaras",
        title: "Test 1 · Fundamentos y Cámaras",
        description: "Repasa estructura constitucional de las Cortes, funcionamiento parlamentario y claves del Congreso.",
        focusSections: ["cortes-generales", "congreso"],
      },
      {
        slug: "congreso-y-senado",
        title: "Test 2 · Congreso y Senado",
        description: "Entrena composición, sistema electoral y diferencias entre Cámara Baja y Cámara Alta.",
        focusSections: ["congreso", "senado"],
      },
      {
        slug: "procedimiento-legislativo",
        title: "Test 3 · Procedimiento legislativo",
        description: "Se centra en leyes orgánicas, leyes ordinarias, delegación legislativa, decretos-leyes, iniciativa y referéndum.",
        focusSections: ["elaboracion-leyes"],
      },
      {
        slug: "tribunal-constitucional",
        title: "Test 4 · Tribunal Constitucional",
        description: "Refuerza composición, incompatibilidades, competencias, legitimación y efectos de las sentencias del TC.",
        focusSections: ["tribunal-constitucional"],
      },
      {
        slug: "defensor-y-garantias",
        title: "Test 5 · Defensor y garantías institucionales",
        description: "Combina Defensor del Pueblo, recursos constitucionales y protección institucional de los derechos.",
        focusSections: ["defensor-del-pueblo", "tribunal-constitucional"],
      },
    ],
  },
  B1T3: {
    title: "El Gobierno: composición, nombramiento y cese, funciones y relaciones con las Cortes Generales",
    shortTitle: "El Gobierno",
    description:
      "Tema del bloque constitucional centrado en el Gobierno, sus miembros, órganos de apoyo, investidura, cese, funciones constitucionales y control parlamentario.",
    summary: [
      "Marco constitucional y legal del Gobierno a partir de los Títulos IV y V de la Constitución, junto con la Ley del Gobierno y la Ley 40/2015.",
      "Composición del Gobierno, distinción entre órganos unipersonales y colegiados, y papel del Presidente, Vicepresidentes y Ministros.",
      "Órganos de colaboración y apoyo, estatuto jurídico, incompatibilidades y responsabilidad de los miembros del Gobierno y Secretarios de Estado.",
      "Nombramiento, investidura, cese y régimen del Gobierno en funciones, con especial atención a la disolución de las Cámaras y a la continuidad del Ejecutivo.",
      "Funciones del Gobierno y relaciones con las Cortes Generales: confianza, moción de censura, presupuestos, referéndum y estados de alarma, excepción y sitio.",
    ],
    sections: [
      "Marco constitucional y composición",
      "Órganos de apoyo y estatuto",
      "Nombramiento, investidura y cese",
      "Funciones del Gobierno",
      "Relaciones con las Cortes Generales",
    ],
    accent: "emerald",
    testPresets: [
      {
        slug: "fundamentos-y-composicion",
        title: "Test 1 · Fundamentos y composición",
        description: "Repasa artículos básicos, miembros del Gobierno, órganos colegiados y estructura general del Ejecutivo.",
        focusSections: ["marco-constitucional-y-composicion"],
      },
      {
        slug: "organos-y-estatuto",
        title: "Test 2 · Órganos y estatuto",
        description: "Se centra en Comisión General, Secretaría del Consejo, Consejo de Estado, Secretarios de Estado y responsabilidad jurídica.",
        focusSections: ["organos-de-apoyo-y-estatuto"],
      },
      {
        slug: "nombramiento-investidura-y-cese",
        title: "Test 3 · Nombramiento, investidura y cese",
        description: "Trabaja propuesta de candidato, votaciones de investidura, cese, disolución de Cámaras y Gobierno en funciones.",
        focusSections: ["nombramiento-investidura-y-cese"],
      },
      {
        slug: "funciones-del-gobierno",
        title: "Test 4 · Funciones del Gobierno",
        description: "Refuerza potestad reglamentaria, función ejecutiva, iniciativa legislativa y atribuciones del Presidente y del Consejo de Ministros.",
        focusSections: ["funciones-del-gobierno"],
      },
      {
        slug: "relaciones-con-las-cortes",
        title: "Test 5 · Relaciones con las Cortes",
        description: "Entrena cuestión de confianza, moción de censura, control parlamentario, presupuestos, referéndum y estados excepcionales.",
        focusSections: ["relaciones-con-las-cortes"],
      },
    ],
  },
  B1T4: {
    title: "Gobierno Abierto, transparencia, acceso a la informacion publica, buen gobierno y Agenda 2030",
    shortTitle: "Transparencia y Agenda 2030",
    description:
      "Tema del bloque constitucional sobre Gobierno Abierto, la Ley 19/2013, publicidad activa, derecho de acceso, buen gobierno, Consejo de Transparencia y Objetivos de Desarrollo Sostenible.",
    summary: [
      "Principios de Gobierno Abierto: transparencia, participacion, colaboracion, innovacion y rendicion de cuentas, junto con el papel de la OGP.",
      "Ambito y obligaciones de la Ley 19/2013, con especial atencion a publicidad activa, Portal de Transparencia e informacion institucional, juridica y economica.",
      "Derecho de acceso a la informacion publica: solicitud, limites, proteccion de datos, acceso parcial, inadmisiones, plazos y reclamacion.",
      "Principios de buen gobierno y funciones del Consejo de Transparencia y Buen Gobierno en el control de las obligaciones legales.",
      "Agenda 2030, las cinco P y los 17 Objetivos de Desarrollo Sostenible como marco integrado de desarrollo sostenible.",
    ],
    sections: [
      "Gobierno Abierto y principios informadores",
      "Ley 19/2013: publicidad activa",
      "Derecho de acceso a la informacion publica",
      "Buen gobierno y Consejo de Transparencia",
      "Agenda 2030 y Objetivos de Desarrollo Sostenible",
    ],
    accent: "emerald",
    testPresets: [
      {
        slug: "gobierno-abierto",
        title: "Test 1 · Gobierno Abierto",
        description: "Repasa transparencia, participacion, colaboracion, rendicion de cuentas, OGP y planes de accion.",
        focusSections: ["gobierno-abierto"],
      },
      {
        slug: "publicidad-activa",
        title: "Test 2 · Publicidad activa",
        description: "Entrena ambito subjetivo, informacion institucional, juridica y economica, Portal y principios tecnicos.",
        focusSections: ["publicidad-activa"],
      },
      {
        slug: "derecho-acceso",
        title: "Test 3 · Derecho de acceso",
        description: "Trabaja informacion publica, limites, datos personales, terceros, inadmisiones, acceso parcial y plazos.",
        focusSections: ["derecho-acceso"],
      },
      {
        slug: "buen-gobierno-y-consejo",
        title: "Test 4 · Buen gobierno y Consejo",
        description: "Refuerza altos cargos, principios de actuacion, Portal y funciones del Consejo de Transparencia.",
        focusSections: ["buen-gobierno-y-consejo"],
      },
      {
        slug: "agenda-2030-y-ods",
        title: "Test 5 · Agenda 2030 y ODS",
        description: "Repasa las cinco P, los 17 ODS, sus metas, universalidad y los objetivos mas preguntables.",
        focusSections: ["agenda-2030-y-ods"],
      },
    ],
  },
  B1T5: {
    title: "Texto Refundido del Estatuto Basico del Empleado Publico: derechos, carrera, provision y situaciones",
    shortTitle: "Empleo publico y TREBEP",
    description:
      "Tema del bloque constitucional sobre el TREBEP, empleados publicos, derechos y deberes, acceso, carrera, retribuciones, provision de puestos, situaciones administrativas e incompatibilidades.",
    summary: [
      "Principios constitucionales de la Administracion publica y marco normativo de la funcion publica.",
      "Ambito del TREBEP, clases de empleados publicos y rasgos de carrera, interinidad, laboralidad, eventualidad y direccion publica.",
      "Derechos individuales y colectivos, negociacion, jornada, permisos, teletrabajo, deberes y codigo de conducta.",
      "Acceso, adquisicion y perdida de la condicion funcionarial, planificacion, OEP, RPT y clasificacion profesional.",
      "Carrera, promocion, evaluacion, retribuciones, provision, situaciones administrativas, disciplina e incompatibilidades.",
    ],
    sections: [
      "Marco constitucional y normativo",
      "Ambito y empleados publicos",
      "Derechos, negociacion y deberes",
      "Acceso, carrera y retribuciones",
      "Provision, situaciones e incompatibilidades",
    ],
    accent: "coral",
    testPresets: [
      {
        slug: "marco-constitucional-y-normativo",
        title: "Test 1 · Marco constitucional y normativo",
        description: "Repasa los principios de la Administracion, el encaje constitucional y el ambito del TREBEP.",
        focusSections: ["marco-constitucional-y-normativo"],
      },
      {
        slug: "ambito-y-empleados-publicos",
        title: "Test 2 · Ambito y empleados publicos",
        description: "Entrena las clases de empleados publicos y las diferencias entre carrera, interinidad, laboral, eventual y directivo.",
        focusSections: ["ambito-y-empleados-publicos"],
      },
      {
        slug: "derechos-negociacion-y-deberes",
        title: "Test 3 · Derechos, negociacion y deberes",
        description: "Trabaja derechos individuales y colectivos, negociacion, jornada, teletrabajo y codigo de conducta.",
        focusSections: ["derechos-negociacion-y-deberes"],
      },
      {
        slug: "acceso-carrera-y-retribuciones",
        title: "Test 4 · Acceso, carrera y retribuciones",
        description: "Refuerza acceso, OEP, RPT, carrera, promocion, evaluacion y componentes retributivos.",
        focusSections: ["acceso-carrera-y-retribuciones"],
      },
      {
        slug: "provision-situaciones-e-incompatibilidades",
        title: "Test 5 · Provision, situaciones e incompatibilidades",
        description: "Repasa concurso, libre designacion, servicio activo, excedencias, servicios especiales e incompatibilidades.",
        focusSections: ["provision-situaciones-e-incompatibilidades"],
      },
    ],
  },
  B1T6: {
    title: "Fuentes del Derecho Administrativo, jerarquía normativa, leyes y reglamentos",
    shortTitle: "Fuentes del Derecho",
    description:
      "Fuentes y jerarquía del Derecho Administrativo, tratados internacionales, clases de leyes, decretos-leyes, decretos legislativos, reglamentos y Derecho de la Unión Europea.",
    summary: [
      "Concepto y clasificación de las fuentes: ley, costumbre y principios generales del Derecho.",
      "Jerarquía, competencia, sucesión, especialidad, supletoriedad y prevalencia.",
      "Tratados internacionales y leyes ordinarias, orgánicas, marco, de transferencia y de armonización.",
      "Delegación legislativa, textos articulados y refundidos; urgencia, límites y control del decreto-ley.",
      "Reglamentos: concepto, clases, potestad reglamentaria, reserva legal, nulidad e inderogabilidad singular.",
      "Jurisprudencia, doctrina y actos de la Unión Europea: reglamentos, directivas, decisiones, recomendaciones y dictámenes.",
    ],
    sections: [
      "Fuentes del Derecho Administrativo",
      "La jerarquía de las fuentes",
      "Los tratados internacionales",
      "La Ley: concepto y clases",
      "Disposiciones del ejecutivo con fuerza de ley",
      "El Reglamento: concepto, clases y límites",
      "Otras fuentes y Derecho de la Unión Europea",
    ],
    accent: "amber",
    testPresets: [
      {
        slug: "fuentes-y-jerarquia",
        title: "Test 1 · Fuentes y jerarquía",
        description: "Distingue fuentes formales, rango normativo, competencia, supletoriedad y criterios de aplicación.",
        focusSections: ["fuentes-y-jerarquia"],
      },
      {
        slug: "leyes-y-tratados",
        title: "Test 2 · Leyes y tratados",
        description: "Repasa reservas de ley, mayorías, iniciativa legislativa, leyes del artículo 150 y tratados internacionales.",
        focusSections: ["leyes-y-tratados"],
      },
      {
        slug: "decretos-leyes-y-legislativos",
        title: "Test 3 · Decretos-leyes y legislativos",
        description: "Compara delegación previa y urgencia, textos articulados y refundidos, límites y controles.",
        focusSections: ["decretos-leyes-y-legislativos"],
      },
      {
        slug: "reglamentos-y-limites",
        title: "Test 4 · Reglamentos y límites",
        description: "Entrena tipos de reglamentos, formas de aprobación, jerarquía, reserva de ley y nulidad.",
        focusSections: ["reglamentos-y-limites"],
      },
      {
        slug: "otras-fuentes-y-derecho-ue",
        title: "Test 5 · Otras fuentes y Derecho de la UE",
        description: "Trabaja costumbre, principios, jurisprudencia, doctrina y efectos de los actos de la Unión Europea.",
        focusSections: ["otras-fuentes-y-derecho-ue"],
      },
    ],
  },
  B2T1: {
    title: "Informática básica, representación de la información y arquitectura de ordenadores",
    shortTitle: "Informática básica",
    description:
      "Tema técnico sobre representación y comunicación de la información, sistemas de información, arquitectura de ordenadores y componentes internos de equipos microinformáticos.",
    summary: [
      "Unidades de información, prefijos decimales y binarios, frecuencia y medidas de rendimiento.",
      "Sistemas de numeración, conversiones, codificación ASCII y Unicode y funciones lógicas básicas.",
      "Elementos y niveles operacional, táctico y estratégico de los sistemas de información.",
      "Organización del procesador, registros, ciclo de instrucción, direccionamiento y segmentación.",
      "Arquitecturas Von Neumann y Harvard, taxonomía de Flynn, RISC y CISC, placa base, memoria, caché y proceso de arranque.",
    ],
    sections: [
      "Informática básica y unidades de información",
      "Numeración, codificación de textos y lógica",
      "Elementos de un sistema de información",
      "Procesador y arquitectura Von Neumann",
      "Harvard, Flynn, RISC y CISC",
      "Placa base, buses y microprocesadores",
      "Memoria, caché y proceso de arranque",
    ],
    accent: "azure",
    testPresets: [
      {
        slug: "fundamentos-y-unidades",
        title: "Test 1 · Fundamentos y unidades",
        description: "Repasa bit, byte, palabra, prefijos SI e IEC, frecuencia y medidas de capacidad y rendimiento.",
        focusSections: ["fundamentos-unidades"],
      },
      {
        slug: "numeracion-codificacion-y-logica",
        title: "Test 2 · Numeración, codificación y lógica",
        description: "Entrena bases numéricas, conversiones, ASCII, Unicode, UTF y puertas lógicas.",
        focusSections: ["numeracion-codificacion-logica"],
      },
      {
        slug: "sistemas-de-informacion",
        title: "Test 3 · Sistemas de información",
        description: "Distingue datos e información, componentes del sistema y niveles operacional, táctico y estratégico.",
        focusSections: ["sistemas-informacion"],
      },
      {
        slug: "procesador-y-arquitecturas",
        title: "Test 4 · Procesador y arquitecturas",
        description: "Trabaja CPU, registros, ciclo de instrucción, direccionamiento, Von Neumann, Harvard, Flynn, RISC y CISC.",
        focusSections: ["procesador-von-neumann", "harvard-flynn-risc-cisc"],
      },
      {
        slug: "componentes-memoria-y-arranque",
        title: "Test 5 · Componentes, memoria y arranque",
        description: "Refuerza placa base, buses, sockets, memoria interna, jerarquía, caché, localidad y secuencia de arranque.",
        focusSections: ["placa-buses-componentes", "memoria-cache-arranque"],
      },
    ],
  },
  B2T2: {
    title: "Periféricos: conectividad y administración, impresión, almacenamiento, visualización y digitalización",
    shortTitle: "Periféricos",
    description:
      "Tema técnico sobre periféricos, interfaces y conectividad, tecnologías de impresión, almacenamiento, pantallas, dispositivos de entrada, escáneres y digitalización documental.",
    summary: [
      "Concepto de periférico, clasificación por función y papel de los controladores de entrada y salida.",
      "Puertos e interfaces: serie, paralelo, USB, FireWire, Thunderbolt, vídeo, SATA, PCI Express y Ethernet.",
      "Tecnologías de impresión: impacto, inyección de tinta, láser, multifunción e impresión 3D.",
      "Discos magnéticos y SSD: organización física, rendimiento, interfaces y diferencias técnicas.",
      "Pantallas, teclados y escáneres, junto con la NTI de Digitalización de Documentos.",
    ],
    sections: [
      "Periféricos y clasificación",
      "Conectividad y administración",
      "Impresión y tecnologías",
      "Almacenamiento: HDD y SSD",
      "Visualización y pantallas táctiles",
      "Entrada y teclados",
      "Digitalización y NTI",
    ],
    accent: "azure",
    testPresets: [
      {
        slug: "perifericos-y-conectividad",
        title: "Test 1 · Periféricos y conectividad",
        description: "Repasa clasificación, controladores, puertos clásicos, USB, Thunderbolt, vídeo y expansión.",
        focusSections: ["perifericos-y-clasificacion", "conectividad-y-administracion"],
      },
      {
        slug: "impresion-y-3d",
        title: "Test 2 · Impresión y 3D",
        description: "Entrena tecnologías de impacto, inyección, láser, multifunción y fabricación aditiva.",
        focusSections: ["impresion-y-tecnologias"],
      },
      {
        slug: "discos-y-ssd",
        title: "Test 3 · Discos y SSD",
        description: "Trabaja platos, pistas, sectores, cilindros, rendimiento e interfaces de almacenamiento.",
        focusSections: ["almacenamiento-hdd-y-ssd"],
      },
      {
        slug: "pantallas-y-tactil",
        title: "Test 4 · Pantallas y táctil",
        description: "Refuerza resolución, tecnologías de visualización y funcionamiento de las pantallas táctiles.",
        focusSections: ["visualizacion-y-pantallas-tactiles"],
      },
      {
        slug: "entrada-y-digitalizacion",
        title: "Test 5 · Entrada y digitalización",
        description: "Repasa teclados, escáneres, color, resolución y requisitos de la NTI de digitalización.",
        focusSections: ["entrada-y-teclados", "digitalizacion-y-nti"],
      },
    ],
  },
  B2T3: {
    title: "Tipos abstractos y estructuras de datos, algoritmos, ficheros y formatos",
    shortTitle: "Estructuras de datos",
    description:
      "Tema específico del bloque técnico con TAD, arrays, listas, pilas, colas, árboles, grafos, algoritmos, organizaciones de ficheros y formatos.",
    summary: [
      "Distinción entre tipo de dato, TAD y estructura de datos, con sus clasificaciones principales.",
      "Estructuras lineales y no lineales: arrays, listas, pilas, colas, árboles y grafos.",
      "Búsquedas, ordenación, recursividad y algoritmos clásicos de grafos.",
      "Organización secuencial, directa y en montículos para ficheros.",
      "Formatos de imagen, documento, intercambio de datos, audio y vídeo.",
    ],
    sections: [
      "Conceptos base y clasificaciones",
      "Arrays, registros y listas",
      "Pilas, colas, conjuntos, mapas y hash",
      "Árboles y grafos",
      "Algoritmos de búsqueda y ordenación",
      "Organización de ficheros",
      "Formatos de información y ficheros",
    ],
    accent: "azure",
    testPresets: [
      {
        slug: "fundamentos-y-lineales",
        title: "Test 1 · Fundamentos y estructuras lineales",
        description: "Trabaja TAD, clasificaciones, arrays, registros, listas, pilas y colas.",
        focusSections: ["fundamentos", "arrays-registros", "listas-pilas-colas"],
      },
      {
        slug: "hash-y-relaciones",
        title: "Test 2 · Mapas, diccionarios y hash",
        description: "Profundiza en conjuntos, mapas, diccionarios, tablas hash y colisiones.",
        focusSections: ["conjuntos-mapas-hash"],
      },
      {
        slug: "arboles-y-grafos",
        title: "Test 3 · Árboles y grafos",
        description: "Enfocado a recorridos, ABB, AVL, árboles B y algoritmos sobre grafos.",
        focusSections: ["arboles-grafos"],
      },
      {
        slug: "algoritmos",
        title: "Test 4 · Búsqueda y ordenación",
        description: "Repasa complejidades, recursividad, búsqueda binaria e interpolación, y ordenación.",
        focusSections: ["algoritmos"],
      },
      {
        slug: "ficheros-y-formatos",
        title: "Test 5 · Ficheros y formatos",
        description: "Cubre organización de ficheros y formatos de documentos, datos, audio e imagen.",
        focusSections: ["ficheros-formatos"],
      },
    ],
  },
  B2T4: {
    title: "Sistemas operativos: características, Windows, UNIX/Linux y dispositivos móviles",
    shortTitle: "Sistemas operativos",
    description:
      "Tema técnico sobre arquitectura y funciones de los sistemas operativos, gestión de procesos, memoria, almacenamiento, Windows, UNIX/Linux y plataformas móviles.",
    summary: [
      "Definición, estructuras y componentes de un sistema operativo: núcleos monolíticos, capas, microkernel y máquinas virtuales.",
      "Administración de procesos: estados, planificación, concurrencia, interbloqueos y planificación apropiativa o no apropiativa.",
      "Gestión de memoria, paginación, segmentación, memoria virtual, entrada/salida y administración de archivos.",
      "Sistemas de ficheros, permisos, directorios y comandos relevantes en UNIX y Linux.",
      "Ecosistema Windows: Active Directory, registro, aplicaciones virtuales y servicios cloud; junto con Android, iOS y otros sistemas móviles.",
    ],
    sections: [
      "Definición, estructura y componentes",
      "Procesos, concurrencia y planificación",
      "Memoria, entrada/salida y memoria virtual",
      "Archivos, permisos y sistemas de ficheros",
      "Sistemas Windows y servicios cloud",
      "Sistemas UNIX, Linux y comandos",
      "Sistemas operativos para dispositivos móviles",
    ],
    accent: "azure",
    testPresets: [
      {
        slug: "arquitectura-y-procesos",
        title: "Test 1 · Arquitectura y procesos",
        description: "Repasa tipos de núcleo, componentes del sistema, procesos, estados, concurrencia y planificación.",
        focusSections: ["arquitectura-y-componentes", "procesos-y-planificacion"],
      },
      {
        slug: "memoria-y-ficheros",
        title: "Test 2 · Memoria, E/S y ficheros",
        description: "Trabaja paginación, reemplazo, memoria virtual, discos, permisos y sistemas de ficheros.",
        focusSections: ["memoria-entrada-salida", "ficheros-y-almacenamiento"],
      },
      {
        slug: "windows-y-cloud",
        title: "Test 3 · Windows y servicios cloud",
        description: "Entrena Active Directory, registro, aplicaciones de Windows y los servicios cloud del tema.",
        focusSections: ["windows-y-servicios-cloud"],
      },
      {
        slug: "unix-linux-y-comandos",
        title: "Test 4 · UNIX, Linux y comandos",
        description: "Cubre permisos, procesos, directorios, distribuciones, redirecciones y comandos de administración.",
        focusSections: ["unix-linux-y-comandos"],
      },
      {
        slug: "moviles-y-repaso",
        title: "Test 5 · Móviles y repaso de plataforma",
        description: "Refuerza Android, iOS y Firefox OS junto con las bases de arquitectura de sistemas operativos.",
        focusSections: ["moviles-y-plataformas", "arquitectura-y-componentes"],
      },
    ],
  },
  B2T5: {
    title: "Sistemas de gestión de bases de datos relacionales, orientados a objetos y NoSQL",
    shortTitle: "SGBD",
    description:
      "Tema del bloque técnico centrado en arquitectura de un SGBD, transacciones ACID, reglas de Codd, Oracle, motores relacionales, bases orientadas a objetos y familias NoSQL.",
    summary: [
      "Qué es un sistema de gestión de bases de datos, cuáles son sus componentes básicos y cómo se organiza la información a nivel lógico y físico.",
      "Transacciones, propiedades ACID, niveles de consistencia y papel del control de concurrencia dentro de un SGBD.",
      "Panorámica de los SGBD relacionales, con foco en reglas de Codd, Oracle, MySQL, SQL Server y conceptos como instancia, tablespace o vistas materializadas.",
      "Bases de datos orientadas a objetos: objetivos, rasgos obligatorios y ejemplos habituales en oposición como GemStone, ObjectDB o Zope Object DB.",
      "Ecosistema NoSQL: documentos, clave-valor, familias de columnas, grafos, BASE, escalado horizontal y productos como MongoDB, Redis, Cassandra, Neo4j o Bigtable.",
    ],
    sections: [
      "Fundamentos y arquitectura de un SGBD",
      "Transacciones, ACID y consistencia",
      "Modelo relacional y reglas de Codd",
      "Oracle y motores relacionales",
      "Bases orientadas a objetos",
      "NoSQL: documentos, clave-valor, columnas y grafos",
    ],
    accent: "amber",
    testPresets: [
      {
        slug: "fundamentos-y-arquitectura",
        title: "Test 1 · Fundamentos y arquitectura",
        description: "Refuerza conceptos base de SGBD, componentes de proceso, transacciones y arquitectura general.",
        focusSections: ["fundamentos-y-acid", "oracle-y-motores-relacionales"],
        size: 36,
      },
      {
        slug: "modelo-relacional-y-codd",
        title: "Test 2 · Modelo relacional y Codd",
        description: "Se centra en reglas de Codd, acceso garantizado, integridad e independencia de los datos.",
        focusSections: ["relacional-y-codd"],
        size: 36,
      },
      {
        slug: "transacciones-y-consistencia",
        title: "Test 3 · Transacciones y consistencia",
        description: "Practica ACID, BASE, consistencia y preguntas de soporte sobre funcionamiento general del gestor.",
        focusSections: ["fundamentos-y-acid", "relacional-y-codd"],
        size: 36,
      },
      {
        slug: "nosql-y-escalabilidad",
        title: "Test 4 · NoSQL y escalabilidad",
        description: "Trabaja tipos NoSQL, escalado horizontal, productos concretos y diferencias frente al modelo SQL.",
        focusSections: ["nosql-y-escalabilidad", "nosql-productos-y-casos"],
        size: 36,
      },
      {
        slug: "oracle-y-motores-concretos",
        title: "Test 5 · Oracle y motores concretos",
        description: "Repasa Oracle, InnoDB, SQL Server, vistas materializadas, instancia, tablespaces y motores especializados.",
        focusSections: ["oracle-y-motores-relacionales", "objetos-y-bd-especializadas"],
        size: 36,
      },
    ],
  },
  B3T1: {
    title: "Modelo entidad-relación y diseño conceptual de bases de datos",
    shortTitle: "Modelo entidad-relación",
    description:
      "Tema del bloque de bases de datos centrado en el modelo entidad-relación, con test del profesor y ejercicios de apoyo dentro del propio tema.",
    summary: [
      "Temario principal del modelo entidad-relación sincronizado desde la carpeta del bloque 3.",
      "Material complementario del profesor disponible en el propio tema: test y ejercicios.",
      "Estructura preparada para añadir más adelante simulacros específicos interactivos.",
    ],
    sections: [
      "Modelo entidad-relación",
      "Cardinalidades y restricciones",
      "Ejercicios propuestos",
      "Test de repaso del profesor",
    ],
    accent: "coral",
    testPresets: [
      {
        slug: "fundamentos-er",
        title: "Test 1 · Fundamentos del modelo ER",
        description: "Repasa entidades, atributos, dominios, esquema conceptual y bases del modelo entidad-relación.",
        focusSections: ["fundamentos-er"],
        size: 30,
      },
      {
        slug: "relaciones-y-cardinalidad",
        title: "Test 2 · Relaciones y cardinalidad",
        description: "Se centra en relaciones, tipo de correspondencia, cardinalidades, roles y entidades débiles.",
        focusSections: ["relaciones-y-cardinalidad"],
        size: 30,
      },
      {
        slug: "modelo-conceptual",
        title: "Test 3 · Modelo conceptual",
        description: "Trabaja objetivos del modelo conceptual, técnicas de modelado y representación de relaciones.",
        focusSections: ["modelo-conceptual"],
        size: 30,
      },
      {
        slug: "jerarquias-y-abstraccion",
        title: "Test 4 · Jerarquías y abstracción",
        description: "Entrena generalización, especialización, agregación y jerarquías totales, parciales o solapadas.",
        focusSections: ["jerarquias-y-abstraccion"],
        size: 30,
      },
      {
        slug: "metricav3-y-diseno",
        title: "Test 5 · Métrica v3 y diseño",
        description: "Refuerza nomenclatura de Métrica v3, diseño conceptual y preguntas de cierre del tema.",
        focusSections: ["metricav3-y-diseno"],
        size: 30,
      },
    ],
  },
  B3T2: {
    title: "Diseño de bases de datos, modelo relacional y normalización",
    shortTitle: "Diseño de bases de datos",
    description:
      "Tema del bloque de bases de datos centrado en diseño relacional, normalización, álgebra relacional, integridad y transformaciones desde el modelo E/R.",
    summary: [
      "Temario principal de diseño de bases de datos sincronizado desde la carpeta del bloque 3.",
      "Material complementario del profesor disponible en el propio tema: test y ejercicios.",
      "Cinco simulacros específicos construidos a partir del banco real del tema para practicar modelo relacional y normalización.",
    ],
    sections: [
      "Fundamentos del modelo relacional",
      "Normalización y dependencias",
      "Transformación E/R a relacional",
      "Arquitectura ANSI/SPARC y diseño",
      "Integridad y modelo lógico",
    ],
    accent: "amber",
    testPresets: [
      {
        slug: "fundamentos-relacional",
        title: "Test 1 · Fundamentos del modelo relacional",
        description: "Refuerza Codd, niveles de abstracción, operadores básicos y conceptos esenciales del modelo relacional.",
        focusSections: ["fundamentos-relacional"],
      },
      {
        slug: "normalizacion",
        title: "Test 2 · Normalización y dependencias",
        description: "Se centra en formas normales, dependencias funcionales y anomalías de diseño.",
        focusSections: ["normalizacion"],
      },
      {
        slug: "transformacion-er",
        title: "Test 3 · Transformación E/R a relacional",
        description: "Practica el paso de diagramas E/R al modelo relacional y el tratamiento de relaciones y jerarquías.",
        focusSections: ["transformacion-er"],
      },
      {
        slug: "arquitectura-y-diseno",
        title: "Test 4 · Arquitectura y diseño",
        description: "Repasa arquitectura ANSI/SPARC, esquemas, diseño conceptual, lógico y físico.",
        focusSections: ["arquitectura-y-diseno"],
      },
      {
        slug: "integridad-y-modelo-logico",
        title: "Test 5 · Integridad y modelo lógico",
        description: "Combina reglas de integridad, claves, dominios, cardinalidad y propiedades del modelo lógico relacional.",
        focusSections: ["integridad-y-modelo-logico"],
      },
    ],
  },
  B3T3: {
    title: "Lenguajes de programacion, tipos de datos, control de flujo y estructura de programas",
    shortTitle: "Lenguajes de programacion",
    description:
      "Tema del bloque de programacion sobre traductores y paradigmas, tipos y operadores, condicionales, bucles, funciones, parametros, vectores, registros y la estructura de un programa.",
    summary: [
      "Conceptos de algoritmo, programa, subprograma y traductores: compilador, interprete, compilador cruzado y transpilador.",
      "Clasificacion de lenguajes por nivel, proposito y paradigma, con especial atencion a los modelos imperativo, orientado a objetos, funcional, logico y declarativo.",
      "Representacion de tipos de datos, conversiones o casting, y diferencia entre tipado estatico y dinamico.",
      "Operadores, precedencia, decisiones if y switch, bucles while, for y do while, y recursividad.",
      "Funciones y procedimientos, parametros por valor y referencia, vectores, registros y las fases basicas de un programa.",
    ],
    sections: [
      "Fundamentos, algoritmos y traductores",
      "Clasificacion de lenguajes y paradigmas",
      "Tipos de datos y operadores",
      "Condicionales, bucles y recursividad",
      "Funciones, parametros, vectores y registros",
    ],
    accent: "azure",
    testPresets: [
      {
        slug: "fundamentos-y-traductores",
        title: "Test 1 · Fundamentos y traductores",
        description: "Repasa algoritmos, programas, subprogramas, compilacion, interpretacion, enlazado y traduccion entre plataformas.",
        focusSections: ["fundamentos-y-traductores"],
      },
      {
        slug: "clasificacion-y-paradigmas",
        title: "Test 2 · Clasificacion y paradigmas",
        description: "Entrena niveles de abstraccion, propositos de los lenguajes y paradigmas imperativo, orientado a objetos, funcional, logico y declarativo.",
        focusSections: ["clasificacion-y-paradigmas"],
      },
      {
        slug: "tipos-y-operadores",
        title: "Test 3 · Tipos y operadores",
        description: "Trabaja tipos primitivos, casting, tipado, operadores aritmeticos, relacionales, logicos, binarios y precedencia.",
        focusSections: ["tipos-y-operadores"],
      },
      {
        slug: "condicionales-bucles-y-recursividad",
        title: "Test 4 · Condicionales, bucles y recursividad",
        description: "Refuerza if, else, switch, while, for, do while, condiciones de entrada y llamadas recursivas.",
        focusSections: ["condicionales-bucles-y-recursividad"],
      },
      {
        slug: "funciones-vectores-y-registros",
        title: "Test 5 · Funciones, vectores y registros",
        description: "Practica funciones, procedimientos, parametros, ambito local, arrays, registros y la organizacion de un programa.",
        focusSections: ["funciones-vectores-y-registros"],
      },
    ],
  },
  B3T4: {
    title: "Lenguajes de bases de datos SQL, procedimientos almacenados y disparadores",
    shortTitle: "SQL",
    description:
      "Tema del bloque de bases de datos centrado en ANSI SQL, DDL, DML, DCL, procedimientos almacenados, eventos, disparadores y conectividad ODBC/JDBC.",
    summary: [
      "Panorámica del estándar ANSI SQL y su evolución histórica, con las sentencias base de definición, manipulación y control de datos.",
      "Trabajo sobre DDL, DML y DCL: CREATE, ALTER, DROP, SELECT, INSERT, UPDATE, DELETE, COMMIT, ROLLBACK, GRANT y REVOKE.",
      "Consultas SQL con filtros, joins, agrupaciones, vistas, restricciones, integridad y tratamiento práctico de esquemas relacionales.",
      "Procedimientos almacenados, eventos y disparadores en distintos motores, junto con su papel en la automatización de lógica de base de datos.",
      "Material complementario del profesor incorporado dentro del tema: test oficial, ejercicios resueltos y scripts `.sql` descargables.",
    ],
    sections: [
      "Estándar ANSI SQL",
      "DDL: esquemas, tablas, restricciones y vistas",
      "DML, DCL y consultas SQL",
      "Procedimientos almacenados",
      "Eventos y disparadores",
      "Conectividad ODBC y JDBC",
      "Ejercicios y casos prácticos",
    ],
    accent: "azure",
    testPresets: [
      {
        slug: "ansi-sql-y-ddl",
        title: "Test 1 · ANSI SQL y DDL",
        description: "Refuerza evolución del estándar SQL, sentencias DDL, tipos de datos, esquemas, tablas y restricciones.",
        focusSections: ["ansi-sql-y-ddl"],
      },
      {
        slug: "dml-dcl-y-consultas",
        title: "Test 2 · DML, DCL y consultas",
        description: "Trabaja SELECT, INSERT, UPDATE, DELETE, GRANT, REVOKE, transacciones y sintaxis general de consulta.",
        focusSections: ["dml-dcl-y-consultas"],
      },
      {
        slug: "joins-agrupaciones-y-vistas",
        title: "Test 3 · Joins, agrupaciones y vistas",
        description: "Entrena joins ANSI, GROUP BY, HAVING, ORDER BY, funciones de agregación y creación o borrado de vistas.",
        focusSections: ["joins-agrupaciones-y-vistas"],
      },
      {
        slug: "procedimientos-eventos-y-disparadores",
        title: "Test 4 · Procedimientos y disparadores",
        description: "Se centra en procedimientos almacenados, eventos, triggers y automatización en motores de bases de datos.",
        focusSections: ["procedimientos-eventos-y-disparadores"],
      },
      {
        slug: "conectividad-y-casos-practicos",
        title: "Test 5 · Conectividad y casos prácticos",
        description: "Combina ODBC, JDBC y ejercicios de consultas reales con joins y agregaciones sobre escenarios administrativos.",
        focusSections: ["conectividad-y-casos-practicos"],
      },
    ],
  },
  B3T5: {
    title: "Diseno y programacion orientada a objetos, patrones de diseno y UML",
    shortTitle: "Programacion orientada a objetos",
    description:
      "Tema de programacion sobre el desarrollo orientado a objetos, principios SOLID, clases, objetos, herencia, patrones de diseno y Lenguaje de Modelado Unificado.",
    summary: [
      "Ciclo de desarrollo orientado a objetos: especificacion, diseno, implementacion, pruebas y mantenimiento de soluciones claras, eficientes y modulares.",
      "Principios generales: SOLID, DRY, inversion de control, YAGNI, KISS y Ley de Demeter para construir software mantenible y poco acoplado.",
      "Elementos de POO: clases, objetos, atributos, metodos, mensajes, visibilidad, herencia, composicion, polimorfismo y sobrecarga.",
      "Patrones GoF creacionales, estructurales y de comportamiento como soluciones reutilizables a problemas de diseno recurrentes.",
      "UML: diagramas de estructura y comportamiento, con especial atencion a clases, componentes, despliegue, casos de uso, secuencia y estados.",
    ],
    sections: [
      "Proceso de desarrollo y principios de diseno",
      "Clases, objetos, metodos y mensajes",
      "Herencia, composicion, polimorfismo y sobrecarga",
      "Patrones de diseno",
      "Lenguaje de Modelado Unificado (UML)",
    ],
    accent: "azure",
    testPresets: [
      {
        slug: "ciclo-y-principios",
        title: "Test 1 - Ciclo y principios",
        description: "Repasa las fases del desarrollo, SOLID, DRY, IoC, YAGNI, KISS y la Ley de Demeter.",
        focusSections: ["ciclo-y-principios"],
      },
      {
        slug: "clases-objetos-y-relaciones",
        title: "Test 2 - Clases y objetos",
        description: "Trabaja clases, objetos, estado, identidad, metodos, mensajes, interfaz y encapsulamiento.",
        focusSections: ["clases-objetos-y-relaciones"],
      },
      {
        slug: "herencia-polimorfismo-y-sobrecarga",
        title: "Test 3 - Herencia y polimorfismo",
        description: "Entrena herencia, composicion, clases abstractas, enlace dinamico, polimorfismo y sobrecarga.",
        focusSections: ["herencia-polimorfismo-y-sobrecarga"],
      },
      {
        slug: "patrones-de-diseno",
        title: "Test 4 - Patrones de diseno",
        description: "Distingue los patrones GoF creacionales, estructurales y de comportamiento por su finalidad.",
        focusSections: ["patrones-de-diseno"],
      },
      {
        slug: "uml-y-diagramas",
        title: "Test 5 - UML y diagramas",
        description: "Repasa las vistas UML y los diagramas de clases, componentes, despliegue, casos de uso, secuencia y estados.",
        focusSections: ["uml-y-diagramas"],
      },
    ],
  },
  B3T7: {
    title: "Arquitecturas cliente/servidor y multicapa, servicios web y protocolos asociados",
    shortTitle: "Arquitecturas y servicios web",
    description:
      "Capas y niveles, SOA, microservicios, mensajería, SOAP, WSDL, REST, HTTP, seguridad de APIs y arquitectura hexagonal.",
    summary: [
      "Presentación, lógica de negocio y datos: capas lógicas frente a niveles físicos, cliente ligero y pesado, escalabilidad y transparencia.",
      "SOA: contratos, bajo acoplamiento, abstracción, componentes, orquestación y coreografía.",
      "Microservicios: autonomía, despliegue independiente, comunicación síncrona y asíncrona, colas, eventos, API Gateway y BFF.",
      "Servicios SOAP: estructura de mensajes, WSDL, UDDI, WSIL, MTOM, SAML y seguridad a nivel de mensaje.",
      "REST: recursos y representaciones, restricciones, HATEOAS, métodos HTTP, idempotencia, estados, OAuth 2.0, JWT y OpenAPI.",
      "Frameworks y pruebas de servicios; arquitectura hexagonal, dominio, aplicación, infraestructura, puertos y adaptadores.",
    ],
    sections: [
      "Arquitecturas de sistemas cliente/servidor y multicapa",
      "Arquitectura orientada a servicios (SOA)",
      "Arquitectura de microservicios",
      "Arquitectura de servicios web",
      "Servicios web SOAP y WSDL",
      "REST, HTTP, OAuth 2.0, JWT y OpenAPI",
      "Frameworks y herramientas de pruebas",
      "Arquitectura hexagonal",
    ],
    accent: "azure",
    testPresets: [
      {
        slug: "arquitecturas-capas-y-niveles",
        title: "Test 1 · Capas y niveles",
        description: "Distingue responsabilidades, reparto físico, cliente ligero y pesado, escalabilidad y transparencia.",
        focusSections: ["arquitecturas-capas-y-niveles"],
      },
      {
        slug: "soa-y-microservicios",
        title: "Test 2 · SOA y microservicios",
        description: "Repasa contratos, orquestación, coreografía, independencia, mensajería, API Gateway y BFF.",
        focusSections: ["soa-y-microservicios"],
      },
      {
        slug: "soap-wsdl-y-descubrimiento",
        title: "Test 3 · SOAP, WSDL y descubrimiento",
        description: "Trabaja sobres, errores, descripción de servicios, registros, datos binarios y seguridad SOAP.",
        focusSections: ["soap-wsdl-y-descubrimiento"],
      },
      {
        slug: "rest-http-y-seguridad",
        title: "Test 4 · REST, HTTP y seguridad",
        description: "Entrena restricciones REST, recursos, hipermedia, métodos HTTP, OAuth 2.0 y JWT.",
        focusSections: ["rest-http-y-seguridad"],
      },
      {
        slug: "frameworks-y-arquitectura-hexagonal",
        title: "Test 5 · Frameworks y arquitectura hexagonal",
        description: "Diferencia especificaciones, frameworks y herramientas, y aplica puertos, adaptadores e inversión de dependencias.",
        focusSections: ["frameworks-y-arquitectura-hexagonal"],
      },
    ],
  },
};
