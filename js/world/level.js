import { CONFIG } from '../core/config.js';

/**
 * Level One: Two-step stealth layout introducing static obstacles and noise-window timing.
 */
export const LEVEL_ONE_LAYOUT = [
  '####################',
  '#..................#',
  '#..................#',
  '#...####....####...#',
  '#S..#..O....O..#..E#',
  '#......O....O......#',
  '#...####....####...#',
  '#..................#',
  '#..................#',
  '####################',
];

/**
 * Tile legend:
 * '#' = Solid wall
 * 'O' = Obstacle / cover pillar
 * 'S' = Player spawn
 * 'E' = Escape / extraction zone
 * '.' = Open corridor floor
 */
const DEFAULT_LAYOUT = LEVEL_ONE_LAYOUT;

/**
 * Manages the 2D stealth environment layout, rendering, and collision boundaries.
 */
export class StealthLevel {
  constructor(layout = DEFAULT_LAYOUT) {
    this.layout = layout;
    this.tileSize = CONFIG.GRID_SIZE;
    this.rows = layout.length;
    this.cols = layout[0].length;
    this.width = this.cols * this.tileSize;
    this.height = this.rows * this.tileSize;

    this.spawn = { x: this.tileSize * 1.5, y: this.tileSize * 1.5 };
    this.escapeZones = [];
    this.solids = [];

    this._parseLayout();
  }

  _parseLayout() {
    this.escapeZones = [];
    this.solids = [];

    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const ch = this.layout[row][col];
        const x = col * this.tileSize;
        const y = row * this.tileSize;

        if (ch === '#' || ch === 'O') {
          this.solids.push({ x, y, w: this.tileSize, h: this.tileSize, type: ch });
        } else if (ch === 'S') {
          this.spawn = { x: x + this.tileSize / 2, y: y + this.tileSize / 2 };
        } else if (ch === 'E') {
          this.escapeZones.push({ x, y, w: this.tileSize, h: this.tileSize });
        }
      }
    }
  }

  /**
   * Resolves circle-vs-AABB collisions against all solid walls and obstacles,
   * and clamps the entity within the level boundaries.
   */
  resolveCollision(entity) {
    const r = entity.radius;

    for (const box of this.solids) {
      const closestX = Math.max(box.x, Math.min(entity.x, box.x + box.w));
      const closestY = Math.max(box.y, Math.min(entity.y, box.y + box.h));

      const dx = entity.x - closestX;
      const dy = entity.y - closestY;
      const distSq = dx * dx + dy * dy;

      if (distSq < r * r) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const overlap = r - dist;
          entity.x += (dx / dist) * overlap;
          entity.y += (dy / dist) * overlap;
        } else {
          // Fallback push out if center is inside box
          entity.x += r;
        }
      }
    }

    entity.x = Math.max(r, Math.min(this.width - r, entity.x));
    entity.y = Math.max(r, Math.min(this.height - r, entity.y));
  }

  isInsideEscapeZone(entity) {
    return this.escapeZones.some(
      (zone) =>
        entity.x >= zone.x &&
        entity.x <= zone.x + zone.w &&
        entity.y >= zone.y &&
        entity.y <= zone.y + zone.h
    );
  }

  render(ctx) {
    // Floor tiles & subtle corridor grid
    ctx.strokeStyle = CONFIG.GRID_COLOR;
    ctx.lineWidth = 1;
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        const x = col * this.tileSize;
        const y = row * this.tileSize;
        ctx.strokeRect(x, y, this.tileSize, this.tileSize);
      }
    }

    // Escape zones
    for (const zone of this.escapeZones) {
      ctx.fillStyle = CONFIG.ESCAPE_FILL;
      ctx.fillRect(zone.x + 4, zone.y + 4, zone.w - 8, zone.h - 8);
      ctx.strokeStyle = CONFIG.ESCAPE_BORDER;
      ctx.lineWidth = 2;
      ctx.strokeRect(zone.x + 4, zone.y + 4, zone.w - 8, zone.h - 8);
    }

    // Walls and cover obstacles
    for (const box of this.solids) {
      if (box.type === '#') {
        ctx.fillStyle = CONFIG.WALL_COLOR;
        ctx.fillRect(box.x, box.y, box.w, box.h);
        ctx.strokeStyle = CONFIG.WALL_BORDER;
        ctx.lineWidth = 1;
        ctx.strokeRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1);
      } else {
        // Cover obstacle with inset bevel
        ctx.fillStyle = CONFIG.OBSTACLE_COLOR;
        ctx.fillRect(box.x + 6, box.y + 6, box.w - 12, box.h - 12);
        ctx.strokeStyle = CONFIG.OBSTACLE_BORDER;
        ctx.lineWidth = 2;
        ctx.strokeRect(box.x + 6, box.y + 6, box.w - 12, box.h - 12);
      }
    }
  }
}
