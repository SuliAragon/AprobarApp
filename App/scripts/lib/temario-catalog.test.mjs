import test from "node:test";
import assert from "node:assert/strict";

import { buildTemarioCatalog } from "./temario-catalog.mjs";
import * as catalogApi from "./temario-catalog.mjs";

test("B3T10 conserva su esquema como apoyo sin sustituir el PDF principal", () => {
  const dir = "Bloque 3/Tema 10/";
  const main = dir + "B3T10 Metodologias pruebas colaboracion.pdf";
  const scheme = dir + "B3T10_Metodologias_Pruebas_Colaboracion_Esquema_3_paginas.pdf";
  const review = dir + "OPO-TAI-B3-T10-REPASO-v1.0-2026.06.pdf";
  const official = dir + "B3T10Test Metodologias pruebas colaboracion.pdf";
  assert.ok(catalogApi.isSupportedTemarioFile(scheme));
  const [topic] = buildTemarioCatalog([main, scheme, review, official]);
  assert.equal(topic.code, "B3T10");
  assert.equal(topic.sourceFilename, main);
  assert.deepEqual(new Set(topic.relatedPdfFiles), new Set([scheme, review, official]));
  assert.match(catalogApi.getTemarioResourceMetadata("B3T10", scheme).title, /Esquema.*3 páginas/);
  assert.match(catalogApi.getTemarioResourceMetadata("B3T10", review).title, /Repaso/);
});

test("los documentos C, C# y C++ del B3T6 tienen nombres y destinos distintos", () => {
  assert.equal(typeof catalogApi.getTemarioResourceMetadata, "function");
  const files = ["B3T6_Resumen_C.pdf", "B3T6_Resumen_C_.pdf", "B3T6_Resumen_C__.pdf"];
  const metadata = files.map((name) => catalogApi.getTemarioResourceMetadata("B3T6", name));
  assert.deepEqual(metadata.map((item) => item.title), ["Resumen C", "Resumen C#", "Resumen C++"]);
  assert.equal(new Set(metadata.map((item) => item.slug)).size, 3);
});

test("B3T8 publica los siete temarios y sus repasos con destinos distintos", () => {
  const directory = "Bloque 3/Tema 8 /";
  const files = [
    "B3T8 Aplicaciones web.pdf", "B3T8 HTML.pdf", "B3T8 CSS.pdf",
    "B3T8 JavaScript.pdf", "B3T8 PHP.pdf", "B3T8 Python.pdf", "B3T8 Ruby.pdf",
    "OPO-TAI-B3-T08-REPASO APLICACIONES WEB-v1.0-2026.06_7.pdf",
    "OPO-TAI-B3-T08-REPASO HTML-v1.0-2026.06.pdf",
    "OPO-TAI-B3-T08-REPASO CSS-v1.0-2026.06_1.pdf",
    "OPO-TAI-B3-T08-REPASO JAVASCRIPT-v1.0-2026.06_2.pdf",
    "OPO-TAI-B3-T08-REPASO PHP.pdf",
    "OPO-TAI-B3-T08-REPASO PYTHON-v1.0-2026.06_3.pdf",
    "OPO-TAI-B3-T08-REPASO RUBY-v1.0-2026.06_6.pdf",
  ].map((name) => directory + name);
  const [topic] = buildTemarioCatalog([...files, directory + "B3T8Test Aplicaciones web.pdf"]);
  assert.equal(topic.code, "B3T8");
  assert.equal(topic.sourceFilename, files[0]);
  assert.equal(topic.relatedPdfFiles.length, 14);
  const metadata = files.slice(1).map((file) => catalogApi.getTemarioResourceMetadata("B3T8", file));
  assert.equal(new Set(metadata.map(({ slug }) => slug)).size, 13);
  assert.deepEqual(catalogApi.getTemarioResourceMetadata("B3T8", files[11]), {
    slug: "b3t8-repaso-php", title: "Repaso de PHP",
  });
});

