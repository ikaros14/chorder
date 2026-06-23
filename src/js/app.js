// src/js/app.js
import { Store } from './state/store.js';
import { buildChord } from './core/music/chords.js';
import { PianoView } from './ui/components/PianoView.js';
import { GuitarView } from './ui/components/GuitarView.js';
import { NOTES } from './core/music/notes.js';
import { playChord } from './core/sound/synth.js';
import { getChordFunction } from './core/music/scales.js';
import { getAllProgressions, loadProgressionToAbsolute } from './core/progressions/progressionEngine.js';
import { suggestBetweenChords, suggestForChord } from './core/reharmony/reharmonyEngine.js';

document.addEventListener('DOMContentLoaded', () => {
  const store = new Store();
  
  // Set current year in footer
  const yearSpan = document.getElementById('copyright-year');
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();
  
  const rootSelect = document.getElementById('root-select');
  const keyRootSelect = document.getElementById('key-root-select');
  NOTES.forEach(note => {
    const opt1 = document.createElement('option');
    opt1.value = note;
    opt1.textContent = note.replace('#', '♯');
    rootSelect.appendChild(opt1);

    const opt2 = document.createElement('option');
    opt2.value = note;
    opt2.textContent = note.replace('#', '♯');
    keyRootSelect.appendChild(opt2);
  });

  const typeSelect = document.getElementById('type-select');
  const keyTypeSelect = document.getElementById('key-type-select');
  const instrumentSelect = document.getElementById('instrument-select');
  
  const timelineContainer = document.getElementById('timeline');
  const addChordBtn = document.getElementById('add-chord-btn');

  // Bottom Sheet Logic
  const bottomSheet = document.querySelector('.bottom-sheet');
  const bottomSheetHandle = document.querySelector('.bottom-sheet-handle');
  if (bottomSheetHandle && bottomSheet) {
    bottomSheetHandle.addEventListener('click', () => {
      bottomSheet.classList.toggle('expanded');
    });
  }

  const pianoView = new PianoView('piano-container', 'piano-controls', (newIndex) => {
    const state = store.getState();
    const newProg = state.progression.map(c => c.id === state.activeChordId ? { ...c, pianoVoicingIndex: newIndex } : c);
    store.setState({ progression: newProg });
  });
  const guitarView = new GuitarView('guitar-container', 'guitar-controls', (newIndex) => {
    const state = store.getState();
    const newProg = state.progression.map(c => c.id === state.activeChordId ? { ...c, guitarVoicingIndex: newIndex } : c);
    store.setState({ progression: newProg });
  });

  // Player State
  let isPlaying = false;
  let playbackInterval = null;
  const playProgressionBtn = document.getElementById('play-progression-btn');
  const stopProgressionBtn = document.getElementById('stop-progression-btn');
  const bpmSlider = document.getElementById('bpm-slider');
  const bpmDisplay = document.getElementById('bpm-display');

  bpmSlider.addEventListener('input', (e) => {
    bpmDisplay.textContent = `${e.target.value} BPM`;
    if (isPlaying) {
      stopPlayback();
      startPlayback();
    }
  });

  function startPlayback() {
    isPlaying = true;
    playProgressionBtn.style.display = 'none';
    stopProgressionBtn.style.display = 'flex';

    const state = store.getState();
    let currentIndex = state.progression.findIndex(c => c.id === state.activeChordId);
    if(currentIndex === -1) currentIndex = 0;

    const playNext = () => {
      const currentState = store.getState();
      const currentChord = currentState.progression[currentIndex];
      
      store.setState({ activeChordId: currentChord.id });
      
      setTimeout(() => {
         document.getElementById('play-btn').click();
      }, 50);

      currentIndex++;
      if (currentIndex >= currentState.progression.length) {
        currentIndex = 0; // Loop back
      }
    };

    playNext();
    const msPerBeat = 60000 / parseInt(bpmSlider.value, 10);
    const msPerChord = msPerBeat * 2; // Play 1 chord every 2 beats
    playbackInterval = setInterval(playNext, msPerChord);
  }

  function stopPlayback() {
    isPlaying = false;
    clearInterval(playbackInterval);
    playProgressionBtn.style.display = 'flex';
    stopProgressionBtn.style.display = 'none';
  }

  playProgressionBtn.addEventListener('click', startPlayback);
  stopProgressionBtn.addEventListener('click', stopPlayback);

  const subsModal = document.getElementById('substitutions-modal');
  const subsBtns = document.querySelectorAll('.suggest-substitutions-btn');
  const closeSubsModalBtn = document.getElementById('close-subs-modal');
  const subsList = document.getElementById('substitutions-list');

  function openSubstitutionsModal(activeIndex, precalculatedSuggestions = null) {
    subsList.innerHTML = '';
    const state = store.getState();
    const currentChordDef = state.progression[activeIndex];
    const nextChordDef = state.progression[activeIndex + 1];

    let suggestions = [];
    if (precalculatedSuggestions) {
       suggestions = precalculatedSuggestions;
    } else {
       suggestions = suggestForChord(currentChordDef, state.keyRoot, state.keyType);
       if (nextChordDef) {
           suggestions = suggestions.concat(suggestBetweenChords(currentChordDef, nextChordDef, state.keyRoot, state.keyType));
       }
    }

    if (suggestions.length === 0) {
      subsList.innerHTML = '<p style="color: var(--text-muted);">No hay sugerencias de rearmonización para este contexto.</p>';
    } else {
      suggestions.forEach(sugg => {
        const div = document.createElement('div');
        div.className = 'suggestion-item';
        
        let labelHTML = '';
        if (sugg.type === 'passing_chord' || sugg.type === 'secondary_dominant' || sugg.type === 'ii_v_preparation') {
           labelHTML = `<strong>${sugg.from} ➔ <span style="color:var(--accent-cyan)">[${sugg.insertedChords.map(c=>c.root+c.type).join(' ')}]</span> ➔ ${sugg.to}</strong>`;
        } else {
           labelHTML = `<strong><span style="color:#ff4444">${sugg.from}</span> ➔ <span style="color:var(--accent-cyan)">${sugg.to}</span></strong>`;
        }

        let resultHTML = `
          <div class="suggestion-header">
            <div class="suggestion-title">${sugg.name} <span class="suggestion-badge">${sugg.complexity}</span></div>
            <button class="btn apply-reharmony-btn" data-id="${sugg.id}">Aplicar</button>
          </div>
          <div class="suggestion-action">${labelHTML}</div>
          <div class="suggestion-reason">${sugg.reason}</div>
        `;
        div.innerHTML = resultHTML;
        
        const btn = div.querySelector('.apply-reharmony-btn');
        btn.addEventListener('click', () => {
            const currentState = store.getState();
            const newProgression = [...currentState.progression];
            
            const newChords = sugg.insertedChords.map((c, i) => ({
               id: Date.now() + i,
               root: c.root,
               type: c.type,
               guitarVoicingIndex: 0,
               pianoVoicingIndex: 0
            }));

            if (sugg.type === 'substitution') {
               newProgression.splice(activeIndex, 1, ...newChords);
            } else {
               newProgression.splice(activeIndex + 1, 0, ...newChords);
            }
            
            store.setState({ progression: newProgression, activeChordId: newChords[0].id });
            subsModal.style.display = 'none';
        });

        subsList.appendChild(div);
      });
    }
    subsModal.style.display = 'flex';
  }

  subsBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const state = store.getState();
      const activeIndex = state.progression.findIndex(c => c.id === state.activeChordId);
      if(activeIndex !== -1) {
         openSubstitutionsModal(activeIndex);
      }
    });
  });

  closeSubsModalBtn.addEventListener('click', () => {
    subsModal.style.display = 'none';
  });

  // Feedback Modal Logic
  const feedbackModal = document.getElementById('feedback-modal');
  const openFeedbackBtn = document.getElementById('open-feedback-btn');
  const closeFeedbackBtn = document.getElementById('close-feedback-modal');
  const feedbackForm = document.getElementById('feedback-form');
  const feedbackStatus = document.getElementById('feedback-status');

  if (openFeedbackBtn && feedbackModal) {
    openFeedbackBtn.addEventListener('click', () => {
      feedbackModal.style.display = 'flex';
      feedbackStatus.style.display = 'none';
      feedbackForm.reset();
    });

    closeFeedbackBtn.addEventListener('click', () => {
      feedbackModal.style.display = 'none';
    });

    // Mobile Voicing Controls
    const mobilePrevVoicingBtns = document.querySelectorAll('.prev-voicing-btn');
    const mobileNextVoicingBtns = document.querySelectorAll('.next-voicing-btn');

    mobilePrevVoicingBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const state = store.getState();
        const currentInstrument = document.getElementById('instrument-select').value;
        if (!state.activeChordId) return;
        const cDef = state.progression.find(c => c.id === state.activeChordId);
        if (!cDef) return;

        const updatedChords = [...state.progression];
        const chordIndex = updatedChords.findIndex(c => c.id === state.activeChordId);
        const chord = updatedChords[chordIndex];

        if (currentInstrument === 'piano') {
          const voicings = pianoView.voicer.getVoicings(chord.root, chord.type);
          if (voicings && voicings.length > 0) {
            chord.pianoVoicingIndex = Math.max(0, chord.pianoVoicingIndex - 1);
          }
        } else {
          const voicings = guitarView.voicer.getVoicings(chord.root, chord.type);
          if (voicings && voicings.length > 0) {
            chord.guitarVoicingIndex = Math.max(0, chord.guitarVoicingIndex - 1);
          }
        }
        store.setState({ progression: updatedChords });
      });
    });

    mobileNextVoicingBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const state = store.getState();
        const currentInstrument = document.getElementById('instrument-select').value;
        if (!state.activeChordId) return;
        const cDef = state.progression.find(c => c.id === state.activeChordId);
        if (!cDef) return;

        const updatedChords = [...state.progression];
        const chordIndex = updatedChords.findIndex(c => c.id === state.activeChordId);
        const chord = updatedChords[chordIndex];

        if (currentInstrument === 'piano') {
          const voicings = pianoView.voicer.getVoicings(chord.root, chord.type);
          if (voicings && voicings.length > 0) {
            chord.pianoVoicingIndex = Math.min(voicings.length - 1, chord.pianoVoicingIndex + 1);
          }
        } else {
          const voicings = guitarView.voicer.getVoicings(chord.root, chord.type);
          if (voicings && voicings.length > 0) {
            chord.guitarVoicingIndex = Math.min(voicings.length - 1, chord.guitarVoicingIndex + 1);
          }
        }
        store.setState({ progression: updatedChords });
      });
    });

    feedbackForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = document.getElementById('submit-feedback-btn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Enviando...';
      
      const formData = new FormData(feedbackForm);
      try {
        const response = await fetch(feedbackForm.action, {
          method: 'POST',
          body: formData,
          headers: {
            'Accept': 'application/json'
          }
        });
        
        if (response.ok) {
          feedbackStatus.textContent = '¡Gracias por tus comentarios!';
          feedbackStatus.style.color = 'var(--accent-cyan)';
          feedbackStatus.style.display = 'block';
          feedbackForm.reset();
          setTimeout(() => {
            feedbackModal.style.display = 'none';
          }, 3000);
        } else {
          throw new Error('Form response was not ok');
        }
      } catch (err) {
        feedbackStatus.textContent = 'Oops! Hubo un error al enviar tu mensaje.';
        feedbackStatus.style.color = '#ff4444';
        feedbackStatus.style.display = 'block';
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Enviar Feedback';
      }
    });
  }

  const downloadImgBtn = document.getElementById('download-chord-btn');
  if (downloadImgBtn) {
    downloadImgBtn.addEventListener('click', () => {
      const targetElement = document.getElementById('chord-snapshot-area');
      if (!targetElement) return;
      
      // Temporarily hide the download button so it doesn't appear in the image
      downloadImgBtn.style.display = 'none';
      
      // Force desktop layout regardless of current viewport size
      targetElement.classList.add('export-mode');
      
      const originalBg = targetElement.style.background;
      targetElement.style.background = '#0a0a0f'; // Use app background color to avoid transparent black rendering
      
      // We assume html2canvas is available globally
      if (window.html2canvas) {
        window.html2canvas(targetElement, {
          backgroundColor: '#0a0a0f',
          scale: 2, // High resolution
          useCORS: true,
          windowWidth: 1200 // Trick html2canvas to render at a virtual width if needed
        }).then(canvas => {
          downloadImgBtn.style.display = 'flex';
          targetElement.style.background = originalBg;
          targetElement.classList.remove('export-mode');
          
          const chordName = document.getElementById('chord-name-display').textContent.trim();
          const link = document.createElement('a');
          link.download = `Chorder_${chordName}.png`;
          link.href = canvas.toDataURL('image/png');
          link.click();
        }).catch(err => {
          downloadImgBtn.style.display = 'flex';
          targetElement.style.background = originalBg;
          targetElement.classList.remove('export-mode');
          console.error("Error al generar la imagen:", err);
        });
      }
    });
  }

  keyRootSelect.addEventListener('change', e => store.setState({ keyRoot: e.target.value }));
  keyTypeSelect.addEventListener('change', e => store.setState({ keyType: e.target.value }));

  addChordBtn.addEventListener('click', () => {
    const state = store.getState();
    const newId = Date.now();
    const newProgression = [...state.progression, { id: newId, root: 'C', type: 'M', guitarVoicingIndex: 0, pianoVoicingIndex: 0 }];
    store.setState({ progression: newProgression, activeChordId: newId });
  });

  instrumentSelect.addEventListener('change', e => store.setState({ currentInstrument: e.target.value }));

  rootSelect.addEventListener('change', (e) => {
    const state = store.getState();
    const newProgression = state.progression.map(c => 
      c.id === state.activeChordId ? { ...c, root: e.target.value, guitarVoicingIndex: 0, pianoVoicingIndex: 0 } : c
    );
    store.setState({ progression: newProgression });
  });

  typeSelect.addEventListener('change', (e) => {
    const state = store.getState();
    const newProgression = state.progression.map(c => 
      c.id === state.activeChordId ? { ...c, type: e.target.value, guitarVoicingIndex: 0, pianoVoicingIndex: 0 } : c
    );
    store.setState({ progression: newProgression });
  });

  // Load Progression Library
  const librarySelect = document.getElementById('library-select');
  const allProgs = getAllProgressions();
  
  const basicGroup = document.createElement('optgroup'); basicGroup.label = 'Básicas';
  const intGroup = document.createElement('optgroup'); intGroup.label = 'Intermedias';
  const advGroup = document.createElement('optgroup'); advGroup.label = 'Avanzadas';
  
  allProgs.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = p.name;
    if (p.level === 'basic') basicGroup.appendChild(opt);
    if (p.level === 'intermediate') intGroup.appendChild(opt);
    if (p.level === 'advanced') advGroup.appendChild(opt);
  });
  
  librarySelect.appendChild(basicGroup);
  librarySelect.appendChild(intGroup);
  librarySelect.appendChild(advGroup);

  document.getElementById('load-progression-btn').addEventListener('click', () => {
    const progId = librarySelect.value;
    if (!progId) return;
    const state = store.getState();
    const absProg = loadProgressionToAbsolute(progId, state.keyRoot, state.keyType);
    if (absProg.absoluteChords.length > 0) {
      store.setState({ progression: absProg.absoluteChords, activeChordId: absProg.absoluteChords[0].id });
    }
  });

  const pianoSection = document.getElementById('piano-section');
  const guitarSection = document.getElementById('guitar-section');

  store.subscribe((state) => {
    try {
      keyRootSelect.value = state.keyRoot;
      keyTypeSelect.value = state.keyType;

      const activeChordDef = state.progression.find(c => c.id === state.activeChordId) || state.progression[0];
      if (activeChordDef) {
        rootSelect.value = activeChordDef.root;
        typeSelect.value = activeChordDef.type;
      }

      timelineContainer.innerHTML = '';
      state.progression.forEach((c, index) => {
        const block = document.createElement('div');
        block.className = `timeline-block ${c.id === state.activeChordId ? 'active' : ''}`;
        
        const func = getChordFunction(c.root, c.type, state.keyRoot, state.keyType);
        const chordInfo = buildChord(c.root, c.type);
        
        block.innerHTML = `
          <div class="timeline-chord-name">${chordInfo.name.replace('#', '♯')}</div>
          <div class="timeline-function">${func}</div>
          ${state.progression.length > 1 ? '<button class="timeline-delete">✕</button>' : ''}
        `;

        block.addEventListener('click', (e) => {
          if(e.target.classList.contains('timeline-delete')) {
            e.stopPropagation();
            const newProg = state.progression.filter(p => p.id !== c.id);
            const newActiveId = state.activeChordId === c.id ? newProg[newProg.length-1].id : state.activeChordId;
            store.setState({ progression: newProg, activeChordId: newActiveId });
          } else {
            store.setState({ activeChordId: c.id });
          }
        });

        timelineContainer.appendChild(block);

        // Inject the Visual Reharmony Guide Node
        const nextChordDef = state.progression[index + 1];
        if (nextChordDef) {
           const passingSuggestions = suggestBetweenChords(c, nextChordDef, state.keyRoot, state.keyType);
           if (passingSuggestions.length > 0) {
              const node = document.createElement('div');
              node.className = 'timeline-node';
              node.innerHTML = '+';
              node.title = `${passingSuggestions.length} opciones de paso`;
              
              node.addEventListener('click', (e) => {
                 e.stopPropagation();
                 openSubstitutionsModal(index, passingSuggestions);
              });
              
              timelineContainer.appendChild(node);
           }
        }

      });

      if (activeChordDef) {
        const chord = buildChord(activeChordDef.root, activeChordDef.type);
        const activeFunc = getChordFunction(activeChordDef.root, activeChordDef.type, state.keyRoot, state.keyType);
        
        document.getElementById('chord-name-display').textContent = chord.name.replace('#', '♯');
        document.getElementById('chord-function-display').textContent = activeFunc;
        
        const notesContainer = document.getElementById('chord-notes-display');
        notesContainer.innerHTML = '';
        chord.notes.forEach(note => {
          const badge = document.createElement('div');
          badge.className = 'note-badge';
          badge.textContent = note.replace('#', '♯');
          notesContainer.appendChild(badge);
        });

        if (state.currentInstrument === 'piano') {
          pianoSection.style.display = 'flex';
          guitarSection.style.display = 'none';
          pianoView.render(chord, activeChordDef.pianoVoicingIndex);
        } else {
          pianoSection.style.display = 'none';
          guitarSection.style.display = 'flex';
          guitarView.render(chord, activeChordDef.guitarVoicingIndex);
        }
      }
      
      const playBtn = document.getElementById('play-btn');
      const newBtn = playBtn.cloneNode(true);
      playBtn.parentNode.replaceChild(newBtn, playBtn);
      
      newBtn.addEventListener('click', () => {
        let midiNotes = [];
        if (state.currentInstrument === 'piano') {
          if (pianoView.voicings && pianoView.voicings.length > 0) {
            const v = pianoView.voicings[activeChordDef ? activeChordDef.pianoVoicingIndex : 0];
            midiNotes = v.keys.map(k => k.midiValue);
          }
        } else {
          if (guitarView.voicings && guitarView.voicings.length > 0) {
            const v = guitarView.voicings[activeChordDef ? activeChordDef.guitarVoicingIndex : 0];
            midiNotes = v.frets.filter(f => f.status !== 'muted').map(f => f.midiValue);
          }
        }
        
        if (midiNotes.length > 0) {
          playChord(midiNotes, 'piano');
        }
      });
      
    } catch (error) {
      console.error(error);
      document.getElementById('chord-name-display').textContent = "Error";
    }
  });

  store.notify();
});
