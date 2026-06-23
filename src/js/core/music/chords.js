// src/js/core/music/chords.js
import { normalizeNote, getNoteFromInterval } from './notes.js';
import { getFormula } from './intervals.js';

export function buildChord(rootNote, chordType) {
  const normalizedRoot = normalizeNote(rootNote);
  if (!normalizedRoot) {
    throw new Error(`Invalid root note: ${rootNote}`);
  }

  const formula = getFormula(chordType);
  const notes = formula.map(interval => getNoteFromInterval(normalizedRoot, interval));

  const suffix = chordType === 'M' ? '' : chordType;

  return {
    root: normalizedRoot,
    type: chordType,
    name: `${normalizedRoot}${suffix}`,
    intervals: formula,
    notes: notes
  };
}
