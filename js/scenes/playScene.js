import { StealthLevel } from '../world/level.js';
import { Player } from '../entities/player.js';

/**
 * Stealth gameplay scene with corridors, obstacles, escape route, and smooth player movement.
 */
export class PlayScene {
  constructor() {
    this.level = new StealthLevel();
    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    this.escaped = false;
  }

  enter() {
    this.player.reset(this.level.spawn.x, this.level.spawn.y);
    this.escaped = false;
  }

  update(dt, game) {
    if (this.escaped) return;

    this.player.update(dt, game.input, this.level);

    if (this.level.isInsideEscapeZone(this.player)) {
      this.escaped = true;
      if (game.ui.stateLabel) {
        game.ui.stateLabel.textContent = 'ESCAPED';
      }
    }
  }

  render(ctx) {
    this.level.render(ctx);
    this.player.render(ctx, this.escaped);
  }
}
