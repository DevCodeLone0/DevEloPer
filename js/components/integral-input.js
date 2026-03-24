import eventBus from '../core/event-bus.js';

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      display: block;
      --bg-primary: #ffffff;
      --bg-secondary: #f8fafc;
      --bg-hover: #f1f5f9;
      --border-light: #e2e8f0;
      --text-primary: #0f172a;
      --text-secondary: #475569;
      --text-tertiary: #94a3b8;
      --accent-color: #3b82f6;
      --accent-light: rgba(59, 130, 246, 0.1);
      --danger: #ef4444;
      --success: #10b981;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }

    :host([data-theme="dark"]) {
      --bg-primary: #0f172a;
      --bg-secondary: #1e293b;
      --bg-hover: #334155;
      --border-light: #334155;
      --text-primary: #f8fafc;
      --text-secondary: #cbd5e1;
      --text-tertiary: #64748b;
      --accent-light: rgba(59, 130, 246, 0.15);
    }

    .container {
      background: var(--glass-bg, rgba(255, 255, 255, 0.75));
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid var(--glass-border, rgba(255, 255, 255, 0.3));
      border-radius: 20px;
      padding: 1.5rem;
      margin: 0 1rem;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.06);
    }

    .header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1.25rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border-light);
    }

    .header-icon {
      font-size: 1.25rem;
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      font-weight: 700;
    }

    .header-title {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
    }

    .form-body {
      display: flex;
      flex-direction: column;
      gap: 1.25rem;
    }

    .segmented-control {
      display: flex;
      background: var(--bg-secondary);
      border-radius: 12px;
      padding: 4px;
      gap: 4px;
      border: 1px solid var(--border-light);
    }

    .segment-btn {
      flex: 1;
      padding: 0.625rem 1rem;
      border: none;
      border-radius: 10px;
      background: transparent;
      color: var(--text-secondary);
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      font-family: inherit;
    }

    .segment-btn:hover {
      color: var(--text-primary);
    }

    .segment-btn.active {
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      color: white;
      box-shadow: 0 2px 8px rgba(59, 130, 246, 0.3);
    }

    .input-group {
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
    }

    .input-label {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      gap: 0.375rem;
    }

    .input-field {
      width: 100%;
      padding: 1rem 1.25rem;
      border: 2px solid var(--border-light);
      border-radius: 12px;
      font-size: 1.25rem;
      background: var(--bg-secondary);
      color: var(--text-primary);
      transition: all 0.2s ease;
      box-sizing: border-box;
      font-family: 'Courier New', 'Fira Code', monospace;
      letter-spacing: 0.02em;
    }

    .input-field::placeholder {
      color: var(--text-tertiary);
    }

    .input-field:focus {
      outline: none;
      border-color: var(--accent-color);
      box-shadow: 0 0 0 3px var(--accent-light), 0 0 0 1px var(--accent-color);
      background: var(--bg-primary);
    }

    .helper-text {
      font-size: 0.75rem;
      color: var(--text-tertiary);
      margin-top: 0.125rem;
    }

    .helper-text code {
      background: var(--bg-hover);
      padding: 0.125rem 0.375rem;
      border-radius: 4px;
      font-size: 0.75rem;
    }

    .bounds-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      overflow: hidden;
      transition: max-height 0.3s ease, opacity 0.3s ease, margin 0.3s ease;
      max-height: 120px;
      opacity: 1;
    }

    .bounds-row.hidden {
      max-height: 0;
      opacity: 0;
      margin: 0;
      pointer-events: none;
    }

    .bound-input {
      width: 100%;
      padding: 0.875rem 1rem;
      border: 2px solid var(--border-light);
      border-radius: 12px;
      font-size: 1rem;
      background: var(--bg-secondary);
      color: var(--text-primary);
      transition: all 0.2s ease;
      box-sizing: border-box;
      font-family: inherit;
    }

    .bound-input::placeholder {
      color: var(--text-tertiary);
    }

    .bound-input:focus {
      outline: none;
      border-color: var(--accent-color);
      box-shadow: 0 0 0 3px var(--accent-light);
      background: var(--bg-primary);
    }

    .error-message {
      font-size: 0.75rem;
      color: var(--danger);
      margin-top: 0.25rem;
      min-height: 1rem;
    }

    .btn-calculate {
      width: 100%;
      margin-top: 0.5rem;
      padding: 1.125rem;
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      color: white;
      border: none;
      border-radius: 14px;
      font-size: 1.125rem;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.25s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      font-family: inherit;
      letter-spacing: 0.02em;
      box-shadow: 0 4px 14px rgba(59, 130, 246, 0.3);
      position: relative;
      overflow: hidden;
    }

    .btn-calculate::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.15) 0%, transparent 50%);
      pointer-events: none;
    }

    .btn-calculate:hover {
      transform: translateY(-2px);
      box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2), 0 6px 20px rgba(59, 130, 246, 0.35);
    }

    .btn-calculate:active {
      transform: translateY(0);
    }

    .integral-symbol {
      font-size: 1.25rem;
      font-family: 'Times New Roman', serif;
    }

    @media (max-width: 480px) {
      .container {
        margin: 0 0.75rem;
        padding: 1.25rem;
      }

      .segment-btn {
        padding: 0.5rem 0.75rem;
        font-size: 0.8125rem;
      }

      .input-field,
      .bound-input {
        padding: 0.75rem 0.875rem;
        font-size: 0.9375rem;
      }
    }
  </style>

  <div class="container">
    <div class="header">
      <span class="header-icon">∫</span>
      <span class="header-title">Calculadora de Integrales</span>
    </div>

    <div class="form-body">
      <div class="segmented-control">
        <button class="segment-btn active" data-type="indefinite">Indefinida</button>
        <button class="segment-btn" data-type="definite">Definida</button>
      </div>

      <div class="input-group">
        <label class="input-label" for="expression-input">
          <span class="integral-symbol">∫</span>
          <span>f(x) dx</span>
        </label>
        <input
          type="text"
          class="input-field"
          id="expression-input"
          placeholder="Escribe tu función: x^2, 3x+1, sin(x), e^x, x*e^x..."
          autocomplete="off"
          spellcheck="false"
        >
        <div class="helper-text">
          ✍️ Escribí como quieras: <code>x²</code> <code>2x+1</code> <code>sen(x)</code> <code>cos(x)</code> <code>eˣ</code> <code>ln(x)</code> <code>x·e^x</code> <code>√(x)</code> <code>π</code>
        </div>
        <div class="error-message" id="expression-error"></div>
      </div>

      <div class="bounds-row hidden" id="bounds-row">
        <div class="input-group">
          <label class="input-label" for="lower-bound">
            <span>Límite inferior (a)</span>
          </label>
          <input
            type="number"
            class="bound-input"
            id="lower-bound"
            placeholder="0"
            step="any"
          >
        </div>
        <div class="input-group">
          <label class="input-label" for="upper-bound">
            <span>Límite superior (b)</span>
          </label>
          <input
            type="number"
            class="bound-input"
            id="upper-bound"
            placeholder="3"
            step="any"
          >
        </div>
      </div>

      <button class="btn-calculate" id="calculate-btn">
        <span>Calcular</span>
        <span>∫</span>
      </button>
    </div>
  </div>
