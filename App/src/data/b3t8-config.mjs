const directory = "Bloque 3/Tema 8 /";

export const b3t8Documents = [
  { slug: "web", title: "Aplicaciones web", review: "APLICACIONES WEB-v1.0-2026.06_7", sections: [
    ["tipos", "Aplicaciones nativas, web, híbridas y PWA"],
    ["arquitecturas", "MVC, MVP, MVVM y Flux"],
    ["cliente-servidor", "Front-end, back-end y renderizado"],
    ["xml", "XML, validación y transformaciones"],
    ["formatos", "Derivaciones de XML, web semántica y navegadores"],
  ] },
  { slug: "html", title: "HTML", review: "HTML-v1.0-2026.06", sections: [
    ["estructura", "Estructura, atributos y metadatos"],
    ["semantica", "Secciones y semántica del texto"],
    ["contenido", "Agrupación, enlaces y contenido incrustado"],
    ["tablas", "Tablas y encabezados"],
    ["formularios", "Formularios y elementos interactivos"],
  ] },
  { slug: "css", title: "CSS", review: "CSS-v1.0-2026.06_1", sections: [
    ["sintaxis", "Reglas, sintaxis y selectores básicos"],
    ["cascada", "Selectores avanzados, cascada y herencia"],
    ["cajas", "Unidades, colores y modelo de cajas"],
    ["diseno", "Posicionamiento, texto, listas y tablas"],
    ["adaptativo", "Media queries, preprocesadores y frameworks"],
  ] },
  { slug: "javascript", title: "JavaScript", review: "JAVASCRIPT-v1.0-2026.06_2", sections: [
    ["sintaxis", "ECMAScript, variables y operadores"],
    ["datos", "Control de flujo, arrays y cadenas"],
    ["funciones", "Funciones, objetos y clases"],
    ["dom", "DOM y eventos"],
    ["ajax", "AJAX y ecosistema JavaScript"],
  ] },
  { slug: "php", title: "PHP", review: "PHP", sections: [
    ["sintaxis", "Ejecución, variables, tipos y operadores"],
    ["datos", "Control, cadenas y arrays"],
    ["funciones", "Funciones, clases y excepciones"],
    ["servidor", "Formularios, cookies, sesiones y datos"],
    ["ecosistema", "Composer, frameworks y PHP 8"],
  ] },
  { slug: "python", title: "Python", review: "PYTHON-v1.0-2026.06_3", sections: [
    ["tipos", "Tipos, operadores y variables"],
    ["colecciones", "Cadenas y colecciones"],
    ["control", "Control, entrada/salida y funciones"],
    ["modulos", "Módulos, clases y bibliotecas"],
    ["frameworks", "Django, Flask, Pyramid y web2py"],
  ] },
  { slug: "ruby", title: "Ruby", review: "RUBY-v1.0-2026.06_6", sections: [
    ["tipos", "Tipos, nombres y operadores"],
    ["colecciones", "Cadenas, arrays, hashes y rangos"],
    ["control", "Control de flujo, bloques y métodos"],
    ["clases", "Clases, variables y excepciones"],
    ["rails", "Ruby on Rails"],
  ] },
].map((doc) => {
  const filename = "B3T8 " + doc.title + ".pdf";
  return { ...doc, filename, sourceFilename: directory + filename,
    reviewSourceFilename: directory + "OPO-TAI-B3-T08-REPASO " + doc.review + ".pdf" };
});

export const b3t8PracticeGroups = b3t8Documents.map((doc) => ({
  slug: doc.slug,
  title: doc.title,
  description: "Diez tests exclusivos de este apartado, con el temario y su repaso en PDF.",
  sourceFilename: doc.sourceFilename,
  reviewSourceFilename: doc.reviewSourceFilename,
  testPresets: doc.sections.map(([slug, title], index) => ({
    slug, title: `Test ${index + 1} · ${title}`,
    description: `Repaso de ${title.toLowerCase()} dentro de ${doc.title}.`,
    focusSections: [`${doc.slug}-${slug}`], size: 50,
  })),
}));

export const b3t9Sections = [
  ["wcag", "WAI y pautas WCAG"],
  ["evaluacion", "Evaluación, diseño universal y usabilidad"],
  ["normativa", "Normativa de accesibilidad del temario"],
  ["informacion", "Confidencialidad, autenticación y disponibilidad"],
  ["desarrollo", "Desarrollo seguro de aplicaciones"],
];

export const b3t9PracticePresets = b3t9Sections.map(([slug, title], index) => ({
  slug, title: `Test ${index + 1} · ${title}`,
  description: `Aplica los conceptos de ${title.toLowerCase()} del material de B3T9.`,
  focusSections: [slug], size: 50,
}));
