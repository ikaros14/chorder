// src/js/core/progressions/progressionEngine.js
import { PROGRESSION_LIBRARY } from './progressionLibrary.js';
import { transposeProgression } from './progressionTransposer.js';

export function getProgressionsByLevel(level) {
  return PROGRESSION_LIBRARY.filter(p => p.level === level);
}

export function getProgressionById(id) {
  return PROGRESSION_LIBRARY.find(p => p.id === id);
}

export function getAllProgressions() {
  return PROGRESSION_LIBRARY;
}

export function loadProgressionToAbsolute(id, targetKeyRoot, targetKeyType) {
  const progression = getProgressionById(id);
  if (!progression) throw new Error(`Progression ${id} not found`);
  return transposeProgression(progression, targetKeyRoot, targetKeyType);
}
