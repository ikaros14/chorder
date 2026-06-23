// src/js/core/reharmony/rules/substitutionRules.js
import { getNoteFromInterval } from '../../music/notes.js';
import { getFormula } from '../../music/intervals.js';

export const TritoneSubstitutionRule = {
  name: "Tritone Substitution",
  complexity: "advanced",
  evaluate: (targetChord, context) => {
    const suggestions = [];
    if (!targetChord) return suggestions;
    
    let isDominant = false;
    try {
        const intervals = getFormula(targetChord.type);
        isDominant = intervals.includes(4) && intervals.includes(10);
    } catch(e) {}

    if (isDominant) {
      const tritoneRoot = getNoteFromInterval(targetChord.root, 6);
      suggestions.push({
        id: `tritone_${Date.now()}_${Math.random()}`,
        type: "substitution",
        complexity: "advanced",
        from: `${targetChord.root}${targetChord.type}`,
        to: `${tritoneRoot}${targetChord.type}`,
        insertedChords: [{ root: tritoneRoot, type: targetChord.type }],
        result: [{ root: tritoneRoot, type: targetChord.type }],
        reason: `Reemplaza al dominante original ${targetChord.root} compartiendo el mismo tritono interior.`,
        tags: ["substitution", "tritone"]
      });
      
      // Also suggest the simple '7' version if it was altered
      if (targetChord.type !== '7') {
         suggestions.push({
            id: `tritone_simple_${Date.now()}_${Math.random()}`,
            type: "substitution",
            complexity: "advanced",
            from: `${targetChord.root}${targetChord.type}`,
            to: `${tritoneRoot}7`,
            insertedChords: [{ root: tritoneRoot, type: '7' }],
            result: [{ root: tritoneRoot, type: '7' }],
            reason: `Reemplaza al dominante original ${targetChord.root} compartiendo el mismo tritono interior.`,
            tags: ["substitution", "tritone"]
          });
      }
    }

    return suggestions;
  }
};
