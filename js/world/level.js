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

export const LEVEL_TWO_LAYOUT = [
  '####################',
  '#S..#..T....#..T..E#',
  '#...#..OO...#..OO..#',
  '#......OO......OO..#',
  '###.###..#####..####',
  '#.....#......#.....#',
  '#..O..#..OO..#..O..#',
  '#..O.....OO.....O..#',
  '#.....#......#.....#',
  '####################',
];

export const LEVEL_THREE_LAYOUT = [
  '####################',
  '#S..#..T....#..T..E#',
  '#...#..OO...#..OO..#',
  '#..O...OO..O...OO..#',
  '###.###..#####..####',
  '#.....#..O...#.....#',
  '#..O..#..OO..#..O..#',
  '#..O.....OO.....O..#',
  '#.....#..O...#.....#',
  '####..#####..###.###',
  '#..O.....#.....O...#',
  '#.....OO.#..OO.....#',
  '####################',
];

export const LEVEL_FOUR_LAYOUT = [
  '####################',
  '#S..#..T....#..T..E#',
  '#.#.#..OO.#.#..OO..#',
  '#.#....OO.#....OO..#',
  '###.###..#####..####',
  '#..O..#..O...#..O..#',
  '#..O..#..OO..#..O..#',
  '#.....#..OO..#.....#',
  '#..####..O...####..#',
  '#.....#......#.....#',
  '#..O..#..OO..#..T..#',
  '#........OO........#',
  '####################',
];

export const LEVEL_FIVE_LAYOUT = [
  '####################',
  '#S..#..T....#..T..E#',
  '#.#.#..OO.#.#..OO..#',
  '#.#....OO.#....OO..#',
  '###.###..#####..####',
  '#..O..#..O...#..O..#',
  '#..O..#..OO..#..O..#',
  '#..T..#..OO..#..O..#',
  '#..####..O...####..#',
  '#.....#......#.....#',
  '#..O..#..OO..#..T..#',
  '#..O.....OO.....O..#',
  '####################',
];

/**
 * Tile legend:
 * '#' = Solid wall
 * 'O' = Obstacle / cover pillar
 * 'S' = Player spawn
 * 'T' = Movement target (must collect all to unlock escape)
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
    this.targets = [];
    this.solids = [];
    this.staticCanvas = null;

    this._parseLayout();
  }

  _parseLayout() {
    this.escapeZones = [];
    this.targets = [];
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
        } else if (ch === 'T') {
          this.targets.push({ x, y, w: this.tileSize, h: this.tileSize, collected: false });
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

  checkTargets(entity) {
    let newlyCollected = 0;
    for (const t of this.targets) {
      if (t.collected) continue;
      if (
        entity.x >= t.x &&
        entity.x <= t.x + t.w &&
        entity.y >= t.y &&
        entity.y <= t.y + t.h
      ) {
        t.collected = true;
        newlyCollected += 1;
      }
    }
    return newlyCollected;
  }

  allTargetsCollected() {
    return this.targets.every((t) => t.collected);
  }

  isInsideEscapeZone(entity) {
    if (!this.allTargetsCollected()) return false;
    return this.escapeZones.some(
      (zone) =>
        entity.x >= zone.x &&
        entity.x <= zone.x + zone.w &&
        entity.y >= zone.y &&
        entity.y <= zone.y + zone.h
    );
  }

  _buildStaticLayer() {
    if (typeof document === 'undefined') return;
    const offscreen = document.createElement('canvas');
    offscreen.width = this.width;
    offscreen.height = this.height;
    const octx = offscreen.getContext('2d');

    octx.strokeStyle = CONFIG.GRID_COLOR;
    octx.lineWidth = 1;
    for (let row = 0; row < this.rows; row++) {
      for (let col = 0; col < this.cols; col++) {
        octx.strokeRect(col * this.tileSize, row * this.tileSize, this.tileSize, this.tileSize);
      }
    }

    for (const box of this.solids) {
      if (box.type === '#') {
        octx.fillStyle = CONFIG.WALL_COLOR;
        octx.fillRect(box.x, box.y, box.w, box.h);
        octx.strokeStyle = CONFIG.WALL_BORDER;
        octx.lineWidth = 1;
        octx.strokeRect(box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1);
      } else {
        octx.fillStyle = CONFIG.OBSTACLE_COLOR;
        octx.fillRect(box.x + 6, box.y + 6, box.w - 12, box.h - 12);
        octx.strokeStyle = CONFIG.OBSTACLE_BORDER;
        octx.lineWidth = 2;
        octx.strokeRect(box.x + 6, box.y + 6, box.w - 12, box.h - 12);
      }
    }

    this.staticCanvas = offscreen;
  }

  render(ctx) {
    if (!this.staticCanvas) {
      this._buildStaticLayer();
    }
    if (this.staticCanvas) {
      ctx.drawImage(this.staticCanvas, 0, 0);
    }

    // Movement targets
    for (const t of this.targets) {
      const cx = t.x + t.w / 2;
      const cy = t.y + t.h / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.fillStyle = t.collected ? 'rgba(94, 234, 212, 0.25)' : '#fbbf24';
      ctx.fill();
      ctx.strokeStyle = t.collected ? '#5eead4' : '#fde68a';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Escape zones
    const unlocked = this.allTargetsCollected();
    for (const zone of this.escapeZones) {
      ctx.fillStyle = unlocked ? CONFIG.ESCAPE_FILL : 'rgba(139, 155, 180, 0.1)';
      ctx.fillRect(zone.x + 4, zone.y + 4, zone.w - 8, zone.h - 8);
      ctx.strokeStyle = unlocked ? CONFIG.ESCAPE_BORDER : '#475569';
      ctx.lineWidth = 2;
      ctx.strokeRect(zone.x + 4, zone.y + 4, zone.w - 8, zone.h - 8);
    }
  }
}
