import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseOfficialTestText } from "./official-tests-parser.mjs";

test("B2T3 restaura el texto del PDF y explica las 50 respuestas con páginas sin cambiar la plantilla", () => {
  const extract = (name) => execFileSync("pdftotext", [
    "-layout", fileURLToPath(new URL(`../../../Temario/Bloque 2/Tema 3/${name}`, import.meta.url)), "-",
  ], { encoding: "utf8" });
  const temario = extract("B2T3_Estructuras_de_datos 1.pdf").split("\f");
  const { questions } = parseOfficialTestText(extract("B2T3Test_Estructuras_de_datos 1.pdf"), {
    code: "B2T3", slug: "b2t3-test-oficial-estructuras-de-datos",
  });
  const expectedKey = [
    "B D A A B D A A C C C D C C C A D D D B D A B B C",
    "A A C A B B A C C B C A D A D B D D D A B B B A D",
  ].join(" ").replaceAll(" ", "").toLowerCase();
  assert.equal(questions.length, 50);
  assert.match(questions[42].prompt, /G=\(V, A\).*grafo regular de grado 3/);
  assert.equal(questions[42].options[0].label, "V={1,2,3} y A={{1,2},{2,3}}.");
  assert.deepEqual(questions[26].options.map(({ label }) => label), ["2ⁱ⁻¹", "2ⁱ", "2i -1", "2ⁱ- 1"]);
  assert.equal(questions.map(({ correctOption }) => correctOption).join(""), expectedKey);
  const notes = new Set();
  for (const question of questions) {
    assert.doesNotMatch(question.prompt + question.options.map(({ label }) => label).join(" "), /ESTRUCTURAS DE DATOS TAI|PABLO ARELLANO/);
    const [note, reference] = question.explanation.split("\n").slice(-2);
    assert.match(note ?? "", /^(Por qué|Nota de revisión): .{30,}/, question.id);
    notes.add(note);
    assert.match(reference ?? "", /^Temario B2T3 · páginas? \d+(?:(?:, | y )\d+)*\.$/, question.id);
    for (const [page] of reference.matchAll(/\b\d+\b/g)) {
      assert.match(temario[Number(page) - 1], new RegExp(`Página ${page}\\b`), question.id);
    }
  }
  assert.equal(notes.size, 50);
  assert.match(questions[19].explanation, /cuarta pasada.*\[1, 2, 3, 10, 15, 18\]/);
  assert.match(questions[44].explanation, /opción A:.*\nNota de revisión:.*intermedios/);
});
