import { STRUCTURES, STRUCTURE_INFO } from '../utils/constants.js';
import eventBus from '../core/event-bus.js';

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host { display: block; }
    .selector {
      display: flex;
      gap: 0.75rem;
      justify-content: center;
      padding: 1.5rem 1rem;
    }
    .option {
      flex: 1;
      max-width: 160px;
      padding: 1.25rem 1rem;
      border: 2px solid var(--border);
      border-radius: 16px;
      background: var(--bg-primary);
      cursor: pointer;
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      text-align: center;
    }
    .option:hover {
      border-color: #0ea5e9;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(14, 165, 233, 0.15);
    }
    .option.active {
      border-color: #0ea5e9;
      background: linear-gradient(135deg, rgba(14, 165, 233, 0.1) 0%, rgba(2, 132, 199, 0.1) 100%);
    }
    .option-icon {
      font-size: 2rem;
      margin-bottom: 0.5rem;
      display: block;
    }
    .option-name {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-primary);
      margin-bottom: 0.25rem;
    }
    .option-formula {
      font-size: 0.75rem;
      color: var(--text-secondary);
      font-family: 'Times New Roman', serif;
    }
  </style>
  <div class="selector">
    <div class="option" data-type="cylindrical-reservoir">
      <span class="option-icon">🏗️</span>
      <div class="option-name">Embalse</div>
      <div class="option-formula">V = πr²h</div>
    </div>
    <div class="option" data-type="rectangular-channel">
      <span class="option-icon">🌊</span>
      <div class="option-name">Canal</div>
      <div class="option-formula">V = l×a×h</div>
    </div>
    <div class="option" data-type="vertical-tank">
      <span class="option-icon">🛢️</span>
      <div class="option-name">Tanque</div>
      <div class="option-formula">V = πr²h</div>
    </div>
  </div>
`;

class StructureSelector extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this.selectedType = STRUCTURES.CYLINDRICAL_RESERVOIR;
  }

  connectedCallback() {
    const options = this.shadowRoot.querySelectorAll('.option');
    options.forEach(option => {
      option.addEventListener('click', () => this.selectOption(option));
    });
    this.setActive(STRUCTURES.CYLINDRICAL_RESERVOIR);
  }

  selectOption(option) {
    const type = option.dataset.type;
    if (type === this.selectedType) return;
    
    this.setActive(type);
    this.selectedType = type;
    eventBus.emit('structure-changed', { type });
  }

  setActive(type) {
    const options = this.shadowRoot.querySelectorAll('.option');
    options.forEach(opt => {
      opt.classList.toggle('active', opt.dataset.type === type);
    });
  }

  setStructure(type) {
    this.setActive(type);
    this.selectedType = type;
  }
}

customElements.define('structure-selector', StructureSelector);
