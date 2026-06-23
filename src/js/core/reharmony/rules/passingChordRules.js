// src/js/core/reharmony/rules/passingChordRules.js
import { getDistanceInSemitones, getNoteFromInterval } from '../../music/notes.js';

export const PassingDiminishedRule = {
  name: "Passing Diminished",
  complexity: "intermediate",
  evaluate: (fromChord, toChord, context) => {
    const suggestions = [];
    if (!fromChord || !toChord) return suggestions;
    
    const distance = getDistanceInSemitones(fromChord.root, toChord.root);
    
    if (distance === 2) {
      const passingRoot = getNoteFromInterval(fromChord.root, 1);
      suggestions.push({
        id: `pass_dim_${Date.now()}_${Math.random()}`,
        type: "passing_chord",
        complexity: "intermediate",
        from: `${fromChord.root}${fromChord.type}`,
        to: `${toChord.root}${toChord.type}`,
        insertedChords: [{ root: passingRoot, type: 'dim7' }],
        result: [
          { root: fromChord.root, type: fromChord.type },
          { root: passingRoot, type: 'dim7' },
          { root: toChord.root, type: toChord.type }
        ],
        reason: `${passingRoot}dim7 conecta cromáticamente de paso hacia ${toChord.root}.`,
        tags: ["chromatic", "passing"]
      });
    }
    return suggestions;
  }
};

export const ChromaticApproachRule = {
  name: "Chromatic Approach",
  complexity: "intermediate",
  evaluate: (fromChord, toChord, context) => {
    const suggestions = [];
    if (!fromChord || !toChord) return suggestions;
    
    const distance = getDistanceInSemitones(fromChord.root, toChord.root);
    
    if (distance !== 5 && distance !== 7 && distance !== 0 && distance !== 1 && distance !== 11) {
      const passingRootAbove = getNoteFromInterval(toChord.root, 1);
      
      suggestions.push({
        id: `chr_app_${Date.now()}_${Math.random()}`,
        type: "passing_chord",
        complexity: "intermediate",
        from: `${fromChord.root}${fromChord.type}`,
        to: `${toChord.root}${toChord.type}`,
        insertedChords: [{ root: passingRootAbove, type: '7' }],
        result: [
          { root: fromChord.root, type: fromChord.type },
          { root: passingRootAbove, type: '7' },
          { root: toChord.root, type: toChord.type }
        ],
        reason: `${passingRootAbove}7 aproxima cromáticamente descendiendo a ${toChord.root}.`,
        tags: ["chromatic", "approach"]
      });
    }
    return suggestions;
  }
};
