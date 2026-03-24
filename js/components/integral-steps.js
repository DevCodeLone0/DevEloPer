class IntegralSteps extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._steps = [];
    this._finalResult = '';
    this._method = '';
  }

  connectedCallback() {
    this._boundShowSteps = this._onShowSteps.bind(this);
    this._boundThemeSync = this._syncTheme.bind(this);
    document.addEventListener('show-steps', this._boundShowSteps);
    this._syncTheme();
    this._themeObserver = new MutationObserver(this._boundThemeSync);
    this._themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  }

  disconnectedCallback() {
    document.removeEventListener('show-steps', this._boundShowSteps);
    if (this._themeObserver) {
      this._themeObserver.disconnect();
      this._themeObserver = null;
    }
  }

  _syncTheme() {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      this.setAttribute('data-theme', 'dark');
    } else {
      this.removeAttribute('data-theme');
    }
  }

  _onShowSteps(event) {
    const { steps, finalResult, method } = event.detail;
    this._steps = steps || [];
    this._finalResult = finalResult || '';
    this._method = method || '';
    this._render();
  }

  _render() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          --bg-primary: #ffffff;
          --bg-secondary: #f3f4f6;
          --text-primary: #1f2937;
          --text-secondary: #6b7280;
          --accent-color: #4F46E5;
          --border-color: #e5e7eb;
        }

        :host([data-theme="dark"]) {
          --bg-primary: #1f2937;
          --bg-secondary: #374151;
          --text-primary: #f9fafb;
          --text-secondary: #9ca3af;
          --accent-color: #818CF8;
          --border-color: #374151;
        }

        .steps-container {
          padding: 16px;
        }

        .header {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 20px;
        }

        .header-icon {
          width: 28px;
          height: 28px;
          color: var(--accent-color);
        }

        .header-title {
          font-size: 20px;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0;
        }

        .step-card {
          background: var(--bg-primary);
          border-radius: 12px;
          padding: 16px 20px;
          margin-bottom: 12px;
          border-left: 4px solid var(--accent-color);
          box-shadow: 0 1px 3px rgba(0,0,0,0.08);
          opacity: 0;
          transform: translateX(-20px);
          animation: slideIn 0.4s ease forwards;
        }

        .step-header {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }

        .step-number {
          width: 28px;
          height: 28px;
          background: linear-gradient(135deg, #4F46E5, #7C3AED);
          border-radius: 50%;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 700;
          font-size: 14px;
          flex-shrink: 0;
        }

        .step-description {
          font-size: 16px;
          font-weight: 700;
          color: var(--text-primary);
          margin: 0;
        }

        .step-expression {
          font-family: 'Courier New', monospace;
          background: var(--bg-secondary);
          padding: 8px 12px;
          border-radius: 8px;
          margin: 8px 0;
          font-size: 16px;
          color: var(--text-primary);
          word-break: break-word;
        }

        .step-explanation {
          font-size: 14px;
          color: var(--text-secondary);
          margin: 0;
          line-height: 1.5;
        }

        .final-result {
          background: linear-gradient(135deg, #4F46E5, #7C3AED);
          color: white;
          border-radius: 16px;
          padding: 20px 24px;
          margin-top: 16px;
          text-align: center;
          font-size: 20px;
          font-weight: 700;
          opacity: 0;
          transform: translateY(10px);
          animation: fadeInUp 0.5s ease forwards;
        }

        .final-label {
          font-size: 13px;
          font-weight: 500;
          opacity: 0.85;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 6px;
        }

        @keyframes slideIn {
          to { opacity: 1; transform: translateX(0); }
        }

        @keyframes fadeInUp {
          to { opacity: 1; transform: translateY(0); }
        }
      </style>

      <div class="steps-container">
        <div class="header">
          <svg class="header-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="10"/>
            <path d="M12 6v6l4 2"/>
          </svg>
          <h3 class="header-title">Resolución paso a paso</h3>
        </div>

        ${this._steps.map((step, index) => `
          <div class="step-card" style="animation-delay: ${index * 100}ms">
            <div class="step-header">
              <div class="step-number">${step.number}</div>
              <p class="step-description">${this._escapeHtml(step.description)}</p>
            </div>
            <div class="step-expression">${this._escapeHtml(step.expression)}</div>
            ${step.explanation ? `<p class="step-explanation">${this._escapeHtml(step.explanation)}</p>` : ''}
          </div>
        `).join('')}

        ${this._finalResult ? `
          <div class="final-result" style="animation-delay: ${this._steps.length * 100 + 100}ms">
            <div class="final-label">Resultado final</div>
            ${this._escapeHtml(this._finalResult)}
          </div>
        ` : ''}
      </div>
    `;
  }

  _escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

customElements.define('integral-steps', IntegralSteps);
