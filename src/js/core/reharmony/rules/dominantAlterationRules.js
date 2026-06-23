// src/js/core/reharmony/rules/dominantAlterationRules.js
import { getFormula } from '../../music/intervals.js';

export const DominantAlterationRule = {
  name: "Dominant Alteration",
  complexity: "advanced",
  evaluate: (targetChord, context) => {
    const suggestions = [];
    if (!targetChord) return suggestions;
    
    let isDominant = false;
    try {
        const intervals = getFormula(targetChord.type);
        isDominant = intervals.includes(4) && intervals.includes(10);
    } catch(e) {}

    if (isDominant && targetChord.type === '7') {
      const alterations = ['7b9', '7#9', '7b13', '7alt'];
      
      alterations.forEach(alt => {
        suggestions.push({
          id: `dom_alt_${alt}_${Date.now()}_${Math.random()}`,
          type: "substitution",
          complexity: "advanced",
          from: `${targetChord.root}${targetChord.type}`,
          to: `${targetChord.root}${alt}`,
          insertedChords: [{ root: targetChord.root, type: alt }],
          result: [{ root: targetChord.root, type: alt }],
          reason: `Añade color y tensión extra (${alt}) al acorde dominante original.`,
          tags: ["substitution", "alteration"]
        });
      });
    }

    return suggestions;
  }
};
