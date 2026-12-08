import { isValidCnpj } from "./cnpj.js";

// 11 digitos, com ou sem pontos e traco. Nao casa dentro de numeros maiores
// (CNPJ de 14 digitos) nem de valores decimais ("50000000000.00").
const CPF_PATTERN = /(?<!\d)(?<!\d[.,])\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?![.,]?\d)/g;

// Mesmo formato publicado pela Receita Federal: ***456789**
function maskCpf(cpf) {
  return `***${cpf.replace(/\D/g, "").slice(3, 9)}**`;
}

export function maskCpfText(text) {
  const value = String(text ?? "");
  // Um CNPJ alfanumerico valido pode ter 11 digitos seguidos; nao e CPF.
  if (/^[0-9A-Z./-]+$/.test(value) && isValidCnpj(value)) return value;
  return value.replace(CPF_PATTERN, maskCpf);
}

// Aplica a mascara em todo texto de um objeto (resposta da API, historico, exportacao).
export function maskCpfDeep(value) {
  if (typeof value === "string") return maskCpfText(value);
  if (Array.isArray(value)) return value.map(maskCpfDeep);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, maskCpfDeep(item)]));
  }
  return value;
}
