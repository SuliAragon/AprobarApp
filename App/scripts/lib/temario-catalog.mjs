import { basename, dirname, extname } from "node:path";
import { b3t6Documents } from "../../src/data/b3t6-config.mjs";
import { b3t8Documents } from "../../src/data/b3t8-config.mjs";

const b3t10Scheme = "B3T10_Metodologias_Pruebas_Colaboracion_Esquema_3_paginas.pdf";
const b4t1Scheme = "B4T1_Administracion_SO_Esquema_3_paginas.pdf";
const b1ElectronicAdministrationPartOne = "B1T10 Admon electronica normativa parte1.pdf";

export function getTemarioResourceMetadata(code, sourceFilename) {
  const filename = basename(sourceFilename);
  if (/^B1T(?:8|9|10)$/.test(code)) {
    const slug = code.toLowerCase();
    if (new RegExp(`^${code}Test `, "i").test(filename)) {
      const version = /^B1T\d+Test 2 | 2\.pdf$/i.test(filename) ? 2 : 1;
      return { title: `Test oficial ${version}`, slug: `${slug}-test-oficial-${version}` };
    }
    if (/repaso/i.test(filename)) {
      return { title: code === "B1T10" ? "Repaso · Parte 1" : "Repaso del tema", slug: `${slug}-repaso` };
    }
    const part = filename.match(/\bparte([12])\b/i)?.[1];
    const highlighted = /\bsubrayado\b/i.test(filename);
    if (part || highlighted) {
      const title = part === "1" ? "Parte 1 · Procedimiento, ENS y ENI"
        : part === "2" ? "Parte 2 · NTI y organismos" : "Temario";
      return {
        title: highlighted ? `${title} (subrayado)` : title,
        slug: `${slug}-temario${part ? "-parte-" + part : ""}${highlighted ? "-subrayado" : ""}`,
      };
    }
  }
  if (/^B4T\d+$/.test(code)) {
    const slug = code.toLowerCase();
    const exercise = filename.match(/^B4T\d+Ejercicios(?: (\d+))?(?: (soluciones))?\.pdf$/i);
    if (exercise) {
      const [, number, solutions] = exercise;
      return {
        title: `Ejercicios${number ? " " + number : ""}${solutions ? " · Soluciones de la academia" : ""}`,
        slug: `${slug}-ejercicios${number ? "-" + number : ""}${solutions ? "-soluciones" : ""}`,
      };
    }
    if (/repaso/i.test(filename)) return { title: "Repaso del tema", slug: `${slug}-repaso` };
    if (filename === b4t1Scheme) return { title: "Esquema de administración de sistemas · 3 páginas", slug: "b4t1-esquema" };
  }
  if (code === "B3T8") {
    const document = b3t8Documents.find((doc) => doc.filename === filename);
    if (document) return { title: `Temario de ${document.title}`, slug: `b3t8-documento-${document.slug}` };
    const review = b3t8Documents.find((doc) => basename(doc.reviewSourceFilename) === filename);
    if (review) return { title: `Repaso de ${review.title}`, slug: `b3t8-repaso-${review.slug}` };
  }
  if (code === "B3T9" && /^OPO-TAI-B3-T09-REPASO-/i.test(filename)) {
    return { title: "Repaso de accesibilidad y seguridad", slug: "b3t9-repaso-accesibilidad-y-seguridad" };
  }
  if (code === "B3T10") {
    if (filename === b3t10Scheme) return { title: "Esquema de metodologías, pruebas y colaboración · 3 páginas", slug: "b3t10-esquema" };
    if (/^OPO-TAI-B3-T10-REPASO-/i.test(filename)) {
      return { title: "Repaso de metodologías, pruebas y colaboración", slug: "b3t10-repaso" };
    }
  }
  if (code !== "B3T6") return undefined;
  const doc = b3t6Documents.find((entry) => entry.filename === filename);
  return doc ? {
    title: doc.slug === "plataformas" ? doc.title : `Resumen ${doc.title}`,
    slug: `b3t6-documento-${doc.slug}`,
  } : undefined;
}

const audioExtensions = new Set([".m4a", ".mp3", ".aac", ".wav", ".ogg", ".oga", ".m4b"]);
const relatedResourceExtensions = new Set([".sql", ".xlsx"]);

