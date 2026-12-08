export function onlyDigits(value) {
  return String(value || "").replace(/\D/g, "");
}

// Desde julho/2026 o CNPJ pode ter letras nas 12 primeiras posicoes;
// os 2 digitos verificadores continuam numericos.
const CNPJ_FORMAT = /^[0-9A-Z]{12}\d{2}$/;

export function cleanCnpj(value) {
  return String(value || "").toUpperCase().replace(/[^0-9A-Z]/g, "");
}

export function isCnpjFormat(value) {
  return CNPJ_FORMAT.test(cleanCnpj(value));
}

export function maskCnpj(value) {
  return unmaskCnpj(value)
    .replace(/^(\w{2})(\w)/, "$1.$2")
    .replace(/^(\w{2})\.(\w{3})(\w)/, "$1.$2.$3")
    .replace(/\.(\w{3})(\w)/, ".$1/$2")
    .replace(/(\w{4})(\w)/, "$1-$2");
}

export function unmaskCnpj(value) {
  return cleanCnpj(value).slice(0, 14);
}

export function isValidCnpj(value) {
  const cnpj = cleanCnpj(value);

  if (!CNPJ_FORMAT.test(cnpj)) return false;

  if (/^(\d)\1{13}$/.test(cnpj)) return false;

  const calculateDigit = (base) => {
    let weight = base.length - 7;
    let sum = 0;

    for (let index = 0; index < base.length; index += 1) {
      // Valor do caractere = codigo ASCII - 48 ("0" = 0, "A" = 17).
      sum += (base.charCodeAt(index) - 48) * weight;
      weight -= 1;

      if (weight < 2) {
        weight = 9;
      }
    }

    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };

  const firstDigit = calculateDigit(cnpj.slice(0, 12));
  const secondDigit = calculateDigit(cnpj.slice(0, 12) + firstDigit);

  return cnpj === cnpj.slice(0, 12) + String(firstDigit) + String(secondDigit);
}

export function formatCpfCnpj(value) {
  const digits = onlyDigits(value);

  if (isCnpjFormat(value)) {
    return maskCnpj(value);
  }

  if (digits.length === 11) {
    return digits
      .replace(/^(\d{3})(\d)/, "$1.$2")
      .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
      .replace(/\.(\d{3})(\d)/, ".$1-$2");
  }

  return value || "";
}