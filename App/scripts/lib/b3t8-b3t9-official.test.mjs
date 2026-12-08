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
    assert.doesNotMatch(official.questions[0].explanation, /Temario/);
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

test("B3T9 explica cada respuesta y cita páginas numeradas del temario", () => {
  const extract = (name) => execFileSync("pdftotext", [
    "-layout", fileURLToPath(new URL(`../../../Temario/Bloque 3/Tema 9/${name}`, import.meta.url)), "-",
  ], { encoding: "utf8" });
  const pages = extract("B3T9 Accesibilidad.pdf").split("\f");
  const { questions } = importer.parseOfficialTestText(extract("B3T9Test Accesibilidad.pdf"), {
    code: "B3T9", slug: "b3t9-test-oficial-accesibilidad",
  });
  assert.equal(questions.length, 60);
  const notes = new Set();
  for (const question of questions) {
    const [note, reference] = question.explanation.split("\n").slice(-2);
    assert.match(note ?? "", /^(Por qué|Nota de revisión): .{30,}/, question.id);
    notes.add(note);
    assert.match(reference ?? "", /^Temario B3T9 · páginas? \d+(?:(?:, | y )\d+)*\.$/, question.id);
    for (const [, number] of reference.matchAll(/ (\d+)/g)) {
      assert.match(pages[Number(number) - 1], new RegExp(`Página ${number}\\b`), question.id);
    }
  }
  assert.equal(notes.size, 60);
  assert.match(questions[14].explanation, /opción B:.*\nNota de revisión:.*Sidar/);
  assert.match(questions[42].explanation, /opción D:.*\nNota de revisión:.*12\.3.*\nTemario B3T9 · página 38/);
  assert.match(questions[56].explanation, /poco distintivo.*\nTemario B3T9 · página 62/);
});

test("B3T8 identifica el PDF de cada explicación y mantiene las respuestas discrepantes", () => {
  const extract = (name) => execFileSync("pdftotext", [
    "-layout", fileURLToPath(new URL(`../../../Temario/Bloque 3/Tema 8 /${name}`, import.meta.url)), "-",
  ], { encoding: "utf8" });
  const { questions } = importer.parseOfficialTestText(extract("B3T8Test Aplicaciones web.pdf"), {
    code: "B3T8", slug: "b3t8-test-oficial-aplicaciones-web",
  });
  assert.equal(questions.length, 99);
  const docs = new Map();
  for (const question of questions) {
    const [note, reference] = question.explanation.split("\n").slice(-2);
    assert.match(note ?? "", /^(Por qué|Nota de revisión): .{30,}/, question.id);
    const match = reference?.match(/^Temario B3T8 · (HTML|CSS|PHP|Python|JavaScript|Ruby|Aplicaciones web) · páginas? (\d+(?:(?:, | y )\d+)*)\.$/);
    assert.ok(match, question.id);
    const [, name, numbers] = match;
    if (!docs.has(name)) docs.set(name, extract(`B3T8 ${name}.pdf`).split("\f"));
    for (const [page] of numbers.matchAll(/\d+/g)) {
      assert.match(docs.get(name)[Number(page) - 1], new RegExp(`Página ${page}\\b`), question.id);
    }
  }
  assert.equal(docs.size, 7);
  assert.match(questions[67].explanation, /opción A:.*\nNota de revisión:.*\['c', 'o', 'n'\].*\nTemario B3T8 · Python · páginas 8 y 9\./);
  assert.match(questions[86].explanation, /opción C:.*\nNota de revisión:.*\.apk/);
});
