import { Game } from './core/game.js';
import { PlayScene } from './scenes/playScene.js';
import { ProgressSystem } from './systems/progressSystem.js';
import { AudioSystem } from './systems/audioSystem.js';

function bootstrap() {
  const canvas = document.getElementById('game-canvas');
  const menuOverlay = document.getElementById('menu-overlay');
  const hudOverlay = document.getElementById('hud-overlay');
  const startButton = document.getElementById('btn-start');
  const levelSelect = document.getElementById('level-select');
  const fpsLabel = document.getElementById('hud-fps');
  const stateLabel = document.getElementById('hud-state');
  const objectivesLabel = document.getElementById('hud-objectives');
  const timerLabel = document.getElementById('hud-timer');
  const scoreLabel = document.getElementById('hud-score');
  const noiseLabel = document.getElementById('hud-noise-label');
  const noiseBar = document.getElementById('hud-noise-bar');
  const muteButton = document.getElementById('btn-mute');
  const volumeSlider = document.getElementById('volume-slider');
  const resultOverlay = document.getElementById('result-overlay');
  const resultTitle = document.getElementById('result-title');
  const resultStats = document.getElementById('result-stats');
  const nextButton = document.getElementById('btn-next');
  const retryButton = document.getElementById('btn-retry');
  const menuButton = document.getElementById('btn-menu');

  const progress = new ProgressSystem(5);
  const audio = new AudioSystem();

  muteButton.addEventListener('click', () => {
    audio.unlock();
    const muted = audio.toggleMute();
    muteButton.textContent = muted ? 'UNMUTE' : 'MUTE';
  });

  volumeSlider.addEventListener('input', (e) => {
    audio.unlock();
    audio.setVolume(parseFloat(e.target.value));
  });
  const game = new Game(canvas, {
    fpsLabel,
    stateLabel,
    objectivesLabel,
    timerLabel,
    scoreLabel,
    noiseLabel,
    noiseBar,
    resultOverlay,
    resultTitle,
    resultStats,
    nextButton,
  });

  function renderLevelButtons() {
    levelSelect.innerHTML = '';
    for (let i = 0; i < 5; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'level-btn';
      const unlocked = progress.isUnlocked(i);
      btn.disabled = !unlocked;
      const best = progress.getBestScore(i);
      btn.textContent = unlocked ? `L${i + 1}${best > 0 ? ` (${best})` : ''}` : `L${i + 1}`;
      btn.addEventListener('click', () => {
        audio.unlock();
        game.states.switchTo('play', { levelIndex: i });
      });
      levelSelect.appendChild(btn);
    }
  }

  game.states.register('menu', {
    enter() {
      renderLevelButtons();
      menuOverlay.classList.remove('hidden');
      hudOverlay.classList.add('hidden');
    },
    exit() {
      menuOverlay.classList.add('hidden');
      hudOverlay.classList.remove('hidden');
    },
  });

  const playScene = new PlayScene(progress, audio);
  game.states.register('play', playScene);

  nextButton.addEventListener('click', () => {
    resultOverlay.classList.add('hidden');
    playScene.enter({ levelIndex: playScene.levelIndex + 1 });
  });

  retryButton.addEventListener('click', () => {
    resultOverlay.classList.add('hidden');
    playScene.enter({ levelIndex: playScene.levelIndex });
  });

  menuButton.addEventListener('click', () => {
    resultOverlay.classList.add('hidden');
    game.states.switchTo('menu');
  });

  startButton.addEventListener('click', () => {
    audio.unlock();
    game.states.switchTo('play', { levelIndex: progress.unlockedIndex });
  });

  game.start('menu');
}

window.addEventListener('DOMContentLoaded', bootstrap);
