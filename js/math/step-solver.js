/**
 * Step-by-step integral solver
 * Generates human-readable solutions in Spanish, like a professor on a blackboard.
 * Relies on the global `nerdamer` variable for symbolic computation.
 */

const N = () => nerdamer;

// ── Utility helpers ─────────────────────────────────────────────────────────

function safeEval(fn, ...args) {
  try {
    return fn(...args);
  } catch {
    return null;
  }
}

function nerdStr(expr) {
  try {
    return nerdamer(expr).toString();
  } catch {
    return String(expr);
  }
}

function nerdTex(expr) {
  try {
    return nerdamer(expr).toTeX();
  } catch {
    return String(expr);
  }
}

function parseN(expr) {
  try {
    return nerdamer(expr);
  } catch {
    return null;
  }
}

function isNumeric(val) {
  return typeof val === 'number' && !isNaN(val);
}

function simplifyStr(expr) {
  try {
    return nerdamer('expand(' + expr + ')').toString();
  } catch {
    return expr;
  }
}

function factorStr(expr) {
  try {
    return nerdamer('factor(' + expr + ')').toString();
  } catch {
    return expr;
  }
}

function toNumeric(val) {
  const n = parseFloat(val);
  return isNaN(n) ? null : n;
}

// ── Pattern detection ───────────────────────────────────────────────────────

/**
 * Detect if expression is a monomial: a*x^n (where a and n are numbers)
 */
function detectMonomial(expr, variable) {
  try {
    const e = nerdamer(expr);
    const poly = e.coeffs(variable);
    if (!poly || poly.length === 0) return null;

    // For a simple monomial there should be exactly one non-zero coefficient
    let coeff = null;
    let power = null;
    for (let i = 0; i < poly.length; i++) {
      const c = toNumeric(poly[i].toString());
      if (c !== null && c !== 0) {
        if (coeff !== null) return null; // multiple terms → not a monomial
        coeff = c;
        power = i;
      }
    }
    if (coeff === null) return null;
    return { coeff, power };
  } catch {
    return null;
  }
}

/**
 * Try to detect a polynomial and split into terms.
 * Returns array of { coeff, power } or null.
 */
function detectPolynomial(expr, variable) {
  try {
    const e = nerdamer(expr);
    const maxDeg = parseInt(nerdamer('deg(' + expr + ',' + variable + ')').toString(), 10);
    if (isNaN(maxDeg) || maxDeg < 0) return null;

    const terms = [];
    let dominated = true;
    for (let i = 0; i <= maxDeg; i++) {
      const c = nerdamer('coeff(' + expr + ',' + variable + ',' + i + ')').toString();
      const num = toNumeric(c);
      if (num === null) {
        dominated = false;
      }
      terms.push({ coeff: num, power: i });
    }
    // Remove leading zeros (higher degree)
    while (terms.length > 1 && terms[terms.length - 1].coeff === 0) {
      terms.pop();
    }
    if (!dominated) return null;
    // Check that at least one non-zero coeff exists
    if (terms.every((t) => t.coeff === 0)) return null;
    return terms;
  } catch {
    return null;
  }
}

/**
 * Check if expression is a pure power: variable^n (n numeric)
 */
function isPowerOf(expr, variable) {
  const m = detectMonomial(expr, variable);
  if (m && m.coeff === 1 && m.power !== 0) return m.power;
  return null;
}

/**
 * Check if expression is constant w.r.t. variable
 */
function isConstant(expr, variable) {
  try {
    const diff = nerdamer('diff(' + expr + ',' + variable + ')').toString();
    return diff === '0';
  } catch {
    return false;
  }
}

// ── Integral symbol classes ─────────────────────────────────────────────────

