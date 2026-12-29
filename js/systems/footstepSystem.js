/**
 * Manages player footstep ripples, background-noise masking checks, and danger triggers.
 */
export class FootstepSystem {
  constructor() {
    this.ripples = [];
    this.prints = [];
    this.leftFoot = true;
    this.dangerTimer = 0;
    this.exposedCount = 0;
  }

  reset() {
    this.ripples = [];
    this.prints = [];
    this.leftFoot = true;
    this.dangerTimer = 0;
    this.exposedCount = 0;
  }

  /**
   * Registers a footstep and checks whether current background noise masks it.
   * @returns {boolean} true if the footstep was exposed (not masked).
   */
  emitStep(x, y, loudness, noiseIntensity, angle = 0) {
    const masked = noiseIntensity >= loudness;

    const sideOffset = (this.leftFoot ? -1 : 1) * 6;
    this.leftFoot = !this.leftFoot;
    const px = x + Math.cos(angle + Math.PI / 2) * sideOffset;
    const py = y + Math.sin(angle + Math.PI / 2) * sideOffset;

    this.prints.push({
      x: px,
      y: py,
      angle,
      alpha: masked ? 0.55 : 0.85,
      masked,
    });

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

    for (let i = this.prints.length - 1; i >= 0; i--) {
      this.prints[i].alpha -= 0.45 * dt;
      if (this.prints[i].alpha <= 0) {
        this.prints.splice(i, 1);
      }
    }
  }

  render(ctx) {
    ctx.save();
    for (const p of this.prints) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.fillStyle = p.masked
        ? `rgba(94, 234, 212, ${Math.max(0, p.alpha)})`
        : `rgba(248, 113, 113, ${Math.max(0, p.alpha)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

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
