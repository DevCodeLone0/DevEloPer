import { IntegralEngine } from '../math/integral-engine.js';
import { StepSolver } from '../math/step-solver.js';
import eventBus from '../core/event-bus.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: block;
    --bg-primary: #ffffff;
    --bg-secondary: #f3f4f6;
    --bg-glass: rgba(255, 255, 255, 0.7);
    --bg-glass-border: rgba(255, 255, 255, 0.3);
    --border: #e2e8f0;
    --text-primary: #1f2937;
    --text-secondary: #64748b;
    --accent-color: #4F46E5;
    --accent-light: rgba(79, 70, 229, 0.08);
    --danger: #ef4444;
    --success: #10b981;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  }

  :host([data-theme="dark"]) {
    --bg-primary: #1f2937;
    --bg-secondary: #374151;
    --bg-glass: rgba(31, 41, 55, 0.75);
    --bg-glass-border: rgba(75, 85, 99, 0.3);
    --border: #4b5563;
    --text-primary: #f9fafb;
    --text-secondary: #9ca3af;
    --accent-light: rgba(79, 70, 229, 0.15);
  }

  .integral-calculator {
    max-width: 1200px;
    margin: 0 auto;
    padding: 1.5rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .result-summary {
    background: var(--bg-glass);
    backdrop-filter: blur(16px);
    -webkit-backdrop-filter: blur(16px);
    border: 1px solid var(--bg-glass-border);
    border-radius: 16px;
    padding: 1.5rem 2rem;
    text-align: center;
    opacity: 0;
    transform: translateY(-8px);
    max-height: 0;
    overflow: hidden;
    transition: opacity 0.4s ease, transform 0.4s ease, max-height 0.4s ease, padding 0.4s ease, margin 0.4s ease;
    padding-top: 0;
    padding-bottom: 0;
    margin: 0;
  }

  .result-summary.visible {
    opacity: 1;
    transform: translateY(0);
    max-height: 300px;
    padding: 1.5rem 2rem;
  }

  .result-summary.error {
    border-color: var(--danger);
    background: rgba(239, 68, 68, 0.08);
  }

  .result-expression {
    font-size: 0.875rem;
    color: var(--text-secondary);
    margin-bottom: 0.5rem;
    letter-spacing: 0.02em;
  }

  .result-value {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--text-primary);
    word-break: break-word;
    font-family: 'KaTeX_Main', 'Times New Roman', 'Courier New', monospace;
  }

  .result-badge {
    display: inline-block;
    margin-top: 0.75rem;
    padding: 0.25rem 0.875rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
  }

  .result-badge.indefinite {
    background: linear-gradient(135deg, rgba(79, 70, 229, 0.15), rgba(124, 58, 237, 0.15));
    color: var(--accent-color);
  }

  .result-badge.definite {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(5, 150, 105, 0.15));
    color: var(--success);
  }

  .result-error {
    color: var(--danger);
    font-size: 0.9375rem;
    font-weight: 500;
  }

  .integral-results {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 1.5rem;
  }

  .loading-indicator {
    display: none;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
    padding: 1rem;
    color: var(--text-secondary);
    font-size: 0.875rem;
    font-weight: 500;
  }

  .loading-indicator.active {
    display: flex;
  }

  .loading-spinner {
    width: 20px;
    height: 20px;
    border: 2px solid var(--border);
    border-top-color: var(--accent-color);
    border-radius: 50%;
    animation: spin 0.7s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  @media (max-width: 768px) {
    .integral-results {
      grid-template-columns: 1fr;
    }

    .integral-calculator {
      padding: 1rem 0.5rem;
      gap: 1rem;
    }

    .result-summary.visible {
      padding: 1.25rem 1.25rem;
    }

    .result-value {
      font-size: 1.25rem;
    }
  }
</style>

<div class="integral-calculator">
  <slot name="input"></slot>

  <div class="result-summary" id="result-summary">
    <div class="result-expression" id="result-expression"></div>
    <div class="result-value" id="result-value"></div>
    <span class="result-badge" id="result-badge"></span>
  </div>

  <div class="loading-indicator" id="loading">
    <div class="loading-spinner"></div>
    <span>Calculando integral...</span>
  </div>

  <div class="integral-results">
    <slot name="graph"></slot>
    <slot name="steps"></slot>
  </div>
</div>
`;

class IntegralCalculator extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));

    this._integralEngine = new IntegralEngine();
    this._stepSolver = new StepSolver();
    this._resultSummary = this.shadowRoot.getElementById('result-summary');
    this._resultExpression = this.shadowRoot.getElementById('result-expression');
    this._resultValue = this.shadowRoot.getElementById('result-value');
    this._resultBadge = this.shadowRoot.getElementById('result-badge');
    this._loading = this.shadowRoot.getElementById('loading');

    this._boundOnCalculate = this._onCalculate.bind(this);
    this._boundThemeSync = this._syncTheme.bind(this);
  }

  connectedCallback() {
    this._assignSlotNames();

    eventBus.on('integral-calculate', this._boundOnCalculate);

    this._syncTheme();
    this._themeObserver = new MutationObserver(this._boundThemeSync);
    this._themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  }

  disconnectedCallback() {
    eventBus.off('integral-calculate', this._boundOnCalculate);

    if (this._themeObserver) {
      this._themeObserver.disconnect();
      this._themeObserver = null;
    }
  }

  /** @private */
  _assignSlotNames() {
    const input = this.querySelector('integral-input');
    const graph = this.querySelector('integral-graph');
    const steps = this.querySelector('integral-steps');

    if (input && !input.getAttribute('slot')) input.setAttribute('slot', 'input');
    if (graph && !graph.getAttribute('slot')) graph.setAttribute('slot', 'graph');
    if (steps && !steps.getAttribute('slot')) steps.setAttribute('slot', 'steps');
  }

  /** @private */
  _syncTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      this.setAttribute('data-theme', 'dark');
    } else {
      this.removeAttribute('data-theme');
    }
  }

  /** @private */
  async _onCalculate(detail) {
    const { expression, type, lowerBound, upperBound, variable } = detail;

    this._hideSummary();
    this._showLoading();

    try {
      const validation = this._integralEngine.validateExpression(expression);

      if (!validation.valid) {
        this._showError(`Expresión inválida: ${validation.error}`);
        this._hideLoading();
        return;
      }

      await new Promise((r) => setTimeout(r, 150));

      let integralResult;
      const isDefinite = type === 'definite' && lowerBound != null && upperBound != null;

      if (isDefinite) {
        integralResult = this._integralEngine.definiteIntegral(expression, variable, lowerBound, upperBound);
      } else {
        integralResult = this._integralEngine.indefiniteIntegral(expression, variable);
      }

      if (integralResult.result.startsWith('Error:')) {
        this._showError(integralResult.result);
        this._hideLoading();
        return;
      }

      const methodInfo = this._integralEngine.detectMethod(expression);
      const stepResult = this._stepSolver.solve({
        expression,
        variable,
        lowerBound: isDefinite ? lowerBound : null,
        upperBound: isDefinite ? upperBound : null,
        method: methodInfo.method,
      });

      this._hideLoading();
      this._showSummary(expression, integralResult, isDefinite);

      const domain = this._computeDomain(expression, variable, isDefinite, lowerBound, upperBound);

      document.dispatchEvent(new CustomEvent('show-graph', {
        detail: {
          fn: expression,
          lowerBound: isDefinite ? lowerBound : null,
          upperBound: isDefinite ? upperBound : null,
          domain,
        },
      }));

      document.dispatchEvent(new CustomEvent('show-steps', {
        detail: {
          steps: stepResult.steps,
          finalResult: stepResult.finalResult,
          method: stepResult.method,
        },
      }));
    } catch (err) {
      this._hideLoading();
      this._showError(`Error inesperado: ${err.message || err}`);
    }
  }

  /** @private */
  _computeDomain(expression, variable, isDefinite, lowerBound, upperBound) {
    try {
      if (isDefinite) {
        const pad = Math.max(Math.abs(upperBound - lowerBound) * 0.3, 1);
        return [lowerBound - pad, upperBound + pad];
      }

      const samplePoints = [-10, -5, -2, -1, 0, 1, 2, 5, 10];
      let minY = Infinity;
      let maxY = -Infinity;

      for (const x of samplePoints) {
        try {
          const val = Number(nerdamer(expression).evaluate({ [variable]: x }).text());
          if (isFinite(val)) {
            minY = Math.min(minY, val);
            maxY = Math.max(maxY, val);
          }
        } catch {
          // skip unparseable points
        }
      }

      if (!isFinite(minY) || !isFinite(maxY)) {
        return [-10, 10];
      }

      const range = Math.max(maxY - minY, 1);
      return [minY - range * 0.2, maxY + range * 0.2];
    } catch {
      return [-10, 10];
    }
  }

  /** @private */
  _showSummary(expression, integralResult, isDefinite) {
    this._resultExpression.textContent = isDefinite
      ? `∫ ${expression} dx`
      : `∫ ${expression} dx`;

    this._resultValue.textContent = integralResult.result;

    this._resultBadge.textContent = isDefinite ? 'Integral Definida' : 'Integral Indefinida';
    this._resultBadge.className = 'result-badge ' + (isDefinite ? 'definite' : 'indefinite');

    this._resultSummary.classList.remove('error');
    this._resultSummary.classList.add('visible');
  }

  /** @private */
  _showError(message) {
    this._resultExpression.textContent = '';
    this._resultValue.innerHTML = `<span class="result-error">${this._escapeHtml(message)}</span>`;
    this._resultBadge.textContent = '';

    this._resultSummary.classList.add('error', 'visible');
  }

  /** @private */
  _hideSummary() {
    this._resultSummary.classList.remove('visible', 'error');
  }

  /** @private */
  _showLoading() {
    this._loading.classList.add('active');
  }

  /** @private */
  _hideLoading() {
    this._loading.classList.remove('active');
  }

  /** @private */
  _escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

customElements.define('integral-calculator', IntegralCalculator);
