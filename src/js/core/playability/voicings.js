import { checkStretch, hasRequiredNotes, rankDifficulty } from './rules.js';
import { getMidiValue } from '../instruments/piano.js';

const CAGED_PATTERNS = [
  // Major
  { name: 'Forma C', type: 'M', strings: [5,4,3,2,1], relativeFrets: [3, 2, 0, 1, 0] },
  { name: 'Forma A', type: 'M', strings: [5,4,3,2,1], relativeFrets: [0, 2, 2, 2, 0] },
  { name: 'Forma G', type: 'M', strings: [6,5,4,3,2,1], relativeFrets: [3, 2, 0, 0, 0, 3] },
  { name: 'Forma E', type: 'M', strings: [6,5,4,3,2,1], relativeFrets: [0, 2, 2, 1, 0, 0] },
  { name: 'Forma D', type: 'M', strings: [4,3,2,1], relativeFrets: [0, 2, 3, 2] },

  // Minor
  { name: 'Forma Am', type: 'm', strings: [5,4,3,2,1], relativeFrets: [0, 2, 2, 1, 0] },
  { name: 'Forma Em', type: 'm', strings: [6,5,4,3,2,1], relativeFrets: [0, 2, 2, 0, 0, 0] },
  { name: 'Forma Dm', type: 'm', strings: [4,3,2,1], relativeFrets: [0, 2, 3, 1] },

  // Dominant 7
  { name: 'Forma C7', type: '7', strings: [5,4,3,2,1], relativeFrets: [3, 2, 3, 1, 0] },
  { name: 'Forma A7', type: '7', strings: [5,4,3,2,1], relativeFrets: [0, 2, 0, 2, 0] },
  { name: 'Forma E7', type: '7', strings: [6,5,4,3,2,1], relativeFrets: [0, 2, 0, 1, 0, 0] },
  { name: 'Forma D7', type: '7', strings: [4,3,2,1], relativeFrets: [0, 2, 1, 2] },
  { name: 'Forma G7', type: '7', strings: [6,5,4,3,2,1], relativeFrets: [3, 2, 0, 0, 0, 1] },

  // Maj7
  { name: 'Forma Cmaj7', type: 'maj7', strings: [5,4,3,2,1], relativeFrets: [3, 2, 0, 0, 0] },
  { name: 'Forma Amaj7', type: 'maj7', strings: [5,4,3,2,1], relativeFrets: [0, 2, 1, 2, 0] },
  { name: 'Forma Gmaj7', type: 'maj7', strings: [6,5,4,3,2,1], relativeFrets: [3, 2, 0, 0, 0, 2] },
  { name: 'Forma Emaj7', type: 'maj7', strings: [6,5,4,3,2,1], relativeFrets: [0, 2, 1, 1, 0, 0] },
  { name: 'Forma Dmaj7', type: 'maj7', strings: [4,3,2,1], relativeFrets: [0, 2, 2, 2] },

  // m7
  { name: 'Forma Am7', type: 'm7', strings: [5,4,3,2,1], relativeFrets: [0, 2, 0, 1, 0] },
  { name: 'Forma Em7', type: 'm7', strings: [6,5,4,3,2,1], relativeFrets: [0, 2, 2, 0, 3, 0] },
  { name: 'Forma Dm7', type: 'm7', strings: [4,3,2,1], relativeFrets: [0, 2, 1, 1] },

  // m7b5 (Half-diminished)
  { name: 'Forma Am7b5', type: 'm7b5', strings: [5,4,3,2], relativeFrets: [0, 1, 0, 1] },
  { name: 'Forma Em7b5', type: 'm7b5', strings: [6,5,4,3,2,1], relativeFrets: [0, 1, 0, 0, 3, 0] }
];

