import assert from "node:assert/strict";
import test from "node:test";
import { b3t8PracticeGroups, b3t9PracticePresets } from "./b3t8-config.mjs";
import { practiceQuestionExtensionsByCode } from "./practice-question-extensions.mjs";
import { buildExtendedPracticePresets, buildGroupedPracticePresets } from "./practice-test-presets.mjs";
import { buildTopicTests } from "./question-bank.ts";

test("B3T8 tiene 70 tests completos y cada apartado usa solo su propio banco", () => {
  const { B3T8: bank } = practiceQuestionExtensionsByCode;
  assert.equal(bank?.length, 420);
  const tests = buildTopicTests("B3T8", bank, buildGroupedPracticePresets(b3t8PracticeGroups));
  assert.equal(tests.length, 70);
  for (const group of b3t8PracticeGroups) {
    const groupTests = tests.filter((quiz) => quiz.slug.startsWith(group.slug + "-"));
    assert.equal(groupTests.length, 10, group.slug);
    for (const { focusSections: [section] } of group.testPresets) {
      assert.equal(bank.filter((question) => question.section === section).length, 12, section);
    }
    assert.ok(new Set(groupTests.map((quiz) => quiz.questions.map(({ id }) => id).sort().join(","))).size >= 5);
    for (const quiz of groupTests) {
      assert.equal(quiz.questions.length, 50, quiz.slug);
      assert.equal(new Set(quiz.questions.map(({ id }) => id)).size, 50, quiz.slug);
      assert.ok(quiz.questions.every((question) => question.section.startsWith(group.slug + "-")), quiz.slug);
    }
    if (group.slug !== "web") {
      assert.ok(bank.filter((q) => q.section.startsWith(group.slug + "-") && q.code).length >= 12, group.slug);
    }
  }
});

test("B3T9 tiene diez tests completos de accesibilidad y seguridad", () => {
  const { B3T9: bank } = practiceQuestionExtensionsByCode;
  assert.equal(bank?.length, 60);
  const tests = buildTopicTests("B3T9", bank, buildExtendedPracticePresets(b3t9PracticePresets));
  assert.equal(tests.length, 10);
  for (const { focusSections: [section] } of b3t9PracticePresets) {
    assert.equal(bank.filter((question) => question.section === section).length, 12, section);
  }
  assert.ok(tests.every((quiz) => quiz.questions.length === 50));
});

test("los bancos propios de B3T8 y B3T9 tienen preguntas únicas y soluciones referenciadas", () => {
  for (const code of ["B3T8", "B3T9"]) {
    const bank = practiceQuestionExtensionsByCode[code];
    assert.equal(new Set(bank?.map(({ id }) => id)).size, bank?.length);
    assert.equal(new Set(bank.map(({ prompt, code }) => prompt + "\n" + (code ?? ""))).size, bank.length);
    for (const question of bank) {
      assert.equal(new Set(question.options.map(({ label }) => label)).size, 4, question.id);
      assert.ok(question.options.some(({ id }) => id === question.correctOption), question.id);
      assert.match(question.explanation, new RegExp("Referencia del temario: " + code));
    }
  }
});
