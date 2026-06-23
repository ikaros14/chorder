import { checkStretch, hasRequiredNotes, rankDifficulty } from '../src/js/core/playability/rules.js';
import { getPianoInversions } from '../src/js/core/playability/piano-inversions.js';
import { generateGuitarVoicings } from '../src/js/core/playability/voicings.js';
import { buildChord } from '../src/js/core/music/chords.js';
import { getGuitarPositions, TUNINGS } from '../src/js/core/instruments/guitar.js';

describe('Playability Engine - Rules', () => {
  test('checkStretch enforces max fret distance', () => {
    expect(checkStretch([3, 5, 7], 4)).toBe(true);
    expect(checkStretch([3, 5, 8], 4)).toBe(false);
    expect(checkStretch([0, 2, 3], 4)).toBe(true); // Open strings don't count towards stretch
  });

  test('hasRequiredNotes validates triads', () => {
    const chord = buildChord('C', 'major');
    expect(hasRequiredNotes(['C', 'E', 'G'], chord)).toBe(true);
    expect(hasRequiredNotes(['C', 'G'], chord)).toBe(false);
    expect(hasRequiredNotes(['E', 'G', 'C', 'C'], chord)).toBe(true);
  });
});

describe('Playability Engine - Piano', () => {
  test('getPianoInversions returns correct inversions for triads', () => {
    const chord = buildChord('C', 'major');
    const inversions = getPianoInversions(chord, 4);
    
    expect(inversions.length).toBe(3);
    
    // Root position
    expect(inversions[0].inversion).toBe(0);
    expect(inversions[0].keys[0].note).toBe('C');
    
    // 1st inversion
    expect(inversions[1].inversion).toBe(1);
    expect(inversions[1].keys[0].note).toBe('E');
    
    // 2nd inversion
    expect(inversions[2].inversion).toBe(2);
    expect(inversions[2].keys[0].note).toBe('G');
  });
});

describe('Playability Engine - Guitar', () => {
  test('generateGuitarVoicings finds playable C major shapes', () => {
    const chord = buildChord('C', 'major');
    // Limit to 12 frets for faster testing
    const positions = getGuitarPositions(chord.notes, TUNINGS.standard, 12);
    
    const voicings = generateGuitarVoicings(chord, positions, { maxStretch: 4, rootBass: true });
    
    expect(voicings.length).toBeGreaterThan(0);
    
    // Check if the classic Open C shape is found: x-3-2-0-1-0
    const classicShape = voicings.find(v => v.id === 'shape-x-3-2-0-1-0');
    expect(classicShape).toBeDefined();
    expect(classicShape.difficulty).toBe('easy');
    
    // Check if Barre C shape is found: 8-10-10-9-8-8
    const barreShape = voicings.find(v => v.id === 'shape-8-10-10-9-8-8');
    expect(barreShape).toBeDefined();
  });
});
