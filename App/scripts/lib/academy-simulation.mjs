import { parseOfficialTestText } from "./official-tests-parser.mjs";
import { fifthExplanations } from "./simulacro-5-explanations.mjs";
import { sixthExplanations } from "./simulacro-6-explanations.mjs";
import { seventhExplanations } from "./simulacro-7-explanations.mjs";
import { reviewedSimulationNotes } from "./new-simulation-notes.mjs";
import { formatOfficialExplanation } from "./official-question-note.mjs";

const explanations = {
  "simulacro-5": fifthExplanations,
  "simulacro-6": sixthExplanations,
  "simulacro-7": seventhExplanations,
};

export function extractSimulationAnswerKey(source) {
  const heading = source.match(/(?:^|[\n\f])\s*SOLUCIONES\s*(?:[\n\f]|$)/i);
  const answers = new Map();
  if (!heading) return answers;
  let reserveColumn = Infinity;
  const solutions = source.slice(heading.index + heading[0].length);
  const firstPart = solutions.match(/^([ \t]*Primera parte[ \t]+)Supuesto I[ \t]+Supuesto II[ \t]*$/mi);
  const mainColumnsEnd = firstPart ? firstPart[1].length : Infinity;
  for (const line of solutions.split(/[\n\f]/)) {
    const reserve = line.slice(0, mainColumnsEnd).search(/\bRESERVA\b/i);
    if (reserve >= 0) reserveColumn = Math.min(reserveColumn, reserve);
    // Reserve answers sit beside the ongoing main-key columns, not below them.
    for (const match of line.matchAll(/(\d+)\.\s*([A-D])\b/gi)) {
      if (match.index >= Math.min(reserveColumn, mainColumnsEnd)) continue;
      const number = Number(match[1]);
      if (number < 1 || number > 100) continue;
      const answer = match[2].toLowerCase();
      if (answers.has(number) && answers.get(number) !== answer) throw new Error(`Plantilla principal ambigua en la pregunta ${number}.`);
      answers.set(number, answer);
    }
  }
  return answers;
}

const sourceBlocks = {
  "simulacro-5": {
    63: [/^[ \t]*CREATE PROCEDURE/m, "SQL", "END;"],
    84: [/^[ \t]*long fibonacci/m, "Código"],
    85: [/^[ \t]*for \(/m, "Java"],
  },
  "simulacro-6": {
    12: [/^[ \t]*int a = 0;/m, "Código"],
    77: [/^[ \t]*public class Prueba/m, "Java"],
    79: [/^[ \t]*SELECT a\.nif/m, "SQL"],
    86: [/^[ \t]*int x = 1;/m, "Java"],
    99: [/^[ \t]*A[ \t]+B[ \t]+Salida/m, "Tabla de verdad"],
    100: [/^[ \t]*SELECT matricula/m, "SQL"],
  },
  "simulacro-7": {
    79: [/^[ \t]*SELECT campo$/m, "SQL"],
    80: [/^[ \t]*SELECT b$/m, "SQL"],
  },
  "simulacro-12-bis-supuesto-i": {
    2: [/^[ \t]*public static void main\(/m, "Java"],
    3: [/^[ \t]*SELECT NOMBRE, APELLIDOS/m, "SQL"],
    4: [/^[ \t]*List<Integer>/m, "Java"],
    5: [/^[ \t]*@media/m, "CSS"],
    7: [/^[ \t]*<\?xml/m, "XML"],
    12: [/^[ \t]*a\s*=\s*35/m, "Python"],
    13: [/^[ \t]*function f\(/m, "JavaScript"],
  },
  "simulacro-12-bis-supuesto-ii": {
    7: [/^[ \t]*SELECT DECODE/m, "SQL"],
  },
};

function getQuestionBlock(main, number) {
  const starts = [...main.matchAll(/^[ \t]*(\d+)\.[ \t]+/gm)];
  const index = starts.findIndex((match) => Number(match[1]) === number);
  return main.slice(starts[index].index, starts[index + 1]?.index ?? main.length);
}

function preserveSourceBlock(question, main, slug, number) {
  const specification = sourceBlocks[slug]?.[number];
  if (!specification) return question;
  const block = getQuestionBlock(main, number);
  const prefix = block.split(/^[ \t]*a\)[ \t]*/m)[0];
  const codeStart = prefix.search(specification[0]);
  if (codeStart < 0) throw new Error(`No se ha recuperado el código de ${question.id}.`);
  let raw = prefix.slice(codeStart);
  if (specification[2]) raw = raw.slice(0, raw.indexOf(specification[2]) + specification[2].length);
  const lines = raw.trimEnd().split("\n");
  const indent = Math.min(...lines.filter((line) => line.trim()).map((line) => line.match(/^[ \t]*/)[0].length));
  const code = lines.map((line) => line.slice(indent)).join("\n");
  const flatCode = raw.normalize("NFC").replace(/\s+/g, " ").trim();
  const prompt = question.prompt.replace(flatCode, "").replace(/\s+/g, " ").trim();
  const tableOptions = slug === "simulacro-6" && number === 99 ? [...block.matchAll(/(?:^|\s)([a-d])\)[ \t]*/gm)] : null;
  const options = question.options.map((option, optionIndex) => {
    if (tableOptions) {
      const marker = tableOptions[optionIndex];
      const end = tableOptions[optionIndex + 1]?.index ?? block.length;
      return { ...option, label: block.slice(marker.index + marker[0].length, end).normalize("NFC").replace(/\s+/g, " ").trim() };
    }
    if (slug === "simulacro-6" && number === 12 && option.id === "b") return { ...option, label: option.label.replace("n2", "n²") };
    if (slug !== "simulacro-6" || number !== 86 || option.id !== "d") return option;
    const label = block.match(/^[ \t]*d\)[ \t]*([\s\S]*)/m)[1].split("\n").map((line) => line.trim()).filter(Boolean).join("\n");
    return { ...option, label };
  });
  return { ...question, prompt, options, code, codeLanguage: specification[1] };
}

