const optionIds = ["a", "b", "c", "d"];

export function buildPracticeQuestions(topicCode, sections, rows, doc) {
  return sections.flatMap(([slug, title]) => rows[slug].map(
    ([prompt, answer, distractorA, distractorB, distractorC, reason, code, codeLanguage], index) => {
      const labels = [answer, distractorA, distractorB, distractorC];
      const offset = index % optionIds.length;
      const section = doc ? `${doc.slug}-${slug}` : slug;
      const reference = doc ? `${doc.title} · ${title}` : title;
      return {
        id: `${topicCode.toLowerCase()}-${section}-${index + 1}`,
        section,
        prompt,
        options: optionIds.map((id, slot) => ({ id, label: labels[(slot + offset) % optionIds.length] })),
        correctOption: optionIds[(optionIds.length - offset) % optionIds.length],
        explanation: `${reason} Referencia del temario: ${topicCode} · ${reference}.`,
        ...(code ? { code, codeLanguage: codeLanguage ?? doc?.title } : {}),
      };
    },
  ));
}
