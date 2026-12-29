/**
 * Manages game scenes/states (e.g., menu, playing, paused).
 */
export class StateManager {
  constructor() {
    this.states = new Map();
    this.currentState = null;
    this.currentName = null;
  }

  register(name, state) {
    this.states.set(name, state);
  }

  switchTo(name, params = {}) {
    const nextState = this.states.get(name);
    if (!nextState) {
      throw new Error(`State "${name}" is not registered.`);
    }

    if (this.currentState && typeof this.currentState.exit === 'function') {
      this.currentState.exit();
    }

    this.currentName = name;
    this.currentState = nextState;

    if (typeof this.currentState.enter === 'function') {
      this.currentState.enter(params);
    }
  }

  update(dt, context) {
    if (this.currentState && typeof this.currentState.update === 'function') {
      this.currentState.update(dt, context);
    }
  }

  render(ctx, context) {
    if (this.currentState && typeof this.currentState.render === 'function') {
      this.currentState.render(ctx, context);
    }
  }
}
