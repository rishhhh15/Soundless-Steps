import { CONFIG } from '../core/config.js';

/**
 * Manages dynamic environmental hazards (timed laser/sensor barriers) and collision checks.
 */
export class HazardSystem {
  constructor() {
    const ts = CONFIG.GRID_SIZE;
    this.hazards = [
      { x: 6 * ts + 8, y: 2 * ts, w: ts - 16, h: ts * 2, period: 4.0, activeDuration: 1.6, timer: 0 },
      { x: 11 * ts + 8, y: 5 * ts, w: ts - 16, h: ts * 3, period: 4.5, activeDuration: 1.8, timer: 1.5 },
      { x: 5 * ts, y: 9 * ts + 20, w: ts * 2, h: ts - 40, period: 3.8, activeDuration: 1.5, timer: 2.2 },
    ];
    this.movingHazards = [];
    this.enableMoving = false;
    this.hitCooldown = 0;
  }

  reset(enableMoving = false, extraMoving = false) {
    this.enableMoving = enableMoving;
    this.hitCooldown = 0;
    for (const h of this.hazards) {
      h.timer = 0;
    }

    const ts = CONFIG.GRID_SIZE;
    this.movingHazards = enableMoving
      ? [
          { x: 3 * ts, y: 5.5 * ts, baseX: 3 * ts, baseY: 5.5 * ts, rangeX: 2.5 * ts, rangeY: 0, speed: 1.8, radius: 14, phase: 0 },
          { x: 14 * ts, y: 7.5 * ts, baseX: 14 * ts, baseY: 7.5 * ts, rangeX: 0, rangeY: 2.2 * ts, speed: 2.1, radius: 14, phase: 1.2 },
        ]
      : [];

    if (extraMoving) {
      this.movingHazards.push({
        x: 9.5 * ts,
        y: 10.5 * ts,
        baseX: 9.5 * ts,
        baseY: 10.5 * ts,
        rangeX: 3.0 * ts,
        rangeY: 0,
        speed: 2.5,
        radius: 14,
        phase: 0.7,
      });
    }
  }

  update(dt) {
    if (this.hitCooldown > 0) {
      this.hitCooldown = Math.max(0, this.hitCooldown - dt);
    }

    for (const h of this.hazards) {
      h.timer = (h.timer + dt) % h.period;
    }

    for (const m of this.movingHazards) {
      m.phase += dt * m.speed;
      m.x = m.baseX + Math.sin(m.phase) * m.rangeX;
      m.y = m.baseY + Math.sin(m.phase) * m.rangeY;
    }
  }

  _isActive(h) {
    return h.timer < h.activeDuration;
  }

  _isWarning(h) {
    return !this._isActive(h) && h.timer > h.period - 0.8;
  }

  /**
   * Checks circle-vs-AABB collision against all currently active hazards.
   */
  checkCollision(entity) {
    if (this.hitCooldown > 0) return false;

    const r = entity.radius;
    for (const h of this.hazards) {
      if (!this._isActive(h)) continue;

      const closestX = Math.max(h.x, Math.min(entity.x, h.x + h.w));
      const closestY = Math.max(h.y, Math.min(entity.y, h.y + h.h));
      const dx = entity.x - closestX;
      const dy = entity.y - closestY;

      if (dx * dx + dy * dy < r * r) {
        this.hitCooldown = 1.0;
        return true;
      }
    }

    for (const m of this.movingHazards) {
      const dx = entity.x - m.x;
      const dy = entity.y - m.y;
      const minDist = r + m.radius;
      if (dx * dx + dy * dy < minDist * minDist) {
        this.hitCooldown = 1.0;
        return true;
      }
    }
    return false;
  }

  render(ctx) {
    ctx.save();
    for (const h of this.hazards) {
      const active = this._isActive(h);
      const warning = this._isWarning(h);

      if (active) {
        ctx.fillStyle = 'rgba(248, 113, 113, 0.35)';
        ctx.fillRect(h.x, h.y, h.w, h.h);
        ctx.strokeStyle = '#f87171';
        ctx.lineWidth = 2;
        ctx.strokeRect(h.x, h.y, h.w, h.h);
      } else if (warning) {
        ctx.fillStyle = 'rgba(251, 191, 36, 0.18)';
        ctx.fillRect(h.x, h.y, h.w, h.h);
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(h.x, h.y, h.w, h.h);
      } else {
        ctx.strokeStyle = 'rgba(139, 155, 180, 0.2)';
        ctx.lineWidth = 1;
        ctx.strokeRect(h.x, h.y, h.w, h.h);
      }
    }

    for (const m of this.movingHazards) {
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.radius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(248, 113, 113, 0.85)';
      ctx.fill();
      ctx.strokeStyle = '#fecaca';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    ctx.restore();
  }
}
