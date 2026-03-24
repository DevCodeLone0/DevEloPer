export class FunctionGrapher {
  /** @param {HTMLElement} container */
  constructor(container) {
    this._container = container;
    this._instance = null;
    this._resizeObserver = null;
    this._currentFn = null;
    this._rafId = null;

    this._resizeObserver = new ResizeObserver(() => {
      if (this._rafId) cancelAnimationFrame(this._rafId);
      this._rafId = requestAnimationFrame(() => {
        this._rafId = null;
        if (this._currentFn) this.plot(this._currentFn);
      });
    });
    this._resizeObserver.observe(this._container);
  }

  /** @private */
  get _isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  /** @private */
  _colors() {
    return this._isDark
      ? {
          line: '#818CF8',
          fill: 'rgba(129,140,248,0.3)',
          grid: 'rgba(255,255,255,0.08)',
          annotation: 'rgba(255,255,255,0.5)',
          annotationLabel: '#C7D2FE',
          axis: 'rgba(255,255,255,0.25)',
        }
      : {
          line: '#4F46E5',
          fill: 'rgba(79,70,229,0.3)',
          grid: 'rgba(0,0,0,0.06)',
          annotation: 'rgba(0,0,0,0.4)',
          annotationLabel: '#4338CA',
          axis: 'rgba(0,0,0,0.25)',
        };
  }

  /** @private */
  _sampleFunction(fn, variable = 'x', count = 200, range = [-10, 10]) {
    const [min, max] = range;
    const step = (max - min) / count;
    let yMin = Infinity;
    let yMax = -Infinity;

    for (let i = 0; i <= count; i++) {
      const x = min + i * step;
      const y = this._evaluate(fn, variable, x);
      if (isFinite(y)) {
        if (y < yMin) yMin = y;
        if (y > yMax) yMax = y;
      }
    }

    return { yMin, yMax };
  }

  /** @private */
  _evaluate(fn, variable, value) {
    try {
      const expr = fn.replace(new RegExp(`\\b${variable}\\b`, 'g'), `(${value})`);
      return Function(`"use strict"; return (${expr})`)();
    } catch {
      return NaN;
    }
  }

  /** @private */
  _computeDomain(fn, variable, lowerBound, upperBound) {
    const hasBounds = lowerBound != null && upperBound != null;
    const xPad = 2;
    let xMin, xMax;

    if (hasBounds) {
      const span = Math.abs(upperBound - lowerBound) || 1;
      xMin = Math.min(lowerBound, upperBound) - span * 0.5 - xPad;
      xMax = Math.max(lowerBound, upperBound) + span * 0.5 + xPad;
    } else {
      xMin = -10;
      xMax = 10;
    }

    const { yMin, yMax } = this._sampleFunction(fn, variable, 200, [xMin, xMax]);

    let yDomain;
    if (isFinite(yMin) && isFinite(yMax)) {
      const yPad = Math.max(Math.abs(yMax - yMin) * 0.2, 1);
      yDomain = [yMin - yPad, yMax + yPad];
    } else {
      yDomain = [-10, 10];
    }

    return { x: [xMin, xMax], y: yDomain };
  }

  /**
   * @param {Object} options
   * @param {string} options.fn
   * @param {number} [options.lowerBound]
   * @param {number} [options.upperBound]
   * @param {string} [options.variable]
   * @param {Object} [options.domain]
   */
  plot({ fn, lowerBound, upperBound, variable = 'x', domain }) {
    this._currentFn = { fn, lowerBound, upperBound, variable, domain };

    const c = this._colors();
    const resolvedDomain = domain || this._computeDomain(fn, variable, lowerBound, upperBound);
    const hasBounds = lowerBound != null && upperBound != null;

    const data = [
      {
        fn,
        color: c.line,
        graphType: 'polyline',
      },
    ];

    const annotations = [];

    if (hasBounds) {
      data.push({
        fn,
        range: [lowerBound, upperBound],
        closed: true,
        color: c.fill,
        graphType: 'interval',
      });

      annotations.push(
        { x: lowerBound, text: 'a', color: c.annotationLabel },
        { x: upperBound, text: 'b', color: c.annotationLabel }
      );
    }

    const rect = this._container.getBoundingClientRect();
    const width = Math.max(rect.width || 0, 200);
    const height = Math.max(rect.height || 0, 200);

    const options = {
      target: this._container,
      width,
      height,
      grid: true,
      disableZoom: false,
      xAxis: {
        domain: resolvedDomain.x,
        label: variable,
        color: c.axis,
      },
      yAxis: {
        domain: resolvedDomain.y,
        color: c.axis,
      },
      data,
      annotations,
      tip: {
        xLine: true,
        yLine: true,
      },
    };

    try {
      // Destroy existing instance and create new one (API changed - no .options() method)
      if (this._instance) {
        this._instance = null;
      }
      this._instance = window.functionPlot(options);
    } catch (err) {
      console.error('[FunctionGrapher] Plot error:', err);
      this.clear();
    }
  }

  clear() {
    this._currentFn = null;
    if (this._instance) {
      // Clear the container to remove the graph
      this._instance = null;
      if (this._container) {
        this._container.innerHTML = '';
      }
    }
  }

  resize() {
    if (this._currentFn) {
      this.plot(this._currentFn);
    }
  }

  destroy() {
    if (this._rafId) {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    if (this._resizeObserver) {
      this._resizeObserver.disconnect();
      this._resizeObserver = null;
    }
    if (this._instance) {
      this._instance = null;
      if (this._container) {
        this._container.innerHTML = '';
      }
    }
    this._container = null;
    this._currentFn = null;
  }
}