function restoreLogicOptions(main) {
  const block = getQuestionBlock(main, 35);
  // The option markers are aligned in columns; b) and c) inside formulas are not markers.
  const markers = [...block.matchAll(/(?:^[ \t]*|[ \t]{3,})([a-d])\)[ \t]*/gm)];
  if (markers.map((marker) => marker[1]).join("") !== "abcd") {
    throw new Error("No se han recuperado las cuatro fórmulas del simulacro 5, pregunta 35.");
  }
  return markers.map((marker, index) => ({
    id: marker[1],
    label: block.slice(marker.index + marker[0].length, markers[index + 1]?.index)
      .normalize("NFC").replace(/\s+/g, " ").trim(),
  }));
}

function restoreXhtmlChoices(main) {
  const examples = [
    "<b><i>Hola mundo</b></i>",
    "<b><i>Hola mundo</i></b>",
    '<br><img src=“world.gif” alt=”World”>',
    "<P> Hola mundo </P>",
  ];
  const prefix = '<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.1//EN" "http://www.w3.org/TR/xhtml11/DTD/xhtml11.dtd"> <html xmlns="http://www.w3.org/1999/xhtml"> <head><title>Title of document</title></head> <body>';
  // The four alternatives of question 66 are images in the PDF, not text.
  return main.replace(/(^66\.[^\n]*\n)[\s\S]*?(?=^67\.)/m, (_, heading) =>
    heading + examples.map((example, i) => `  ${"abcd"[i]}) ${prefix} ${example} </body> </html>\n`).join(""));
}

