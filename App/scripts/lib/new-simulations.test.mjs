import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as parser from "./academy-simulation.mjs";

test("los simulacros 8–12 y los bis conservan la plantilla de la parte general", () => {
  for (const n of [8, 9, 10, 11, 12]) {
    for (const bis of ["", " bis"]) {
      const slug = `simulacro-${n}${bis.replace(" ", "-")}`;
      const source = fileURLToPath(new URL(`../../../Temario/Simulacros/Simulacro ${n}${bis}.pdf`, import.meta.url));
      const pdf = execFileSync("pdftotext", ["-layout", source, "-"], { encoding: "utf8" });
      const key = parser.extractSimulationAnswerKey(pdf);
      const { questions } = parser.parseAcademySimulation(pdf, { code: "SIMULACRO", slug });
      const splitExam = slug === "simulacro-12-bis";
      assert.equal(questions.length, splitExam ? 80 : 100, slug);
      assert.equal(key.size, questions.length, slug);
      assert.deepEqual(questions.map((q) => q.correctOption), questions.map((_, i) => key.get(i + 1)), slug);
      for (const q of questions) {
        assert.ok(q.options.length === 4 && q.options.every((o) => o.label), q.id);
        assert.doesNotMatch(JSON.stringify(q.options), /PABLO ARELLANO|SIMULACRO \d+(?: BIS)?\s+TAI/);
      }
      if (splitExam) {
        assert.equal(questions[0].correctOption, "d");
        assert.equal(questions[79].correctOption, "b");
        assert.match(questions[79].prompt, /Amazon S3/);
        assert.match(questions[50].options[3].label, /versión 1\.0\.$/);
        assert.deepEqual(questions[32].options.map(({ label }) => label), ["O(log n).", "O(eⁿ).", "O(n²).", "O(n³)."]);
      }
      if (slug === "simulacro-9") {
        assert.equal(questions[65].correctOption, "b");
        assert.match(questions[65].options[0].label, /<b><i>Hola mundo<\/b><\/i>/);
        assert.match(questions[65].options[1].label, /<b><i>Hola mundo<\/i><\/b>/);
      }
    }
  }
});

test("los dos supuestos del 12 bis mantienen claves, numeración y material de apoyo independientes", () => {
  const file = fileURLToPath(new URL("../../../Temario/Simulacros/Simulacro 12 bis.pdf", import.meta.url));
  const pdf = execFileSync("pdftotext", ["-layout", file, "-"], { encoding: "utf8" });
  const [first, second] = parser.parseSimulationPracticalParts(pdf, { code: "SIMULACRO", slug: "simulacro-12-bis", title: "Simulacro 12 bis" });
  assert.equal(first.questions.map((q) => q.correctOption).join(""), "A A D D A A D C D B A C D D D B C B B C".replaceAll(" ", "").toLowerCase());
  assert.equal(second.questions.map((q) => q.correctOption).join(""), "B D C C A D D A C A C B B C C D A A C C".replaceAll(" ", "").toLowerCase());
  assert.equal(first.questions[0].id, "simulacro-12-bis-supuesto-i-1");
  assert.match(first.questions[0].code, /a2\s+–\s+b1/);
  assert.match(first.questions[17].code, /CONVOCATORIA/);
  assert.doesNotMatch(first.questions[16].options.at(-1).label, /Dado el esquema/);
  assert.equal(second.questions[19].id, "simulacro-12-bis-supuesto-ii-20");
});
