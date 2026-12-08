import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const generated = (file) => JSON.parse(readFileSync(new URL(`../../src/data/generated/${file}.json`, import.meta.url), "utf8"));
const root = fileURLToPath(new URL("../../../Temario/Bloque 1/", import.meta.url));

test("B1T8 a B1T10 conservan todos sus PDFs y las cinco plantillas sin rutas duplicadas", () => {
  const topics = generated("temarios");
  const materials = generated("official-materials");
  const tests = generated("official-tests");
  const studyPdfs = new Map([
    ["B1T8", "Tema 8/B1T8 Sociedad informacion.pdf"],
    ["B1T9", "Tema 9/B1T9 Proteccion de datos.pdf"],
    ["B1T10 · Parte 1", "Tema 10/B1T10 Admon electronica normativa parte1.pdf"],
    ["B1T10 · Parte 2", "Tema 10/B1T10 Admon electronica normativa parte2.pdf"],
  ].map(([label, file]) => [label, execFileSync("pdftotext", ["-layout", join(root, file), "-"], { encoding: "utf8" }).split("\f")]));

  for (const [number, counts] of [[8, [65]], [9, [25, 60]], [10, [70, 90]]]) {
    const code = `B1T${number}`;
    const folder = `Tema ${number}`;
    const docs = readdirSync(join(root, folder)).filter((name) => name.endsWith(".pdf"));
    const primary = topics.find((topic) => topic.code === code);
    assert.ok(primary, code);
    assert.doesNotMatch(primary.sourceFilename, /test|subrayado/i);
    if (number === 10) assert.match(primary.sourceFilename, /parte1/);
    const resources = materials.filter((entry) => entry.code === code);
    const downloads = [{ ...primary, assetPath: primary.pdfPath }, ...resources];
    assert.ok(downloads.every(({ assetPath }) => assetPath?.endsWith(".pdf")));
    assert.equal(new Set(downloads.map((entry) => entry.assetPath)).size, docs.length);
    assert.deepEqual(downloads.map((entry) => entry.sourceFilename.split("/").at(-1)).sort(), docs.sort());
    const parsed = tests.filter((entry) => entry.code === code);
    assert.deepEqual(parsed.map((entry) => entry.questions.length).sort((a, b) => a - b), counts);
    for (const entry of parsed) {
      const source = execFileSync("pdftotext", ["-layout", join(root, folder, entry.sourceFilename.split("/").at(-1)), "-"], { encoding: "utf8" });
      const [, answers] = source.split(/^SOLUCIONES\s*$/m);
      const key = new Map([...answers.matchAll(/(\d+)\.\s+([A-D])\b/g)].map(([, n, a]) => [+n, a.toLowerCase()]));
      assert.equal(entry.questions.length, key.size);
      for (const [index, question] of entry.questions.entries()) {
        assert.equal(question.id, `${entry.slug}-${index + 1}`);
        assert.equal(question.correctOption, key.get(index + 1), question.id);
        assert.deepEqual(question.options.map(({ id }) => id), ["a", "b", "c", "d"], question.id);
        assert.ok(question.options.every(({ label }) => label.length), question.id);
        assert.doesNotMatch([question.prompt, ...question.options.map(({ label }) => label)].join(" "), /PABLO ARELLANO|www\.theglobeformacion\.com|\bTAI$/, question.id);
        const reference = question.explanation.split("\n").at(-1)?.match(/^Temario (.+) · páginas? ([\d, y]+)\.$/);
        assert.ok(reference, question.id);
        const pages = studyPdfs.get(reference[1]);
        assert.ok(pages, question.id);
        for (const [page] of reference[2].matchAll(/\d+/g)) {
          assert.match(pages[Number(page) - 1] ?? "", new RegExp(`Página ${page}\\b`), question.id);
        }
      }
    }
  }
});

test("Sociedad de la información explica el contenido y diferencia las discrepancias de plantilla", () => {
  const { questions } = generated("official-tests").find(({ code }) => code === "B1T8");
  for (const { id, explanation } of questions) {
    assert.match(explanation, /\n(?:Por qué|Nota de revisión): .+\nTemario B1T8 · páginas? \d+/, id);
  }
  assert.match(questions[17].explanation, /opción D:.*\nNota de revisión:.*dos años/);
  assert.match(questions[47].explanation, /24 meses.*\nTemario B1T8 · página 32/);
});

test("Protección de datos distingue la regla europea y la española sobre consentimiento", () => {
  const [first, second] = generated("official-tests").filter(({ code }) => code === "B1T9")
    .sort((a, b) => a.slug.localeCompare(b.slug));
  assert.match(first.questions[7].explanation, /16 años.*\nTemario B1T9 · página 11/);
  assert.match(second.questions[2].explanation, /catorce.*\nTemario B1T9 · página 45/);
  for (const { id, explanation } of [...first.questions, ...second.questions]) {
    assert.match(explanation, /\n(?:Por qué|Nota de revisión): .+\nTemario B1T9 · páginas? \d+/, id);
  }
});

test("Administración electrónica identifica el PDF y la página de cada explicación", () => {
  const [first, second] = generated("official-tests").filter(({ code }) => code === "B1T10")
    .sort((a, b) => a.slug.localeCompare(b.slug));
  assert.match(first.questions[0].explanation, /acceso.*\nTemario B1T10 · Parte 1 · página 46/);
  assert.match(second.questions[65].explanation, /En abandono.*\nTemario B1T10 · Parte 2 · página 6/);
  for (const { id, explanation } of [...first.questions, ...second.questions]) {
    assert.match(explanation, /\n(?:Por qué|Nota de revisión): .+\nTemario B1T(?:10 · Parte [12]|8) · páginas? \d+/, id);
  }
});
