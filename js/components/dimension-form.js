import { STRUCTURES, STRUCTURE_INFO } from '../utils/constants.js';
import { validateAllDimensions } from '../utils/validators.js';
import eventBus from '../core/event-bus.js';

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host { display: block; }
    .form-container {
      background: var(--bg-primary);
      border-radius: 20px;
      padding: 1.5rem;
      margin: 0 1rem;
      border: 1px solid var(--border);
    }
    .form-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1.25rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid var(--border);
    }
    .form-icon { font-size: 1.25rem; }
    .form-title {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    .form-body { display: flex; flex-direction: column; gap: 1rem; }
    .input-group { display: flex; flex-direction: column; gap: 0.375rem; }
    .input-label {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--text-secondary);
      display: flex;
      align-items: center;
      gap: 0.375rem;
    }
    .input-label svg { width: 16px; height: 16px; opacity: 0.7; }
    .input-wrapper { position: relative; }
    .input-field {
      width: 100%;
      padding: 0.875rem 1rem;
      padding-right: 3.5rem;
      border: 2px solid var(--border);
      border-radius: 12px;
      font-size: 1rem;
      background: var(--bg-secondary);
      color: var(--text-primary);
      transition: all 0.2s ease;
      box-sizing: border-box;
    }
    .input-field:focus {
      outline: none;
      border-color: #0ea5e9;
      box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.15);
    }
    .input-field.error { border-color: #ef4444; }
    .input-unit {
      position: absolute;
      right: 1rem;
      top: 50%;
      transform: translateY(-50%);
      font-size: 0.875rem;
      color: var(--text-tertiary);
      pointer-events: none;
    }
    .error-message {
      font-size: 0.75rem;
      color: #ef4444;
      margin-top: 0.25rem;
    }
    .btn-calculate {
      margin-top: 0.5rem;
      padding: 1rem;
      background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
      color: white;
      border: none;
      border-radius: 12px;
      font-size: 1rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
    }
    .btn-calculate:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(14, 165, 233, 0.35);
    }
    .btn-calculate:active { transform: translateY(0); }
  </style>
  <div class="form-container">
    <div class="form-header">
      <span class="form-icon">📏</span>
      <span class="form-title">Dimensiones</span>
    </div>
    <div class="form-body" id="dimensions-container"></div>
    <button class="btn-calculate" id="calculate-btn">
      <span>Calcular</span>
      <span>💧</span>
    </button>
  </div>
`;

const DIMENSION_LABELS = {
  radio: { icon: '⭕', label: 'Radio (r)', unit: 'm' },
  altura: { icon: '📏', label: 'Altura (h)', unit: 'm' },
  longitud: { icon: '↔️', label: 'Longitud (l)', unit: 'm' },
  ancho: { icon: '↕️', label: 'Ancho (a)', unit: 'm' }
};

class DimensionForm extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this.currentType = STRUCTURES.CYLINDRICAL_RESERVOIR;
  }

  connectedCallback() {
    // Guardar referencias para cleanup
    this._boundHandleCalculate = () => this.handleCalculate();
    this._boundStructureChanged = ({ type }) => {
      this.currentType = type;
      this.renderDimensions();
    };
    this._boundLoadCalculation = (data) => {
      this.currentType = data.type;
      this.renderDimensions();
      this.fillValues(data.dimensions);
    };

    this.renderDimensions();
    this.shadowRoot.getElementById('calculate-btn').addEventListener('click', this._boundHandleCalculate);
    
    eventBus.on('structure-changed', this._boundStructureChanged);
    eventBus.on('load-calculation', this._boundLoadCalculation);
  }

  disconnectedCallback() {
    // Limpiar event listener del botón
    const calculateBtn = this.shadowRoot.getElementById('calculate-btn');
    if (calculateBtn && this._boundHandleCalculate) {
      calculateBtn.removeEventListener('click', this._boundHandleCalculate);
    }
    // Limpiar event listeners de eventBus
    if (this._boundStructureChanged) {
      eventBus.off('structure-changed', this._boundStructureChanged);
    }
    if (this._boundLoadCalculation) {
      eventBus.off('load-calculation', this._boundLoadCalculation);
    }
  }

  renderDimensions() {
    const container = this.shadowRoot.getElementById('dimensions-container');
    const info = STRUCTURE_INFO[this.currentType];
    
    container.innerHTML = info.dimensions.map(dim => {
      const config = DIMENSION_LABELS[dim];
      return `
        <div class="input-group">
          <label class="input-label">
            <span>${config.icon}</span>
            <span>${config.label}</span>
          </label>
          <div class="input-wrapper">
            <input type="number" 
                   class="input-field" 
                   id="input-${dim}" 
                   step="any" 
                   min="0"
                   placeholder="0.00">
            <span class="input-unit">${config.unit}</span>
          </div>
          <div class="error-message" id="error-${dim}"></div>
        </div>
      `;
    }).join('');
  }

  fillValues(dimensions) {
    Object.entries(dimensions).forEach(([key, value]) => {
      const input = this.shadowRoot.getElementById(`input-${key}`);
      if (input) input.value = value;
    });
    this.clearErrors();
  }

  clearErrors() {
    this.shadowRoot.querySelectorAll('.error-message').forEach(el => el.textContent = '');
    this.shadowRoot.querySelectorAll('.input-field').forEach(el => el.classList.remove('error'));
  }

  getValues() {
    const dimensions = {};
    const info = STRUCTURE_INFO[this.currentType];
    
    info.dimensions.forEach(dim => {
      const input = this.shadowRoot.getElementById(`input-${dim}`);
      dimensions[dim] = input ? input.value : '';
    });
    
    return dimensions;
  }

  handleCalculate() {
    this.clearErrors();
    const values = this.getValues();
    const validation = validateAllDimensions(values);

    if (!validation.valid) {
      Object.entries(validation.errors).forEach(([key, error]) => {
        const errorEl = this.shadowRoot.getElementById(`error-${key}`);
        const inputEl = this.shadowRoot.getElementById(`input-${key}`);
        if (errorEl) errorEl.textContent = error;
        if (inputEl) inputEl.classList.add('error');
      });
      return;
    }

    const numericValues = {};
    Object.entries(values).forEach(([key, value]) => {
      numericValues[key] = parseFloat(value);
    });

    try {
      eventBus.emit('calculate', {
        type: this.currentType,
        dimensions: numericValues
      });
    } catch (err) {
      // Mostrar error genérico si falla el cálculo
      const errorEl = this.shadowRoot.getElementById('error-radio') || this.shadowRoot.querySelector('.error-message');
      if (errorEl) {
        errorEl.textContent = 'Error al calcular. Verificá los valores.';
      }
    }
  }
}

customElements.define('dimension-form', DimensionForm);
