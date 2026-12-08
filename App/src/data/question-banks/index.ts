import type { QuizQuestion } from "../question-bank";
import { b1t1ConstitutionQuestionBank } from "./b1t1-constitution";
import { b1t2CortesGeneralesQuestionBank } from "./b1t2-cortes-generales";
import { b1t3GobiernoQuestionBank } from "./b1t3-gobierno";
import { b1t4TransparencyQuestionBank } from "./b1t4-transparency";
import { b1t5EmpleoPublicoQuestionBank } from "./b1t5-empleo-publico";
import { b1t6FuentesDerechoQuestionBank } from "./b1t6-fuentes-derecho";
import { b1t7PoliticasIgualdadQuestionBank } from "./b1t7-politicas-igualdad";
import { b2t1InformaticaBasicaQuestionBank } from "./b2t1-informatica-basica";
import { b2t2PerifericosQuestionBank } from "./b2t2-perifericos";
import { b2t4OperatingSystemsQuestionBank } from "./b2t4-operating-systems";
import { b2t3DataStructuresQuestionBank } from "./b2t3-data-structures";
import { b2t5SgbdQuestionBank } from "./b2t5-sgbd";
import { b3t1ModeloErQuestionBank } from "./b3t1-modelo-er";
import { b3t2DisenoBdQuestionBank } from "./b3t2-diseno-bd";
import { b3t3LenguajesProgramacionQuestionBank } from "./b3t3-lenguajes-programacion";
import { b3t4SqlQuestionBank } from "./b3t4-sql";
import { b3t5ProgramacionOrientadaObjetosQuestionBank } from "./b3t5-programacion-orientada-objetos";
import { b3t7ArquitecturasServiciosWebQuestionBank } from "./b3t7-arquitecturas-servicios-web";
import { b3t6PlataformasLenguajesQuestionBank } from "./b3t6-plataformas-lenguajes";
import { b3t8QuestionBank, b3t9QuestionBank } from "../b3t8-b3t9-practice.mjs";
import { b3t10QuestionBank } from "../b3t10-practice.mjs";
import { blockFourPractice } from "../bloque-4-practice.mjs";
import { blockOneDigitalPractice } from "../b1t8-b1t10-practice.mjs";
import { withTemarioReference } from "../temario-explanation-references.mjs";
import { scenarioQuestions } from "../scenario-questions.mjs";

const rawQuestionBanksByCode: Record<string, QuizQuestion[]> = {
  ...(blockFourPractice as Record<string, QuizQuestion[]>),
  ...(blockOneDigitalPractice as Record<string, QuizQuestion[]>),
  B1T1: b1t1ConstitutionQuestionBank,
  B1T2: b1t2CortesGeneralesQuestionBank,
  B1T3: b1t3GobiernoQuestionBank,
  B1T4: b1t4TransparencyQuestionBank,
  B1T5: b1t5EmpleoPublicoQuestionBank,
  B1T6: b1t6FuentesDerechoQuestionBank,
  B1T7: b1t7PoliticasIgualdadQuestionBank,
  B2T1: b2t1InformaticaBasicaQuestionBank,
  B2T2: b2t2PerifericosQuestionBank,
  B2T3: b2t3DataStructuresQuestionBank,
  B2T4: b2t4OperatingSystemsQuestionBank,
  B2T5: b2t5SgbdQuestionBank,
  B3T1: b3t1ModeloErQuestionBank,
  B3T2: b3t2DisenoBdQuestionBank,
  B3T3: b3t3LenguajesProgramacionQuestionBank,
  B3T4: b3t4SqlQuestionBank,
  B3T5: b3t5ProgramacionOrientadaObjetosQuestionBank,
  B3T7: b3t7ArquitecturasServiciosWebQuestionBank,
  B3T6: b3t6PlataformasLenguajesQuestionBank,
  B3T8: b3t8QuestionBank,
  B3T9: b3t9QuestionBank,
  B3T10: b3t10QuestionBank,
};

export const questionBanksByCode: Record<string, QuizQuestion[]> = Object.fromEntries(
  Object.entries(rawQuestionBanksByCode).map(([code, questions]) => [
    code,
    [...questions, ...scenarioQuestions.filter((question) => question.topicCode === code)].map((question) => withTemarioReference(question, code)),
  ]),
);
