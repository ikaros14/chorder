// src/js/core/reharmony/reharmonyEngine.js
import { PassingDiminishedRule, ChromaticApproachRule } from './rules/passingChordRules.js';
import { SecondaryDominantRule, IiVTargetRule } from './rules/secondaryDominantRules.js';
import { TritoneSubstitutionRule } from './rules/substitutionRules.js';
import { DominantAlterationRule } from './rules/dominantAlterationRules.js';
import { DiatonicCommonToneRule, SymmetricCommonToneRule } from './rules/commonToneRules.js';

const PASSING_RULES = [PassingDiminishedRule, ChromaticApproachRule];
const SECONDARY_RULES = [SecondaryDominantRule, IiVTargetRule];
const SUBSTITUTION_RULES = [TritoneSubstitutionRule, DominantAlterationRule, DiatonicCommonToneRule, SymmetricCommonToneRule];

export function suggestBetweenChords(fromChord, toChord, keyRoot, keyType, maxComplexity = 'advanced') {
  let suggestions = [];
  const context = { keyRoot, keyType, maxComplexity };

  PASSING_RULES.forEach(rule => {
      const res = rule.evaluate(fromChord, toChord, context);
      res.forEach(r => r.name = rule.name);
      suggestions = suggestions.concat(res);
  });

  SECONDARY_RULES.forEach(rule => {
      const res = rule.evaluate(fromChord, toChord, context);
      res.forEach(r => r.name = rule.name);
      suggestions = suggestions.concat(res);
  });
  
  return suggestions;
}

export function suggestForChord(targetChord, keyRoot, keyType, maxComplexity = 'advanced') {
  let suggestions = [];
  const context = { keyRoot, keyType, maxComplexity };
  
  SUBSTITUTION_RULES.forEach(rule => {
      const res = rule.evaluate(targetChord, context);
      res.forEach(r => r.name = rule.name);
      suggestions = suggestions.concat(res);
  });

  return suggestions;
}
