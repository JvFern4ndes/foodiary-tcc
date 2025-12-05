export function formatBirthDate(value: string): string {
  // Remove tudo que não é número
  const numbers = value.replace(/\D/g, '');

  // Limita a 8 dígitos (DDMMYYYY)
  const limited = numbers.slice(0, 8);

  // Aplica a máscara DD/MM/YYYY
  if (limited.length <= 2) {
    return limited;
  }

  if (limited.length <= 4) {
    return `${limited.slice(0, 2)}/${limited.slice(2)}`;
  }

  return `${limited.slice(0, 2)}/${limited.slice(2, 4)}/${limited.slice(4)}`;
}

