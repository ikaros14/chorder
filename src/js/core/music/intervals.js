// src/js/core/music/intervals.js

export const CHORD_FORMULAS = {
  // Tríadas
  'M': [0, 4, 7],
  'm': [0, 3, 7],
  'dim': [0, 3, 6],
  'aug': [0, 4, 8],
  'sus2': [0, 2, 7],
  'sus4': [0, 5, 7],
  
  // Familias Mayores
  'maj7': [0, 4, 7, 11],
  'maj9': [0, 4, 7, 11, 14],
  'maj13': [0, 4, 7, 11, 14, 21],
  'maj7#11': [0, 4, 7, 11, 18],

  // Familias Menores
  'm7': [0, 3, 7, 10],
  'm9': [0, 3, 7, 10, 14],
  'm11': [0, 3, 7, 10, 14, 17],
  'm(maj7)': [0, 3, 7, 11],

  // Dominantes
  '7': [0, 4, 7, 10],
  '9': [0, 4, 7, 10, 14],
  '13': [0, 4, 7, 10, 14, 21],
  '7sus4': [0, 5, 7, 10],

  // Dominantes Alterados
  '7b9': [0, 4, 7, 10, 13],
  '7#9': [0, 4, 7, 10, 15],
  '7b13': [0, 4, 7, 10, 20],
  '7b5': [0, 4, 6, 10],
  '7#5': [0, 4, 8, 10],
  '7alt': [0, 4, 10, 13, 15, 20],

  // Familias Disminuidas
  'dim7': [0, 3, 6, 9],
  'm7b5': [0, 3, 6, 10]
};

export function getFormula(type) {
  if (CHORD_FORMULAS[type]) {
    return CHORD_FORMULAS[type];
  }
  throw new Error(`Unknown chord type: ${type}`);
}
