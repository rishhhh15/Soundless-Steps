/**
 * Manages player footstep ripples, background-noise masking checks, and danger triggers.
 */
export class FootstepSystem {
  constructor() {
    this.ripples = [];
    this.dangerTimer = 0;
    this.exposedCount = 0;
  }

  reset() {
    this.ripples = [];
    this.dangerTimer = 0;
    this.exposedCount = 0;
  }

  /**
   * Registers a footstep and checks whether current background noise masks it.
   * @returns {boolean} true if the footstep was exposed (not masked).
   */
  emitStep(x, y, loudness, noiseIntensity) {
    const masked = noiseIntensity >= loudness;

    this.ripples.push({
      x,
      y,
      radius: 8,
      maxRadius: masked ? 32 : 76,
      alpha: masked ? 0.45 : 0.9,
      masked,
    });

    if (!masked) {
      this.dangerTimer = 1.5;
      this.exposedCount += 1;
      return true;
    }

    return false;
  }

  isInDanger() {
    return this.dangerTimer > 0;
  }

  update(dt) {
    if (this.dangerTimer > 0) {
      this.dangerTimer = Math.max(0, this.dangerTimer - dt);
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += (r.masked ? 48 : 110) * dt;
      r.alpha -= (r.masked ? 0.8 : 1.1) * dt;

      if (r.alpha <= 0 || r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const r of this.ripples) {
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.strokeStyle = r.masked
        ? `rgba(94, 234, 212, ${Math.max(0, r.alpha)})`
        : `rgba(248, 113, 113, ${Math.max(0, r.alpha)})`;
      ctx.lineWidth = r.masked ? 1.5 : 2.5;
      ctx.stroke();
    }
    ctx.restore();
  }
}
