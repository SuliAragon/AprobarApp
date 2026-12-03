import { b3t8Documents, b3t9Sections } from "./b3t8-config.mjs";
import { webRows } from "./b3t8-web.mjs";
import { htmlRows } from "./b3t8-html.mjs";
import { cssRows } from "./b3t8-css.mjs";
import { javascriptRows } from "./b3t8-javascript.mjs";
import { phpRows } from "./b3t8-php.mjs";
import { pythonRows } from "./b3t8-python.mjs";
import { rubyRows } from "./b3t8-ruby.mjs";
import { accessibilityRows } from "./b3t9-practice-rows.mjs";
import { buildPracticeQuestions } from "./build-practice-questions.mjs";

const byDocument = {
  web: webRows, html: htmlRows, css: cssRows, javascript: javascriptRows,
  php: phpRows, python: pythonRows, ruby: rubyRows,
};

export const b3t8QuestionBank = b3t8Documents.flatMap((doc) =>
  buildPracticeQuestions("B3T8", doc.sections, byDocument[doc.slug], doc),
);
export const b3t9QuestionBank = buildPracticeQuestions("B3T9", b3t9Sections, accessibilityRows);