test("B1T6 selecciona el temario identificado frente a test, repaso y PDF anonimo", () => {
  const prefix = "Bloque 1/Tema 6/";
  const catalog = buildTemarioCatalog([
    `${prefix}B1T6Test_Fuentes_del_derecho.pdf`,
    `${prefix}OPO-TAI-B1-T06-REPASO-v1.0-2026.06.pdf`,
    `${prefix}OPO-TAI-B1-T06-v1.0-2026.06.pdf`,
    `${prefix}b5ca239d-8396-4e1d-8884-c9747d6d37c1.pdf`,
    `${prefix}Como_se_ordenan_las_leyes_en_Espana.m4a`,
  ]);
  assert.equal(catalog.length, 1);
  assert.equal(catalog[0].code, "B1T6");
  assert.equal(catalog[0].sourceFilename, `${prefix}OPO-TAI-B1-T06-v1.0-2026.06.pdf`);
  assert.equal(catalog[0].relatedPdfFiles.length, 3);
  assert.equal(catalog[0].podcasts.length, 1);
});

test("buildTemarioCatalog agrupa pdf y podcast dentro de la carpeta del tema", () => {
  const catalog = buildTemarioCatalog([
    "Bloque 1/Tema 1/B1T1_CE_subrayado 1.pdf",
    "Bloque 1/Tema 1/Claves_de_la_Constitucion_para_opositores.m4a",
    "Bloque 2/Tema 3/B2T3_Estructuras_de_datos_subrayado 1.pdf",
  ]);

  assert.equal(catalog.length, 2);
  assert.equal(catalog[0].code, "B1T1");
  assert.equal(catalog[0].sourceFilename, "Bloque 1/Tema 1/B1T1_CE_subrayado 1.pdf");
  assert.equal(catalog[0].podcasts.length, 1);
  assert.equal(catalog[0].podcasts[0].sourceFilename, "Bloque 1/Tema 1/Claves_de_la_Constitucion_para_opositores.m4a");
  assert.equal(catalog[1].code, "B2T3");
  assert.equal(catalog[1].podcasts.length, 0);
});

test("buildTemarioCatalog mantiene temas separados si llegan pdfs sueltos en raiz", () => {
  const catalog = buildTemarioCatalog([
    "B1T1_CE_subrayado 1.pdf",
    "B2T3_Estructuras_de_datos_subrayado 1.pdf",
  ]);

  assert.equal(catalog.length, 2);
  assert.deepEqual(
    catalog.map((topic) => topic.code),
    ["B1T1", "B2T3"],
  );
});

test("buildTemarioCatalog prioriza el pdf actualizado frente al subrayado dentro del mismo tema", () => {
  const catalog = buildTemarioCatalog([
    "Bloque 1/Tema 1/B1T1_CE_subrayado 1.pdf",
    "Bloque 1/Tema 1/B1T1_CE 6.pdf",
    "Bloque 1/Tema 1/Claves_de_la_Constitucion_para_opositores.m4a",
  ]);

  assert.equal(catalog.length, 1);
  assert.equal(catalog[0].sourceFilename, "Bloque 1/Tema 1/B1T1_CE 6.pdf");
  assert.equal(catalog[0].title, "B1T1 CE");
});

test("buildTemarioCatalog usa el temario principal y conserva pdfs complementarios del mismo tema", () => {
  const catalog = buildTemarioCatalog([
    "Bloque 3/Tema 1/B3T1_Modelo_ER 4.pdf",
    "Bloque 3/Tema 1/B3T1Test_ModeloER 1.pdf",
    "Bloque 3/Tema 1/B3T1Ejercicios_enunciados 1.pdf",
    "Bloque 3/Tema 1/B3T1Ejercicios_soluciones.pdf",
  ]);

  assert.equal(catalog.length, 1);
  assert.equal(catalog[0].sourceFilename, "Bloque 3/Tema 1/B3T1_Modelo_ER 4.pdf");
  assert.equal(catalog[0].relatedPdfFiles.length, 3);
  assert.deepEqual(catalog[0].relatedPdfFiles, [
    "Bloque 3/Tema 1/B3T1Ejercicios_enunciados 1.pdf",
    "Bloque 3/Tema 1/B3T1Ejercicios_soluciones.pdf",
    "Bloque 3/Tema 1/B3T1Test_ModeloER 1.pdf",
  ]);
});