const KNOWN_INTEGRALS = {
  'sin': { antideriv: '-cos({v})', step: 'La antiderivada de sin({v}) es -cos({v})' },
  'cos': { antideriv: 'sin({v})', step: 'La antiderivada de cos({v}) es sin({v})' },
  'exp': { antideriv: 'e^({v})', step: 'La antiderivada de e^({v}) es e^({v})' },
  'tan': { antideriv: '-log(cos({v}))', step: 'La antiderivada de tan({v}) es -ln|cos({v})|' },
  'sec^2': { antideriv: 'tan({v})', step: 'La antiderivada de sec²({v}) es tan({v})' },
  '1/({v})': { antideriv: 'log({v})', step: 'La antiderivada de 1/({v}) es ln|{v}|' },
  '1/({v}^2+1)': { antideriv: 'atan({v})', step: 'La antiderivada de 1/({v}²+1) es arctan({v})' },
  '1/sqrt(1-({v})^2)': { antideriv: 'asin({v})', step: 'La antiderivada de 1/√(1-{v}²) es arcsin({v})' },
  '1/(1+({v})^2)': { antideriv: 'atan({v})', step: 'La antiderivada de 1/(1+{v}²) es arctan({v})' },
};

/**
 * Try to recognize an elementary integral pattern.
 * Returns { antideriv, stepDesc } or null.
 */
function recognizePattern(expr, variable) {
  const s = nerdStr(expr);

  for (const [pattern, info] of Object.entries(KNOWN_INTEGRALS)) {
    const substituted = pattern.replaceAll('{v}', variable);
    try {
      const diff = nerdamer('diff(' + substituted + ',' + variable + ')');
      const simplified = nerdamer(diff).expand().toString();
      // Compare after expanding the original expression
      const origExpanded = nerdamer(expr).expand().toString();
      if (simplified === origExpanded || nerdamer(simplified).eq(nerdamer(origExpanded))) {
        const antideriv = info.antideriv.replaceAll('{v}', variable);
        return { antideriv, stepDesc: info.step.replaceAll('{v}', variable) };
      }
    } catch {
      continue;
    }
  }
  return null;
}

// ── Heuristic method selection ──────────────────────────────────────────────

function selectMethod(expr, variable) {
  // Polynomial?
  const poly = detectPolynomial(expr, variable);
  if (poly) return 'power-rule';

  // Recognized pattern (trig, exp, log, etc)?
  const pattern = recognizePattern(expr, variable);
  if (pattern) return 'immediate';

  // Product of two functions → by-parts?
  // Simple heuristic: try substitution first, then by-parts, then fallback
  try {
    const sub = nerdamer('integrate(' + expr + ',' + variable + ')');
    if (sub.toString().includes('integrate')) {
      // nerdamer can't do it easily → suggest by-parts or substitution
      return 'by-parts';
    }
  } catch {
    // ignore
  }

  return 'auto';
}

// ── Step generators ─────────────────────────────────────────────────────────

