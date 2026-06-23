// src/js/state/store.js
export class Store {
  constructor() {
    this.state = {
      keyRoot: 'C',
      keyType: 'major', // Global key type remains major/minor
      progression: [
        { id: Date.now(), root: 'C', type: 'M', guitarVoicingIndex: 0, pianoVoicingIndex: 0 }
      ],
      activeChordId: null, // Will be initialized to the first chord's ID
      currentInstrument: 'piano'
    };
    this.state.activeChordId = this.state.progression[0].id;
    this.listeners = [];
  }

  getState() {
    return this.state;
  }

  setState(newState) {
    this.state = { ...this.state, ...newState };
    this.notify();
  }

  subscribe(listener) {
    this.listeners.push(listener);
  }

  notify() {
    for (const listener of this.listeners) {
      listener(this.state);
    }
  }
}
