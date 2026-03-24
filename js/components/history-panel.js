import { STRUCTURE_INFO, UNITS } from '../utils/constants.js';
import { getHistory, deleteCalculation, clearHistory } from '../core/storage.js';
import eventBus from '../core/event-bus.js';

const template = document.createElement('template');
template.innerHTML = `
  <style>
    :host {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      z-index: 1000;
      pointer-events: none;
      opacity: 0;
      transition: opacity 0.3s ease;
    }
    :host(.visible) { opacity: 1; pointer-events: auto; }
    .overlay {
      position: absolute;
      inset: 0;
      background: rgba(0, 0, 0, 0.5);
    }
    .panel {
      position: absolute;
      top: 0;
      right: 0;
      bottom: 0;
      width: 100%;
      max-width: 400px;
      background: var(--bg-primary);
      transform: translateX(100%);
      transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      flex-direction: column;
    }
    :host(.visible) .panel { transform: translateX(0); }
    .panel-header {
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .panel-title {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text-primary);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .btn-close {
      width: 36px;
      height: 36px;
      border: none;
      border-radius: 8px;
      background: var(--bg-secondary);
      color: var(--text-secondary);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.25rem;
      transition: all 0.2s ease;
    }
    .btn-close:hover { background: var(--bg-hover); color: var(--text-primary); }
    .panel-body { flex: 1; overflow-y: auto; padding: 1rem; }
    .empty-state {
      text-align: center;
      padding: 3rem 1rem;
      color: var(--text-secondary);
    }
    .empty-icon { font-size: 3rem; margin-bottom: 1rem; opacity: 0.4; }
    .empty-text { font-size: 0.875rem; }
    .history-item {
      background: var(--bg-secondary);
      border-radius: 12px;
      padding: 1rem;
      margin-bottom: 0.75rem;
      transition: all 0.2s ease;
    }
    .history-item:hover { background: var(--bg-hover); }
    .history-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 0.5rem;
    }
    .history-type {
      display: flex;
      align-items: center;
      gap: 0.375rem;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      color: #0ea5e9;
    }
    .history-date {
      font-size: 0.75rem;
      color: var(--text-tertiary);
    }
    .history-dimensions {
      font-size: 0.875rem;
      color: var(--text-secondary);
      margin-bottom: 0.5rem;
    }
    .history-result {
      font-size: 1.125rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    .history-actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 0.75rem;
      padding-top: 0.75rem;
      border-top: 1px solid var(--border);
    }
    .action-btn {
      flex: 1;
      padding: 0.5rem;
      border: 1px solid var(--border);
      border-radius: 8px;
      background: var(--bg-primary);
      color: var(--text-secondary);
      font-size: 0.75rem;
      font-weight: 500;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.375rem;
      transition: all 0.2s ease;
    }
    .action-btn:hover { background: var(--bg-hover); color: var(--text-primary); }
    .action-btn.delete:hover { background: #fef2f2; color: #ef4444; border-color: #ef4444; }
    .panel-footer {
      padding: 1rem 1.5rem;
      border-top: 1px solid var(--border);
    }
    .btn-clear {
      width: 100%;
      padding: 0.875rem;
      border: none;
      border-radius: 10px;
      background: #fef2f2;
      color: #ef4444;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .btn-clear:hover { background: #fee2e2; }
    .confirm-dialog {
      position: absolute;
      inset: 0;
      background: rgba(0,0,0,0.5);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 1rem;
    }
    .confirm-dialog.visible { display: flex; }
    .confirm-box {
      background: var(--bg-primary);
      border-radius: 16px;
      padding: 1.5rem;
      max-width: 300px;
      text-align: center;
    }
    .confirm-icon { font-size: 2.5rem; margin-bottom: 1rem; }
    .confirm-text { font-size: 0.875rem; color: var(--text-secondary); margin-bottom: 1.25rem; }
    .confirm-actions { display: flex; gap: 0.75rem; }
    .confirm-btn {
      flex: 1;
      padding: 0.75rem;
      border-radius: 8px;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .confirm-btn.cancel { background: var(--bg-secondary); border: none; color: var(--text-primary); }
    .confirm-btn.cancel:hover { background: var(--bg-hover); }
    .confirm-btn.confirm { background: #ef4444; border: none; color: white; }
    .confirm-btn.confirm:hover { background: #dc2626; }
  </style>
  <div class="overlay" id="overlay"></div>
  <div class="panel">
    <div class="panel-header">
      <div class="panel-title">📜 Historial</div>
      <button class="btn-close" id="close-btn">✕</button>
    </div>
    <div class="panel-body" id="history-list"></div>
    <div class="panel-footer" id="panel-footer" style="display: none;">
      <button class="btn-clear" id="clear-btn">🗑️ Limpiar todo</button>
    </div>
  </div>
  <div class="confirm-dialog" id="confirm-dialog">
    <div class="confirm-box">
      <div class="confirm-icon">⚠️</div>
      <div class="confirm-text">¿Estás seguro de que quieres borrar todo el historial?</div>
      <div class="confirm-actions">
        <button class="confirm-btn cancel" id="confirm-cancel">Cancelar</button>
        <button class="confirm-btn confirm" id="confirm-ok">Borrar</button>
      </div>
    </div>
  </div>
`;

class HistoryPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this.shadowRoot.appendChild(template.content.cloneNode(true));
  }

  /** Sanitiza texto para prevenir XSS */
  _escapeHtml(text) {
    if (text === null || text === undefined) return '';
    const div = document.createElement('div');
    div.textContent = String(text);
    return div.innerHTML;
  }

  connectedCallback() {
    // Guardar referencias para cleanup
    this._boundHide = () => this.hide();
    this._boundShowConfirm = () => this.showConfirm();
    this._boundHideConfirm = () => this.hideConfirm();
    this._boundHandleClearAll = () => this.handleClearAll();
    this._boundHandleDelegatedClick = (e) => this.handleDelegatedClick(e);
    this._boundRender = () => this.render();
    this._boundShow = () => this.show();

    this.shadowRoot.getElementById('overlay').addEventListener('click', this._boundHide);
    this.shadowRoot.getElementById('close-btn').addEventListener('click', this._boundHide);
    this.shadowRoot.getElementById('clear-btn').addEventListener('click', this._boundShowConfirm);
    this.shadowRoot.getElementById('confirm-cancel').addEventListener('click', this._boundHideConfirm);
    this.shadowRoot.getElementById('confirm-ok').addEventListener('click', this._boundHandleClearAll);

    this.shadowRoot.addEventListener('click', this._boundHandleDelegatedClick);

    eventBus.on('history-updated', this._boundRender);
    eventBus.on('show-history', this._boundShow);
  }

  disconnectedCallback() {
    // Limpiar listeners del shadow DOM
    const overlay = this.shadowRoot.getElementById('overlay');
    const closeBtn = this.shadowRoot.getElementById('close-btn');
    const clearBtn = this.shadowRoot.getElementById('clear-btn');
    const confirmCancel = this.shadowRoot.getElementById('confirm-cancel');
    const confirmOk = this.shadowRoot.getElementById('confirm-ok');

    if (overlay) overlay.removeEventListener('click', this._boundHide);
    if (closeBtn) closeBtn.removeEventListener('click', this._boundHide);
    if (clearBtn) clearBtn.removeEventListener('click', this._boundShowConfirm);
    if (confirmCancel) confirmCancel.removeEventListener('click', this._boundHideConfirm);
    if (confirmOk) confirmOk.removeEventListener('click', this._boundHandleClearAll);

    // Limpiar delegated listener
    this.shadowRoot.removeEventListener('click', this._boundHandleDelegatedClick);

    // Limpiar event bus listeners
    if (this._boundRender) eventBus.off('history-updated', this._boundRender);
    if (this._boundShow) eventBus.off('show-history', this._boundShow);
  }

  handleDelegatedClick(e) {
    const repeatBtn = e.target.closest('.action-btn.repeat');
    if (repeatBtn) {
      e.stopPropagation();
      this.handleRepeat(repeatBtn.dataset.id);
      return;
    }

    const deleteBtn = e.target.closest('.action-btn.delete');
    if (deleteBtn) {
      e.stopPropagation();
      this.handleDelete(deleteBtn.dataset.id);
      return;
    }
  }

  show() {
    this.classList.add('visible');
    this.render();
  }

  hide() {
    this.classList.remove('visible');
    this.hideConfirm();
  }

  showConfirm() {
    this.shadowRoot.getElementById('confirm-dialog').classList.add('visible');
  }

  hideConfirm() {
    this.shadowRoot.getElementById('confirm-dialog').classList.remove('visible');
  }

  render() {
    const history = getHistory();
    const list = this.shadowRoot.getElementById('history-list');
    const footer = this.shadowRoot.getElementById('panel-footer');

    if (history.length === 0) {
      list.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📭</div>
          <div class="empty-text">No hay cálculos guardados</div>
        </div>
      `;
      footer.style.display = 'none';
      return;
    }

    footer.style.display = 'block';
    list.innerHTML = history.map(item => this.renderItem(item)).join('');
  }

  renderItem(item) {
    const info = STRUCTURE_INFO[item.type];
    const date = new Date(item.timestamp);
    const formattedDate = date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });

    let dimensionsStr = '';
    if (item.type === 'rectangular-channel') {
      dimensionsStr = `l=${item.dimensions.longitud}m, a=${item.dimensions.ancho}m, h=${item.dimensions.altura}m`;
    } else {
      dimensionsStr = `r=${item.dimensions.radio}m, h=${item.dimensions.altura}m`;
    }

    const unit = item.unit === 'm3' ? 'm³' : 'ft³';

    // Sanitizar todos los datos antes de insertar en HTML
    const safeId = this._escapeHtml(item.id);
    const safeName = this._escapeHtml(info?.name || 'Desconocido');
    const safeDate = this._escapeHtml(formattedDate);
    const safeDims = this._escapeHtml(dimensionsStr);
    const safeResult = item.result?.toLocaleString('es-ES', { minimumFractionDigits: 2 }) || '0';
    const safeUnit = this._escapeHtml(unit);

    return `
      <div class="history-item" data-id="${safeId}">
        <div class="history-header">
          <span class="history-type">${safeName}</span>
          <span class="history-date">${safeDate}</span>
        </div>
        <div class="history-dimensions">${safeDims}</div>
        <div class="history-result">${safeResult} ${safeUnit}</div>
        <div class="history-actions">
          <button class="action-btn repeat" data-id="${safeId}">🔄 Repetir</button>
          <button class="action-btn delete" data-id="${safeId}">🗑️</button>
        </div>
      </div>
    `;
  }

  handleRepeat(id) {
    const history = getHistory();
    const item = history.find(h => h.id === id);
    if (item) {
      eventBus.emit('load-calculation', {
        type: item.type,
        dimensions: item.dimensions
      });
      this.hide();
    }
  }

  handleDelete(id) {
    deleteCalculation(id);
    eventBus.emit('history-updated');
  }

  handleClearAll() {
    clearHistory();
    eventBus.emit('history-updated');
    this.hideConfirm();
    this.hide();
  }
}

customElements.define('history-panel', HistoryPanel);
