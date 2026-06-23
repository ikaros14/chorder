// src/js/core/music/substitutions.js
import { NOTES } from './notes.js';
import { getChordFunction } from './scales.js';
import { getFormula } from './intervals.js';

export function getSubstitutions(chordRoot, chordType, keyRoot, keyType) {
  const substitutions = [];
  const functionStr = getChordFunction(chordRoot, chordType, keyRoot, keyType);
  const rootIndex = NOTES.indexOf(chordRoot);
  
  if (rootIndex === -1) return substitutions;

  let isDominant = false;
  let isMajor = false;
  let isMinor = false;

  try {
    const intervals = getFormula(chordType);
    const hasMajorThird = intervals.includes(4);
    const hasMinorThird = intervals.includes(3);
    const hasMinorSeventh = intervals.includes(10);

    isDominant = hasMajorThird && hasMinorSeventh;
    isMajor = hasMajorThird && !hasMinorSeventh;
    isMinor = hasMinorThird;
  } catch(e) {}

  // 1. Tritone Substitution
  if (isDominant) {
    const tritoneIndex = (rootIndex + 6) % 12;
    const tritoneRoot = NOTES[tritoneIndex];
    substitutions.push({
      category: 'Sustitución de Tritono',
      description: 'Reemplaza un acorde dominante por otro a 3 tonos de distancia. Comparte el mismo tritono interior (3ra y 7ma).',
      options: [
        { root: tritoneRoot, type: chordType, label: `${tritoneRoot}${chordType}` },
        { root: tritoneRoot, type: '7', label: `${tritoneRoot}7` }
      ]
    });
    
    // Diminished Substitution
    const dimIndex = (rootIndex + 4) % 12; // 3rd of dominant
    substitutions.push({
      category: 'Sustitución Disminuida',
      description: 'Construir un dim7 desde la 3ra del acorde dominante emula un Dominante b9 sin raíz.',
      options: [
        { root: NOTES[dimIndex], type: 'dim7', label: `${NOTES[dimIndex]}dim7` }
      ]
    });
  }

  // 2. Diatonic Substitution (Tonic Family)
  if ((functionStr === 'I' || functionStr === 'Imaj7') && isMajor) {
    const iiiIndex = (rootIndex + 4) % 12;
    const viIndex = (rootIndex + 9) % 12;
    substitutions.push({
      category: 'Diatónica: Familia de Tónica',
      description: 'Los grados I, iii y vi comparten 2 o 3 notas, cumpliendo función de reposo.',
      options: [
        { root: NOTES[iiiIndex], type: 'min7', label: `${NOTES[iiiIndex]}m7` },
        { root: NOTES[viIndex], type: 'min7', label: `${NOTES[viIndex]}m7` }
      ]
    });
  }

  // 3. Diatonic Substitution (Subdominant Family)
  if ((functionStr === 'IV' || functionStr === 'IVmaj7') && isMajor) {
    const iiIndex = (rootIndex + 9) % 12; // IV -> ii is down a minor third (+9 semitones)
    substitutions.push({
      category: 'Diatónica: Familia Subdominante',
      description: 'El grado IV puede sustituirse por el ii menor, ambos preparan la cadencia.',
      options: [
        { root: NOTES[iiIndex], type: 'min7', label: `${NOTES[iiIndex]}m7` },
        { root: NOTES[iiIndex], type: 'm7b5', label: `${NOTES[iiIndex]}m7b5` }
      ]
    });
    
    // Modal Interchange
    if (keyType === 'major') {
      substitutions.push({
        category: 'Intercambio Modal',
        description: 'Toma prestado el grado IV menor de la escala menor paralela (muy común en Jazz y Pop melancólico).',
        options: [
          { root: chordRoot, type: 'min7', label: `${chordRoot}m7` }
        ]
      });
    }
  }

  // 4. Secondary Dominant Conversion
  if (isMinor) {
    substitutions.push({
      category: 'Dominante Secundario (Conversión)',
      description: 'Convierte este acorde menor en un Dominante para empujar fuertemente al acorde que esté 5tas abajo.',
      options: [
        { root: chordRoot, type: '7', label: `${chordRoot}7` },
        { root: chordRoot, type: '9', label: `${chordRoot}9` }
      ]
    });
  }

  return substitutions;
}