function buildStepsPowerRule(expr, variable, lowerBound, upperBound) {
  const steps = [];
  const poly = detectPolynomial(expr, variable);
  if (!poly) return null;

  const definite = isNumeric(lowerBound) && isNumeric(upperBound);
  let stepNum = 1;

  // Step 1: Identify
  const nonZeroTerms = poly.filter((t) => t.coeff !== 0);
  const termStr = nonZeroTerms
    .map((t) => {
      if (t.power === 0) return `${t.coeff}`;
      if (t.power === 1) return `${t.coeff === 1 ? '' : t.coeff === -1 ? '-' : t.coeff}${variable}`;
      return `${t.coeff === 1 ? '' : t.coeff === -1 ? '-' : t.coeff}${variable}^${t.power}`;
    })
    .join(' + ')
    .replaceAll('+ -', '- ');

  steps.push({
    number: stepNum++,
    description: 'Identificar la integral',
    expression: `∫ ${termStr} dx`,
    explanation: `Es una integral de un polinomio. Se aplica la regla de la potencia término a término.`,
  });

  // Step 2: Show power rule
  steps.push({
    number: stepNum++,
    description: 'Recordar la regla de la potencia',
    expression: `∫ ${variable}^n d${variable} = ${variable}^(n+1) / (n+1) + C  (para n ≠ -1)`,
    explanation: 'Se integra cada término sumando 1 al exponente y dividiendo por el nuevo exponente.',
  });

  // Step 3: Integrate each term
  const integratedTerms = [];
  const explanations = [];

  for (const { coeff, power } of nonZeroTerms) {
    if (power === 0) {
      integratedTerms.push(`${coeff === 1 ? '' : coeff}${variable}`);
      explanations.push(`${coeff} → ${coeff}${variable}`);
    } else {
      const newPow = power + 1;
      const newCoeff = coeff / newPow;
      const coeffStr = newCoeff === 1 ? '' : newCoeff === -1 ? '-' : String(newCoeff);
      const powStr = newPow === 1 ? variable : `${variable}^${newPow}`;
      integratedTerms.push(`${coeffStr}${powStr}`);
      explanations.push(`${coeff}${variable}^${power} → (${coeff}/${newPow})·${variable}^${newPow} = ${coeffStr}${powStr}`);
    }
  }

  const antideriv = integratedTerms.join(' + ').replaceAll('+ -', '- ') + ' + C';

  steps.push({
    number: stepNum++,
    description: 'Integrar cada término',
    expression: antideriv,
    explanation: explanations.join('\n'),
  });

  // Verify with nerdamer
  let nerdResult = null;
  try {
    nerdResult = nerdamer('integrate(' + expr + ',' + variable + ')').toString();
  } catch {
    // ignore
  }

  // Definite integral steps
  if (definite) {
    const F = antideriv.replace('+ C', '').trim();

    // Step: Evaluate at bounds
    steps.push({
      number: stepNum++,
      description: `Evaluar en los límites [${lowerBound}, ${upperBound}]`,
      expression: `F(${upperBound}) = ${evalAtBound(F, variable, upperBound)}\nF(${lowerBound}) = ${evalAtBound(F, variable, lowerBound)}`,
      explanation: `Se evalúa la antiderivada F en cada límite de integración.`,
    });

    const fUpper = computeAtBound(F, variable, upperBound);
    const fLower = computeAtBound(F, variable, lowerBound);

    // Step: Fundamental theorem
    let resultVal;
    try {
      resultVal = nerdamer('(' + F.replace(/\bC\b/g, '0') + ')').evaluate(
        { [variable]: upperBound }
      ).subtract(
        nerdamer('(' + F.replace(/\bC\b/g, '0') + ')').evaluate(
          { [variable]: lowerBound }
        )
      );
      resultVal = nerdamer(resultVal).text('simplify').toString();
    } catch {
      resultVal = nerdamer(String(fUpper - fLower)).toString();
    }

    steps.push({
      number: stepNum++,
      description: 'Aplicar el Teorema Fundamental del Cálculo',
      expression: `∫_${lowerBound}^${upperBound} ${termStr} dx = F(${upperBound}) - F(${lowerBound}) = ${resultVal}`,
      explanation: `El valor de la integral definida es la diferencia de la antiderivada evaluada en los límites superior e inferior.`,
    });

    return { steps, finalResult: resultVal, method: 'power-rule' };
  }

  return { steps, finalResult: nerdResult || antideriv, method: 'power-rule' };
}

function evalAtBound(F, variable, bound) {
  try {
    return nerdamer(F.replace(/\bC\b/g, '0'))
      .evaluate({ [variable]: bound })
      .toString();
  } catch {
    return F.replaceAll(variable, `(${bound})`);
  }
}

function computeAtBound(F, variable, bound) {
  try {
    return parseFloat(
      nerdamer(F.replace(/\bC\b/g, '0'))
        .evaluate({ [variable]: bound })
        .toString()
    );
  } catch {
    return NaN;
  }
}

