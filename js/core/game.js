import { CONFIG } from './config.js';
import { InputManager } from './input.js';
import { StateManager } from './stateManager.js';

/**
 * Core game engine coordinating the canvas, loop, input, and state manager.
 */
export class Game {
  constructor(canvas, ui = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.ui = ui;

    this.input = new InputManager();
    this.states = new StateManager();

    this.isRunning = false;
    this.lastTimestamp = 0;
    this.rafId = null;

    this.fps = 0;
    this._frameCount = 0;
    this._fpsTimer = 0;

    this._loop = this._loop.bind(this);
    this._handleResize = this._handleResize.bind(this);

    this.initCanvas();
  }

  initCanvas() {
    this.canvas.width = CONFIG.CANVAS_WIDTH;
    this.canvas.height = CONFIG.CANVAS_HEIGHT;
    window.addEventListener('resize', this._handleResize);
    this._handleResize();
  }

  _handleResize() {
    const aspect = CONFIG.CANVAS_WIDTH / CONFIG.CANVAS_HEIGHT;
    const windowAspect = window.innerWidth / window.innerHeight;

    if (windowAspect > aspect) {
      this.canvas.style.height = '100vh';
      this.canvas.style.width = `${Math.floor(window.innerHeight * aspect)}px`;
    } else {
      this.canvas.style.width = '100vw';
      this.canvas.style.height = `${Math.floor(window.innerWidth / aspect)}px`;
    }
  }

  start(initialState) {
    if (this.isRunning) return;
    if (initialState) {
      this.states.switchTo(initialState);
    }

    this.isRunning = true;
    this.lastTimestamp = performance.now();
    this.rafId = requestAnimationFrame(this._loop);
  }

  stop() {
    this.isRunning = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _loop(timestamp) {
    if (!this.isRunning) return;

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    this.lastTimestamp = timestamp;
    const dt = Math.min(rawDt, CONFIG.MAX_DELTA_TIME);

    this._updateFps(rawDt);
    this.update(dt);
    this.render();
    this.input.endFrame();

    this.rafId = requestAnimationFrame(this._loop);
  }

  _updateFps(rawDt) {
    this._frameCount += 1;
    this._fpsTimer += rawDt;

    if (this._fpsTimer >= 0.5) {
      this.fps = Math.round(this._frameCount / this._fpsTimer);
      this._frameCount = 0;
      this._fpsTimer = 0;

      if (this.ui.fpsLabel) {
        this.ui.fpsLabel.textContent = `FPS: ${this.fps}`;
      }
    }
  }

  update(dt) {
    this.states.update(dt, this);
  }

  render() {
    this.ctx.fillStyle = CONFIG.BACKGROUND_COLOR;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.states.render(this.ctx, this);
  }
}
