import { CONFIG } from '../core/config.js';
import {
  StealthLevel,
  LEVEL_ONE_LAYOUT,
  LEVEL_TWO_LAYOUT,
  LEVEL_THREE_LAYOUT,
  LEVEL_FOUR_LAYOUT,
  LEVEL_FIVE_LAYOUT,
} from '../world/level.js';
import { Player } from '../entities/player.js';
import { NoiseSystem } from '../systems/noiseSystem.js';
import { FootstepSystem } from '../systems/footstepSystem.js';
import { HazardSystem } from '../systems/hazardSystem.js';

const LEVELS = [
  LEVEL_ONE_LAYOUT,
  LEVEL_TWO_LAYOUT,
  LEVEL_THREE_LAYOUT,
  LEVEL_FOUR_LAYOUT,
  LEVEL_FIVE_LAYOUT,
];

/**
 * Stealth gameplay scene with corridors, obstacles, escape route, dynamic noise, footsteps, and hazards.
 */
export class PlayScene {
  constructor(progress = null, audio = null) {
    this.progress = progress;
    this.audio = audio;
    this.levelIndex = 0;
    this.level = new StealthLevel(LEVELS[this.levelIndex]);
    this.player = new Player(this.level.spawn.x, this.level.spawn.y);
    this.noise = new NoiseSystem(false);
    this.footsteps = new FootstepSystem();
    this.hazards = new HazardSystem();
    this.escaped = false;
    this.failed = false;
    this.stealthScore = 0;
    this.elapsedTime = 0;
    this.safeWindowBlend = 0;
  }

  enter(params = {}) {
    const startIndex = typeof params.levelIndex === 'number' ? params.levelIndex : this.levelIndex;
    this._loadLevel(startIndex);
    this.stealthScore = 0;
    this.elapsedTime = 0;
  }

  _loadLevel(index) {
    this.levelIndex = index % LEVELS.length;
    this.level = new StealthLevel(LEVELS[this.levelIndex]);
    this.player.reset(this.level.spawn.x, this.level.spawn.y);
    this.noise.reset(this.levelIndex >= 1);
    this.footsteps.reset();
    this.hazards.reset(this.levelIndex >= 3, this.levelIndex >= 4);
    this.escaped = false;
    this.failed = false;
    this.elapsedTime = 0;
  }

  update(dt, game) {
    if (game.input.wasKeyPressed('Escape') || game.input.wasKeyPressed('KeyM')) {
      if (game.ui.resultOverlay) game.ui.resultOverlay.classList.add('hidden');
      game.states.switchTo('menu');
      return;
    }

    if (game.input.wasKeyPressed('KeyR')) {
      if (game.ui.resultOverlay) game.ui.resultOverlay.classList.add('hidden');
      this._loadLevel(this.levelIndex);
      if (game.ui.stateLabel) {
        game.ui.stateLabel.textContent = `LVL ${this.levelIndex + 1}`;
        game.ui.stateLabel.style.color = '';
      }
      return;
    }

    if (this.escaped && (game.input.wasKeyPressed('Enter') || game.input.wasKeyPressed('Space'))) {
      if (game.ui.resultOverlay) game.ui.resultOverlay.classList.add('hidden');
      this._loadLevel(this.levelIndex + 1);
      return;
    }

    const noiseIntensity = this.noise.update(dt);
    this._updateNoiseHud(game.ui, noiseIntensity);
    if (this.audio) {
      this.audio.setAmbienceLevel(noiseIntensity);
    }
    this.footsteps.update(dt);
    this.hazards.update(dt);

    if (this.escaped || this.failed) return;

    this.elapsedTime += dt;
    if (game.ui.timerLabel) {
      game.ui.timerLabel.textContent = `TIME: ${this.elapsedTime.toFixed(1)}s`;
    }

    const canMove = noiseIntensity >= 0.32;
    this.safeWindowBlend += ((canMove ? 1 : 0) - this.safeWindowBlend) * Math.min(1, 6 * dt);

    const step = this.player.update(dt, game.input, this.level, canMove);
    if (step) {
      const exposed = this.footsteps.emitStep(
        step.x,
        step.y,
        step.loudness,
        noiseIntensity,
        step.angle
      );
      if (this.audio) {
        this.audio.playFootstep(!exposed);
      }
      if (!exposed) {
        this.stealthScore += 10;
      } else {
        this.stealthScore = Math.max(0, this.stealthScore - 15);
        if (this.audio) this.audio.playDanger();
      }
    }

    const newlyCollected = this.level.checkTargets(this.player);
    if (newlyCollected > 0) {
      this.stealthScore += newlyCollected * 50;
      if (this.audio) this.audio.playChime(false);
    }

    const hitHazard = this.hazards.checkCollision(this.player);
    if (hitHazard) {
      this.stealthScore = Math.max(0, this.stealthScore - 30);
      this.player.reset(this.level.spawn.x, this.level.spawn.y);
      if (this.audio) this.audio.playDanger();
    }

    if (game.ui.scoreLabel) {
      game.ui.scoreLabel.textContent = `STEALTH: ${this.stealthScore}`;
    }
    if (game.ui.objectivesLabel) {
      const total = this.level.targets.length;
      if (total === 0) {
        game.ui.objectivesLabel.textContent = 'OBJECTIVE: ESCAPE';
      } else {
        const done = this.level.targets.filter((t) => t.collected).length;
        game.ui.objectivesLabel.textContent =
          done >= total ? 'OBJECTIVE: ESCAPE' : `TARGETS: ${done}/${total}`;
      }
    }

    if (this.footsteps.exposedCount >= 3) {
      this.failed = true;
      this._showResult(game.ui, false);
      return;
    }

    if (this.level.isInsideEscapeZone(this.player)) {
      this.escaped = true;
      this.stealthScore += 100;
      if (this.audio) this.audio.playChime(true);
      if (this.progress) {
        this.progress.completeLevel(this.levelIndex, this.stealthScore);
      }
      if (game.ui.scoreLabel) {
        game.ui.scoreLabel.textContent = `STEALTH: ${this.stealthScore}`;
      }
      this._showResult(game.ui, true);
    } else if (game.ui.stateLabel) {
      if (hitHazard || this.hazards.hitCooldown > 0) {
        game.ui.stateLabel.textContent = 'HAZARD HIT!';
        game.ui.stateLabel.style.color = '#f87171';
      } else if (this.footsteps.isInDanger()) {
        game.ui.stateLabel.textContent = 'DANGER!';
        game.ui.stateLabel.style.color = '#f87171';
      } else if (!canMove) {
        game.ui.stateLabel.textContent = 'HOLD (QUIET)';
        game.ui.stateLabel.style.color = '#fbbf24';
      } else {
        game.ui.stateLabel.textContent = 'MOVE (MASKED)';
        game.ui.stateLabel.style.color = '#5eead4';
      }
    }
  }

