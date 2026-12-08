import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as academy from "./academy-simulation.mjs";
import { extractSimulationAnswerKey } from "./academy-simulation.mjs";

test("la plantilla principal no se contamina con las reservas que comparten las mismas filas", () => {
  const source = `SOLUCIONES
1. C             46. D                           91. D
2. C             47. A                           92. D
                 57. A                           RESERVA
3. D             58. C                           1. B
4. A             59. B                           2. D
                 60. B                           5. C
`;
  const answers = extractSimulationAnswerKey(source);
  assert.equal(answers.get(1), "c");
  assert.equal(answers.get(2), "c");
  assert.equal(answers.get(3), "d");
  assert.equal(answers.get(5), undefined);
  assert.equal(answers.get(60), "b");
  assert.equal(answers.size, 12);
  assert.equal(extractSimulationAnswerKey("Sin plantilla").size, 0);
});

const sourceFiles = {
  5: new URL("../../../Temario/Simulacros/Simulacro_5%201.pdf", import.meta.url),
  6: new URL("../../../Temario/Simulacros/Simulacro_6.pdf", import.meta.url),
  7: new URL("../../../Temario/Simulacros/Simulacro_7.pdf", import.meta.url),
};
const expectedKeys = {
  5: ["CCDABBDCDA", "BADBBCDCDC", "CDACCBBADC", "CBDACCCDCD", "BABBCDABCB", "CDCAADACBB", "DABCCDCADA", "CCBDACCCAD", "CDDABDCABA", "DDCBCBDCBA"].join("").toLowerCase(),
  6: ["BBCDAABBBA", "CBDCABBCCC", "DADCABACAD", "AADDDBDCBB", "ABCDABCBCB", "CADCADBDBC", "DADBDACCAD", "DBCDDBBCCD", "ADCCDDCDAA", "AABABCADDC"].join("").toLowerCase(),
  7: [
    "A A D B D C D D A D A B B C C A A D D C C B B A B C A B D B D A D C B C D D C A B B B D C",
    "A B D A B C C A A D C D B A C A C D B B C A C C B A C A A D C B C D C D C C A C D B B C C",
    "A A D D A B A B D A",
  ].join("").replaceAll(" ", "").toLowerCase(),
};
function extract(number) {
  const result = spawnSync("pdftotext", ["-layout", decodeURIComponent(sourceFiles[number].pathname), "-"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

test("los simulacros 5 a 7 conservan las cien letras principales verificadas en sus PDF sin incluir las reservas", () => {
  assert.equal(typeof academy.parseAcademySimulation, "function");
  for (const number of [5, 6, 7]) {
    const parsed = academy.parseAcademySimulation(extract(number), { slug: `simulacro-${number}`, code: "SIMULACRO", title: `Simulacro ${number}` });
    assert.equal(parsed.questions.length, 100);
    assert.deepEqual(parsed.questions.map((q) => q.id), Array.from({ length: 100 }, (_, i) => `simulacro-${number}-${i + 1}`));
    assert.equal(parsed.questions.map((q) => q.correctOption).join(""), expectedKeys[number]);
    for (const q of parsed.questions) {
      assert.deepEqual(q.options.map((option) => option.id), ["a", "b", "c", "d"]);
      assert.doesNotMatch(JSON.stringify([q.prompt, q.options]), /Preguntas de reserva|PABLO ARELLANO|SIMULACRO \d+\s+TAI/);
      assert.match(q.explanation, /plantilla.*opción/i);
    }
    if (number === 6) {
      assert.deepEqual(parsed.questions[67].options.map((o) => o.label), ["20.", "22.", "24.", "26."]);
      assert.equal(parsed.questions[67].correctOption, "c");
      assert.match(parsed.questions[67].explanation, /PDF.*repite.*c\)/);
    }
  }
});

test("el Simulacro 7 conserva los exponentes y las consultas SQL del PDF", () => {
  const { questions } = academy.parseAcademySimulation(extract(7), { slug: "simulacro-7", code: "SIMULACRO" });
  assert.deepEqual(questions[35].options.map(({ label }) => label), ["10¹⁸ bytes.", "10²¹ bytes.", "10²⁴ bytes.", "10²⁷ bytes."]);
  assert.equal(questions[35].correctOption, "c");
  assert.match(questions[35].explanation, /10²⁴/);
  assert.equal(questions[78].code, "SELECT campo\nFROM A LEFT JOIN B ON A.clave=B.clave\nWHERE B.clave IS NULL;");
  assert.equal(questions[79].code, "SELECT b\nFROM A\nGROUP BY b\nHAVING AVG(b) > 0");
  assert.doesNotMatch(questions[79].prompt, /SELECT/);
});

test("la devolución muestra la respuesta de la plantilla y una explicación revisada para cada pregunta", () => {
  for (const number of [5, 6, 7]) {
    const { questions } = academy.parseAcademySimulation(extract(number), { slug: `simulacro-${number}`, code: "SIMULACRO" });
    const notes = questions.map((q) => {
      const option = q.options.find((entry) => entry.id === q.correctOption);
      const answerLine = `La plantilla del PDF asigna la opción ${option.id.toUpperCase()}: «${option.label}».`;
      assert.ok(q.explanation.startsWith(answerLine), q.id);
      const note = q.explanation.slice(answerLine.length).trim();
      assert.match(note, /^(?:Por qué|Nota de revisión): .{30,}/, q.id);
      return note;
    });
    assert.equal(new Set(notes).size, 100, `Simulacro ${number}`);
    if (number === 5) {
      assert.deepEqual(questions[34].options.map(({ label }) => label), [
        "(a XOR b) AND c = 1.", "(b NAND c) OR a = 0.",
        "(a NOR c) XNOR b = 1.", "a XOR b XOR c = 0.",
      ]);
      assert.match(questions[34].explanation, /Por qué:.*NOR/);
      assert.match(questions[35].explanation, /8192.*65.536/);
      assert.match(questions[81].explanation, /Nota de revisión:.*no determina un valor único/);
    }
  }
});

test("los ejercicios conservan el código con sus líneas y la tabla de verdad necesaria para responder", () => {
  const fifth = academy.parseAcademySimulation(extract(5), { slug: "simulacro-5", code: "SIMULACRO" });
  const sixth = academy.parseAcademySimulation(extract(6), { slug: "simulacro-6", code: "SIMULACRO" });
  for (const number of [63, 84, 85]) assert.ok(fifth.questions[number - 1].code?.includes("\n"));
  for (const number of [12, 77, 79, 86, 99, 100]) assert.ok(sixth.questions[number - 1].code?.includes("\n"));
  assert.match(fifth.questions[62].prompt, /Queremos ejecutar dicho procedimiento/);
  assert.doesNotMatch(fifth.questions[62].prompt, /CREATE PROCEDURE/);
  assert.match(sixth.questions[98].code, /A\s+B\s+Salida\n\s*0\s+0\s+1/);
  assert.equal(sixth.questions[85].options[3].label, "One\nTwo\nThree\nFour");
  assert.equal(sixth.questions[85].correctOption, "d");
});

test("la sincronización selectiva publica los simulacros y los bis sin importar la hoja auxiliar ni modificar otros catálogos", () => {
  const root = new URL("../../", import.meta.url);
  const otherPaths = ["temarios.json", "official-materials.json", "official-tests.json"].map((name) => new URL(`src/data/generated/${name}`, root));
  const contents = (url) => existsSync(url) ? readFileSync(url, "utf8") : null;
  const before = otherPaths.map(contents);
  const result = spawnSync(process.execPath, [fileURLToPath(new URL("scripts/sync-temario.mjs", root)), "--simulations-only"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(otherPaths.map(contents), before);
  const catalog = JSON.parse(contents(new URL("src/data/generated/simulacros.json", root)));
  const tests = JSON.parse(contents(new URL("src/data/generated/interactive-simulacros.json", root)));
  assert.equal(catalog.length, 17);
  assert.equal(new Set(catalog.map((entry) => entry.slug)).size, 17);
  assert.equal(tests.length, 19);
  assert.equal(tests.filter(({ slug, questions }) => slug.startsWith("simulacro-12-bis-supuesto-") && questions.length === 20).length, 2);
  for (const n of [8, 9, 10, 11, 12]) {
    assert.ok(tests.some(({ slug, questions }) => slug === `simulacro-${n}` && questions.length === 100));
    assert.ok(tests.some(({ slug, questions }) => slug === `simulacro-${n}-bis` && questions.length === (n === 12 ? 80 : 100)));
  }
  assert.ok(!catalog.some((entry) => /Hoja_respuestas/i.test(entry.sourceFilename)));
  for (const number of [5, 6, 7]) {
    const entry = catalog.find((item) => item.slug === `simulacro-${number}`);
    assert.ok(entry);
    const digest = (file) => createHash("sha256").update(readFileSync(file)).digest("hex");
    assert.equal(digest(new URL(`public${entry.assetPath}`, root)), digest(sourceFiles[number]));
    assert.equal(tests.find((item) => item.slug === entry.slug).questions.map((q) => q.correctOption).join(""), expectedKeys[number]);
  }
});

test("la pregunta 12 del sexto simulacro recupera el exponente impreso sin cambiar su letra", () => {
  const question = academy.parseAcademySimulation(extract(6), { slug: "simulacro-6", code: "SIMULACRO" }).questions[11];
  assert.equal(question.options[1].label, "O(n²)");
  assert.equal(question.correctOption, "b");
});

test("la cabecera A de la tabla de verdad no se interpreta como el comienzo de la opción a", () => {
  const question = academy.parseAcademySimulation(extract(6), { slug: "simulacro-6", code: "SIMULACRO" }).questions[98];
  assert.deepEqual(question.options.map((option) => option.label), ["NOR.", "AND.", "XOR.", "XNOR."]);
  assert.equal(question.correctOption, "d");
});
