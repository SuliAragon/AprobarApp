import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseOfficialTestText } from "./official-tests-parser.mjs";

const sourceFile = new URL("../../../Temario/Bloque 3/Tema 10/B3T10Test Metodologias pruebas colaboracion.pdf", import.meta.url);
const temarioFile = new URL("../../../Temario/Bloque 3/Tema 10/B3T10 Metodologias pruebas colaboracion.pdf", import.meta.url);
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

test("cada explicación señala páginas impresas del temario y separa los casos dudosos", () => {
  const extract = (file) => execFileSync("pdftotext", ["-layout", fileURLToPath(file), "-"], { encoding: "utf8" });
  const temario = extract(temarioFile).split("\f");
  const { questions } = parseOfficialTestText(extract(sourceFile), meta);
  for (const question of questions) {
    const ref = question.explanation.match(/\nTemario B3T10 · páginas? (\d+(?:(?:, | y )\d+)*)\.$/);
    assert.ok(ref, question.id);
    for (const [, page] of ref[1].matchAll(/(\d+)/g)) {
      assert.match(temario[Number(page) - 1] ?? "", new RegExp(`Página ${page}\\b`), question.id);
    }
  }
  assert.match(questions[14].explanation, /caja negra.*\nTemario B3T10 · página 32\./);
  assert.match(questions[29].explanation, /bucle.*\nTemario B3T10 · página 31\./);
  assert.match(questions[31].explanation, /Nota de revisión:.*\nTemario B3T10 · página 30\./);
  assert.match(questions[52].explanation, /Nota de revisión:.*\nTemario B3T10 · página 54\./);
  assert.match(questions[56].explanation, /diagrama.*\nTemario B3T10 · páginas 59 y 60\./);
  assert.match(questions[63].explanation, /Retrospective.*\nTemario B3T10 · página 23\./);
});
