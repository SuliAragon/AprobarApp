import assert from "node:assert/strict";
import test from "node:test";
import { buildTopicTests } from "./question-bank.ts";
import { buildExtendedPracticePresets } from "./practice-test-presets.mjs";
import { practiceQuestionExtensionsByCode } from "./practice-question-extensions.mjs";
import * as overrides from "./topic-overrides.ts";

test("B3T10 ofrece 60 preguntas propias con explicación y diez tests de 50", () => {
  const bank = practiceQuestionExtensionsByCode.B3T10;
  assert.equal(bank?.length, 60);
  const { testPresets } = overrides.topicOverrides.B3T10;
  assert.equal(testPresets.length, 5);
  const tests = buildTopicTests("B3T10", bank, buildExtendedPracticePresets(testPresets));
  assert.equal(tests.length, 10);
  assert.equal(new Set(bank.map(({ id }) => id)).size, 60);
  assert.equal(new Set(bank.map(({ prompt }) => prompt)).size, 60);
  for (const { focusSections: [section] } of testPresets) {
    assert.equal(bank.filter((question) => question.section === section).length, 12, section);
  }
  for (const question of bank) {
    assert.equal(new Set(question.options.map(({ label }) => label)).size, 4, question.id);
    assert.ok(question.options.some(({ id }) => id === question.correctOption), question.id);
    assert.match(question.explanation, /Referencia del temario: B3T10/);
  }
  assert.ok(tests.every(({ questions }) => new Set(questions.map(({ id }) => id)).size === 50));
});
