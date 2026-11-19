import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as importer from "./official-tests-parser.mjs";

const sources = {
  B3T8: ["Tema 8 /B3T8Test Aplicaciones web.pdf", [
    "A B D B C D B C D D C D A B D A B D C A D C D C B D B A C B D B D",
    "A C A B A C B A C B A C D C A C D A B A C B C B D D A D C C B A B",
    "D A C A A A B C D B D D B B B C D B C C C B C A B A D B A D D D A",
  ]],
  B3T9: ["Tema 9/B3T9Test Accesibilidad.pdf", [
    "D C A A C B B C A A C D D A B B A C C A A D B B C A C A D B",
    "D C B D D C C A C A C C D A B A D C D A A C A B B D A A B B",
  ]],
};

test("B3T8 y B3T9 conservan la plantilla y el orden de las alternativas sin cabeceras", () => {
  for (const [code, [path, columns]] of Object.entries(sources)) {
    const answerKey = columns.join(" ").toLowerCase().split(" ");
    const file = fileURLToPath(new URL(`../../../Temario/Bloque 3/${path}`, import.meta.url));
    const fixture = execFileSync("pdftotext", ["-layout", file, "-"], { encoding: "utf8" });
    const official = importer.parseOfficialTestText(fixture, { code, slug: code.toLowerCase() });
    assert.equal(official.questions.length, answerKey.length);
    official.questions.forEach((question, index) => {
      assert.equal(question.id, `${code.toLowerCase()}-${index + 1}`);
      assert.equal(question.correctOption, answerKey[index], question.id);
      assert.deepEqual(question.options.map(({ id }) => id), ["a", "b", "c", "d"]);
      assert.ok(question.options.every(({ label }) => label && !/ (?:APLICACIONES WEB|ACCESIBILIDAD Y SEGURIDAD) TAI/.test(label)), question.id);
      assert.match(question.explanation, new RegExp(`^La plantilla del PDF marca la opción ${question.correctOption.toUpperCase()}:`));
    });
    assert.deepEqual(importer.parseOfficialTestText(fixture.split(/^SOLUCIONES\s*$/m)[0], { code, slug: "sin-clave" }).questions, []);

    if (code === "B3T8") {
      assert.deepEqual(official.questions[6].options.map(({ label }) => label), ["<p>", "<span>", "<div>", "<ul>"]);
      assert.equal(official.questions[53].codeLanguage, "PHP");
      assert.match(official.questions[53].code, /\n {3}\$arg \.= "!!";\n/);
      assert.equal(official.questions[67].code, 'a = list("confidencial")\nprint(a[:-9])');
      assert.equal(official.questions[67].correctOption, "a");
    } else {
      assert.equal(official.questions[3].correctOption, "a");
      assert.equal(official.questions[3].options[2].label, "Comprensible.");
    }
  }
});
