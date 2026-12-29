/**
 * Generates dynamic environmental background noise with varying intensity and timing.
 */
export class NoiseSystem {
  constructor(tightWindows = false) {
    this.tightWindows = tightWindows;
    this.level = 0.2; // Normalized 0.0 to 1.0
    this.targetLevel = 0.2;
    this.phaseTimer = 0;
    this.nextShiftTime = tightWindows ? 2.0 : 3.0;
    this.pulseTimer = 0;
    this.stateLabel = 'QUIET';
  }

  reset(tightWindows = this.tightWindows) {
    this.tightWindows = tightWindows;
    this.level = 0.2;
    this.targetLevel = 0.2;
    this.phaseTimer = 0;
    this.nextShiftTime = tightWindows ? 2.0 : 3.0;
    this.pulseTimer = 0;
    this.stateLabel = 'QUIET';
  }

  update(dt) {
    this.phaseTimer += dt;
    this.pulseTimer += dt;

    if (this.phaseTimer >= this.nextShiftTime) {
      this.phaseTimer = 0;
      this.nextShiftTime = this.tightWindows
        ? 0.9 + Math.random() * 2.2
        : 2.5 + Math.random() * 4.0;

      const roll = Math.random();
      const quietChance = this.tightWindows ? 0.6 : 0.35;
      if (roll < quietChance) {
        this.targetLevel = 0.08 + Math.random() * 0.16; // Quiet
      } else if (roll < 0.82) {
        this.targetLevel = 0.34 + Math.random() * 0.24; // Moderate
      } else {
        this.targetLevel = 0.72 + Math.random() * 0.26; // Loud spike
      }

      // Unpredictable sudden drop or spike in tight-window mode
      if (this.tightWindows && Math.random() < 0.3) {
        this.level = this.targetLevel;
      }
    }

    // Smoothly interpolate current noise level toward target
    const wave = Math.sin(this.pulseTimer * 4.5) * 0.04;
    this.level += (this.targetLevel - this.level) * Math.min(1, 2.2 * dt);
    const effective = Math.max(0, Math.min(1, this.level + wave));

    if (effective < 0.32) {
      this.stateLabel = 'QUIET';
    } else if (effective < 0.65) {
      this.stateLabel = 'MODERATE';
    } else {
      this.stateLabel = 'LOUD';
    }

    return effective;
  }

  getIntensity() {
    return Math.max(0, Math.min(1, this.level));
  }

  render(ctx, width, height) {
    const intensity = this.getIntensity();
    const barCount = 24;
    const barWidth = 4;
    const gap = 3;
    const startX = 20;
    const baseY = height - 18;

    ctx.save();
    for (let i = 0; i < barCount; i++) {
      const wave = Math.abs(Math.sin(this.pulseTimer * 5 + i * 0.45));
      const barHeight = 4 + wave * intensity * 24;
      ctx.fillStyle =
        intensity > 0.65
          ? 'rgba(248, 113, 113, 0.75)'
          : intensity > 0.32
            ? 'rgba(251, 191, 36, 0.75)'
            : 'rgba(94, 234, 212, 0.65)';
      ctx.fillRect(startX + i * (barWidth + gap), baseY - barHeight, barWidth, barHeight);
    }
    ctx.restore();
  }
}