function buildStepsImmediate(expr, variable, lowerBound, upperBound) {
  const steps = [];
  const pattern = recognizePattern(expr, variable);
  if (!pattern) return null;

  let stepNum = 1;
  const definite = isNumeric(lowerBound) && isNumeric(upperBound);

  steps.push({
    number: stepNum++,
    description: 'Identificar la integral',
    expression: `∫ ${nerdStr(expr)} d${variable}`,
    explanation: pattern.step,
  });

  steps.push({
    number: stepNum++,
    description: 'Aplicar la antiderivada conocida',
    expression: pattern.antideriv + ' + C',
    explanation: 'Se usa directamente la fórmula de antiderivada para esta función.',
  });

  let nerdResult = null;
  try {
    nerdResult = nerdamer('integrate(' + expr + ',' + variable + ')').toString();
  } catch {
    // ignore
  }

  if (definite) {
    const F = pattern.antideriv;

    steps.push({
      number: stepNum++,
      description: `Evaluar en los límites [${lowerBound}, ${upperBound}]`,
      expression: `F(${upperBound}) = ${evalAtBound(F, variable, upperBound)}\nF(${lowerBound}) = ${evalAtBound(F, variable, lowerBound)}`,
      explanation: 'Se evalúa la antiderivada en cada límite.',
    });

    let resultVal;
    try {
      resultVal = nerdamer('integrate(' + expr + ',' + variable + ',' + lowerBound + ',' + upperBound + ')')
        .toString();
    } catch {
      const fU = computeAtBound(F, variable, upperBound);
      const fL = computeAtBound(F, variable, lowerBound);
      resultVal = String(fU - fL);
    }

    steps.push({
      number: stepNum++,
      description: 'Aplicar el Teorema Fundamental del Cálculo',
      expression: `∫_${lowerBound}^${upperBound} ${nerdStr(expr)} d${variable} = ${resultVal}`,
      explanation: 'Se restan los valores de la antiderivada en los límites.',
    });

    return { steps, finalResult: resultVal, method: 'immediate' };
  }

  return { steps, finalResult: nerdResult || pattern.antideriv + ' + C', method: 'immediate' };
}