`;

class IntegralInput extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this._type = 'indefinite';
    this._variable = 'x';
  }

  connectedCallback() {
    this._segmentBtns = this.shadowRoot.querySelectorAll('.segment-btn');
    this._boundsRow = this.shadowRoot.getElementById('bounds-row');
    this._expressionInput = this.shadowRoot.getElementById('expression-input');
    this._lowerBound = this.shadowRoot.getElementById('lower-bound');
    this._upperBound = this.shadowRoot.getElementById('upper-bound');
    this._calculateBtn = this.shadowRoot.getElementById('calculate-btn');
    this._expressionError = this.shadowRoot.getElementById('expression-error');

    // Guardar referencias para cleanup
    this._boundOnTypeChange = (btn) => this._onTypeChange(btn.dataset.type);
    this._boundOnCalculate = () => this._onCalculate();
    this._boundOnInput = () => {
      this._clearError();
      clearTimeout(this._validationTimeout);
      const value = this._expressionInput.value.trim();
      if (value.length > 1) {
        this._validationTimeout = setTimeout(() => this._validatePreview(value), 500);
      }
    };
    this._boundOnKeydown = (e) => {
      if (e.key === 'Enter') this._onCalculate();
    };

    this._segmentBtns.forEach(btn => {
      btn.addEventListener('click', this._boundOnTypeChange);
    });

    this._calculateBtn.addEventListener('click', this._boundOnCalculate);

    this._validationTimeout = null;
    this._expressionInput.addEventListener('input', this._boundOnInput);
    this._expressionInput.addEventListener('keydown', this._boundOnKeydown);

    this._listenForThemeChanges();
  }

  disconnectedCallback() {
    // Limpiar event listeners de segmento
    if (this._segmentBtns) {
      this._segmentBtns.forEach(btn => {
        btn.removeEventListener('click', this._boundOnTypeChange);
      });
    }
    // Limpiar event listener de cálculo
    if (this._calculateBtn && this._boundOnCalculate) {
      this._calculateBtn.removeEventListener('click', this._boundOnCalculate);
    }
    // Limpiar event listeners de input
    if (this._expressionInput) {
      this._expressionInput.removeEventListener('input', this._boundOnInput);
      this._expressionInput.removeEventListener('keydown', this._boundOnKeydown);
    }
    // Limpiar MutationObserver
    if (this._themeObserver) {
      this._themeObserver.disconnect();
      this._themeObserver = null;
    }
    // Limpiar setTimeout
    if (this._validationTimeout) {
      clearTimeout(this._validationTimeout);
      this._validationTimeout = null;
    }
  }
    });

    // Allow Enter key to calculate
    this._expressionInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this._onCalculate();
    });

    this._listenForThemeChanges();
  }

  _listenForThemeChanges() {
    this._themeObserver = new MutationObserver(() => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      this.setAttribute('data-theme', isDark ? 'dark' : 'light');
    });
    this._themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme']
    });
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) this.setAttribute('data-theme', 'dark');
  }

  disconnectedCallback() {
    // Limpiar MutationObserver
    if (this._themeObserver) {
      this._themeObserver.disconnect();
      this._themeObserver = null;
    }
    // Limpiar setTimeout
    if (this._validationTimeout) {
      clearTimeout(this._validationTimeout);
      this._validationTimeout = null;
    }
  }

  _onTypeChange(type) {
    if (type === this._type) return;
    this._type = type;

    this._segmentBtns.forEach(btn => {
      btn.classList.toggle('active', btn.dataset.type === type);
    });

    if (type === 'definite') {
      this._boundsRow.classList.remove('hidden');
    } else {
      this._boundsRow.classList.add('hidden');
    }

    this._clearError();
  }

  /** Real-time preview validation - shows green/red border */
  _validatePreview(expression) {
    try {
      if (typeof nerdamer === 'undefined') return;
      // Quick preprocessing
      let expr = expression
        .replace(/sen\s*\(/gi, 'sin(')
        .replace(/ln\s*\(/g, 'log(')
        .replace(/π/g, 'pi')
        .replace(/√\s*\(([^)]+)\)/g, '($1)^(1/2)')
        .replace(/×/g, '*')
        .replace(/÷/g, '/');
      nerdamer(expr);
      this._expressionInput.style.borderColor = '#10b981';
      this._expressionError.textContent = '✓ Función válida';
      this._expressionError.style.color = '#10b981';
    } catch {
      this._expressionInput.style.borderColor = '#f59e0b';
      this._expressionError.textContent = '⚠ Formato no reconocido aún';
      this._expressionError.style.color = '#f59e0b';
    }
  }

  _validate() {
    const expression = this._expressionInput.value.trim();

    if (!expression) {
      this._showError('Ingresá una función para integrar.');
      return null;
    }

    if (this._type === 'definite') {
      const lower = this._lowerBound.value.trim();
      const upper = this._upperBound.value.trim();

      if (lower === '' || upper === '') {
        this._showError('Definí los límites inferior y superior.');
        return null;
      }

      const lowerNum = parseFloat(lower);
      const upperNum = parseFloat(upper);

      if (isNaN(lowerNum) || isNaN(upperNum)) {
        this._showError('Los límites deben ser números válidos.');
        return null;
      }

      if (lowerNum > upperNum) {
        this._showError('El límite inferior debe ser menor o igual al superior.');
        return null;
      }

      return {
        expression,
        type: this._type,
        lowerBound: lowerNum,
        upperBound: upperNum,
        variable: this._variable
      };
    }

    return {
      expression,
      type: this._type,
      lowerBound: null,
      upperBound: null,
      variable: this._variable
    };
  }

  _onCalculate() {
    this._clearError();
    const data = this._validate();
    if (!data) return;

    eventBus.emit('integral-calculate', data);
  }

  _showError(message) {
    this._expressionError.textContent = message;
    this._expressionInput.style.borderColor = 'var(--danger)';
  }

  _clearError() {
    this._expressionError.textContent = '';
    this._expressionError.style.color = '';
    this._expressionInput.style.borderColor = '';
  }

  get type() {
    return this._type;
  }

  set type(value) {
    if (value === 'definite' || value === 'indefinite') {
      this._onTypeChange(value);
    }
  }

  get expression() {
    return this._expressionInput.value.trim();
  }

  set expression(value) {
    this._expressionInput.value = value;
  }

  reset() {
    this._expressionInput.value = '';
    this._lowerBound.value = '';
    this._upperBound.value = '';
    this._onTypeChange('indefinite');
    this._clearError();
  }
}

customElements.define('integral-input', IntegralInput);
