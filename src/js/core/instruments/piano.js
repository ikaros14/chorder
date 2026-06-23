// src/js/core/instruments/piano.js
import { getNoteIndex } from '../music/notes.js';

export function getMidiValue(note, octave) {
  const index = getNoteIndex(note);
  if (index === -1) throw new Error(`Invalid note: ${note}`);
  // In MIDI standard, Middle C (C4) is 60.
  // Therefore C0 is 12: (0 + 1) * 12 = 12.
  return (octave + 1) * 12 + index;
}

export function getPianoKeys(chordNotes, startOctave = 2, endOctave = 5) {
  const keys = [];
  for (let oct = startOctave; oct <= endOctave; oct++) {
    for (const note of chordNotes) {
      keys.push({
        note: note,
        octave: oct,
        midiValue: getMidiValue(note, oct)
      });
    }
  }
  // Sort from lowest to highest pitch
  keys.sort((a, b) => a.midiValue - b.midiValue);
  return keys;
}
