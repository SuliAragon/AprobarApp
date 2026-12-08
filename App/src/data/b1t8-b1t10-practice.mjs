import { buildPracticeQuestions } from "./build-practice-questions.mjs";

const topics = {
  B1T8: {
    title: "Sociedad de la información, identidad y firma electrónica",
    shortTitle: "Sociedad de la información y firma electrónica",
    description: "Servicios de la sociedad de la información, eIDAS, firma y certificados, DNIe y Agenda España Digital.",
    accent: "azure",
    summary: [
      "Ley 34/2002: prestadores, publicidad, contratación electrónica e infracciones.",
      "PKI y servicios de confianza: firma avanzada y cualificada, certificados, carteras de identidad y validación.",
      "DNI físico y digital, certificados del DNIe y objetivos de España Digital 2026.",
    ],
    sections: [
      ["sociedad-informacion", "Servicios y contratación electrónica", [
        [13, "Una persona compra como consumidora en la web de una empresa de otra ciudad. ¿Dónde presume la LSSI que se celebra el contrato?", "En la residencia habitual de la consumidora", "En el domicilio del servidor", "En la sede de la entidad bancaria", "En el establecimiento del prestador en todo caso", "La regla de consumo utiliza la residencia habitual del consumidor. La presunción del establecimiento del prestador se aplica entre profesionales si no hay pacto."],
        [11, "Antes de confirmar una compra, ¿qué debe explicar la tienda sobre el proceso de contratación?", "Los trámites que deben seguirse para contratar", "El historial de pedidos de otros clientes", "El nombre del proveedor de DNS", "Solo los pasos posteriores al pago", "La información previa del artículo 27 incluye la secuencia de trámites. Debe estar disponible antes de comenzar la contratación."],
        [17, "Un compañero confunde el plazo de prescripción de la infracción leve de la LSSI con el de la sanción leve ya impuesta. ¿Cómo los distingues?", "Infracción: seis meses; sanción: un año", "Infracción: un año; sanción: seis meses", "Ambas: dos años", "Ambas: un año", "El cuadro del artículo 45 separa las dos fases y da a la infracción leve un plazo de seis meses, frente al año de la sanción."],
      ]],
      ["pki-y-certificados", "PKI, firma y validación", [
        [26, "Tu verificador no tiene una conexión al servicio de consultas en tiempo real, pero dispone de una lista reciente firmada por la CA. ¿Qué lista permite comprobar revocaciones?", "CRL", "Cadena de confianza TLS", "Lista de hashes del documento", "Directorio de claves privadas", "Una CRL identifica certificados revocados. No es lo mismo que la consulta en línea de estado por OCSP."],
        [21, "Una firma permite ver quién remitió un PDF y detectar cambios, pero cualquiera puede leer el archivo. ¿Qué falta si se quiere impedir su lectura a terceros?", "Confidencialidad", "Integridad", "Autenticidad de origen", "Vinculación con la firma", "Firmar y cifrar cumplen funciones distintas. La firma comprueba procedencia e integridad y no oculta por sí sola el contenido."],
        [85, "El archivo debe conservar con la firma los certificados y sus evidencias de revocación. ¿Qué formato de los citados incorpora ese material?", "AdES-XL", "AdES-BES", "AdES-T", "Firma manuscrita digitalizada", "XL añade certificados e información de revocación; T aporta un sellado de tiempo pero no todo ese material de validación."],
      ]],
      ["eidas", "eIDAS y servicios de confianza", [
        [49, "Una firma avanzada se basa en certificado cualificado, pero no se creó con dispositivo cualificado. ¿Qué conclusión permite el temario?", "No reúne todos los requisitos de una firma cualificada", "Es cualificada por el certificado sin más", "Pasa a ser un sello de órgano", "No puede ser avanzada en ningún caso", "La cualificación acumula tres condiciones: firma avanzada, certificado cualificado y dispositivo cualificado de creación."],
        [34, "Un plan ofrece la cartera europea en un sistema de identificación de nivel sustancial. ¿Qué nivel exige el epígrafe del tema?", "Alto", "Sustancial", "Bajo", "Cualquiera de los tres", "El artículo 5 bis.11, tal como se recoge en el PDF, exige seguridad de nivel alto para proporcionar la cartera."],
        [56, "¿Qué se presume en una evidencia con sello cualificado de tiempo, además de la exactitud de fecha y hora?", "La integridad de los datos vinculados", "La identidad del autor de los datos", "La exactitud material de todas las afirmaciones", "La confidencialidad de la evidencia", "El sello vincula datos y tiempo. No demuestra por sí solo ni la veracidad del contenido ni quién lo redactó."],
      ]],
      ["dni-electronico", "DNIe e identificación digital", [
        [94, "Una persona se autentica con el DNIe y se quiere distinguir ese certificado del de firma. ¿Qué uso de clave identifica el tema para el de autenticación?", "Digital Signature", "ContentCommitment", "Key Cert Sign", "CRL Sign", "Digital Signature figura en el certificado usado para acreditar identidad. ContentCommitment corresponde al certificado de firma."],
        [91, "El DNI físico dura cinco años por la edad de su titular. ¿Implica eso que los certificados tienen esa misma vigencia en el RD estudiado?", "No; el PDF indica dos años para los certificados", "Sí; siempre caducan al mismo tiempo", "No; los certificados duran diez años en todo caso", "Sí; el plazo depende exclusivamente de la edad", "La validez del soporte se calcula por tramos de edad. El artículo 10.3 regula aparte la de los certificados."],
        [93, "Si una persona muestra la versión digital del DNI para acreditarse, ¿en qué aspecto la equipara el texto a la versión física?", "En su eficacia jurídica a efectos de identificación", "En la expedición de cualquier certificado sin trámites", "En su capacidad para sustituir documentación ajena", "En que elimina la necesidad de verificarla", "El artículo 14.4 recoge la equivalencia para identificación. No la extiende a toda función que pueda tener el documento físico."],
      ]],
      ["agenda-digital", "España Digital, ENIA y 5G", [
        [103, "Un esquema confunde las dimensiones de España Digital 2026 con los ejes. ¿Qué trío corresponde a dimensiones?", "Infraestructuras y Tecnología, Empresas y Personas", "PERTE, Retech y Ciberseguridad", "Conectividad, 5G y Derechos Digitales", "AGE, comunidades autónomas y entidades locales", "El tema organiza la agenda en tres dimensiones. Los ejes y proyectos son otra unidad de planificación."],
        [108, "Una tabla de España Digital 2026 usa un indicador del 50 % para servicios públicos. ¿Qué mide?", "Servicios públicos disponibles en app móvil", "Personas que solo se relacionan por móvil", "Empleados públicos con teléfono corporativo", "Sedes que no necesitan web", "El indicador mide disponibilidad de servicios, no adopción de la aplicación ni dotación de equipos."],
        [114, "Un informe presenta el empleo como un eje de actuación 5G. ¿Qué distinción hace el tema?", "Es un objetivo; los ejes cubren espectro, despliegue y marco regulatorio", "Es el eje que sustituye al despliegue", "Solo es un requisito de seguridad del ENS", "Es la cuarta dimensión de España Digital", "La Estrategia 5G separa los objetivos generales de los tres ejes que organizan acciones concretas."],
      ]],
    ],
  },
  B1T9: {
    title: "Protección de datos personales: RGPD y Ley Orgánica 3/2018",
    shortTitle: "Protección de datos personales",
    description: "Principios y bases de licitud, derechos, responsabilidades, AEPD y derechos digitales.",
    accent: "emerald",
    summary: [
      "RGPD: ámbito, definiciones, bases de licitud y categorías especiales de datos.",
      "Información y derechos del interesado, seguridad, encargos y delegado de protección de datos.",
      "Ley Orgánica 3/2018: particularidades españolas, régimen sancionador y garantía de los derechos digitales.",
    ],
    sections: [
      ["principios-y-ambito", "Ámbito y principios del RGPD", [
        [5, "Una empresa aplica el tratamiento en el contexto de su establecimiento en la Unión, pero opera con equipos fuera de ella. ¿Basta la ubicación de los equipos para excluir el RGPD?", "No; importa la actividad del establecimiento en la Unión", "Sí; solo importa el lugar del equipo", "Sí; salvo que los datos sean biométricos", "No; pero solo si los interesados son españoles", "El artículo 3.1 atiende al contexto de las actividades del establecimiento independientemente del lugar de tratamiento."],
        [9, "Un formulario pide dirección postal aunque solo enviará por correo electrónico un aviso y no tiene otro fin para esa dirección. ¿Qué principio cuestiona la recogida del campo extra?", "Minimización de datos", "Exactitud", "Limitación del plazo de conservación", "Portabilidad", "La minimización exige limitar los datos a lo necesario. Que un dato adicional sea exacto no lo convierte en necesario."],
        [9, "Un registro se recogió para gestionar incidencias y ahora se quiere usar para una finalidad incompatible. ¿Qué principio se debe revisar primero?", "Limitación de la finalidad", "Integridad física de los soportes", "Identificación del delegado", "Exactitud de los datos", "El principio controla tanto los fines declarados de recogida como la compatibilidad de usos posteriores."],
      ]],
      ["licitud-y-consentimiento", "Licitud, consentimiento y menores", [
        [10, "Un responsable documenta que el tratamiento es imprescindible para una obligación legal que le resulta aplicable. ¿Qué base del artículo 6 está invocando?", "Cumplimiento de una obligación legal", "Consentimiento tácito del interesado", "Portabilidad contractual", "Interés legítimo del encargado en todo caso", "La obligación legal del responsable es una base propia, distinta del consentimiento y de la ejecución de un contrato."],
        [10, "En una auditoría se examina un tratamiento basado en consentimiento. ¿A quién corresponde poder demostrarlo?", "Al responsable", "A cada interesado", "A la autoridad de control", "Al prestador de alojamiento por defecto", "El artículo 7.1 atribuye al responsable la carga de demostrar que el interesado consintió."],
        [45, "Un servicio español se ofrece directamente a una persona de 13 años y el único fundamento del tratamiento sería su consentimiento personal. ¿Qué requisito falta?", "Consentimiento de quien ejerza la patria potestad o tutela", "Autorización ordinaria de la AEPD", "Confirmación del proveedor de alojamiento", "Ninguno; el criterio general se fija en los 12 años", "El umbral español estudiado en el artículo 7 es catorce años. Para este supuesto el del menor de 13 no basta."],
      ]],
      ["derechos", "Información y derechos del interesado", [
        [17, "Una persona detecta que el número de su domicilio está mal en el fichero y quiere corregirlo, no borrar el registro. ¿Qué derecho ejerce?", "Rectificación", "Supresión", "Portabilidad", "Oposición", "La rectificación se aplica a datos inexactos y permite completar los incompletos sin perder el registro que aún es necesario."],
        [18, "Mientras se comprueba si un dato discutido es exacto, su titular quiere que se restrinja su tratamiento. ¿Qué derecho encaja?", "Limitación", "Portabilidad", "Acceso al código fuente", "Supresión automática", "El artículo 18 permite la limitación durante el tiempo que el responsable necesite para verificar la exactitud."],
        [19, "Se quieren recibir datos aportados por el interesado en formato estructurado para transmitirlos a otro responsable, en un tratamiento automatizado basado en contrato. ¿Qué derecho corresponde?", "Portabilidad", "Oposición por situación particular", "Rectificación", "Bloqueo de datos", "El artículo 20 prevé un formato estructurado, de uso común y lectura mecánica cuando se cumplen las condiciones de la portabilidad."],
      ]],
      ["responsabilidad-y-control", "Responsable, encargado y control", [
        [7, "Una organización decide fines y medios de un registro; otra trata sus datos por instrucciones de la primera. ¿Quién es el responsable?", "La organización que decide los fines y medios", "La entidad que ejecuta los tratamientos por encargo", "El interesado por aportar los datos", "El delegado de protección de datos por informar", "Tomar la decisión sobre fines y medios distingue al responsable. Ejecutar por cuenta de este identifica al encargado."],
        [22, "Un encargado quiere delegar parte del trabajo en otro proveedor. ¿Qué condición previa exige el RGPD?", "Autorización escrita específica o general del responsable", "Solo un aviso posterior a la AEPD", "Acuerdo entre encargados sin intervención del responsable", "Una nueva autorización de cada interesado en todo caso", "El responsable debe autorizar por escrito. Cuando la autorización es general, debe poder oponerse a cambios de subencargado."],
        [25, "Se detecta una brecha con riesgo para las personas. ¿Qué plazo ordinario tiene el responsable para notificar a la autoridad de control?", "72 horas desde que tiene constancia", "Un mes desde el cierre de la investigación", "72 días hábiles desde que ocurrió", "Un año desde la primera reclamación", "El artículo 33 vincula el plazo al conocimiento de la brecha, no al momento en que se termine de investigar."],
      ]],
      ["lopdgdd-y-aepd", "Ley española, AEPD y derechos digitales", [
        [44, "Al terminar su relación con el encargado, alguien cree que puede divulgar datos a los que tuvo acceso en el trabajo. ¿Qué dice el artículo 5?", "El deber de confidencialidad continúa", "El deber dura hasta que termina la jornada del último día", "El deber solo sigue para datos recabados por la AEPD", "El deber pasa al proveedor sustituto y deja de vincularle", "El deber se mantiene después de finalizar la relación del obligado con el responsable o encargado."],
        [65, "Una sanción de 40.000 euros cae justo en el límite de dos tramos. ¿Qué prescripción le asigna el cuadro de la ley española?", "Un año", "Dos años", "Tres años", "Seis meses", "El primer tramo incluye los importes iguales a 40.000 euros. Los dos años empiezan por encima de ese umbral."],
        [69, "Una persona trabajadora plantea respetar su tiempo de descanso frente a mensajes de trabajo. ¿Con qué derecho digital se relaciona?", "Desconexión digital en el ámbito laboral", "Portabilidad de datos", "Neutralidad de Internet", "Testamento digital", "La desconexión digital es un derecho laboral. No se confunde con acceder a Internet o transportar datos entre servicios."],
      ]],
    ],
  },
  B1T10: {
    title: "Administración electrónica: procedimiento, ENS, ENI y NTI",
    shortTitle: "Administración electrónica",
    description: "Dos partes de temario: acceso y procedimiento electrónico, seguridad e interoperabilidad, y normas técnicas y organismos.",
    accent: "coral",
    summary: [
      "Parte 1: identificación y firma, representación, registros, notificaciones, expediente y archivo electrónicos.",
      "Parte 1: principios y medidas del ENS; dimensiones, estándares y reutilización del ENI.",
      "Parte 2: NTI de estándares, documentos, expedientes y datos; Red SARA y organismos.",
    ],
    sections: [
      ["acceso-y-representacion", "Acceso, representación y firma", [
        [8, "Una empleada pública reclama como consumidora en un trámite que no realiza por razón de su puesto. ¿El solo hecho de ser empleada la obliga a usar vía electrónica?", "No; la obligación por su condición alcanza trámites relativos a esa condición", "Sí; la condición de empleada obliga para todos los trámites", "Sí; salvo que carezca de certificado", "No; nunca puede estar obligada por ningún otro motivo", "El artículo 14.2.e vincula este supuesto al ejercicio de su condición. No descarta que exista otra causa de obligación aplicable."],
        [10, "Una persona representa a otra y quiere interponer un recurso. ¿Puede apoyarse solo en la presunción de representación para gestiones de mero trámite?", "No; debe acreditar la representación", "Sí; cualquier recurso es mero trámite", "No; jamás puede recurrirse mediante representante", "Sí; basta la posesión de una dirección de correo", "Interponer recursos es uno de los actos para los que se exige acreditar la representación, a diferencia de las gestiones de mero trámite."],
        [26, "Una persona no obligada carece de firma electrónica y pide asistencia. ¿Qué necesita el funcionario habilitado para firmar por ella?", "Que se identifique y consienta expresamente la actuación", "Que un familiar firme su autorización por defecto", "Que el sistema cambie el trámite a papel", "Que la persona ya firme con un certificado propio", "El artículo 12.2 permite la identificación o firma por funcionario habilitado, dejando constancia del consentimiento expreso de la persona."],
      ]],
      ["registro-y-notificacion", "Registro, notificación y expediente", [
        [35, "Un registro electrónico recibe un escrito en domingo inhábil y no se aplica excepción. ¿Cuándo cuenta la presentación a efectos del plazo del interesado?", "En la primera hora del siguiente día hábil", "En la última hora del viernes anterior", "Solo cuando se produzca el primer acceso de un empleado", "A la misma hora del domingo como si fuese hábil", "El registro admite recepción continua. La regla del artículo 31 desacopla la recepción del cómputo en inhábiles."],
        [46, "La notificación electrónica obligatoria queda disponible y la persona accede antes de diez días. ¿Cuándo se entiende practicada?", "Cuando accede al contenido", "Al décimo día natural, aunque acceda antes", "Al recibir el aviso de correo", "Al firmarse la resolución en el órgano", "El acceso al contenido practica la notificación. El plazo de diez días se refiere al rechazo si no se produce ese acceso."],
        [55, "Dos expedientes necesitan incorporar el mismo documento. ¿Qué ocurre según el RD estudiado?", "Puede formar parte de ambos expedientes", "Hay que retirar el documento del primer expediente", "Un mismo documento no puede figurar dos veces", "Solo puede quedar como nota auxiliar en el segundo", "El artículo 51.2 del RD 203/2021 permite la pertenencia a varios expedientes. Cada índice mantiene su propia integridad."],
      ]],
      ["ens", "ENS: dimensiones, categorías y control", [
        [93, "Un sistema se ha valorado Medio en casi todo, pero Alto en disponibilidad. ¿Qué categoría resulta?", "Alta", "Media", "Básica", "La media aritmética de las cinco dimensiones", "Una sola dimensión Alta determina categoría Alta. No se promedian niveles ni se rebajan las demás dimensiones por ese resultado."],
        [85, "Se han introducido modificaciones sustanciales que afectan a las medidas de seguridad. ¿Se espera necesariamente a la auditoría bienal?", "No; procede una auditoría extraordinaria", "Sí; la auditoría extraordinaria está prohibida", "Sí; basta un nuevo inventario de activos", "No; pero solo se repite el cómputo sin auditar", "El artículo 31 exige auditoría extraordinaria cuando las modificaciones son sustanciales y pueden repercutir en las medidas."],
        [84, "Antes de cerrar la selección de medidas del ENS, ¿qué documento las recoge y quién lo firma?", "Declaración de Aplicabilidad, firmada por el responsable de seguridad", "Índice del expediente, firmado por el interesado", "Declaración de accesibilidad, firmada por el delegado de datos", "Informe de reutilización, firmado por la autoridad de control", "La Declaración de Aplicabilidad formaliza la selección; no se confunde con el resultado de auditoría o el certificado de conformidad."],
      ]],
      ["eni", "ENI: interoperabilidad y reutilización", [
        [113, "Dos organismos intercambian mensajes sin errores, pero cada uno interpreta de modo distinto un código de municipio. ¿Qué interoperabilidad falla?", "Semántica", "Física", "Temporal por completo", "De potencia eléctrica", "La conexión técnica permite transportar los datos. La semántica exige que ambos sistemas interpreten de la misma manera los códigos."],
        [119, "¿Qué referencia temporal comparten los sistemas que prestan servicios públicos electrónicos según el artículo 15 del ENI?", "Real Instituto y Observatorio de la Armada", "El reloj local de cada expediente", "La autoridad municipal de cada sede", "La fecha de publicación de la NTI de archivo", "El ENI señala una fuente de sincronización común para evitar discrepancias de fecha y hora."],
        [121, "Un órgano quiere elegir la licencia recomendada por el ENI para una aplicación que declara de fuentes abiertas. ¿Cuál es?", "EUPL", "Una licencia que impida estudiar el código", "Una licencia de ejecución sin modificación", "Un acuerdo exclusivo de secreto de fuente", "La EUPL se recomienda para programas reutilizables. Otras licencias son posibles si garantizan los derechos descritos."],
      ]],
      ["nti-y-servicios-comunes", "NTI, documentos e intermediación", [
        [17, "Al enviar un expediente, ¿qué componente garantiza recuperar la relación íntegra de sus documentos desde la firma?", "El índice electrónico firmado", "La fecha de apertura por sí sola", "La copia impresa de la portada", "El nombre del órgano aislado", "La NTI distingue documentos, metadatos, índice y firma del índice. Este último autentica la relación y asegura su integridad.", 2],
        [21, "Un equipo integra un servicio de intermediación y necesita la descripción externa de las operaciones. ¿Qué utiliza la arquitectura descrita?", "WSDL", "UDDI como descripción de cada operación", "Un recibo en PDF del registro", "El sello de tiempo como definición del servicio", "La NTI identifica WSDL para exponer la descripción de los servicios web. SOAP se usa para los mensajes, no para esa descripción.", 2],
        [22, "Un organismo accede a un servicio web de datos directamente contra su prestador, sin pasar por la PID. ¿De qué modalidad se trata?", "Servicio no intermediado", "Servicio intermediado obligatorio", "Intercambio por papel", "Verificación de firma del expediente", "La distinción se basa en si el acceso va a través de la Plataforma de Intermediación de Datos o directamente al prestador.", 2],
      ]],
    ],
  },
};

