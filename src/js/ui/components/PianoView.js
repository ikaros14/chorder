import { getPianoVoicings } from '../../core/playability/piano-inversions.js';

export class PianoView {
  constructor(containerId, controlsContainerId, onVoicingChange) {
    this.container = document.getElementById(containerId);
    this.controls = document.getElementById(controlsContainerId);
    this.onVoicingChange = onVoicingChange;
    this.voicings = [];
  }

  render(chord, voicingIndex) {
    if (!this.container) return;
    this.container.innerHTML = '';
    
    // C2 (36) to B6 (95)
    const startMidi = 36;
    const endMidi = 95;
    
    this.voicings = getPianoVoicings(chord);
    
    if (this.voicings.length === 0) {
      this.container.innerHTML = '<p class="subtitle">No se encontraron voicings.</p>';
      if (this.controls) this.controls.innerHTML = '';
      return;
    }
    
    const currentIndex = Math.min(voicingIndex, this.voicings.length - 1);
    const currentVoicing = this.voicings[currentIndex];
    
    const activeKeys = {};
    currentVoicing.keys.forEach(k => {
      activeKeys[k.midiValue] = k.hand;
    });
    
    const notesInOctave = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    
    for (let midi = startMidi; midi <= endMidi; midi++) {
      const noteIndex = midi % 12;
      const isBlack = [1, 3, 6, 8, 10].includes(noteIndex);
      const noteName = notesInOctave[noteIndex];
      
      const keyDiv = document.createElement('div');
      keyDiv.className = `piano-key ${isBlack ? 'black' : 'white'}`;
      
      if (activeKeys[midi]) {
        keyDiv.classList.add('active');
        keyDiv.classList.add(activeKeys[midi] === 'LH' ? 'active-lh' : 'active-rh');
      }
      
      if (noteName === 'C' || activeKeys[midi]) {
        const label = document.createElement('div');
        label.className = 'key-label';
        const octaveStr = Math.floor(midi / 12) - 1;
        label.textContent = noteName.replace('#', '♯') + octaveStr;
        keyDiv.appendChild(label);
      }
      
      this.container.appendChild(keyDiv);
    }
    
    this.renderControls(currentIndex);
  }

  renderControls(currentIndex) {
    if (!this.controls) return;
    
    this.controls.innerHTML = `
      <button class="btn" id="prev-piano-voicing" ${currentIndex === 0 ? 'disabled' : ''}>Anterior</button>
      <span class="subtitle" style="margin:0; min-width: 180px; text-align:center; display:flex; flex-direction:column;">
        <span style="color: var(--text-main); font-weight: 600;">${this.voicings[currentIndex].name}</span>
        <small style="font-size:0.7rem; color:var(--text-muted)">Voicing ${currentIndex + 1} de ${this.voicings.length}</small>
      </span>
      <button class="btn" id="next-piano-voicing" ${currentIndex === this.voicings.length - 1 ? 'disabled' : ''}>Siguiente</button>
    `;

    const prevBtn = document.getElementById('prev-piano-voicing');
    const nextBtn = document.getElementById('next-piano-voicing');
    
    if (prevBtn) prevBtn.addEventListener('click', () => this.onVoicingChange(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => this.onVoicingChange(currentIndex + 1));
  }
}
