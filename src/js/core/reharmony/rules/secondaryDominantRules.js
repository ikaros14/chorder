// src/js/core/reharmony/rules/secondaryDominantRules.js
import { getNoteFromInterval } from '../../music/notes.js';
import { getFormula } from '../../music/intervals.js';

export const SecondaryDominantRule = {
  name: "Secondary Dominant",
  complexity: "basic",
  evaluate: (fromChord, toChord, context) => {
    const suggestions = [];
    if (!toChord) return suggestions;
    
    const dominantRoot = getNoteFromInterval(toChord.root, 7);
    
    if (fromChord && fromChord.root === dominantRoot && (fromChord.type === '7' || fromChord.type === '9' || fromChord.type === '7b9')) {
      return suggestions;
    }

    suggestions.push({
      id: `sec_dom_${Date.now()}_${Math.random()}`,
      type: "secondary_dominant",
      complexity: "basic",
      from: fromChord ? `${fromChord.root}${fromChord.type}` : 'Start',
      to: `${toChord.root}${toChord.type}`,
      insertedChords: [{ root: dominantRoot, type: '7' }],
      result: fromChord ? [
        { root: fromChord.root, type: fromChord.type },
        { root: dominantRoot, type: '7' },
        { root: toChord.root, type: toChord.type }
      ] : [
        { root: dominantRoot, type: '7' },
        { root: toChord.root, type: toChord.type }
      ],
      reason: `${dominantRoot}7 empuja fuertemente hacia ${toChord.root} como su dominante secundario.`,
      tags: ["dominant", "preparation"]
    });

    return suggestions;
  }
};

export const IiVTargetRule = {
  name: "ii-V Target",
  complexity: "intermediate",
  evaluate: (fromChord, toChord, context) => {
    const suggestions = [];
    if (!toChord) return suggestions;
    
    const dominantRoot = getNoteFromInterval(toChord.root, 7);
    const iiRoot = getNoteFromInterval(dominantRoot, 7); 
    
    let isTargetMinor = false;
    try {
        const intervals = getFormula(toChord.type);
        isTargetMinor = intervals.includes(3) && !intervals.includes(4);
    } catch(e) {}

    const iiType = isTargetMinor ? 'm7b5' : 'm7';
    const domType = isTargetMinor ? '7b9' : '7';
    
    suggestions.push({
      id: `ii_v_target_${Date.now()}_${Math.random()}`,
      type: "ii_v_preparation",
      complexity: "intermediate",
      from: fromChord ? `${fromChord.root}${fromChord.type}` : 'Start',
      to: `${toChord.root}${toChord.type}`,
      insertedChords: [
        { root: iiRoot, type: iiType },
        { root: dominantRoot, type: domType }
      ],
      result: fromChord ? [
        { root: fromChord.root, type: fromChord.type },
        { root: iiRoot, type: iiType },
        { root: dominantRoot, type: domType },
        { root: toChord.root, type: toChord.type }
      ] : [
        { root: iiRoot, type: iiType },
        { root: dominantRoot, type: domType },
        { root: toChord.root, type: toChord.type }
      ],
      reason: `Prepara el ${toChord.root} insertando su cadencia ii-V relativa.`,
      tags: ["cadence", "preparation"]
    });

    return suggestions;
  }
};
