import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseOfficialTestText } from "./official-tests-parser.mjs";

const sourceFile = new URL("../../../Temario/Bloque 3/Tema 10/B3T10Test Metodologias pruebas colaboracion.pdf", import.meta.url);
const expectedKey = [
  "C A B D A B A A D C A A B C D B B D A C A A C B B A C B D C A B A",
  "D C B C D B A A B C D C B A D C D A B D B A D C D A B C B C B A B",
].join(" ").toLowerCase().split(" ");
const meta = { code: "B3T10", slug: "b3t10-test-oficial-metodologias-pruebas-colaboracion" };

test("B3T10 conserva las 66 respuestas y el orden del PDF con explicaciones específicas", () => {
  const source = execFileSync("pdftotext", ["-layout", fileURLToPath(sourceFile), "-"], { encoding: "utf8" });
  const { questions } = parseOfficialTestText(source, meta);
  assert.equal(questions.length, 66);
  const notes = [];
  for (const [index, question] of questions.entries()) {
    assert.equal(question.id, meta.slug + "-" + (index + 1));
    assert.equal(question.correctOption, expectedKey[index]);
    assert.deepEqual(question.options.map(({ id }) => id), ["a", "b", "c", "d"]);
    assert.ok(question.options.every(({ label }) => label && !/B3T10 test|PABLO ARELLANO/.test(label)), question.id);
    const note = question.explanation.split("\n")[1] ?? "";
    assert.match(note, /^(Por qué|Nota de revisión): .{30,}/, question.id);
    notes.push(note);
  }
  assert.equal(new Set(notes).size, 66);
  assert.equal(questions[17].options[3].label, "Pruebas de recuperación.");
  assert.match(questions[31].explanation, /opción B:.*\nNota de revisión:.*unitarias/);
  assert.match(questions[52].explanation, /opción D:.*\nNota de revisión:.*modalidades/);
  assert.deepEqual(parseOfficialTestText(source.split(/^SOLUCIONES\s*$/m)[0], meta).questions, []);
});