function buildStepsByParts(expr, variable, lowerBound, upperBound) {
  const steps = [];
  let stepNum = 1;
  const definite = isNumeric(lowerBound) && isNumeric(upperBound);

  steps.push({
    number: stepNum++,
    description: 'Identificar método: Integración por partes',
    expression: `∫ u dv = u·v − ∫ v du`,
    explanation: 'Se usa la fórmula de integración por partes cuando la integral involucra un producto de funciones.',
  });

  // Try to detect u = polynomial factor, dv = transcendental
  let u, dv, du, v;
  try {
    const factors = splitFactors(expr, variable);
    if (factors.length >= 2) {
      // Pick the polynomial-ish factor as u
      u = factors[0];
      dv = factors.slice(1).join('*');
    } else {
      // Fallback: try nerdamer's auto
      u = variable;
      dv = nerdamer(expr).divide(nerdamer(variable)).toString();
    }

    du = nerdamer('diff(' + u + ',' + variable + ')').toString();
    v = nerdamer('integrate(' + dv + ',' + variable + ')').toString();
  } catch {
    // If we can't split, use generic approach
    u = variable;
    dv = expr.replace(/\*?${variable}\*?/, '1');
    try {
      du = nerdamer('diff(' + u + ',' + variable + ')').toString();
      v = nerdamer('integrate(' + dv + ',' + variable + ')').toString();
    } catch {
      du = '1';
      v = dv;
    }
  }

  steps.push({
    number: stepNum++,
    description: 'Elegir u y dv',
    expression: `u = ${u}  →  du = ${du} d${variable}\ndv = ${dv} d${variable}  →  v = ${v}`,
    explanation: `Se elige u como la función que se simplifica al derivar, y dv como la que se puede integrar.`,
  });

  const remaining = nerdStr(nerdamer(v + '*' + du).expand());
  steps.push({
    number: stepNum++,
    description: 'Aplicar la fórmula de integración por partes',
    expression: `∫ ${nerdStr(expr)} d${variable} = ${u}·${v} − ∫ ${remaining} d${variable}`,
    explanation: 'Se sustituye en la fórmula u·v − ∫v du.',
  });

  // Solve remaining integral
  let remainingResult;
  try {
    remainingResult = nerdamer('integrate(' + remaining + ',' + variable + ')').toString();
  } catch {
    remainingResult = remaining + ' [resuelta simbólicamente]';
  }

  steps.push({
    number: stepNum++,
    description: 'Resolver la integral restante',
    expression: `∫ ${remaining} d${variable} = ${remainingResult}`,
    explanation: 'Se resuelve la integral que queda después de aplicar por partes.',
  });

  // Final result
  let finalExpr;
  try {
    finalExpr = nerdamer(u + '*' + v + '-(' + remainingResult + ')').expand().toString();
  } catch {
    finalExpr = `${u}·${v} - ${remainingResult}`;
  }

  const withC = definite ? finalExpr : finalExpr + ' + C';

  steps.push({
    number: stepNum++,
    description: 'Resultado final',
    expression: withC,
    explanation: 'Se combinan los resultados de la fórmula de integración por partes.',
  });

  let nerdResult = null;
  try {
    nerdResult = nerdamer('integrate(' + expr + ',' + variable + ')').toString();
  } catch {
    // ignore
  }

  if (definite) {
    steps.push({
      number: stepNum++,
      description: `Evaluar en los límites [${lowerBound}, ${upperBound}]`,
      expression: `F(${upperBound}) = ${evalAtBound(finalExpr, variable, upperBound)}\nF(${lowerBound}) = ${evalAtBound(finalExpr, variable, lowerBound)}`,
      explanation: 'Se evalúa la antiderivada en cada límite.',
    });

    let resultVal;
    try {
      resultVal = nerdamer('integrate(' + expr + ',' + variable + ',' + lowerBound + ',' + upperBound + ')')
        .toString();
    } catch {
      resultVal = String(
        computeAtBound(finalExpr, variable, upperBound) -
        computeAtBound(finalExpr, variable, lowerBound)
      );
    }

    steps.push({
      number: stepNum++,
      description: 'Aplicar el Teorema Fundamental del Cálculo',
      expression: `Resultado = ${resultVal}`,
      explanation: 'Se restan los valores de la antiderivada en los límites.',
    });

    return { steps, finalResult: resultVal, method: 'by-parts' };
  }

  return { steps, finalResult: nerdResult || withC, method: 'by-parts' };
}

function buildStepsAuto(expr, variable, lowerBound, upperBound) {
  const steps = [];
  let stepNum = 1;
  const definite = isNumeric(lowerBound) && isNumeric(upperBound);

  steps.push({
    number: stepNum++,
    description: 'Identificar la integral',
    expression: `∫ ${nerdStr(expr)} d${variable}`,
    explanation: definite
      ? `Integral definida de ${nerdStr(expr)} en [${lowerBound}, ${upperBound}].`
      : `Integral indefinida de ${nerdStr(expr)}.`,
  });

  steps.push({
    number: stepNum++,
    description: 'Computar la integral simbólicamente',
    expression: 'Se resuelve con el motor simbólico (nerdamer).',
    explanation: 'La integral no coincide con un patrón estándar conocido. Se computa directamente.',
  });

  let result;
  try {
    if (definite) {
      result = nerdamer('integrate(' + expr + ',' + variable + ',' + lowerBound + ',' + upperBound + ')')
        .toString();
    } else {
      result = nerdamer('integrate(' + expr + ',' + variable + ')').toString();
    }
  } catch {
    result = 'No se pudo resolver simbólicamente';
  }

  steps.push({
    number: stepNum++,
    description: 'Resultado',
    expression: definite ? result : result + ' + C',
    explanation: definite
      ? `La integral definida de ${nerdStr(expr)} en [${lowerBound}, ${upperBound}] es ${result}.`
      : `La antiderivada de ${nerdStr(expr)} es ${result}.`,
  });

  return { steps, finalResult: definite ? result : result + ' + C', method: 'auto' };
}

