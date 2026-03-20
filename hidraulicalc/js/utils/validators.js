export function validatePositiveNumber(value) {
  const num = parseFloat(value);
  if (isNaN(num)) return { valid: false, error: 'Debe ser un número' };
  if (num <= 0) return { valid: false, error: 'Debe ser mayor a 0' };
  if (!isFinite(num)) return { valid: false, error: 'Valor inválido' };
  return { valid: true, value: num };
}

export function validateDimension(value, dimensionName) {
  const result = validatePositiveNumber(value);
  if (!result.valid) {
    return {
      valid: false,
      error: `${dimensionName} inválido: ${result.error}`
    };
  }
  return { valid: true, value: result.value };
}

export function validateAllDimensions(dimensions) {
  const errors = {};
  let isValid = true;

  for (const [key, value] of Object.entries(dimensions)) {
    const result = validateDimension(value, key);
    if (!result.valid) {
      errors[key] = result.error;
      isValid = false;
    }
  }

  return { valid: isValid, errors };
}
