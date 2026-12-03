import { b3t10OfficialNotes } from "./b3t10-official-explanations.mjs";

const optionIds = ["a", "b", "c", "d"];
const pageFurniture = /^(?:B3T(?:8|9|10)\s+test\s+(?:APLICACIONES WEB|ACCESIBILIDAD Y SEGURIDAD|METODOLOGÍAS, PRUEBAS Y COLABORACIÓN)\s+TAI|PABLO ARELLANO\s+www\.theglobeformacion\.com\s+Página \d+)$/i;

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

  const body = questionText.split(/[\n\f]/).filter((line) => !pageFurniture.test(line.trim())).join("\n");
  const starts = [...body.matchAll(/^(\d+)\.[ \t]+/gm)];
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
      return { id: optionIds[slot], label };
    });
    const correctLabel = options.find(({ id }) => id === correctOption).label;
    const note = meta.slug === "b3t10-test-oficial-metodologias-pruebas-colaboracion"
      ? b3t10OfficialNotes[number]
      : undefined;
    const detail = note ? "\n" + (note.startsWith("Nota de revisión:") ? note : "Por qué: " + note) : "";
    questions.push({
      id: `${meta.slug}-${number}`,
      section: "test-oficial",
      prompt: prose(codeStart >= 0 ? promptSource.slice(0, codeStart) : promptSource),
      options,
      correctOption,
      explanation: `La plantilla del PDF marca la opción ${correctOption.toUpperCase()}: «${correctLabel}».${detail}`,
      ...(spec ? { code: codeBlock(promptSource.slice(codeStart)), codeLanguage: spec[1] } : {}),
    });
  }
  if (new Set(questions.map(({ id }) => id)).size !== answers.size || questions.length !== answers.size) {
    throw new Error(`No coinciden las preguntas y la plantilla de ${meta.code}.`);
  }
  return { ...meta, questions };
}
