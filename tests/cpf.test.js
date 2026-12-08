import { test } from "node:test";
import assert from "node:assert/strict";
import { maskCpfText, maskCpfDeep } from "../src/utils/cpf.js";
import { exportCsv, exportJson, readHistory, STORAGE_KEY } from "../src/utils/localStorage.js";
import { DEMO_COMPANY } from "../src/data/demoCompany.js";
import { isValidCnpj } from "../src/utils/cnpj.js";

// Todos os CPFs abaixo sao falsos (sequencias de exemplo).
test("mascara CPF com ou sem pontuacao, inclusive no meio de texto", () => {
  for (const [input, expected] of [
    ["12345678909", "***456789**"],
    ["123.456.789-09", "***456789**"],
    ["123456789-09", "***456789**"],
    ["NOME DO MEI 12345678909", "NOME DO MEI ***456789**"],
    ["12345678909 NOME DO MEI", "***456789** NOME DO MEI"],
    ["ANA 12345678909", "ANA ***456789**"],
    ["NOME-12345678909.", "NOME-***456789**."],
    ["CPF:123.456.789-09, 98765432100", "CPF:***456789**, ***654321**"],
    ["12345678909@example.com", "***456789**@example.com"],
  ]) {
    assert.equal(maskCpfText(input), expected);
  }
});

test("nao altera CNPJ, valores, datas, CEP nem CPF ja mascarado", () => {
  for (const value of [
    "00000000000191",
    "00.000.000/0001-91",
    "12.ABC.345/01DE-35",
    "***456789**",
    "50000000000.00",
    "2026-12-08T20:00:00.000Z",
    "69000000",
    "92 999998888",
  ]) {
    assert.equal(maskCpfText(value), value);
  }
});

const MEI = {
  razao_social: "NOME DO MEI 12345678909",
  nome_fantasia: "LOJA 123.456.789-09",
  estabelecimento: { cnpj: "00000000000191", nome_fantasia: "LOJA 12345678909", email: "12345678909@example.com" },
  socios: [{ nome: "TITULAR 12345678909", representante_legal: { documento: "12345678909" } }],
  raw: { qsa: [{ cnpj_cpf_do_socio: "12345678909" }] },
};
const leaks = (text) => /123\.?456\.?789-?09/.test(text);

test("maskCpfDeep cobre todos os niveis do objeto", () => {
  const masked = maskCpfDeep(MEI);
  assert.equal(leaks(JSON.stringify(masked)), false);
  assert.equal(masked.razao_social, "NOME DO MEI ***456789**");
  assert.equal(masked.estabelecimento.cnpj, "00000000000191");
});

async function captureExport(run) {
  const blobs = [];
  const original = URL.createObjectURL;
  URL.createObjectURL = (blob) => (blobs.push(blob), "blob:teste");
  globalThis.document = { createElement: () => ({ click() {} }) };
  try {
    run();
  } finally {
    URL.createObjectURL = original;
    delete globalThis.document;
  }
  return blobs[0].text();
}

test("exportacoes CSV e JSON nao levam CPF", async () => {
  for (const run of [() => exportCsv([MEI]), () => exportJson([MEI])]) {
    const content = await captureExport(run);
    assert.equal(leaks(content), false);
    assert.match(content, /NOME DO MEI \*\*\*456789\*\*/);
  }
});

test("historico antigo e mascarado ao ser lido", () => {
  globalThis.localStorage = { getItem: (key) => (key === STORAGE_KEY ? JSON.stringify([MEI]) : null) };
  try {
    assert.equal(leaks(JSON.stringify(readHistory())), false);
  } finally {
    delete globalThis.localStorage;
  }
});

test("demo usa so dados ficticios, com CNPJs que nao podem existir", () => {
  assert.equal(isValidCnpj(DEMO_COMPANY.cnpj), false);
  assert.match(DEMO_COMPANY.razao_social, /FICTICIOS/);
  for (const socio of DEMO_COMPANY.socios) assert.match(socio.nome, /EXEMPLO/);
  assert.equal(isValidCnpj(DEMO_COMPANY.socios[1].cpf_cnpj_socio), false);
});
