import { CONFIG } from '../core/config.js';
import { StealthLevel } from '../world/level.js';

/**
 * Stealth gameplay scene with corridors, obstacles, escape route, and boundary collisions.
 */
export class PlayScene {
  constructor() {
    this.level = new StealthLevel();
    this.player = {
      x: this.level.spawn.x,
      y: this.level.spawn.y,
      radius: 16,
      speed: CONFIG.PLAYER_SPEED,
    };
    this.escaped = false;
  }

  enter() {
    this.player.x = this.level.spawn.x;
    this.player.y = this.level.spawn.y;
    this.escaped = false;
  }

  update(dt, game) {
    if (this.escaped) return;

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

    this.level.resolveCollision(this.player);

    if (this.level.isInsideEscapeZone(this.player)) {
      this.escaped = true;
      if (game.ui.stateLabel) {
        game.ui.stateLabel.textContent = 'ESCAPED';
      }
    }
  }

  render(ctx) {
    this.level.render(ctx);

    ctx.beginPath();
    ctx.arc(this.player.x, this.player.y, this.player.radius, 0, Math.PI * 2);
    ctx.fillStyle = this.escaped ? '#a7f3d0' : '#5eead4';
    ctx.fill();
    ctx.closePath();
  }
}
