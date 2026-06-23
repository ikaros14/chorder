// src/js/core/music/notes.js

export const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

const FLAT_TO_SHARP = {
  'Db': 'C#',
  'Eb': 'D#',
  'Gb': 'F#',
  'Ab': 'G#',
  'Bb': 'A#'
};

export function normalizeNote(note) {
  if (!note || typeof note !== 'string') return null;
  // Handle double flats/sharps if necessary later, for now simple flats
  const upper = note.charAt(0).toUpperCase() + note.slice(1).toLowerCase();
  return FLAT_TO_SHARP[upper] || upper;
}

export function getNoteIndex(note) {
  const normalized = normalizeNote(note);
  return NOTES.indexOf(normalized);
}

export function getNoteFromInterval(rootNote, intervalSemitones) {
  const rootIndex = getNoteIndex(rootNote);
  if (rootIndex === -1) throw new Error(`Invalid root note: ${rootNote}`);
  
  // Handling negative intervals just in case
  let targetIndex = (rootIndex + intervalSemitones) % 12;
  if (targetIndex < 0) {
      targetIndex += 12;
  }
  return NOTES[targetIndex];
}

export function getDistanceInSemitones(fromNote, toNote) {
  const fromIndex = getNoteIndex(fromNote);
  const toIndex = getNoteIndex(toNote);
  if (fromIndex === -1 || toIndex === -1) return 0;
  
  let distance = toIndex - fromIndex;
  if (distance < 0) distance += 12;
  return distance;
}
