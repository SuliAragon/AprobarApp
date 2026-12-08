import assert from "node:assert/strict";
import test from "node:test";
import { blockOneDigitalOverrides, blockOneDigitalPractice } from "./b1t8-b1t10-practice.mjs";
import { buildExtendedPracticePresets } from "./practice-test-presets.mjs";

test("los tres temas traen cinco apartados de práctica y referencias a los PDFs", () => {
  for (const code of ["B1T8", "B1T9", "B1T10"]) {
    const bank = blockOneDigitalPractice[code];
    const presets = blockOneDigitalOverrides[code].testPresets;
    assert.equal(bank.length, 15, code);
    assert.equal(new Set(bank.map(({ id }) => id)).size, bank.length, code);
    assert.equal(buildExtendedPracticePresets(presets).length, 10, code);
    for (const preset of presets) {
      assert.deepEqual(preset.poolSections, preset.focusSections);
      assert.equal(bank.filter(({ section }) => preset.poolSections.includes(section)).length, 3);
    }
    for (const question of bank) {
      const source = code === "B1T10" ? `${code} · Parte [12]` : code;
      assert.match(question.explanation, new RegExp(`Referencia del temario: ${source} · página \\d+\\.$`));
      assert.equal(new Set(question.options.map(({ label }) => label)).size, 4, question.id);
      assert.ok(question.options.some(({ id }) => id === question.correctOption), question.id);
    }
  }
});
