import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseOfficialTestText } from "./official-tests-parser.mjs";

test("B3T7 conserva las 63 respuestas de la plantilla oficial sin reinterpretarlas", () => {
  const pdf = new URL("../../../Temario/Bloque%203/Tema%207/B3T7Test_Arquitectura_logica_y_WS.pdf", import.meta.url);
  const result = spawnSync("pdftotext", ["-layout", fileURLToPath(pdf), "-"], { encoding: "utf8" });
  assert.equal(result.status, 0, result.stderr);
  const temario = new URL("B3T7_Arquitectura_logica_y_WS.pdf", pdf);
  const extracted = spawnSync("pdftotext", ["-layout", fileURLToPath(temario), "-"], { encoding: "utf8" });
  assert.equal(extracted.status, 0, extracted.stderr);
  const pages = extracted.stdout.split("\f");
  const parsed = parseOfficialTestText(result.stdout, { code: "B3T7", slug: "b3t7-test-oficial-arquitectura-logica-y-ws" });
  const originalAnswers = [
    "c", "c", "c", "d", "b", "d", "a", "c", "a", "a",
    "c", "c", "b", "d", "a", "b", "d", "b", "b", "d",
    "b", "a", "d", "a", "d", "c", "d", "a", "d", "d",
    "c", "b", "b", "d", "a", "b", "b", "a", "c", "c",
    "d", "b", "d", "b", "d", "a", "d", "c", "c", "a",
    "b", "a", "c", "a", "b", "c", "b", "b", "d", "a",
    "b", "b", "a",
  ];
  assert.equal(parsed.questions.length, 63);
  assert.deepEqual(parsed.questions.map((q) => q.correctOption), originalAnswers);
  for (const question of parsed.questions) {
    assert.equal(question.options.length, 4);
    const [note, reference] = question.explanation.split("\n").slice(-2);
    assert.match(note ?? "", /^(Por qué|Nota de revisión): .{30,}/, question.id);
    assert.match(reference ?? "", /^Temario B3T7 · páginas? \d+(?:(?:, | y )\d+)*\.$/, question.id);
    for (const [page] of reference.matchAll(/\b\d+\b/g)) {
      assert.match(pages[Number(page) - 1], new RegExp(`Página ${page}\\b`), question.id);
    }
    assert.doesNotMatch(question.explanation, /definición o regla que plantea|La pista decisiva/);
    assert.doesNotMatch(question.explanation, /se corrige|plantilla.*incorrecta|interpretando la pregunta/i);
    assert.doesNotMatch(question.prompt + question.options.map((o) => o.label).join(" "), /ARQUITECTURAS Y SERVICIOS WEB|PABLO ARELLANO|Página \d/);
  }
  assert.ok(new Set(parsed.questions.map((q) => q.explanation.split("La respuesta correcta es")[0])).size >= 60);
  assert.match(parsed.questions[6].explanation, /IETF/);
  assert.match(parsed.questions[22].explanation, /ambig/i);
  assert.match(parsed.questions[33].explanation, /W3C/);
  assert.match(parsed.questions[35].explanation, /ambig/i);
  assert.match(parsed.questions[36].explanation, /opción B:.*\nNota de revisión:.*\nTemario B3T7 · páginas 38 y 39\./);
  assert.match(parsed.questions[37].explanation, /opción A:.*\nNota de revisión:/);
  assert.match(parsed.questions[39].explanation, /formato.*(token|claims)/i);
});