function practiceForTopic(code, sections) {
  const rows = Object.fromEntries(sections.map(([slug, , questions]) => [slug, questions.map(
    ([page, prompt, answer, a, b, c, reason, part = 1]) => {
      const source = code === "B1T10" ? `${code} · Parte ${part}` : code;
      return [prompt, answer, a, b, c, `${reason} Referencia del temario: ${source} · página ${page}.`];
    },
  )]));
  const explanations = sections.flatMap(([slug]) => rows[slug].map((row) => row[5]));
  return buildPracticeQuestions(code, sections, rows).map((question, index) => ({
    ...question,
    explanation: explanations[index],
  }));
}

export const blockOneDigitalPractice = Object.fromEntries(Object.entries(topics).map(([code, topic]) => [
  code, practiceForTopic(code, topic.sections),
]));

export const blockOneDigitalOverrides = Object.fromEntries(Object.entries(topics).map(([code, { sections, ...topic }]) => [
  code, {
    ...topic,
    sections: sections.map(([, title]) => title),
    testPresets: sections.map(([slug, title], index) => ({
      slug,
      title: `Test ${index + 1} · ${title}`,
      description: `Resuelve situaciones breves de ${title.toLowerCase()} y consulta la página de cada solución.`,
      focusSections: [slug],
      poolSections: [slug],
      size: 6,
    })),
  },
]));
