import { b2t3OfficialNotes } from "./b2t3-official-explanations.mjs";
import { b1t8OfficialNotes } from "./b1t8-official-notes.mjs";
import { b1t9OfficialNotes, b1t9SecondOfficialNotes } from "./b1t9-official-notes.mjs";
import { b1t10OfficialNotes, b1t10SecondOfficialNotes } from "./b1t10-official-notes.mjs";
import { b3t10OfficialNotes } from "./b3t10-official-explanations.mjs";
import { b3t8OfficialNotes } from "./b3t8-official-explanations.mjs";
import { b3t9OfficialNotes } from "./b3t9-official-explanations.mjs";
import { blockFourOfficialNotes } from "./bloque-4-official-notes.mjs";
import { formatOfficialExplanation } from "./official-question-note.mjs";

const reviews = {
  "b1t8-test-oficial-1": b1t8OfficialNotes,
  "b1t9-test-oficial-1": b1t9OfficialNotes,
  "b1t9-test-oficial-2": b1t9SecondOfficialNotes,
  "b1t10-test-oficial-1": b1t10OfficialNotes,
  "b1t10-test-oficial-2": b1t10SecondOfficialNotes,
  ...blockFourOfficialNotes,
  "b2t3-test-oficial-estructuras-de-datos": b2t3OfficialNotes,
  "b3t8-test-oficial-aplicaciones-web": b3t8OfficialNotes,
  "b3t9-test-oficial-accesibilidad": b3t9OfficialNotes,
  "b3t10-test-oficial-metodologias-pruebas-colaboracion": b3t10OfficialNotes,
};

const optionIds = ["a", "b", "c", "d"];
const pageFurniture = /^(?:(?:B2T3|B3T(?:8|9|10))\s+test\s+(?:ESTRUCTURAS DE DATOS|APLICACIONES WEB|ACCESIBILIDAD Y SEGURIDAD|METODOLOGÍAS, PRUEBAS Y COLABORACIÓN)\s+TAI|PABLO ARELLANO\s+www\.theglobeformacion\.com\s+Página \d+)$/i;
const blockFourHeader = /^B4T\d+\s+test\s+.+\s+TAI$/i;
const blockOneHeader = /^(?:B1T(?:8|9|10)\s+test\d*\s+)?(?:SOCIEDAD DE LA INFORMACIÓN|PROTECCIÓN DE DATOS|ADMÓN\. ELECTRÓNICA \(NORMATIVA\))\s+TAI$/i;

// Superscripts verified against the printed test; pdftotext flattens them.
const dataStructuresMath = {
  19: { "O(n3).": "O(n³).", "O(n2).": "O(n²)." },
  27: { "2i-1": "2ⁱ⁻¹", "2i": "2ⁱ", "2i- 1": "2ⁱ- 1" },
  29: { N2: "N²" },
};
const subnetExponents = { 11: /^2(16|24)\b/, 14: /^2(10|12|20|22)\b/ };

const webCode = {
  39: [/^\s*Opción 1\s*$/m, "CSS"],
  51: [/^\s*<\?php/m, "PHP"],
  54: [/^\s*<\?php/m, "PHP"],
  60: [/^\s*<\?php/m, "PHP"],
  63: [/^\s*print\(/m, "Python"],
  66: [/^\s*'ejercicio'/m, "Python"],
  67: [/^\s*a = list\(/m, "Python"],
  68: [/^\s*a = list\(/m, "Python"],
  88: [/^\s*<\?php/m, "PHP"],
};

function prose(value) {
  return value.normalize("NFC").replace(/\s+/g, " ").trim();
}

function codeBlock(value) {
  const lines = value.replace(/^\s*\n/, "").trimEnd().split("\n").map((line) => line.trimEnd());
  const indent = Math.min(...lines.filter(Boolean).map((line) => line.match(/^ */)[0].length));
  return lines.map((line) => line.slice(indent)).join("\n");
}

export function parseLayoutOfficialTest(questionText, solutionText, meta) {
  const questions = [];
  const answers = new Map();
  for (const [, number, letter] of solutionText.matchAll(/(\d+)\.\s+([A-D])\b/g)) {
    if (answers.has(Number(number))) throw new Error(`Plantilla duplicada: ${meta.code}, pregunta ${number}.`);
    answers.set(Number(number), letter.toLowerCase());
  }
  if (!answers.size) return { ...meta, questions };

  const body = questionText.split(/[\n\f]/).filter((line) =>
    ![pageFurniture, blockFourHeader, blockOneHeader].some((header) => header.test(line.trim())),
  ).join("\n");
  const starts = [...body.matchAll(/^[ \t]*(\d+)\.[ \t]+/gm)];
  for (const [index, start] of starts.entries()) {
    const number = Number(start[1]);
    const correctOption = answers.get(number);
    if (!correctOption) continue;
    const block = body.slice(start.index + start[0].length, starts[index + 1]?.index);
    const markers = [...block.matchAll(/^[ \t]+([a-d])\)[ \t]*/gm)];
    if (markers.map((marker) => marker[1]).join("") !== "abcd") {
      throw new Error(`Opciones incompletas: ${meta.code}, pregunta ${number}.`);
    }
    const promptSource = block.slice(0, markers[0].index);
    const spec = meta.code === "B3T8" ? webCode[number] : undefined;
    const codeStart = spec ? promptSource.search(spec[0]) : -1;
    if (spec && codeStart < 0) throw new Error(`Falta el fragmento de código: ${meta.code}, pregunta ${number}.`);
    const options = markers.map((marker, slot) => {
      const text = block.slice(marker.index + marker[0].length, markers[slot + 1]?.index).trimEnd();
      const label = meta.code === "B3T8" && number === 72
        ? text.normalize("NFC").replace(/\n +/g, "\n    ")
        : prose(text);
      if (meta.code === "B4T7" && subnetExponents[number]) {
        return { id: optionIds[slot], label: label.replace(subnetExponents[number], (_, exponent) =>
          "2" + [...exponent].map((digit) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[Number(digit)]).join("")) };
      }
      return { id: optionIds[slot], label: (meta.code === "B2T3" && dataStructuresMath[number]?.[label]) || label };
    });
    const correctLabel = options.find(({ id }) => id === correctOption).label;
    const note = reviews[meta.slug]?.[number];
    questions.push({
      id: `${meta.slug}-${number}`,
      section: "test-oficial",
      prompt: prose(codeStart >= 0 ? promptSource.slice(0, codeStart) : promptSource),
      options,
      correctOption,
      explanation: formatOfficialExplanation(meta.code, correctOption, correctLabel, note),
      ...(spec ? { code: codeBlock(promptSource.slice(codeStart)), codeLanguage: spec[1] } : {}),
    });
  }
  if (new Set(questions.map(({ id }) => id)).size !== answers.size || questions.length !== answers.size) {
    throw new Error(`No coinciden las preguntas y la plantilla de ${meta.code}.`);
  }
  return { ...meta, questions };
}
