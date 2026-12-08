export function numberedOfficialNotes(rows) {
  return Object.fromEntries(rows.map(([page, reason, doc, sourceCode], index) => [
    index + 1, [Array.isArray(page) ? page : [page], reason, doc, sourceCode],
  ]));
}

export function formatOfficialExplanation(code, optionId, optionLabel, note) {
  const key = `La plantilla del PDF marca la opción ${optionId.toUpperCase()}: «${optionLabel}».`;
  if (!note) return key;
  const [pages, reason, doc, sourceCode = code] = note;
  const label = pages.length === 1 ? "página" : "páginas";
  const numbers = pages.length === 1 ? pages[0] : pages.slice(0, -1).join(", ") + " y " + pages.at(-1);
  const explanation = reason.startsWith("Nota de revisión:") ? reason : "Por qué: " + reason;
  const reference = doc ? `Temario ${sourceCode} · ${doc}` : `Temario ${sourceCode}`;
  return `${key}\n${explanation}\n${reference} · ${label} ${numbers}.`;
}