export function generateGuitarVoicings(chord, guitarPositions, options = { maxStretch: 4, rootBass: true }) {
  const stringPositions = { 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  
  for (const note in guitarPositions) {
    guitarPositions[note].forEach(pos => {
      stringPositions[pos.string].push(pos);
    });
  }

  const voicings = [];
  
  function backtrack(stringNum, currentVoicing) {
    if (stringNum < 1) {
      evaluateVoicing(currentVoicing);
      return;
    }

    // Option 1: Mute string
    currentVoicing[stringNum] = null;
    backtrack(stringNum - 1, currentVoicing);

    // Option 2: Play string
    for (const pos of stringPositions[stringNum]) {
      currentVoicing[stringNum] = pos;
      
      const frets = Object.values(currentVoicing).filter(p => p !== null && p !== undefined).map(p => p.fret);
      if (checkStretch(frets, options.maxStretch)) {
        backtrack(stringNum - 1, currentVoicing);
      }
    }
    currentVoicing[stringNum] = undefined;
  }

  function matchCAGED(playedPositions) {
    const playedStrings = playedPositions.map(p => p.string).sort((a,b) => b - a);
    const minFret = Math.min(...playedPositions.map(p => p.fret));
    
    const stringFretMap = {};
    playedPositions.forEach(p => { stringFretMap[p.string] = p.fret - minFret; });

    for (const pattern of CAGED_PATTERNS) {
      if (pattern.type !== chord.type) continue;
      if (pattern.strings.length !== playedStrings.length) continue;
      
      let stringsMatch = true;
      for (let i = 0; i < pattern.strings.length; i++) {
        if (pattern.strings[i] !== playedStrings[i]) { stringsMatch = false; break; }
      }
      if (!stringsMatch) continue;

      let fretsMatch = true;
      for (let i = 0; i < pattern.strings.length; i++) {
        if (stringFretMap[pattern.strings[i]] !== pattern.relativeFrets[i]) {
          fretsMatch = false; break;
        }
      }

      if (fretsMatch) {
         return minFret === 0 ? `Básico (${pattern.name})` : `Cejilla (${pattern.name})`;
      }
    }
    return null;
  }

  function categorizeVoicing(playedPositions) {
    const cagedMatch = matchCAGED(playedPositions);
    if (cagedMatch) return cagedMatch;

    const playedStrings = playedPositions.map(p => p.string);
    let hasOpen = false;
    let minFret = 99;
    let maxFret = -1;
    
    // Strict rule 1: Pitches MUST increase from lowest string to highest.
    // If a lower string (e.g. 5th) plays a higher pitch than a higher string (e.g. 4th), it's invalid.
    let lastMidi = -1;
    for (let i = 0; i < playedPositions.length; i++) {
      const p = playedPositions[i];
      const midi = getMidiValue(p.note, p.octave);
      if (midi <= lastMidi) return 'Unknown'; 
      lastMidi = midi;
    }

    let minFretCount = 0;
    playedPositions.forEach(pos => {
      if (pos.fret === 0) hasOpen = true;
      if (pos.fret > 0 && pos.fret < minFret) minFret = pos.fret;
      if (pos.fret > maxFret) maxFret = pos.fret;
    });

    playedPositions.forEach(pos => {
      if (pos.fret === minFret) minFretCount++;
    });

    const numStrings = playedStrings.length;
    const isTriad = chord.notes.length === 3;

    if (hasOpen) {
      if (numStrings >= 3) return 'Open';
      return 'Unknown';
    }
    
    // Barre: 5-6 strings, no open strings, and the index finger must "barre" at least 2 strings at minFret
    if (numStrings >= 5 && !hasOpen && minFretCount >= 2) {
      return 'Barre';
    }

    playedStrings.sort((a,b) => a - b);
    const strPattern = playedStrings.join(',');

    if (numStrings === 3) {
      return 'Shell';
    }

    if (numStrings === 4 && !isTriad) {
      // Drop 2 and Drop 3 are specifically for 4-note 7th chords.
      const isDrop2 = (strPattern === '1,2,3,4') || (strPattern === '2,3,4,5') || (strPattern === '3,4,5,6');
      if (isDrop2) return 'Drop 2';

      const isDrop3 = (strPattern === '1,2,3,5') || (strPattern === '2,3,4,6');
      if (isDrop3) return 'Drop 3';
    }

    return 'Unknown';
  }

  function evaluateVoicing(voicingObj) {
    const voicingArr = [
      voicingObj[6], voicingObj[5], voicingObj[4], 
      voicingObj[3], voicingObj[2], voicingObj[1]
    ];
    
    const playedPositions = voicingArr.filter(p => p !== null);
    if (playedPositions.length === 0) return;

    if (options.rootBass) {
      const lowestPosition = playedPositions[0];
      if (lowestPosition.note !== chord.root) return;
    }

    const playedNotes = playedPositions.map(p => p.note);
    if (!hasRequiredNotes(playedNotes, chord)) return;

    // Apply strict filtering based on categories
    const family = categorizeVoicing(playedPositions);
    if (family === 'Unknown') return; // Filter out mathematical anomalies

    // Anatomical Rule: If the chord utilizes a Barre, max stretch is severely restricted
    const isBarreFamily = family.includes('Barre') || family.includes('Cejilla');
    if (isBarreFamily) {
      const frets = playedPositions.map(p => p.fret).filter(f => f > 0);
      const minFret = Math.min(...frets);
      const maxFret = Math.max(...frets);
      let minFretCount = 0;
      frets.forEach(f => { if (f === minFret) minFretCount++; });
      
      // If index finger actually performs a barre across 2+ strings, limit stretch to 3
      if (minFretCount >= 2 && (maxFret - minFret) > 3) {
        return; // Discard anatomically impossible barre stretch
      }
    }

    const id = `shape-${voicingArr.map(p => p ? p.fret : 'x').join('-')}`;

    voicings.push({
      instrument: 'guitar',
      id: id,
      family: family,
      difficulty: rankDifficulty(playedPositions),
      frets: voicingArr.map((pos, index) => {
        const stringNum = 6 - index;
        return {
          string: stringNum,
          fret: pos ? pos.fret : null,
          status: pos ? (pos.fret === 0 ? 'open' : 'fretted') : 'muted',
          note: pos ? pos.note : null,
          octave: pos ? pos.octave : null,
          midiValue: pos ? getMidiValue(pos.note, pos.octave) : null
        };
      })
    });
  }

  backtrack(6, {});
  
  // Remove duplicates
  const uniqueVoicings = [];
  const seenIds = new Set();
  voicings.forEach(v => {
    if (!seenIds.has(v.id)) {
      seenIds.add(v.id);
      uniqueVoicings.push(v);
    }
  });

  // Sort by Family first, then difficulty
  // Básico -> Cejilla (CAGED) -> Open -> Barre -> Drop 2 -> Drop 3 -> Shell
  function getFamilyWeight(family) {
    if (family.startsWith('Básico')) return 1;
    if (family.startsWith('Cejilla (Forma')) return 2;
    const weights = { 'Open': 3, 'Barre': 4, 'Drop 2': 5, 'Drop 3': 6, 'Shell': 7 };
    return weights[family] || 99;
  }
  
  const difficultyWeight = { 'easy': 1, 'intermediate': 2, 'advanced': 3 };
  
  uniqueVoicings.sort((a, b) => {
    const wA = getFamilyWeight(a.family);
    const wB = getFamilyWeight(b.family);
    if (wA !== wB) return wA - wB;
    return difficultyWeight[a.difficulty] - difficultyWeight[b.difficulty];
  });
  
  return uniqueVoicings;
}
