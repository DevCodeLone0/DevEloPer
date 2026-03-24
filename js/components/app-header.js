const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      display: block;
    }
    .header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 1rem 1.5rem;
      background: var(--glass-bg, rgba(255, 255, 255, 0.75));
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border-bottom: 1px solid var(--glass-border, rgba(255, 255, 255, 0.3));
      position: sticky;
      top: 0;
      z-index: 300;
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .logo-icon {
      width: 44px;
      height: 44px;
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      border-radius: 14px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 1.5rem;
      box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.2);
      position: relative;
      overflow: hidden;
    }
    .logo-icon::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.2) 0%, transparent 50%);
    }
    .logo-icon svg {
      width: 24px;
      height: 24px;
      position: relative;
      z-index: 1;
    }
    .logo-text {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary, #0f172a);
      letter-spacing: -0.025em;
      font-family: 'Space Grotesk', var(--font-sans, -apple-system, sans-serif);
    }
    .logo-text span {
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .actions {
      display: flex;
      gap: 0.5rem;
    }
    .btn-icon {
      width: 44px;
      height: 44px;
      border: none;
      border-radius: 10px;
      background: var(--bg-secondary, #f8fafc);
      color: var(--text-secondary, #64748b);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.125rem;
      transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
      position: relative;
      overflow: hidden;
    }
    .btn-icon::before {
      content: '';
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      opacity: 0;
      transition: opacity 0.15s ease;
    }
    .btn-icon:hover {
      background: var(--bg-hover, #f1f5f9);
      color: var(--text-primary, #0f172a);
      transform: scale(1.05);
    }
    .btn-icon:hover::before {
      opacity: 0.05;
    }
    .btn-icon.active {
      background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
      color: white;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
    }
    .btn-icon span {
      position: relative;
      z-index: 1;
    }
    
    @media (max-width: 480px) {
      .header {
        padding: 0.75rem 1rem;
      }
      .logo-text {
        font-size: 1.125rem;
      }
      .logo-icon {
        width: 40px;
        height: 40px;
      }
      .btn-icon {
        width: 40px;
        height: 40px;
      }
    }
  </style>
  <header class="header">
    <div class="logo">
      <div class="logo-icon">
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"/>
        </svg>
      </div>
      <div class="logo-text">Hidraulic<span>Calc</span></div>
    </div>
    <div class="actions">
      <button class="btn-icon" id="theme-toggle" title="Cambiar tema">
        <span>🌙</span>
      </button>
      <button class="btn-icon" id="history-toggle" title="Historial">
        <span>📜</span>
      </button>
    </div>
  </header>
`;

class AppHeader extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this.isDark = false;
    this._boundToggleTheme = null;
    this._boundToggleHistory = null;
  }

  connectedCallback() {
    // Cargar theme desde localStorage
    const savedTheme = localStorage.getItem('hidraulicalc-theme');
    if (savedTheme === 'dark') {
      this.isDark = true;
      document.documentElement.setAttribute('data-theme', 'dark');
    }

    // Guardar referencias para cleanup
    this._boundToggleTheme = () => this.toggleTheme();
    this._boundToggleHistory = () => this.toggleHistory();

    this.shadowRoot.getElementById('theme-toggle').addEventListener('click', this._boundToggleTheme);
    this.shadowRoot.getElementById('history-toggle').addEventListener('click', this._boundToggleHistory);
  }

  disconnectedCallback() {
    // Limpiar event listeners
    const themeToggle = this.shadowRoot.getElementById('theme-toggle');
    const historyToggle = this.shadowRoot.getElementById('history-toggle');
    
    if (themeToggle && this._boundToggleTheme) {
      themeToggle.removeEventListener('click', this._boundToggleTheme);
    }
    if (historyToggle && this._boundToggleHistory) {
      historyToggle.removeEventListener('click', this._boundToggleHistory);
    }
  }

  toggleTheme() {
    this.isDark = !this.isDark;
    document.documentElement.setAttribute('data-theme', this.isDark ? 'dark' : 'light');
    this.shadowRoot.getElementById('theme-toggle').querySelector('span').textContent = this.isDark ? '☀️' : '🌙';
    // Persistir preference en localStorage
    localStorage.setItem('hidraulicalc-theme', this.isDark ? 'dark' : 'light');
  }

  toggleHistory() {
    this.dispatchEvent(new CustomEvent('toggle-history', { bubbles: true, composed: true }));
  }
}

customElements.define('app-header', AppHeader);