import assert from "node:assert/strict";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { buildTopicTests } from "./question-bank.ts";

test("cada tema del bloque 4 tiene ejercicios distintos con una solución y página comprobables", async () => {
  const { blockFourPractice, blockFourOverrides } = await import("./bloque-4-practice.mjs");
  const manifest = JSON.parse(readFileSync(new URL("./generated/temarios.json", import.meta.url), "utf8"));
  for (let i = 1; i <= 10; i += 1) {
    const code = `B4T${i}`;
    const topic = manifest.find((t) => t.code === code);
    const source = fileURLToPath(new URL(`../../../Temario/${topic.sourceFilename}`, import.meta.url));
    const pages = execFileSync("pdftotext", ["-layout", source, "-"], { encoding: "utf8" }).split("\f");
    const bank = blockFourPractice[code];
    assert.ok(bank.length >= 5, code);
    const [quiz] = buildTopicTests(code, bank, blockFourOverrides[code].testPresets);
    assert.equal(quiz.questions.length, bank.length);
    assert.equal(new Set(quiz.questions.map((q) => q.prompt)).size, bank.length);
    for (const q of quiz.questions) {
      assert.equal(new Set(q.options.map((o) => o.label)).size, 4, q.id);
      assert.ok(q.options.some((o) => o.id === q.correctOption), q.id);
      const citation = q.explanation.match(/Referencia del temario: B4T\d+ · página (\d+)\./);
      assert.ok(citation, q.id);
      assert.match(pages[Number(citation[1]) - 1], new RegExp(`Página ${citation[1]}\\b`), q.id);
    }
  }
});
