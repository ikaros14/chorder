// src/js/core/playability/rules.js

export function checkStretch(frets, maxStretch = 4) {
  const playedFrets = frets.filter(f => f !== null && f > 0);
  if (playedFrets.length <= 1) return true;
  const minFret = Math.min(...playedFrets);
  const maxFret = Math.max(...playedFrets);
  return (maxFret - minFret) <= maxStretch;
}

export function hasRequiredNotes(voicingNotes, chord) {
  const uniqueNotes = new Set(voicingNotes);
  
  // Must always contain the root
  if (!uniqueNotes.has(chord.root)) return false;

  if (chord.notes.length === 3) {
      // Triads must contain all 3 notes
      return chord.notes.every(n => uniqueNotes.has(n));
  } else if (chord.notes.length === 4) {
      // 7th chords: can omit the 5th (index 2) for Shell Voicings
      const hasRoot = uniqueNotes.has(chord.notes[0]);
      const has3rd = uniqueNotes.has(chord.notes[1]);
      const has7th = uniqueNotes.has(chord.notes[3]);
      
      const hasAll = chord.notes.every(n => uniqueNotes.has(n));
      const isShell = hasRoot && has3rd && has7th && uniqueNotes.size === 3;
      
      return hasAll || isShell;
  } else {
      // Complex extended chords (9ths, 11ths, 13ths) can drop notes,
      // but must contain at least 4 unique notes to retain flavor.
      // E.g. Root, 3rd, 7th, and the extension.
      return uniqueNotes.size >= 4;
  }
}

export function rankDifficulty(playedPositions) {
  const frets = playedPositions.map(p => p.fret).filter(f => f > 0);
  if (frets.length === 0) return 'easy';
  const stretch = Math.max(...frets) - Math.min(...frets);
  
  if (stretch <= 2) return 'easy';
  if (stretch === 3) return 'intermediate';
  return 'advanced';
}