test("buildTemarioCatalog conserva recursos auxiliares como sql dentro del mismo tema", () => {
  const catalog = buildTemarioCatalog([
    "Bloque 3/Tema 4/B3T4_Lenguajes_BD_SQL 1.pdf",
    "Bloque 3/Tema 4/B3T4Test_Lenguajes_BD_SQL 2.pdf",
    "Bloque 3/Tema 4/B3T4Ejercicios 1.pdf",
    "Bloque 3/Tema 4/B3T4_enunciado1 1.sql",
    "Bloque 3/Tema 4/B3T4Ejercicios_Batallas 1.sql",
  ]);

  assert.equal(catalog.length, 1);
  assert.equal(catalog[0].sourceFilename, "Bloque 3/Tema 4/B3T4_Lenguajes_BD_SQL 1.pdf");
  assert.deepEqual(catalog[0].relatedPdfFiles, [
    "Bloque 3/Tema 4/B3T4Ejercicios 1.pdf",
    "Bloque 3/Tema 4/B3T4Test_Lenguajes_BD_SQL 2.pdf",
  ]);
  assert.deepEqual(catalog[0].relatedResourceFiles, [
    "Bloque 3/Tema 4/B3T4_enunciado1 1.sql",
    "Bloque 3/Tema 4/B3T4Ejercicios_Batallas 1.sql",
  ]);
});

test("buildTemarioCatalog conserva hojas de cálculo auxiliares dentro del mismo tema", () => {
  const catalog = buildTemarioCatalog([
    "Bloque 2/Tema 4/B2T4_SSOO.pdf",
    "Bloque 2/Tema 4/B2T4Ejercicios_soluciones.xlsx",
  ]);

  assert.equal(catalog.length, 1);
  assert.deepEqual(catalog[0].relatedResourceFiles, [
    "Bloque 2/Tema 4/B2T4Ejercicios_soluciones.xlsx",
  ]);
});

test("buildTemarioCatalog ignora esquemas pdf cuando existe un temario principal", () => {
  const catalog = buildTemarioCatalog([
    "Bloque 2/Tema 5/B2T5_SGBD 3.pdf",
    "Bloque 2/Tema 5/B2T5Test_SGBD 1.pdf",
    "Bloque 2/Tema 5/esquema_sgbd_3_paginas.pdf",
    "Bloque 2/Tema 5/Modelo_ACID_y_bases_de_datos_NoSQL.m4a",
  ]);

  assert.equal(catalog.length, 1);
  assert.equal(catalog[0].sourceFilename, "Bloque 2/Tema 5/B2T5_SGBD 3.pdf");
  assert.deepEqual(catalog[0].relatedPdfFiles, ["Bloque 2/Tema 5/B2T5Test_SGBD 1.pdf"]);
  assert.equal(catalog[0].podcasts.length, 1);
});

test("buildTemarioCatalog reconoce codigos separados y prioriza el temario frente al repaso y test", () => {
  const catalog = buildTemarioCatalog([
    "Bloque 3/Tema 5/OPO-TAI-B3-T05-TEMA-v1_0-2026_06-LIMPIA.pdf",
    "Bloque 3/Tema 5/OPO-TAI-B3-T05-REPASO-v1.0-2026.06.pdf",
    "Bloque 3/Tema 5/Test___B3___T05___POO___TEST_1___The_Globe_Oposiciones.pdf",
    "Bloque 3/Tema 5/La_arquitectura_del_software_orientado_a_objetos.m4a",
  ]);

  assert.equal(catalog.length, 1);
  assert.equal(catalog[0].code, "B3T5");
  assert.equal(catalog[0].sourceFilename, "Bloque 3/Tema 5/OPO-TAI-B3-T05-TEMA-v1_0-2026_06-LIMPIA.pdf");
  assert.deepEqual(catalog[0].relatedPdfFiles, [
    "Bloque 3/Tema 5/OPO-TAI-B3-T05-REPASO-v1.0-2026.06.pdf",
    "Bloque 3/Tema 5/Test___B3___T05___POO___TEST_1___The_Globe_Oposiciones.pdf",
  ]);
});