function slugify(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function deriveCode(filename) {
  const topicCode = filename.match(/\bB(\d+)[_-]?T0*(\d+)\b/i);
  if (topicCode) {
    return `B${topicCode[1]}T${topicCode[2]}`;
  }

  const match = filename.match(/^([A-Za-z0-9]+)/);
  return match ? match[1].toUpperCase() : "";
}

function prettifyPdfFilename(filename) {
  return filename
    .replace(/\.[^.]+$/, "")
    .replace(/_/g, " ")
    .replace(/\bsubrayado\b/gi, "")
    .replace(/\s+\d+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function prettifyPodcastFilename(filename) {
  return filename
    .replace(/\.[^.]+$/, "")
    .replace(/_/g, " ")
    .replace(/\s+\d+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function isSchemePdf(filePath) {
  return extname(filePath).toLowerCase() === ".pdf" && /esquema/i.test(basename(filePath));
}

function isIgnoredPdf(filePath) {
  return isSchemePdf(filePath) && ![b3t10Scheme, b4t1Scheme].includes(basename(filePath));
}

function pickPreferredPdf(files) {
  const pdfFiles = files.filter((file) => extname(file).toLowerCase() === ".pdf" && !isSchemePdf(file));
  const primaryPdf = pdfFiles.find((file) =>
    ["B4T1 Administracion SO.pdf", b1ElectronicAdministrationPartOne].includes(basename(file)),
  );
  if (primaryPdf) return primaryPdf;

  if (pdfFiles.length <= 1) {
    return pdfFiles[0] ?? null;
  }

  const prioritizedPdf = [...pdfFiles].sort((left, right) => {
    const auxiliaryPattern = /(?:^|B\d+T\d+|[_\s-])(test|ejercicios?|repaso)(?=$|[_\s-])/i;
    const leftIsTestOrExercise = auxiliaryPattern.test(basename(left));
    const rightIsTestOrExercise = auxiliaryPattern.test(basename(right));
    const topicPattern = /\bB\d+[_-]?T\d+(?=[_\s.-]|$)/i;
    const leftHasTopicCode = topicPattern.test(basename(left));
    const rightHasTopicCode = topicPattern.test(basename(right));
    const leftIsSubrayado = /\bsubrayado\b/i.test(basename(left));
    const rightIsSubrayado = /\bsubrayado\b/i.test(basename(right));

    if (leftIsTestOrExercise !== rightIsTestOrExercise) {
      return leftIsTestOrExercise ? 1 : -1;
    }

    if (leftHasTopicCode !== rightHasTopicCode) {
      return leftHasTopicCode ? -1 : 1;
    }

    if (leftIsSubrayado !== rightIsSubrayado) {
      return leftIsSubrayado ? 1 : -1;
    }

    return left.localeCompare(right, "es");
  });

  return prioritizedPdf[0] ?? null;
}

export function buildTemarioCatalog(relativeFiles) {
  const filesByDirectory = new Map();

  for (const relativeFile of relativeFiles) {
    const extension = extname(relativeFile).toLowerCase();
    const rawDirectoryKey = dirname(relativeFile);
    const directoryKey =
      (rawDirectoryKey === "." || rawDirectoryKey === "") && extension === ".pdf"
        ? `__root__/${basename(relativeFile)}`
        : rawDirectoryKey;
    const entry = filesByDirectory.get(directoryKey) ?? [];
    entry.push(relativeFile);
    filesByDirectory.set(directoryKey, entry);
  }

  return [...filesByDirectory.entries()]
    .sort(([left], [right]) => left.localeCompare(right, "es"))
    .flatMap(([, files]) => {
      const sortedFiles = [...files].sort((left, right) => left.localeCompare(right, "es"));
      const pdfFile = pickPreferredPdf(sortedFiles);

      if (!pdfFile) {
        return [];
      }

      const sourceFilename = pdfFile;
      const code = deriveCode(basename(pdfFile));
      const title = prettifyPdfFilename(basename(pdfFile));
      const slug = slugify(title);
      const relatedPdfFiles = sortedFiles.filter(
        (file) => extname(file).toLowerCase() === ".pdf" && file !== pdfFile && !isIgnoredPdf(file),
      );
      const relatedResourceFiles = sortedFiles.filter((file) =>
        relatedResourceExtensions.has(extname(file).toLowerCase()),
      );
      const podcasts = sortedFiles
        .filter((file) => audioExtensions.has(extname(file).toLowerCase()))
        .map((file) => ({
          sourceFilename: file,
          title: prettifyPodcastFilename(basename(file)),
          slug: slugify(prettifyPodcastFilename(basename(file))),
          extension: extname(file).toLowerCase(),
        }));

      return [
        {
          code,
          slug,
          title,
          sourceFilename,
          relatedPdfFiles,
          relatedResourceFiles,
          podcasts,
        },
      ];
    });
}

export function isSupportedTemarioFile(filePath) {
  const extension = extname(filePath).toLowerCase();
  if (extension === ".pdf") {
    return !isIgnoredPdf(filePath);
  }

  return audioExtensions.has(extension) || relatedResourceExtensions.has(extension);
}
