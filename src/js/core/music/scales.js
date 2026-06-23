// src/js/core/music/scales.js
import { NOTES } from './notes.js';
import { getFormula } from './intervals.js';

const SCALE_INTERVALS = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10]
};

const ROMAN_NUMERALS = {
  major: {
    0: 'I', 1: 'bII', 2: 'II', 3: 'bIII', 4: 'III',
    5: 'IV', 6: '#IV', 7: 'V', 8: 'bVI', 9: 'VI', 10: 'bVII', 11: 'VII'
  },
  minor: {
    0: 'I', 1: 'bII', 2: 'II', 3: 'III', 4: '#III',
    5: 'IV', 6: '#IV', 7: 'V', 8: 'VI', 9: '#VI', 10: 'VII', 11: '#VII'
  }
};

export function getScaleNotes(rootNote, scaleType) {
  const rootIndex = NOTES.indexOf(rootNote);
  if (rootIndex === -1) return [];
  
  const intervals = SCALE_INTERVALS[scaleType] || SCALE_INTERVALS.major;
  return intervals.map(interval => NOTES[(rootIndex + interval) % 12]);
}

export function getChordFunction(chordRoot, chordType, keyRoot, keyType) {
  const keyRootIndex = NOTES.indexOf(keyRoot);
  const chordRootIndex = NOTES.indexOf(chordRoot);
  
  if (keyRootIndex === -1 || chordRootIndex === -1) return '';

  let diff = chordRootIndex - keyRootIndex;
  if (diff < 0) diff += 12;

  let roman = ROMAN_NUMERALS[keyType][diff];

  let isMinor = false;
  try {
    const intervals = getFormula(chordType);
    isMinor = intervals.includes(3) && !intervals.includes(4);
  } catch(e) {}

  if (isMinor || chordType.startsWith('dim') || chordType.startsWith('m7b5')) {
    roman = roman.toLowerCase();
  }

  let suffix = chordType;
  if (suffix === 'M' || suffix === 'm') {
    suffix = '';
  } else if (suffix.startsWith('m') && !suffix.startsWith('m(') && suffix !== 'maj7') {
    suffix = suffix.substring(1);
  }
  
  if (suffix === 'dim7') suffix = '°7';
  if (suffix === 'dim') suffix = '°';
  if (suffix === 'aug') suffix = '+';

  return roman + suffix;
}
