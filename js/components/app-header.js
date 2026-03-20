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
      background: var(--bg-primary);
      border-bottom: 1px solid var(--border);
      position: sticky;
      top: 0;
      z-index: 100;
    }
    .logo {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .logo-icon {
      width: 40px;
      height: 40px;
      background: linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 1.25rem;
    }
    .logo-text {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
      letter-spacing: -0.025em;
    }
    .logo-text span {
      color: #0ea5e9;
    }
    .actions {
      display: flex;
      gap: 0.5rem;
    }
    .btn-icon {
      width: 40px;
      height: 40px;
      border: none;
      border-radius: 10px;
      background: var(--bg-secondary);
      color: var(--text-secondary);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.125rem;
      transition: all 0.2s ease;
    }
    .btn-icon:hover {
      background: var(--bg-hover);
      color: var(--text-primary);
      transform: scale(1.05);
    }
    .btn-icon.active {
      background: #0ea5e9;
      color: white;
    }
  </style>
  <header class="header">
    <div class="logo">
      <div class="logo-icon">💧</div>
      <div class="logo-text">Hidraulic<span>Calc</span></div>
    </div>
    <div class="actions">
      <button class="btn-icon" id="theme-toggle" title="Cambiar tema">🌙</button>
      <button class="btn-icon" id="history-toggle" title="Historial">📜</button>
    </div>
  </header>
`;

class AppHeader extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
    this.isDark = false;
  }

  connectedCallback() {
    this.shadowRoot.getElementById('theme-toggle').addEventListener('click', () => this.toggleTheme());
    this.shadowRoot.getElementById('history-toggle').addEventListener('click', () => this.toggleHistory());
  }

  toggleTheme() {
    this.isDark = !this.isDark;
    document.documentElement.setAttribute('data-theme', this.isDark ? 'dark' : 'light');
    this.shadowRoot.getElementById('theme-toggle').textContent = this.isDark ? '☀️' : '🌙';
  }

  toggleHistory() {
    this.dispatchEvent(new CustomEvent('toggle-history', { bubbles: true, composed: true }));
  }
}

customElements.define('app-header', AppHeader);
