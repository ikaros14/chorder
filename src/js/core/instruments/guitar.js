// src/js/core/instruments/guitar.js
import { getNoteIndex, NOTES, normalizeNote } from '../music/notes.js';

export const TUNINGS = {
  standard: [
    { note: 'E', octave: 2 }, // 6th string (lowest)
    { note: 'A', octave: 2 }, // 5th string
    { note: 'D', octave: 3 }, // 4th string
    { note: 'G', octave: 3 }, // 3rd string
    { note: 'B', octave: 3 }, // 2nd string
    { note: 'E', octave: 4 }  // 1st string (highest)
  ],
  dropD: [
    { note: 'D', octave: 2 },
    { note: 'A', octave: 2 },
    { note: 'D', octave: 3 },
    { note: 'G', octave: 3 },
    { note: 'B', octave: 3 },
    { note: 'E', octave: 4 }
  ]
};

export function getNoteAtFret(openStringNote, openStringOctave, fret) {
  const openIndex = getNoteIndex(openStringNote);
  if (openIndex === -1) throw new Error(`Invalid open string note: ${openStringNote}`);

  const totalSemitones = openIndex + fret;
  const targetIndex = totalSemitones % 12;
  const octaveShift = Math.floor(totalSemitones / 12);
  
  return {
    note: NOTES[targetIndex],
    octave: openStringOctave + octaveShift
  };
}

export function findNoteOnFretboard(targetNote, tuning = TUNINGS.standard, maxFret = 22) {
  const normalizedTarget = normalizeNote(targetNote);
  const targetIndex = getNoteIndex(normalizedTarget);
  if (targetIndex === -1) throw new Error(`Invalid target note: ${targetNote}`);

  const positions = [];

  tuning.forEach((openString, index) => {
    // stringNum represents physical string number (6 to 1 for standard)
    const stringNum = tuning.length - index;
    for (let fret = 0; fret <= maxFret; fret++) {
      const fretNote = getNoteAtFret(openString.note, openString.octave, fret);
      if (getNoteIndex(fretNote.note) === targetIndex) {
        positions.push({
          string: stringNum,
          fret: fret,
          note: fretNote.note,
          octave: fretNote.octave
        });
      }
    }
  });

  return positions;
}

export function getGuitarPositions(chordNotes, tuning = TUNINGS.standard, maxFret = 22) {
  const result = {};
  chordNotes.forEach(note => {
    const normalized = normalizeNote(note);
    result[normalized] = findNoteOnFretboard(normalized, tuning, maxFret);
  });
  return result;
}
