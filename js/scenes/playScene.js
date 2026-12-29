import { CONFIG } from '../core/config.js';
import { StealthLevel } from '../world/level.js';
import { Player } from '../entities/player.js';
import { NoiseSystem } from '../systems/noiseSystem.js';

/**
 * Stealth gameplay scene with corridors, obstacles, escape route, and dynamic background noise.
 */
export class PlayScene {
  constructor() {
    this.level = new StealthLevel();
    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    this.noise = new NoiseSystem();
    this.escaped = false;
  }

  enter() {
    this.player.reset(this.level.spawn.x, this.level.spawn.y);
    this.noise.reset();
    this.escaped = false;
  }

  update(dt, game) {
    const noiseIntensity = this.noise.update(dt);
    this._updateNoiseHud(game.ui, noiseIntensity);

    if (this.escaped) return;

    this.player.update(dt, game.input, this.level);

    if (this.level.isInsideEscapeZone(this.player)) {
      this.escaped = true;
      if (game.ui.stateLabel) {
        game.ui.stateLabel.textContent = 'ESCAPED';
      }
    }
  }

  _updateNoiseHud(ui, intensity) {
    if (ui.noiseLabel) {
      ui.noiseLabel.textContent = `NOISE: ${this.noise.stateLabel}`;
    }
    if (ui.noiseBar) {
      ui.noiseBar.style.width = `${Math.round(intensity * 100)}%`;
      ui.noiseBar.style.backgroundColor =
        intensity > 0.65 ? '#f87171' : intensity > 0.32 ? '#fbbf24' : '#5eead4';
    }
  }

  render(ctx) {
    this.level.render(ctx);
    this.player.render(ctx, this.escaped);
    this.noise.render(ctx, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  }
}
