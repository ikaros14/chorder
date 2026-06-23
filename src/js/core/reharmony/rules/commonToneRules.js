// src/js/core/reharmony/rules/commonToneRules.js
import { getNoteFromInterval } from '../../music/notes.js';
import { getFormula } from '../../music/intervals.js';

export const DiatonicCommonToneRule = {
  name: "Diatonic Substitution (Common Tone)",
  complexity: "intermediate",
  evaluate: (targetChord, context) => {
    const suggestions = [];
    if (!targetChord) return suggestions;

    let isMajor = false;
    let isMinor = false;
    try {
        const intervals = getFormula(targetChord.type);
        isMajor = intervals.includes(4) && intervals.includes(11); 
        isMinor = intervals.includes(3) && intervals.includes(10); 
    } catch(e) {}

    if (isMajor) {
      const viRoot = getNoteFromInterval(targetChord.root, 9);
      const iiiRoot = getNoteFromInterval(targetChord.root, 4);

      suggestions.push({
        id: `ct_dia_vi_${Date.now()}_${Math.random()}`,
        type: "substitution",
        complexity: "intermediate",
        from: `${targetChord.root}${targetChord.type}`,
        to: `${viRoot}m7`,
        insertedChords: [{ root: viRoot, type: 'm7' }],
        result: [{ root: viRoot, type: 'm7' }],
        reason: `${viRoot}m7 funciona como sustituto diatónico de ${targetChord.root} (comparten la mayoría de las notas).`,
        tags: ["substitution", "diatonic", "common-tone"]
      });

      suggestions.push({
        id: `ct_dia_iii_${Date.now()}_${Math.random()}`,
        type: "substitution",
        complexity: "intermediate",
        from: `${targetChord.root}${targetChord.type}`,
        to: `${iiiRoot}m7`,
        insertedChords: [{ root: iiiRoot, type: 'm7' }],
        result: [{ root: iiiRoot, type: 'm7' }],
        reason: `${iiiRoot}m7 funciona como sustituto diatónico de ${targetChord.root}.`,
        tags: ["substitution", "diatonic", "common-tone"]
      });
    }

    if (isMinor) {
        const biiiRoot = getNoteFromInterval(targetChord.root, 3);
        
        suggestions.push({
            id: `ct_dia_biii_${Date.now()}_${Math.random()}`,
            type: "substitution",
            complexity: "intermediate",
            from: `${targetChord.root}${targetChord.type}`,
            to: `${biiiRoot}maj7`,
            insertedChords: [{ root: biiiRoot, type: 'maj7' }],
            result: [{ root: biiiRoot, type: 'maj7' }],
            reason: `${biiiRoot}maj7 funciona como sustituto relativo mayor de ${targetChord.root}.`,
            tags: ["substitution", "diatonic", "common-tone"]
        });
    }

    return suggestions;
  }
};

export const SymmetricCommonToneRule = {
  name: "Symmetric Substitution (Gospel/Jazz)",
  complexity: "advanced",
  evaluate: (targetChord, context) => {
    const suggestions = [];
    if (!targetChord) return suggestions;
    
    let isSymmetric = false;
    let typeToUse = targetChord.type;
    
    try {
        const intervals = getFormula(targetChord.type);
        const isDim = intervals.includes(3) && intervals.includes(6) && intervals.includes(9);
        const is7b9 = targetChord.type === '7b9';
        
        isSymmetric = isDim || is7b9 || targetChord.type === 'dim7';
        
        if (targetChord.type === '7') {
           isSymmetric = true;
           typeToUse = '7b9';
        }

    } catch(e) {}

    if (isSymmetric) {
      const distances = [3, 6, 9];
      
      distances.forEach(d => {
         const symRoot = getNoteFromInterval(targetChord.root, d);
         suggestions.push({
            id: `ct_sym_${d}_${Date.now()}_${Math.random()}`,
            type: "substitution",
            complexity: "advanced",
            from: `${targetChord.root}${targetChord.type}`,
            to: `${symRoot}${typeToUse}`,
            insertedChords: [{ root: symRoot, type: typeToUse }],
            result: [{ root: symRoot, type: typeToUse }],
            reason: `Sustitución Simétrica: Moverse ${d} semitonos mantiene la misma estructura interna y las notas de tensión en común.`,
            tags: ["substitution", "symmetric", "common-tone"]
          });
      });
    }

    return suggestions;
  }
};
