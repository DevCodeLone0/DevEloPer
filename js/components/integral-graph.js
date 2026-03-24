import { FunctionGrapher } from '../math/function-grapher.js';

const TEMPLATE = document.createElement('template');
TEMPLATE.innerHTML = `
<style>
  :host {
    display: block;
    --bg-primary: #ffffff;
    --bg-secondary: #f8fafc;
    --border-color: #e2e8f0;
    --text-primary: #1e293b;
    --text-secondary: #64748b;
    --accent: #4F46E5;
  }

  :host([data-theme="dark"]) {
    --bg-primary: #1e1e2e;
    --bg-secondary: #181825;
    --border-color: #313244;
    --text-primary: #cdd6f4;
    --text-secondary: #a6adc8;
    --accent: #818CF8;
  }

  .graph-container {
    background: var(--bg-primary);
    border-radius: 16px;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
    overflow: hidden;
    transition: all 0.3s ease;
    opacity: 0;
    transform: translateY(8px);
  }

  .graph-container.visible {
    opacity: 1;
    transform: translateY(0);
  }

  .graph-header {
    padding: 16px 20px;
    background: var(--bg-secondary);
    border-bottom: 1px solid var(--border-color);
    font-family: 'Inter', monospace;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .graph-header .fn-label {
    font-size: 14px;
    color: var(--text-secondary);
    font-weight: 500;
  }

  .graph-header .fn-expression {
    font-size: 16px;
    color: var(--text-primary);
    font-weight: 600;
    font-family: 'KaTeX_Main', 'Times New Roman', serif;
  }

  .graph-canvas {
    min-height: 350px;
    display: flex;
    align-items: center;
    justify-content: center;
    position: relative;
  }

  .graph-canvas .plot-area {
    width: 100%;
    height: 100%;
    min-height: 350px;
  }

  .loading-overlay {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background: var(--bg-primary);
    z-index: 10;
    transition: opacity 0.4s ease;
  }

  .loading-overlay.hidden {
    opacity: 0;
    pointer-events: none;
  }

  .spinner {
    width: 40px;
    height: 40px;
    border: 3px solid var(--border-color);
    border-top-color: var(--accent);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .bounds-info {
    padding: 12px 20px;
    background: var(--bg-secondary);
    border-top: 1px solid var(--border-color);
    display: flex;
    gap: 20px;
    font-size: 13px;
    color: var(--text-secondary);
    font-family: 'Inter', monospace;
  }

  .bounds-info span {
    color: var(--text-primary);
    font-weight: 600;
  }

  .bounds-info.hidden {
    display: none;
  }
</style>

<div class="graph-container">
  <div class="graph-header">
    <span class="fn-label">f(x) =</span>
    <span class="fn-expression"></span>
  </div>
  <div class="graph-canvas">
    <div class="plot-area"></div>
    <div class="loading-overlay hidden">
      <div class="spinner"></div>
    </div>
  </div>
  <div class="bounds-info hidden">
    a = <span class="lower-bound"></span>
    &nbsp;&nbsp;|&nbsp;&nbsp;
    b = <span class="upper-bound"></span>
  </div>
</div>
`;

class IntegralGraph extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(TEMPLATE.content.cloneNode(true));

    this._container = this.shadowRoot.querySelector('.graph-container');
    this._plotArea = this.shadowRoot.querySelector('.plot-area');
    this._fnExpression = this.shadowRoot.querySelector('.fn-expression');
    this._loadingOverlay = this.shadowRoot.querySelector('.loading-overlay');
    this._boundsInfo = this.shadowRoot.querySelector('.bounds-info');
    this._lowerBoundEl = this.shadowRoot.querySelector('.lower-bound');
    this._upperBoundEl = this.shadowRoot.querySelector('.upper-bound');

    this._grapher = null;
    this._boundShowHandler = this._onShowGraph.bind(this);
    this._boundThemeHandler = this._syncTheme.bind(this);
  }

  connectedCallback() {
    this._grapher = new FunctionGrapher(this._plotArea);
    document.addEventListener('show-graph', this._boundShowHandler);
    this._syncTheme();

    if (typeof MutationObserver !== 'undefined') {
      this._themeObserver = new MutationObserver(this._boundThemeHandler);
      this._themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });
    }

    requestAnimationFrame(() => {
      this._container.classList.add('visible');
    });
  }

  disconnectedCallback() {
    document.removeEventListener('show-graph', this._boundShowHandler);

    if (this._themeObserver) {
      this._themeObserver.disconnect();
      this._themeObserver = null;
    }

    if (this._grapher) {
      this._grapher.destroy();
      this._grapher = null;
    }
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
  _onShowGraph(event) {
    const { fn, lowerBound, upperBound, domain } = event.detail;
    if (!fn || !this._grapher) return;

    this._fnExpression.textContent = this._formatExpression(fn);

    const hasBounds = lowerBound != null && upperBound != null;
    if (hasBounds) {
      this._lowerBoundEl.textContent = lowerBound;
      this._upperBoundEl.textContent = upperBound;
      this._boundsInfo.classList.remove('hidden');
    } else {
      this._boundsInfo.classList.add('hidden');
    }

    this._loadingOverlay.classList.remove('hidden');

    // Wait for layout to complete before rendering graph
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        try {
          this._grapher.plot({ fn, lowerBound, upperBound, domain });
          this._container.classList.add('visible');
        } catch (err) {
          // Error silencioso - la gráfica no se muestra pero no bloquea
        }
        setTimeout(() => {
          this._loadingOverlay.classList.add('hidden');
        }, 300);
      });
    });
  }

  /** @private */
  _formatExpression(fn) {
    return fn
      .replace(/\*\*/g, '^')
      .replace(/\*/g, '·')
      .replace(/Math\.\w+/g, (m) => m.replace('Math.', ''))
      .replace(/\^(\d+)/g, (m, p1) => {
        const superscripts = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
        return p1.split('').map(c => superscripts[c] || c).join('');
      });
  }
}

customElements.define('integral-graph', IntegralGraph);
