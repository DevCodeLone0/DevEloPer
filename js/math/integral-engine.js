/**
 * IntegralEngine - Calculus integral calculator powered by nerdamer-prime.
 *
 * nerdamer is loaded globally via <script> tag (NOT an ES module).
 * All methods are synchronous and wrap nerdamer calls in try/catch.
 *
 * @module IntegralEngine
 */

export class IntegralEngine {

  /**
   * Preprocess user input to nerdamer-compatible format.
   * Converts common notations people naturally write.
   *
   * @param {string} expression - Raw user input
   * @returns {string} nerdamer-compatible expression
   * @private
   */
  _preprocess(expression) {
    if (!expression || typeof expression !== 'string') return '';

    let expr = expression.trim();

    // Superscript digits → caret notation
    const superscripts = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
    expr = expr.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, m => '^' + [...m].map(c => superscripts[c] || c).join(''));
    expr = expr.replace(/\^(\d+)\^(\d+)/g, (_, a, b) => `^${a}${b}`); // fix double caret

    // Superscript x → ^x for eˣ
    expr = expr.replace(/eˣ/g, 'e^x');

    // Spanish function names → English
    expr = expr.replace(/\bsen\s*\(/gi, 'sin(');
    expr = expr.replace(/\bcoseno\s*\(/gi, 'cos(');
    expr = expr.replace(/\bseno\s*\(/gi, 'sin(');

    // ln → log (nerdamer uses log for natural log)
    expr = expr.replace(/\bln\s*\(/g, 'log(');

    // √(...) or sqrt(...) → (...)^(1/2)
    expr = expr.replace(/√\s*\(([^)]+)\)/g, '($1)^(1/2)');
    expr = expr.replace(/√\s*(\d+)/g, '($1)^(1/2)');
    expr = expr.replace(/sqrt\s*\(([^)]+)\)/g, '($1)^(1/2)');

    // π → pi
    expr = expr.replace(/π/g, 'pi');

    // × → *  and  ÷ → /
    expr = expr.replace(/×/g, '*');
    expr = expr.replace(/÷/g, '/');

    // Implicit multiplication: 2x → 2*x, 3sin → 3*sin, x( → x*(, )( → )*(  but NOT e^x
    expr = expr.replace(/(\d)([a-zA-Z(])/g, '$1*$2');
    expr = expr.replace(/(\d)\(/g, '$1*(');
    expr = expr.replace(/\)(\d)/g, ')*$1');
    expr = expr.replace(/\)([a-zA-Z])/g, ')*$1');
    expr = expr.replace(/\)\(/g, ')*(');
    expr = expr.replace(/x\(/g, 'x*(');

    // Remove spaces around operators (nerdamer is picky)
    expr = expr.replace(/\s+/g, '');

    // Fix e*^x → e^x (from implicit multiplication of e)
    expr = expr.replace(/e\*\^/g, 'e^');
    expr = expr.replace(/e\*x/g, 'e^x');

    // Fix log* → log (from implicit multiplication)
    expr = expr.replace(/log\*/g, 'log');
    expr = expr.replace(/sin\*/g, 'sin');
    expr = expr.replace(/cos\*/g, 'cos');
    expr = expr.replace(/tan\*/g, 'tan');

    return expr;
  }

  /**
   * Compute the indefinite integral of an expression with respect to a variable.
   *
   * @param {string} expression - The integrand (e.g. "x^2", "sin(x)", "3*x+1").
   * @param {string} variable - The variable of integration (e.g. "x").
   * @returns {{ result: string, latex: string, raw: string }}
   *   - result: human-readable string ending with " + C"
   *   - latex: LaTeX representation (without the constant)
   *   - raw: the raw symbolic result without the constant
   */
  indefiniteIntegral(expression, variable) {
    const fallback = { result: 'No se pudo calcular la integral', latex: '', raw: '' };

    try {
      if (!expression || !variable) {
        return { ...fallback, result: 'Se requiere expresión y variable' };
      }

      // Verificar que nerdamer esté disponible
      if (typeof nerdamer !== 'function') {
        console.error('[IntegralEngine] nerdamer no es función:', typeof nerdamer, nerdamer);
        return { ...fallback, result: 'Error: librería de cálculo no cargada' };
      }

      const cleanExpr = this._preprocess(expression);
      console.log('[IntegralEngine] Processing:', { expression, cleanExpr, variable });

      // Usar nerdamer para integrar - formato: integrate(expr, variable)
      // La variable debe pasarse como string
      const integralExpr = 'integrate(' + cleanExpr + ',' + variable + ')';
      console.log('[IntegralEngine] Calling nerdamer:', integralExpr);
      
      const integrated = nerdamer(integralExpr);
      const raw = this._cleanResult(integrated.text());
      const latex = integrated.toTeX ? integrated.toTeX() : raw;

      return {
        result: `${raw} + C`,
        latex,
        raw,
      };
    } catch (err) {
      console.error('[IntegralEngine] Error:', err);
      return { ...fallback, result: `Error: ${err.message || err}` };
    }
  }

  /**
   * Compute the definite integral of an expression over [a, b].
   *
   * Strategy: compute the indefinite integral F(x), then evaluate F(b) - F(a).
   *
   * @param {string} expression - The integrand.
   * @param {string} variable - The variable of integration.
   * @param {number|string} a - Lower bound.
   * @param {number|string} b - Upper bound.
   * @returns {{ result: string, numericValue: number|null, symbolicValue: string, latex: string }}
   *   - result: string representation of the evaluated integral
   *   - numericValue: numeric result if evaluable, otherwise null
   *   - symbolicValue: symbolic form before numeric evaluation
   *   - latex: LaTeX representation
   */
  definiteIntegral(expression, variable, a, b) {
    const fallback = {
      result: 'No se pudo calcular la integral definida',
      numericValue: null,
      symbolicValue: '',
      latex: '',
    };

    try {
      if (!expression || !variable) {
        return { ...fallback, result: 'Se requiere expresión y variable' };
      }

      // Verificar que nerdamer esté disponible
      if (typeof nerdamer !== 'function') {
        console.error('[IntegralEngine] nerdamer no es función:', typeof nerdamer);
        return { ...fallback, result: 'Error: librería de cálculo no cargada' };
      }

      const numA = Number(a);
      const numB = Number(b);

      if (Number.isNaN(numA) || Number.isNaN(numB)) {
        return { ...fallback, result: 'Los límites deben ser números válidos' };
      }

      const cleanExpr = this._preprocess(expression);
      console.log('[IntegralEngine] Definite:', { expression, cleanExpr, variable, a: numA, b: numB });

      // Usar nerdamer para integral definida - formato: defint(expr, variable, a, b)
      const defintExpr = 'defint(' + cleanExpr + ',' + variable + ',' + numA + ',' + numB + ')';
      console.log('[IntegralEngine] Calling nerdamer:', defintExpr);
      
      const result = nerdamer(defintExpr);
      const resultText = this._cleanResult(result.text());

      let numericValue = null;
      try {
        const evaluated = result.evaluate();
        numericValue = Number(evaluated.text());
        if (Number.isNaN(numericValue)) {
          numericValue = null;
        }
      } catch {
        try {
          numericValue = Number(resultText);
          if (Number.isNaN(numericValue)) numericValue = null;
        } catch { /* symbolic only */ }
      }

      // Also compute the indefinite integral for display
      const indefinite = nerdamer('integrate(' + cleanExpr + ',' + variable + ')');
      const indefiniteText = this._cleanResult(indefinite.text());

      const latex = result.toTeX ? result.toTeX() : resultText;

      return {
        result: resultText,
        numericValue,
        symbolicValue: `${indefiniteText}|_${numA}^${numB}`,
        latex,
      };
    } catch (err) {
      return { ...fallback, result: `Error: ${err.message || err}` };
    }
  }

  /**
   * Heuristic detection of which integration method is most likely to apply.
   *
   * This is a teaching aid — it inspects the string form of the expression
   * and suggests the simplest applicable technique.
   *
   * @param {string} expression - The integrand string.
   * @returns {{ method: string, description: string, hint: string }}
   *   - method: one of 'power-rule', 'immediate', 'substitution', 'by-parts', 'unknown'
   *   - description: human-readable explanation of the method
   *   - hint: a tip to help the user proceed
   */
  detectMethod(expression) {
    const unknown = {
      method: 'unknown',
      description: 'Could not determine a standard integration method.',
      hint: 'Try substitution or integration by parts. If stuck, check tables of integrals.',
    };

    try {
      if (!expression || typeof expression !== 'string') {
        return unknown;
      }

      const expr = expression.replace(/\s+/g, '').toLowerCase();

      // --- Power rule: x^n where n != -1 (also covers plain "x") ---
      if (/^[+-]?\d*\*?x(\^[-+]?\d+(\.\d+)?)?$/.test(expr)) {
        // Exclude x^-1 (which is ln)
        if (!/x\^-1$/.test(expr)) {
          return {
            method: 'power-rule',
            description: 'Power rule: ∫xⁿ dx = xⁿ⁺¹/(n+1) + C',
            hint: 'Add 1 to the exponent, then divide by the new exponent.',
          };
        }
      }

      // --- Immediate: basic trig, exponential, 1/x ---
      const immediatePatterns = [
        { re: /sin\s*\(\s*x\s*\)/, label: 'sin(x)' },
        { re: /cos\s*\(\s*x\s*\)/, label: 'cos(x)' },
        { re: /e\s*\^\s*x/, label: 'eˣ' },
        { re: /1\s*\/\s*x/, label: '1/x → ln' },
        { re: /sec\s*\(\s*x\s*\)\s*\^\s*2|sec\^2\s*\(\s*x\s*\)/, label: 'sec²(x)' },
        { re: /csc\s*\(\s*x\s*\)\s*\^\s*2|csc\^2\s*\(\s*x\s*\)/, label: 'csc²(x)' },
        { re: /1\s*\/\s*\(?\s*1\s*[+-]\s*x\s*\^\s*2\s*\)?/, label: '1/(1±x²)' },
      ];

      for (const { re } of immediatePatterns) {
        if (re.test(expr)) {
          // Only return immediate if expression is a single simple term
          const terms = expr.split(/(?=[+-])/);
          if (terms.length <= 2) {
            return {
              method: 'immediate',
              description: 'Direct antiderivative from a standard integral table.',
              hint: 'Recognise the pattern and apply the known antiderivative directly.',
            };
          }
        }
      }

      // --- Substitution (chain rule inside): f(g(x)) * g'(x) ---
      // Heuristic: composition of functions like sin(…), e^(…), (…)^n
      if (/\b(sin|cos|tan|sec|csc|cot|ln|log|e)\s*\(\s*[^x][^)]*\)/.test(expr)) {
        return {
          method: 'substitution',
          description: 'u-substitution: the integrand contains a composite function.',
          hint: 'Let u = inner function, compute du, and rewrite the integral in terms of u.',
        };
      }

      // Nested power: (something)^n where something != plain x
      if (/\([^x)]+\)\s*\^\s*\d+/.test(expr)) {
        return {
          method: 'substitution',
          description: 'u-substitution: a raised compound expression.',
          hint: 'Let u = the base expression and proceed with substitution.',
        };
      }

      // --- Integration by parts: product of two function types ---
      const funcPatterns = [
        /x\s*\^\s*\d+/,
        /sin\s*\(/,
        /cos\s*\(/,
        /e\s*\^\s*x/,
        /ln\s*\(/,
        /log\s*\(/,
        /arctan\s*\(/,
        /arcsin\s*\(/,
        /arccos\s*\(/,
      ];

      let matchCount = 0;
      for (const p of funcPatterns) {
        if (p.test(expr)) matchCount++;
      }

      // Products: x^n * trig or x^n * e^x or x^n * ln(x)
      if (matchCount >= 2 && /\*/.test(expr)) {
        return {
          method: 'by-parts',
          description: 'Integration by parts: ∫u dv = uv − ∫v du.',
          hint: 'Choose u (differentiate to simplify) and dv (integrate easily). Apply the formula.',
        };
      }

      // If there's a single operator between known function types
      if (matchCount >= 2) {
        return {
          method: 'by-parts',
          description: 'Integration by parts: product of different function families.',
          hint: 'Pick u as the function that simplifies when differentiated.',
        };
      }

      return unknown;
    } catch {
      return unknown;
    }
  }

  /**
   * Validate that a string is a parseable mathematical expression.
   *
   * Attempts to parse the expression with nerdamer. Returns a diagnostic
   * object so callers can show meaningful error messages.
   *
   * @param {string} expression - The expression string to validate.
   * @returns {{ valid: boolean, error?: string, parsed?: string }}
   *   - valid: true if nerdamer can parse it
   *   - error: description of the parse error (when valid is false)
   *   - parsed: cleaned-up text form (when valid is true)
   */
  validateExpression(expression) {
    try {
      if (expression === undefined || expression === null) {
        return { valid: false, error: 'Expression is null or undefined' };
      }

      if (typeof expression !== 'string') {
        return { valid: false, error: 'Expression must be a string' };
      }

      const trimmed = expression.trim();

      if (trimmed.length === 0) {
        return { valid: false, error: 'Expression is empty' };
      }

      const cleanExpr = this._preprocess(trimmed);
      const parsed = nerdamer(cleanExpr);
      const text = this._cleanResult(parsed.text());

      return { valid: true, parsed: text };
    } catch (err) {
      return {
        valid: false,
        error: err.message || 'Failed to parse expression',
      };
    }
  }

  /**
   * Clean nerdamer's internal text output into a friendlier form.
   *
   * nerdamer sometimes emits tokens like `log(` (natural log) and
   * leaves formatting artefacts. This method normalises the output.
   *
   * @param {string} raw - Raw text from nerdamer's .text().
   * @returns {string} Cleaned expression string.
   * @private
   */
  _cleanResult(raw) {
    if (!raw || typeof raw !== 'string') return '';

    return raw
      .replace(/\blog\s*\(/g, 'ln(') // nerdamer uses log for natural log
      .replace(/\*\*/g, '^')          // normalise exponent notation
      .replace(/\babs\s*\(/g, '|')    // abs( → |  (cosmetic only)
      .trim();
  }
}
