import { UNITS } from '../utils/constants.js';
import { getConversion } from '../core/calculator.js';
import eventBus from '../core/event-bus.js';

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host { display: block; }
    .result-card {
      background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
      border-radius: 20px;
      padding: 1.5rem;
      margin: 1rem;
      color: white;
      opacity: 0;
      transform: translateY(20px);
      transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
    }
    .result-card.visible {
      opacity: 1;
      transform: translateY(0);
    }
    .result-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1rem;
      opacity: 0.9;
    }
    .result-icon { font-size: 1.25rem; }
    .result-title { font-size: 0.875rem; font-weight: 500; }
    .result-main {
      text-align: center;
      padding: 1rem 0;
    }
    .result-value {
      font-size: 2.5rem;
      font-weight: 700;
      line-height: 1.2;
    }
    .result-unit {
      font-size: 1.25rem;
      font-weight: 400;
      opacity: 0.9;
      margin-left: 0.25rem;
    }
    .result-secondary {
      font-size: 1rem;
      opacity: 0.85;
      margin-top: 0.75rem;
    }
    .unit-selector {
      display: flex;
      justify-content: center;
      gap: 0.5rem;
      margin-top: 1.25rem;
      padding-top: 1rem;
      border-top: 1px solid rgba(255,255,255,0.2);
    }
    .unit-btn {
      padding: 0.5rem 1rem;
      border: 2px solid rgba(255,255,255,0.3);
      border-radius: 8px;
      background: transparent;
      color: white;
      font-size: 0.875rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .unit-btn.active {
      background: white;
      color: #0284c7;
      border-color: white;
    }
    .empty-state {
      text-align: center;
      padding: 2rem;
      color: var(--text-secondary);
    }
    .empty-icon { font-size: 3rem; margin-bottom: 1rem; opacity: 0.5; }
    .empty-text { font-size: 0.875rem; }
  </style>
  <div class="result-card" id="result-card">
    <div class="result-header">
      <span class="result-icon">💧</span>
      <span class="result-title">Resultado del Cálculo</span>
    </div>
    <div class="result-main">
      <div class="result-value">
        <span id="result-value">0.00</span>
        <span class="result-unit" id="result-unit">m³</span>
      </div>
      <div class="result-secondary" id="result-secondary">= 0.00 ft³</div>
    </div>
    <div class="unit-selector">
      <button class="unit-btn active" data-unit="m3">m³</button>
      <button class="unit-btn" data-unit="ft3">ft³</button>
    </div>
  </div>
`;

class ResultCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this.currentUnit = UNITS.CUBIC_METERS.key;
    this.currentResult = null;
  }

  connectedCallback() {
    // Guardar referencia para cleanup
    this._boundSetUnit = (btn) => this.setUnit(btn.dataset.unit);
    this._boundShowResult = (data) => this.showResult(data);

    this.shadowRoot.querySelectorAll('.unit-btn').forEach(btn => {
      btn.addEventListener('click', this._boundSetUnit);
    });

    eventBus.on('calculation-complete', this._boundShowResult);
  }

  disconnectedCallback() {
    // Limpiar event listeners de botones
    this.shadowRoot.querySelectorAll('.unit-btn').forEach(btn => {
      btn.removeEventListener('click', this._boundSetUnit);
    });
    // Limpiar event bus listener
    if (this._boundShowResult) {
      eventBus.off('calculation-complete', this._boundShowResult);
    }
  }

  showResult(data) {
    this.currentResult = data;
    const card = this.shadowRoot.getElementById('result-card');
    
    card.classList.add('visible');
    this.updateDisplay();
  }

  updateDisplay() {
    if (!this.currentResult) return;

    const { result, unit } = this.currentResult;
    const valueEl = this.shadowRoot.getElementById('result-value');
    const unitEl = this.shadowRoot.getElementById('result-unit');
    const secondaryEl = this.shadowRoot.getElementById('result-secondary');

    const displayUnit = this.currentUnit === UNITS.CUBIC_METERS.key ? UNITS.CUBIC_METERS : UNITS.CUBIC_FEET;
    const convertedValue = getConversion(result, this.currentUnit);

    valueEl.textContent = convertedValue.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    unitEl.textContent = displayUnit.label;

    const otherUnit = this.currentUnit === UNITS.CUBIC_METERS.key ? UNITS.CUBIC_FEET : UNITS.CUBIC_METERS;
    const otherValue = getConversion(result, otherUnit.key);
    secondaryEl.textContent = `= ${otherValue.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${otherUnit.label}`;
  }

  setUnit(unit) {
    this.currentUnit = unit;
    this.shadowRoot.querySelectorAll('.unit-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.unit === unit);
    });
    this.updateDisplay();
  }

  getCurrentUnit() {
    return this.currentUnit;
  }
}

customElements.define('result-card', ResultCard);
