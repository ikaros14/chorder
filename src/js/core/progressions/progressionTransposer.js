// src/js/core/progressions/progressionTransposer.js
import { NOTES } from '../music/notes.js';

const ROMAN_TO_SEMITONES_MAJOR = {
  "I": 0, "i": 0,
  "bII": 1, 
  "II": 2, "ii": 2, 
  "bIII": 3, 
  "III": 4, "iii": 4,
  "IV": 5, "iv": 5, 
  "#IV": 6, "bV": 6, 
  "V": 7, "v": 7,
  "bVI": 8, 
  "VI": 9, "vi": 9, 
  "bVII": 10, 
  "VII": 11, "vii": 11
};

const ROMAN_TO_SEMITONES_MINOR = {
  "i": 0, "I": 0, 
  "bII": 1, 
  "ii": 2, "II": 2, 
  "III": 3, "bIII": 3, 
  "iv": 5, "IV": 5, 
  "#iv": 6, "bV": 6, 
  "v": 7, "V": 7, 
  "VI": 8, "bVI": 8,
  "VII": 10, "bVII": 10
};

export function transposeProgression(progression, targetKeyRoot, targetKeyType) {
  const rootIndex = NOTES.indexOf(targetKeyRoot);
  if (rootIndex === -1) throw new Error("Invalid root note");

  const mapping = targetKeyType === 'minor' ? ROMAN_TO_SEMITONES_MINOR : ROMAN_TO_SEMITONES_MAJOR;

  const absoluteChords = progression.degrees.map((deg, index) => {
    const semitonesFromRoot = mapping[deg.degree];
    if (semitonesFromRoot === undefined) {
      console.warn(`Unknown degree ${deg.degree} in mode ${targetKeyType}`);
    }
    
    const distance = semitonesFromRoot || 0;
    const absIndex = (rootIndex + distance) % 12;
    const absRoot = NOTES[absIndex];

    return {
      id: Date.now() + index, // unique ID for timeline rendering
      root: absRoot,
      type: deg.quality,
      guitarVoicingIndex: 0, // defaults for UI state
      pianoVoicingIndex: 0,
      metadata: {
        degree: deg.degree,
        function: deg.function,
        role: deg.role
      }
    };
  });

  return {
    ...progression,
    targetKeyRoot,
    targetKeyType,
    absoluteChords
  };
}
