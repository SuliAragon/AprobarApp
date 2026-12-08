export function prepareOfficialQuestions(questions, topicCode) {
  const reserved = new Set(questions.map((question) => question.id));
  const used = new Set();
  return questions.map((question, index) => {
    let id = question.id;
    // Older PDF extractions can repeat an ID; grading content stays untouched.
    if (used.has(id)) {
      let suffix = index + 1;
      do { id = `${question.id}:occurrence-${suffix++}`; } while (reserved.has(id) || used.has(id));
    }
    used.add(id);
    return { ...question, id, topicCode };
  });
}

export function questionsForOfficialReview(saved, current) {
  const signature = (question) => JSON.stringify([question.id, question.prompt, question.options, question.correctOption, question.code]);
  if (saved.length !== current.length || saved.some((question, index) => signature(question) !== signature(current[index]))) return null;
  // Keep the saved sheet and its grading intact; only refresh the displayed explanation.
  return saved.map((question, index) => ({ ...question, explanation: current[index].explanation }));
}
