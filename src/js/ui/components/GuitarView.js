// src/js/ui/components/GuitarView.js
import { generateGuitarVoicings } from '../../core/playability/voicings.js';
import { getGuitarPositions, TUNINGS } from '../../core/instruments/guitar.js';

export class GuitarView {
  constructor(containerId, controlsContainerId, onVoicingChange) {
    this.container = document.getElementById(containerId);
    this.controls = document.getElementById(controlsContainerId);
    this.onVoicingChange = onVoicingChange;
    this.voicings = [];
  }

  render(chord, voicingIndex) {
    if (!this.container) return;
    this.container.innerHTML = '';
    
    const positions = getGuitarPositions(chord.notes, TUNINGS.standard, 15);
    this.voicings = generateGuitarVoicings(chord, positions);
    
    if (this.voicings.length === 0) {
      this.container.innerHTML = '<p class="subtitle" style="color:#ff4444">No se encontraron posiciones tocables.</p>';
      this.controls.innerHTML = '';
      return;
    }
    
    const currentIndex = Math.min(voicingIndex, this.voicings.length - 1);
    const currentVoicing = this.voicings[currentIndex];
    
    const frets = currentVoicing.frets.map(f => f.fret).filter(f => f !== null && f > 0);
    const minFret = frets.length > 0 ? Math.min(...frets) : 1;
    const maxFret = Math.max(minFret + 3, 4); // Show at least 4 frets
    
    const totalFretsToShow = maxFret - minFret + 1;
    
    this.container.style.gridTemplateColumns = `40px repeat(${totalFretsToShow}, 1fr)`;
    
    // 0. Draw Strum Area (Sombreado)
    let playedMinString = 7;
    let playedMaxString = 0;
    currentVoicing.frets.forEach(f => {
      if (f.status === 'fretted' || f.status === 'open') {
        if (f.string < playedMinString) playedMinString = f.string;
        if (f.string > playedMaxString) playedMaxString = f.string;
      }
    });

    if (playedMaxString >= playedMinString) {
      const strumArea = document.createElement('div');
      strumArea.className = 'strum-area';
      strumArea.style.gridRow = `${playedMinString} / span ${playedMaxString - playedMinString + 1}`;
      strumArea.style.gridColumn = `1 / span ${totalFretsToShow + 1}`;
      this.container.appendChild(strumArea);
    }
    
    // 1. Draw horizontal strings first so nth-child CSS works correctly
    for (let stringNum = 1; stringNum <= 6; stringNum++) {
      const stringDiv = document.createElement('div');
      stringDiv.className = 'string';
      stringDiv.style.gridRow = stringNum;
      stringDiv.style.gridColumn = `2 / span ${totalFretsToShow}`;
      this.container.appendChild(stringDiv);
    }
    
    // 2. Draw vertical fret markers and numbers
    for (let i = 0; i <= totalFretsToShow; i++) {
      const marker = document.createElement('div');
      marker.className = 'fret-marker';
      marker.style.gridRow = '1 / span 6';
      marker.style.gridColumn = i + 1;
      this.container.appendChild(marker);
      
      if (i > 0) {
        const fretNum = document.createElement('div');
        fretNum.style.gridRow = '7';
        fretNum.style.gridColumn = i + 1;
        fretNum.style.textAlign = 'center';
        fretNum.style.color = 'var(--text-muted)';
        fretNum.style.marginTop = '15px';
        fretNum.style.fontWeight = '800';
        fretNum.textContent = minFret + i - 1;
        this.container.appendChild(fretNum);
      }
    }

    // 3. Draw dots and indicators
    for (let stringNum = 1; stringNum <= 6; stringNum++) {
      const fretData = currentVoicing.frets.find(f => f.string === stringNum);
      
      if (fretData.status === 'open') {
        const ind = document.createElement('div');
        ind.className = 'open-string-indicator';
        ind.style.gridRow = stringNum;
        ind.style.gridColumn = '1';
        ind.textContent = 'O';
        this.container.appendChild(ind);
      } else if (fretData.status === 'muted') {
        const ind = document.createElement('div');
        ind.className = 'muted-string-indicator';
        ind.style.gridRow = stringNum;
        ind.style.gridColumn = '1';
        ind.textContent = 'X';
        this.container.appendChild(ind);
      }
      
      if (fretData.status === 'fretted') {
        const relativeFret = fretData.fret - minFret + 1;
        const dot = document.createElement('div');
        dot.className = 'note-dot' + (fretData.note === chord.root ? ' root' : '');
        dot.style.gridRow = stringNum;
        dot.style.gridColumn = relativeFret + 1;
        dot.textContent = fretData.note.replace('#', '♯');
        this.container.appendChild(dot);
      }
    }

    // 4. Draw Barre Line if applicable
    let minFretCount = 0;
    currentVoicing.frets.forEach(f => {
      if (f.status === 'fretted' && f.fret === minFret) minFretCount++;
    });

    const isBarreFamily = currentVoicing.family && (currentVoicing.family.includes('Barre') || currentVoicing.family.includes('Cejilla'));
    
    // Only draw the barre visually if the index finger actually barres >= 2 strings
    if (isBarreFamily && minFret > 0 && minFretCount >= 2) {
      let playedMinString = 7;
      let playedMaxString = 0;
      currentVoicing.frets.forEach(f => {
        if (f.status === 'fretted') {
          if (f.string < playedMinString) playedMinString = f.string;
          if (f.string > playedMaxString) playedMaxString = f.string;
        }
      });
      
      if (playedMaxString > playedMinString) {
        const barreLine = document.createElement('div');
        barreLine.className = 'barre-line';
        
        // Inline styles to prevent CSS caching issues
        barreLine.style.background = 'rgba(0, 240, 255, 0.15)';
        barreLine.style.border = '1px solid var(--accent-cyan)';
        barreLine.style.borderRadius = '20px';
        barreLine.style.width = '28px';
        barreLine.style.justifySelf = 'center';
        barreLine.style.zIndex = '1';

        // The user explicitly wants the barre to cross all strings like a capo!
        barreLine.style.gridRow = `1 / span 6`;
        barreLine.style.gridColumn = 2; 
        this.container.appendChild(barreLine);
      }
    }
    
    this.renderControls(currentIndex);
  }

  renderControls(currentIndex) {
    const currentVoicing = this.voicings[currentIndex];
    this.controls.innerHTML = `
      <button class="btn" id="prev-voicing" ${currentIndex === 0 ? 'disabled' : ''}>Anterior</button>
      <span class="subtitle" style="margin:0; min-width: 150px; text-align:center;">
        <strong>${currentVoicing.family || 'Variación'}</strong>
        <br><small style="font-size:0.8rem; color:var(--text-muted)">Voicing ${currentIndex + 1} de ${this.voicings.length}</small>
      </span>
      <button class="btn" id="next-voicing" ${currentIndex === this.voicings.length - 1 ? 'disabled' : ''}>Siguiente</button>
    `;

    const prevBtn = document.getElementById('prev-voicing');
    const nextBtn = document.getElementById('next-voicing');
    
    if (prevBtn) prevBtn.addEventListener('click', () => this.onVoicingChange(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => this.onVoicingChange(currentIndex + 1));
  }
}