  _showResult(ui, won) {
    if (!ui.resultOverlay) return;
    ui.resultOverlay.classList.remove('hidden');

    if (ui.resultTitle) {
      ui.resultTitle.textContent = won ? `LEVEL ${this.levelIndex + 1} ESCAPED` : 'DETECTED';
      ui.resultTitle.style.color = won ? '#5eead4' : '#f87171';
    }

    const rank = !won
      ? 'F'
      : this.footsteps.exposedCount === 0
        ? 'S'
        : this.footsteps.exposedCount === 1
          ? 'A'
          : 'B';

    if (ui.resultStats) {
      ui.resultStats.textContent = `Time: ${this.elapsedTime.toFixed(1)}s | Score: ${this.stealthScore} | Exposed: ${this.footsteps.exposedCount} | Rank: ${rank}`;
    }

    if (ui.nextButton) {
      ui.nextButton.style.display = won && this.levelIndex < LEVELS.length - 1 ? '' : 'none';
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
    this.hazards.render(ctx);
    this.footsteps.render(ctx);
    this.player.render(ctx, this.escaped);
    this.noise.render(ctx, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    this._renderTimingHint(ctx);
    this._renderDetectionFeedback(ctx);
  }

  _renderDetectionFeedback(ctx) {
    if (this.footsteps.isInDanger() || this.hazards.hitCooldown > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 113, 113, 0.75)';
      ctx.lineWidth = 6;
      ctx.strokeRect(3, 3, CONFIG.CANVAS_WIDTH - 6, CONFIG.CANVAS_HEIGHT - 6);
      ctx.restore();
      return;
    }

    if (this.safeWindowBlend > 0.05 && !this.escaped) {
      ctx.save();
      ctx.strokeStyle = `rgba(94, 234, 212, ${0.28 * this.safeWindowBlend})`;
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, CONFIG.CANVAS_WIDTH - 4, CONFIG.CANVAS_HEIGHT - 4);
      ctx.restore();
    }
  }

  _renderTimingHint(ctx) {
    if (this.escaped || this.failed) return;

    const canMove = this.noise.getIntensity() >= 0.32;
    ctx.save();
    ctx.font = '14px system-ui, -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = canMove ? 'rgba(94, 234, 212, 0.85)' : 'rgba(251, 191, 36, 0.85)';
    ctx.fillText(
      canMove ? 'NOISE WINDOW OPEN — MOVE' : 'QUIET — HOLD POSITION',
      CONFIG.CANVAS_WIDTH / 2,
      CONFIG.CANVAS_HEIGHT - 22
    );
    ctx.restore();
  }
}
