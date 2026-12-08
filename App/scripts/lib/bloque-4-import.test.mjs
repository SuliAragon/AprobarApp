import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseOfficialTestText } from "./official-tests-parser.mjs";
import { buildTemarioCatalog, getTemarioResourceMetadata, isSupportedTemarioFile } from "./temario-catalog.mjs";

test("los diez tests del bloque 4 conservan las letras y citan páginas de sus PDFs", () => {
  const root = fileURLToPath(new URL("../../../Temario/Bloque 4/", import.meta.url));
  const counts = [50, 60, 40, 60, 65, 60, 70, 60, 60, 50];
  const generated = JSON.parse(readFileSync(new URL("../../src/data/generated/official-tests.json", import.meta.url), "utf8"));
  for (const [index, count] of counts.entries()) {
    const code = `B4T${index + 1}`;
    const folder = join(root, `Tema ${index + 1}`);
    const file = readdirSync(folder).find((name) => name.startsWith(`${code}Test `));
    const pdf = execFileSync("pdftotext", ["-layout", join(folder, file), "-"], { encoding: "utf8" });
    const [, solution] = pdf.split(/^SOLUCIONES\s*$/m);
    const key = new Map([...solution.matchAll(/(\d+)\.\s+([A-D])\b/g)].map(([, n, a]) => [+n, a.toLowerCase()]));
    assert.equal(key.size, count, code);
    const stored = generated.find((entry) => entry.code === code);
    const { slug, questions: published, ...meta } = stored;
    const { questions } = parseOfficialTestText(pdf, { slug, ...meta });
    assert.deepEqual(questions, published, code);
    assert.equal(questions.length, count, code);
    const topic = file.replace(`${code}Test `, `${code} `);
    const pages = execFileSync("pdftotext", ["-layout", join(folder, topic), "-"], { encoding: "utf8" }).split("\f");
    const reasons = new Set();
    for (const [i, question] of questions.entries()) {
      assert.equal(question.id, `${slug}-${i + 1}`);
      assert.equal(question.correctOption, key.get(i + 1), question.id);
      assert.deepEqual(question.options.map(({ id }) => id), ["a", "b", "c", "d"], question.id);
      assert.ok(question.options.every(({ label }) => label), question.id);
      assert.doesNotMatch(question.prompt + question.options.at(-1).label, /TAI$|PABLO ARELLANO/, question.id);
      const [reason, reference] = question.explanation.split("\n").slice(-2);
      assert.match(reason ?? "", /^(Por qué|Nota de revisión): .{30,}/, question.id);
      assert.match(reference ?? "", new RegExp(`^Temario ${code} · páginas? \\d+(?:(?:, | y )\\d+)*\\.$`), question.id);
      for (const [page] of reference.matchAll(/\b\d+\b/g)) {
        assert.match(pages[Number(page) - 1], new RegExp(`Página ${page}\\b`), question.id);
      }
      reasons.add(reason);
    }
    assert.equal(reasons.size, count, code);
    if (code === "B4T6") assert.match(questions[31].options[0].label, /300\.000 Kms/);
    if (code === "B4T7") assert.equal(questions[13].options[3].label, "2²² - 2");
    if (code === "B4T2") assert.match(questions[20].explanation, /opción D:.*\nNota de revisión:.*RTO.*RPO/);
  }
});

test("Correo electrónico explica cada clave con una página del temario", () => {
  const folder = fileURLToPath(new URL("../../../Temario/Bloque 4/Tema 3/", import.meta.url));
  const extract = (name) => execFileSync("pdftotext", ["-layout", join(folder, name), "-"], { encoding: "utf8" });
  const pages = extract("B4T3 Administracion correo electronico.pdf").split("\f");
  const { questions } = parseOfficialTestText(extract("B4T3Test Administracion correo electronico.pdf"), {
    code: "B4T3", slug: "b4t3-test-oficial-administracion-correo-electronico",
  });
  const reasons = new Set();
  for (const q of questions) {
    const [reason, reference] = q.explanation.split("\n").slice(-2);
    assert.match(reason ?? "", /^(Por qué|Nota de revisión): .{30,}/, q.id);
    assert.match(reference ?? "", /^Temario B4T3 · páginas? \d+(?:(?:, | y )\d+)*\.$/, q.id);
    for (const [page] of reference.matchAll(/\b\d+\b/g)) {
      assert.match(pages[Number(page) - 1], new RegExp(`Página ${page}\\b`), q.id);
    }
    reasons.add(reason);
  }
  assert.equal(reasons.size, 40);
  assert.match(questions[25].explanation, /EXPUNGE.*\\Deleted/);
  assert.match(questions[38].explanation, /opción C:.*\nNota de revisión:.*include/);
});

test("los ejercicios numerados y sus soluciones no comparten la ruta de descarga", () => {
  const source = fileURLToPath(new URL("../../../Temario/", import.meta.url));
  const files = readdirSync(join(source, "Bloque 4", "Tema 7")).map((f) => join("Bloque 4", "Tema 7", f));
  const [topic] = buildTemarioCatalog(files);
  const exercises = topic.relatedPdfFiles.filter((f) => /Ejercicios/.test(f));
  const slugs = exercises.map((f) => getTemarioResourceMetadata("B4T7", f)?.slug);
  assert.equal(slugs.length, 6);
  assert.equal(new Set(slugs).size, 6);
  assert.ok(slugs.includes("b4t7-ejercicios-1-soluciones"));
  assert.ok(isSupportedTemarioFile("Bloque 4/Tema 1/B4T1_Administracion_SO_Esquema_3_paginas.pdf"));
});