function parseSimulationSection(source, answers, meta, size) {
  if (answers.size !== size || !Array.from({ length: size }, (_, i) => i + 1).every((n) => answers.has(n))) {
    return { ...meta, questions: [] };
  }
  let main = source.split(/(?:^|[\n\f])\s*Preguntas de reserva\b/i)[0]
    .replace(/^\s*SIMULACRO\s+\d+(?:\s+BIS)?\s+TAI\s*$/gmi, "")
    .replace(/^\s*PABLO ARELLANO[^\n\f]*$/gmi, "");
  if (meta.slug === "simulacro-9") main = restoreXhtmlChoices(main);
  const schema = meta.slug === "simulacro-12-bis-supuesto-i"
    ? main.match(/^Dado el esquema de base de datos[\s\S]*?(?=^Responda a las siguientes cuestiones:)/m)?.[0]
    : undefined;
  if (schema) main = main.replace(schema, "").replace(/^Responda a las siguientes cuestiones:[ \t]*$/m, "");
  if (meta.slug === "simulacro-6") {
    // The printed fourth label is c) again. Only restore its positional marker.
    main = main.replace(/(68\.\s+¿Cuántos pines[\s\S]*?)(?=\n\s*69\.)/, (block) => block.replace(/c\)\s+26\./, "d) 26."));
  }
  const key = [...answers].map(([number, letter]) => `${number}. ${letter.toUpperCase()}`).join("\n");
  const parsed = parseOfficialTestText(`${main}\nSOLUCIONES\n${key}`, meta);
  parsed.questions = parsed.questions.map((original) => {
    const number = Number(original.id.split("-").at(-1));
    const question = preserveSourceBlock(original, main, meta.slug, number);
    if (schema && number >= 18) {
      question.code = schema.trim();
      question.codeLanguage = "Esquema de base de datos";
    }
    if (meta.slug === "simulacro-12-bis-supuesto-i" && number === 1) {
      question.code = "A (1) ───────── (n) B\n\nA: a1, a2, a3, a4\nB: b1, b2, b3, b4\n\nRelaciones\na1 – b1\na1 – b2\na2 – b1\na2 – b4\na3 – b3";
      question.codeLanguage = "Diagrama e instancias";
    }
    if (question.id === "simulacro-5-35") question.options = restoreLogicOptions(main);
    if (question.id === "simulacro-12-bis-33") {
      const restored = { "O(en).": "O(eⁿ).", "O(n2).": "O(n²).", "O(n3).": "O(n³)." };
      question.options = question.options.map((option) => ({ ...option, label: restored[option.label] ?? option.label }));
    }
    if (question.id === "simulacro-7-36") {
      // Poppler flattens the original superscript digits into the base.
      question.options = question.options.map((option) => ({
        ...option,
        label: option.label.replace(/^10(18|21|24|27)(?= bytes\.$)/, (_, power) =>
          "10" + [...power].map((digit) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(digit)]).join(""),
        ),
      }));
    }
    const letter = question.correctOption;
    const option = question.options.find((entry) => entry.id === letter).label;
    const reviewed = reviewedSimulationNotes[meta.slug]?.[number];
    if (reviewed) {
      const [topic, ...note] = reviewed;
      return { ...question, explanation: formatOfficialExplanation(topic, letter, option, note) };
    }
    const reason = explanations[meta.slug]?.[number];
    const detail = reason ? "\n" + (reason.startsWith("Nota de revisión:") ? reason : `Por qué: ${reason}`) : "";
    const note = meta.slug === "simulacro-6" && question.id.endsWith("-68") ? " El PDF repite c) en la cuarta alternativa; se conserva su posición y su texto, y la respuesta c de la plantilla." : "";
    return { ...question, explanation: `La plantilla del PDF asigna la opción ${letter.toUpperCase()}: «${option}».${detail}${note}` };
  });
  return parsed;
}

export function parseAcademySimulation(source, meta) {
  const size = meta.slug === "simulacro-12-bis" ? 80 : 100;
  return parseSimulationSection(source, extractSimulationAnswerKey(source), meta, size);
}

export function parseSimulationPracticalParts(source, meta) {
  if (meta.slug !== "simulacro-12-bis") return [];
  const [booklet, solutions = ""] = source.split(/^[ \t]*SOLUCIONES[ \t]*$/m);
  const columns = solutions.match(/^([ \t]*Primera parte[ \t]+)Supuesto I([ \t]+)Supuesto II[ \t]*$/m);
  const headings = [...booklet.matchAll(/^[ \t]*SUPUESTO (I|II)[ \t]*$/gm)];
  if (!columns || headings.length !== 2) throw new Error("No se encuentran los dos supuestos y sus plantillas.");
  const starts = [columns[1].length, columns[1].length + "Supuesto I".length + columns[2].length];
  return headings.map((heading, i) => {
    const answers = new Map();
    for (const line of solutions.split("\n")) {
      const field = line.slice(starts[i], starts[i + 1]);
      if (/Reserva/i.test(field)) break;
      const match = field.match(/^\s*(\d+)\.\s+([A-D])\s*$/);
      if (!match) continue;
      if (answers.has(+match[1])) throw new Error(`Clave duplicada en supuesto ${heading[1]}.`);
      answers.set(+match[1], match[2].toLowerCase());
    }
    const part = parseSimulationSection(booklet.slice(heading.index + heading[0].length, headings[i + 1]?.index), answers, {
      ...meta,
      slug: `${meta.slug}-supuesto-${heading[1].toLowerCase()}`,
      title: `Supuesto ${heading[1]}`,
    }, 20);
    if (part.questions.length !== 20) throw new Error(`Importación incompleta: ${part.slug}.`);
    return part;
  });
}
