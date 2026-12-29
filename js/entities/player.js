import { CONFIG } from '../core/config.js';

/**
 * Player entity with smooth directional movement, facing animation, and collision handling.
 */
export class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.radius = 16;
    this.speed = CONFIG.PLAYER_SPEED;
    this.accel = 14;
    this.friction = 12;

    this.angle = 0;
    this.animTime = 0;
    this.isMoving = false;
    this.stepDistance = 0;
    this.stepInterval = 42;
  }

  reset(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.animTime = 0;
    this.isMoving = false;
    this.stepDistance = 0;
  }

  update(dt, input, level, canMove = true) {
    let ix = 0;
    let iy = 0;

    if (canMove) {
      if (input.isKeyDown('KeyW') || input.isKeyDown('ArrowUp')) iy -= 1;
      if (input.isKeyDown('KeyS') || input.isKeyDown('ArrowDown')) iy += 1;
      if (input.isKeyDown('KeyA') || input.isKeyDown('ArrowLeft')) ix -= 1;
      if (input.isKeyDown('KeyD') || input.isKeyDown('ArrowRight')) ix += 1;
    }

    if (ix !== 0 && iy !== 0) {
      const inv = 1 / Math.SQRT2;
      ix *= inv;
      iy *= inv;
    }

    const targetVx = ix * this.speed;
    const targetVy = iy * this.speed;
    const rate = ix !== 0 || iy !== 0 ? this.accel : this.friction;
    const blend = Math.min(1, rate * dt);

    this.vx += (targetVx - this.vx) * blend;
    this.vy += (targetVy - this.vy) * blend;

    if (Math.hypot(this.vx, this.vy) < 2 && ix === 0 && iy === 0) {
      this.vx = 0;
      this.vy = 0;
    }

    const prevX = this.x;
    const prevY = this.y;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    level.resolveCollision(this);

    const movedDist = Math.hypot(this.x - prevX, this.y - prevY);
    const speedMag = Math.hypot(this.vx, this.vy);
    this.isMoving = speedMag > 10;

    let stepEvent = null;
    if (this.isMoving) {
      const targetAngle = Math.atan2(this.vy, this.vx);
      const diff = Math.atan2(Math.sin(targetAngle - this.angle), Math.cos(targetAngle - this.angle));
      this.angle += diff * Math.min(1, 15 * dt);
      this.animTime += dt * (speedMag / this.speed) * 10;

      this.stepDistance += movedDist;
      if (this.stepDistance >= this.stepInterval) {
        this.stepDistance -= this.stepInterval;
        const loudness = Math.min(0.85, 0.28 + (speedMag / this.speed) * 0.35);
        stepEvent = { x: this.x, y: this.y, loudness, angle: this.angle };
      }
    } else {
      this.animTime = 0;
      this.stepDistance = 0;
    }

    return stepEvent;
  }

  render(ctx, escaped = false) {
    const bob = this.isMoving ? Math.sin(this.animTime) * 1.8 : 0;
    const r = this.radius + bob * 0.4;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    // Subtle movement aura
    if (this.isMoving) {
      ctx.beginPath();
      ctx.arc(0, 0, r + 5 + Math.sin(this.animTime * 2) * 1.5, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(94, 234, 212, 0.25)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Body
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = escaped ? '#a7f3d0' : '#5eead4';
    ctx.fill();

    // Directional facing indicator
    ctx.beginPath();
    ctx.moveTo(r + 4, 0);
    ctx.lineTo(r - 4, -5);
    ctx.lineTo(r - 4, 5);
    ctx.closePath();
    ctx.fillStyle = '#06211e';
    ctx.fill();

    ctx.restore();
  }
}