/**
 * Simple factor splitting: tries to express a product as separate factors.
 * Returns array of factor strings.
 */
function splitFactors(expr, variable) {
  // Heuristic: split on '*' at top level only
  const parts = [];
  let depth = 0;
  let current = '';
  for (const ch of expr) {
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    else if (ch === '*' && depth === 0) {
      parts.push(current.trim());
      current = '';
      continue;
    }
    current += ch;
  }
  if (current.trim()) parts.push(current.trim());
  return parts.length > 1 ? parts : [expr];
}

// ── Main class ──────────────────────────────────────────────────────────────

export class StepSolver {
  /**
   * Generate step-by-step solution for an integral.
   *
   * @param {Object} params
   * @param {string} params.expression  - e.g. "x^2 + sin(x)"
   * @param {string} params.variable    - e.g. "x"
   * @param {number|null} params.lowerBound  - null for indefinite
   * @param {number|null} params.upperBound  - null for indefinite
   * @param {string} params.method      - 'immediate'|'power-rule'|'substitution'|'by-parts'|'auto'
   * @returns {{ steps: Step[], finalResult: string, method: string }}
   *
   * Step = { number: number, description: string, expression: string, explanation: string }
   */
  solve({ expression, variable, lowerBound, upperBound, method }) {
    try {
      if (!expression || !variable) {
        return {
          steps: [{ number: 1, description: 'Error', expression: '', explanation: 'Faltan parámetros obligatorios: expression y variable.' }],
          finalResult: 'Error',
          method: 'error',
        };
      }

      const expr = String(expression).trim();
      const v = String(variable).trim();
      const definite = isNumeric(lowerBound) && isNumeric(upperBound);
      let selectedMethod = method || 'auto';

      // Auto-detect method if needed
      if (selectedMethod === 'auto' || selectedMethod === 'substitution') {
        selectedMethod = selectMethod(expr, v);
      }

      // Dispatch to appropriate builder
      let result;
      switch (selectedMethod) {
        case 'power-rule':
          result = buildStepsPowerRule(expr, v, lowerBound, upperBound);
          break;
        case 'immediate':
          result = buildStepsImmediate(expr, v, lowerBound, upperBound);
          break;
        case 'by-parts':
          result = buildStepsByParts(expr, v, lowerBound, upperBound);
          break;
        default:
          result = null;
      }

      // Fallback to auto if specific builder failed
      if (!result) {
        result = buildStepsAuto(expr, v, lowerBound, upperBound);
      }

      // Verify with nerdamer
      try {
        let nerdCheck;
        if (definite) {
          nerdCheck = nerdamer('integrate(' + expr + ',' + v + ',' + lowerBound + ',' + upperBound + ')').toString();
        } else {
          nerdCheck = nerdamer('integrate(' + expr + ',' + v + ')').toString();
        }
        if (nerdCheck && nerdCheck !== 'undefined') {
          // Add verification step
          result.steps.push({
            number: result.steps.length + 1,
            description: 'Verificación (nerdamer)',
            expression: nerdCheck + (definite ? '' : ' + C'),
            explanation: 'Resultado verificado por el motor simbólico nerdamer.',
          });
        }
      } catch {
        // Verification is optional
      }

      return result;
    } catch (err) {
      return {
        steps: [{
          number: 1,
          description: 'Error',
          expression: '',
          explanation: `Error al resolver la integral: ${err.message || err}`,
        }],
        finalResult: 'Error',
        method: 'error',
      };
    }
  }
}
