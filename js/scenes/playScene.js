import { CONFIG } from '../core/config.js';
import { StealthLevel } from '../world/level.js';
import { Player } from '../entities/player.js';
import { NoiseSystem } from '../systems/noiseSystem.js';
import { FootstepSystem } from '../systems/footstepSystem.js';

/**
 * Stealth gameplay scene with corridors, obstacles, escape route, dynamic noise, and footstep detection.
 */
export class PlayScene {
  constructor() {
    this.level = new StealthLevel();
    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    this.noise = new NoiseSystem();
    this.footsteps = new FootstepSystem();
    this.escaped = false;
  }

  enter() {
    this.player.reset(this.level.spawn.x, this.level.spawn.y);
    this.noise.reset();
    this.footsteps.reset();
    this.escaped = false;
  }

  update(dt, game) {
    const noiseIntensity = this.noise.update(dt);
    this._updateNoiseHud(game.ui, noiseIntensity);
    this.footsteps.update(dt);

    if (this.escaped) return;

    const step = this.player.update(dt, game.input, this.level);
    if (step) {
      this.footsteps.emitStep(step.x, step.y, step.loudness, noiseIntensity);
    }

    if (this.level.isInsideEscapeZone(this.player)) {
      this.escaped = true;
      if (game.ui.stateLabel) {
        game.ui.stateLabel.textContent = 'ESCAPED';
        game.ui.stateLabel.style.color = '#5eead4';
      }
    } else if (game.ui.stateLabel) {
      if (this.footsteps.isInDanger()) {
        game.ui.stateLabel.textContent = 'DANGER!';
        game.ui.stateLabel.style.color = '#f87171';
      } else {
        game.ui.stateLabel.textContent = 'PLAYING';
        game.ui.stateLabel.style.color = '';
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
    this.footsteps.render(ctx);
    this.player.render(ctx, this.escaped);
    this.noise.render(ctx, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  }
}
