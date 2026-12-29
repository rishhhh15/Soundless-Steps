export const CONFIG = Object.freeze({
  CANVAS_WIDTH: 1280,
  CANVAS_HEIGHT: 720,
  MAX_DELTA_TIME: 0.05, // Clamp dt to 50ms to prevent huge jumps on tab switch
  BACKGROUND_COLOR: '#11151f',
  GRID_COLOR: '#1b2232',
  WALL_COLOR: '#1e2738',
  WALL_BORDER: '#2f3d56',
  OBSTACLE_COLOR: '#283347',
  OBSTACLE_BORDER: '#415270',
  ESCAPE_FILL: 'rgba(94, 234, 212, 0.16)',
  ESCAPE_BORDER: '#5eead4',
  GRID_SIZE: 64,
  PLAYER_SPEED: 260,
});
