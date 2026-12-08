import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as official from "./official-question-identity.mjs";
const { prepareOfficialQuestions } = official;

test("los identificadores repetidos no impiden iniciar oficiales ni cambian textos, opciones o plantillas", () => {
  const tests = JSON.parse(fs.readFileSync(new URL("../data/generated/official-tests.json", import.meta.url)));
  for (const source of tests) {
    const before = structuredClone(source.questions);
    const questions = prepareOfficialQuestions(source.questions, source.code);
    assert.equal(new Set(questions.map((q) => q.id)).size, questions.length);
    assert.deepEqual(source.questions, before);
    questions.forEach((q, index) => {
      const { id, topicCode, ...content } = q;
      const { id: originalId, ...original } = source.questions[index];
      assert.equal(topicCode, source.code);
      assert.deepEqual(content, original);
    });
  }
});

test("una explicación corregida se muestra al recuperar un intento sin cambiar su plantilla", () => {
  const saved = [{
    id: "b3t10-30",
    prompt: "¿Qué comprueba la técnica de condiciones límite?",
    options: [{ id: "a", label: "Interfaz" }, { id: "b", label: "Bucle" }],
    correctOption: "b",
    explanation: "Explicación anterior",
  }];
  const explanation = "Se comprueba el bucle.\nTemario B3T10 · página 31.";
  const current = [{ ...saved[0], explanation }];
  assert.deepEqual(official.questionsForOfficialReview(saved, current), [{ ...saved[0], explanation }]);
  assert.equal(saved[0].explanation, "Explicación anterior");
  assert.equal(official.questionsForOfficialReview(saved, [{ ...current[0], correctOption: "a" }]), null);
  assert.equal(official.questionsForOfficialReview(saved, [{ ...current[0], options: [...current[0].options].reverse() }]), null);
});
