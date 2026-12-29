import { CONFIG } from '../core/config.js';

/**
 * Placeholder gameplay scene verifying movement, grid rendering, and input.
 */
export class PlayScene {
  constructor() {
    this.player = {
      x: CONFIG.CANVAS_WIDTH / 2,
      y: CONFIG.CANVAS_HEIGHT / 2,
      radius: 16,
      speed: CONFIG.PLAYER_SPEED,
    };
  }

  enter() {
    this.player.x = CONFIG.CANVAS_WIDTH / 2;
    this.player.y = CONFIG.CANVAS_HEIGHT / 2;
  }

  update(dt, game) {
    const { input } = game;
    let dx = 0;
    let dy = 0;

    if (input.isKeyDown('KeyW') || input.isKeyDown('ArrowUp')) dy -= 1;
    if (input.isKeyDown('KeyS') || input.isKeyDown('ArrowDown')) dy += 1;
    if (input.isKeyDown('KeyA') || input.isKeyDown('ArrowLeft')) dx -= 1;
    if (input.isKeyDown('KeyD') || input.isKeyDown('ArrowRight')) dx += 1;

    if (dx !== 0 && dy !== 0) {
      const inv = 1 / Math.SQRT2;
      dx *= inv;
      dy *= inv;
    }

    this.player.x += dx * this.player.speed * dt;
    this.player.y += dy * this.player.speed * dt;

    // Clamp to canvas bounds
    const r = this.player.radius;
    this.player.x = Math.max(r, Math.min(CONFIG.CANVAS_WIDTH - r, this.player.x));
    this.player.y = Math.max(r, Math.min(CONFIG.CANVAS_HEIGHT - r, this.player.y));
  }

  render(ctx) {
    this._drawGrid(ctx);

    ctx.beginPath();
    ctx.arc(this.player.x, this.player.y, this.player.radius, 0, Math.PI * 2);
    ctx.fillStyle = '#5eead4';
    ctx.fill();
    ctx.closePath();
  }

  _drawGrid(ctx) {
    ctx.strokeStyle = CONFIG.GRID_COLOR;
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = 0; x <= CONFIG.CANVAS_WIDTH; x += CONFIG.GRID_SIZE) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, CONFIG.CANVAS_HEIGHT);
    }

    for (let y = 0; y <= CONFIG.CANVAS_HEIGHT; y += CONFIG.GRID_SIZE) {
      ctx.moveTo(0, y);
      ctx.lineTo(CONFIG.CANVAS_WIDTH, y);
    }

    ctx.stroke();
  }
}
