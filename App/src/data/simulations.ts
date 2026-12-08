import generatedSimulations from "./generated/simulacros.json";
import generatedInteractiveSimulations from "./generated/interactive-simulacros.json";
import type { QuizQuestion } from "./question-bank";

export interface Simulation {
  slug: string;
  title: string;
  sourceFilename: string;
  assetPath: string;
  description: string;
  studyLabel: string;
  coveredTopicCodes: string[];
  interactiveTest?: { questions: QuizQuestion[]; description: string };
  practicalTests: GeneratedInteractiveSimulation[];
}

interface GeneratedSimulation {
  slug: string;
  title: string;
  sourceFilename: string;
  assetPath: string;
}

interface GeneratedInteractiveSimulation {
  slug: string;
  title: string;
  description: string;
  questions: QuizQuestion[];
  coveredTopicCodes?: string[];
}

export const simulationOverrides: Record<
  string,
  {
    title?: string;
    description: string;
    studyLabel: string;
    coveredTopicCodes: string[];
  }
> = {
  "simulacro-1": {
    title: "Simulacro 1 · Repaso de los tres primeros temas",
    description:
      "Simulacro global pensado para consolidar los tres primeros temas que ya habéis trabajado antes de seguir escalando el temario.",
    studyLabel: "Repaso acumulado",
    coveredTopicCodes: ["B1T1", "B3T1", "B3T2"],
  },
  "simulacro-2": {
    title: "Simulacro 2 · Repaso de los seis primeros temas",
    description:
      "Simulacro global para consolidar los seis primeros temas trabajados antes de avanzar con nuevo contenido.",
    studyLabel: "Repaso acumulado",
    coveredTopicCodes: ["B1T1", "B1T2", "B1T3", "B2T3", "B2T4", "B2T5"],
  },
  "simulacro-3": {
    title: "Simulacro 3 · Repaso de los nueve primeros temas",
    description:
      "Simulacro global de los nueve temas disponibles para entrenar cambios de bloque y una vuelta completa al temario estudiado.",
    studyLabel: "Repaso acumulado",
    coveredTopicCodes: ["B1T1", "B1T2", "B1T3", "B2T3", "B2T4", "B2T5", "B3T1", "B3T2", "B3T4"],
  },
  "simulacro-4": {
    title: "Simulacro 4 · Repaso de los doce primeros temas",
    description:
      "Simulacro global de los doce temas disponibles para entrenar una vuelta completa al temario y los cambios de bloque.",
    studyLabel: "Repaso acumulado",
    coveredTopicCodes: ["B1T1", "B1T2", "B1T3", "B1T4", "B2T1", "B2T2", "B2T3", "B2T4", "B2T5", "B3T1", "B3T2", "B3T4"],
  },
  "simulacro-5": {
    title: "Simulacro 5 · Repaso de quince temas",
    description:
      "100 preguntas principales con la plantilla original de la academia. El PDF completo incluye además cinco preguntas de reserva y sus soluciones.",
    studyLabel: "Repaso acumulado · 15 temas",
    coveredTopicCodes: ["B1T1", "B1T2", "B1T3", "B1T4", "B1T5", "B2T1", "B2T2", "B2T3", "B2T4", "B2T5", "B3T1", "B3T2", "B3T3", "B3T4", "B3T5"],
  },
  "simulacro-6": {
    title: "Simulacro 6 · Repaso de dieciocho temas",
    description:
      "100 preguntas principales con la plantilla original de la academia. El PDF completo incluye además cinco preguntas de reserva y sus soluciones.",
    studyLabel: "Repaso acumulado · 18 temas",
    coveredTopicCodes: ["B1T1", "B1T2", "B1T3", "B1T4", "B1T5", "B1T6", "B2T1", "B2T2", "B2T3", "B2T4", "B2T5", "B3T1", "B3T2", "B3T3", "B3T4", "B3T5", "B3T6", "B3T7"],
  },
  "simulacro-7": {
    title: "Simulacro 7 · Repaso de veintiún temas",
    description:
      "100 preguntas principales con la plantilla original de la academia. El PDF completo incluye además cinco preguntas de reserva y sus soluciones.",
    studyLabel: "Repaso acumulado · 21 temas",
    coveredTopicCodes: ["B1T1", "B1T2", "B1T3", "B1T4", "B1T5", "B1T6", "B1T7", "B2T1", "B2T2", "B2T3", "B2T4", "B2T5", "B3T1", "B3T2", "B3T3", "B3T4", "B3T5", "B3T6", "B3T7", "B3T8", "B3T9"],
  },
  "simulacro-12-bis": {
    title: "Simulacro 12 bis · Primera parte",
    description: "Haz las 80 preguntas comunes y elige uno de los dos supuestos de 20 preguntas. Las reservas están en el PDF original.",
    studyLabel: "Primera parte · 80 preguntas",
    coveredTopicCodes: [],
  },
};

export const simulations: Simulation[] = (generatedSimulations as GeneratedSimulation[])
  .map((simulation) => {
    const override = simulationOverrides[simulation.slug];
    const interactiveTest = (generatedInteractiveSimulations as GeneratedInteractiveSimulation[]).find(
      (test) => test.slug === simulation.slug,
    );

    return {
      ...simulation,
      title: override?.title ?? simulation.title,
      description:
        override?.description ??
        "Preguntas principales con la plantilla de la academia. El PDF original incluye también las preguntas de reserva.",
      studyLabel: override?.studyLabel ?? "Simulacro global",
      coveredTopicCodes: override?.coveredTopicCodes.length ? override.coveredTopicCodes : interactiveTest?.coveredTopicCodes ?? [],
      interactiveTest,
      practicalTests: (generatedInteractiveSimulations as GeneratedInteractiveSimulation[]).filter(
        (test) => test.slug.startsWith(simulation.slug + "-supuesto-"),
      ),
    };
  })
  .sort((left, right) => left.slug.localeCompare(right.slug, "es", { numeric: true }));
