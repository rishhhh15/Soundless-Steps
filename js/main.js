import { Game } from './core/game.js';
import { PlayScene } from './scenes/playScene.js';

function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  const menuOverlay = document.getElementById('menu-overlay');
  const hudOverlay = document.getElementById('hud-overlay');
  const startButton = document.getElementById('btn-start');
  const fpsLabel = document.getElementById('hud-fps');
  const stateLabel = document.getElementById('hud-state');
  const scoreLabel = document.getElementById('hud-score');
  const noiseLabel = document.getElementById('hud-noise-label');
  const noiseBar = document.getElementById('hud-noise-bar');

  const game = new Game(canvas, { fpsLabel, stateLabel, scoreLabel, noiseLabel, noiseBar });

  game.states.register('menu', {
    enter() {
      menuOverlay.classList.remove('hidden');
      hudOverlay.classList.add('hidden');
    },
    exit() {
      menuOverlay.classList.add('hidden');
      hudOverlay.classList.remove('hidden');
    },
  });

  game.states.register('play', new PlayScene());

  startButton.addEventListener('click', () => {
    game.states.switchTo('play');
  });

  game.start('menu');
}

window.addEventListener('DOMContentLoaded', bootstrap);
