import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("el Simulacro 4 cubre los doce temas disponibles", () => {
  const source = readFileSync(new URL("./simulations.ts", import.meta.url), "utf8");
  const simulationMatch = source.match(/"simulacro-4": \{([\s\S]*?)\n  \},/);

  assert.ok(simulationMatch, "Falta la ficha del Simulacro 4");
  assert.match(simulationMatch[1], /Simulacro 4 · Repaso de los doce primeros temas/);
  assert.match(simulationMatch[1], /coveredTopicCodes: \[[\s\S]*?"B1T1"[\s\S]*?"B3T4"/);
});

test("las fichas de los simulacros 5 a 7 recogen exactamente los temas de sus portadas", () => {
  const source = readFileSync(new URL("./simulations.ts", import.meta.url), "utf8");
  const fifth = ["B1T1", "B1T2", "B1T3", "B1T4", "B1T5", "B2T1", "B2T2", "B2T3", "B2T4", "B2T5", "B3T1", "B3T2", "B3T3", "B3T4", "B3T5"];
  const sixth = ["B1T1", "B1T2", "B1T3", "B1T4", "B1T5", "B1T6", "B2T1", "B2T2", "B2T3", "B2T4", "B2T5", "B3T1", "B3T2", "B3T3", "B3T4", "B3T5", "B3T6", "B3T7"];
  const seventh = ["B1T1", "B1T2", "B1T3", "B1T4", "B1T5", "B1T6", "B1T7", "B2T1", "B2T2", "B2T3", "B2T4", "B2T5", "B3T1", "B3T2", "B3T3", "B3T4", "B3T5", "B3T6", "B3T7", "B3T8", "B3T9"];
  for (const [number, expected] of [[5, fifth], [6, sixth], [7, seventh]]) {
    const match = source.match(new RegExp('"simulacro-' + number + '": \\{([\\s\\S]*?)\\n  \\},'));
    assert.ok(match, `Falta la ficha del Simulacro ${number}`);
    const codes = JSON.parse(match[1].match(/coveredTopicCodes:\s*(\[[\s\S]*?\])/)[1]);
    assert.deepEqual(codes, expected);
    assert.match(match[1], /100 preguntas principales/);
    assert.match(match[1], /cinco.*reserva/);
  }
});

test("reparar preguntas de simulacros nunca sustituye las letras de la plantilla", async () => {
  const source = readFileSync(new URL("../../scripts/sync-temario.mjs", import.meta.url), "utf8");
  const start = source.indexOf("const simulationQuestionRepairs =");
  const end = source.indexOf("\nmkdirSync(", start);
  assert.ok(start >= 0 && end > start);
  const moduleSource = source.slice(start, end) + "\nexport { repairSimulationQuestions };";
  const { repairSimulationQuestions } = await import(`data:text/javascript;base64,${Buffer.from(moduleSource).toString("base64")}`);
  const answers = new Map([[74, "b"], [76, "c"]]);
  const parsed = { questions: [{ id: "simulacro-1-74", correctOption: "b" }] };
  const questions = repairSimulationQuestions(parsed, "simulacro-1", answers);
  assert.equal(questions.find((q) => q.id === "simulacro-1-74").correctOption, "b");
  assert.equal(questions.find((q) => q.id === "simulacro-1-76").correctOption, "c");
  assert.match(questions[0].explanation, /plantilla oficial.*b/i);
  const withoutKey = repairSimulationQuestions({ questions: [] }, "simulacro-1", new Map());
  assert.equal(withoutKey.length, 0);
});
