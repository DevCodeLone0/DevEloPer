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
      border: 2px solid var(--border-light, #e2e8f0);
      border-radius: 20px;
      background: var(--glass-bg, rgba(255, 255, 255, 0.7));
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      cursor: pointer;
      transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
      text-align: center;
      position: relative;
      overflow: hidden;
    }
    .option::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      opacity: 0;
      transition: opacity 0.25s ease;
    }
    .option:hover {
      border-color: #3b82f6;
      transform: translateY(-4px) scale(1.02);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15), 0 8px 24px rgba(0, 0, 0, 0.1);
    }
    .option:hover::before {
      opacity: 0.03;
    }
    .option.active {
      border-color: #3b82f6;
      background: linear-gradient(135deg, rgba(59, 130, 246, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%);
      box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2), 0 8px 32px rgba(0, 0, 0, 0.12);
      transform: translateY(-2px);
    }
    .option-icon {
      font-size: 2rem;
      margin-bottom: 0.5rem;
      display: block;
      position: relative;
    }
    .option-name {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text-primary, #0f172a);
      margin-bottom: 0.25rem;
      position: relative;
    }
    .option-formula {
      font-size: 0.75rem;
      color: var(--text-secondary, #64748b);
      font-family: 'Times New Roman', serif;
      position: relative;
    }
    .option.active .option-name,
    .option.active .option-formula {
      color: #3b82f6;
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