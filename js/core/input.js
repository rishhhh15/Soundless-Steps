/**
 * Tracks keyboard input state per frame.
 */
export class InputManager {
  constructor() {
    this.keysDown = new Set();
    this.keysPressed = new Set();

    this._onKeyDown = (e) => {
      if (!this.keysDown.has(e.code)) {
        this.keysPressed.add(e.code);
      }
      this.keysDown.add(e.code);
    };

    this._onKeyUp = (e) => {
      this.keysDown.delete(e.code);
    };

    this._onBlur = () => {
      this.keysDown.clear();
      this.keysPressed.clear();
    };

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('blur', this._onBlur);
  }

  isKeyDown(code) {
    return this.keysDown.has(code);
  }

  wasKeyPressed(code) {
    return this.keysPressed.has(code);
  }

  /**
   * Clears single-frame pressed states at the end of each update.
   */
  endFrame() {
    this.keysPressed.clear();
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('blur', this._onBlur);
  }
}
