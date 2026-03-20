import { STRUCTURE_INFO, UNITS } from './utils/constants.js';
import { calculateVolume } from './core/calculator.js';
import { saveCalculation } from './core/storage.js';
import eventBus from './core/event-bus.js';
import './components/app-header.js';
import './components/structure-selector.js';
import './components/dimension-form.js';
import './components/result-card.js';
import './components/history-panel.js';

class App {
  constructor() {
    this.currentStructure = null;
  }

  init() {
    this.registerServiceWorker();
    this.setupEventListeners();
    console.log('💧 Hidraulicalc initialized');
  }

  registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then(reg => console.log('SW registered'))
        .catch(err => console.log('SW registration failed:', err));
    }
  }

  setupEventListeners() {
    eventBus.on('calculate', (data) => this.handleCalculate(data));
    document.addEventListener('toggle-history', () => this.toggleHistory());
  }

  handleCalculate({ type, dimensions }) {
    const resultCard = document.querySelector('result-card');
    const currentUnit = resultCard ? resultCard.getCurrentUnit() : UNITS.CUBIC_METERS.key;
    
    const { original, converted } = calculateVolume(type, dimensions, currentUnit);

    const resultToSave = currentUnit === UNITS.CUBIC_METERS.key ? original : converted;

    saveCalculation({
      type,
      dimensions,
      unit: currentUnit,
      result: resultToSave
    });

    eventBus.emit('calculation-complete', {
      result: original,
      converted,
      unit: currentUnit
    });
  }

  toggleHistory() {
    const panel = document.querySelector('history-panel');
    if (panel) {
      if (panel.classList.contains('visible')) {
        panel.classList.remove('visible');
      } else {
        eventBus.emit('show-history');
      }
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
