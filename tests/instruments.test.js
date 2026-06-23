import { getMidiValue, getPianoKeys } from '../src/js/core/instruments/piano.js';
import { getNoteAtFret, findNoteOnFretboard, getGuitarPositions, TUNINGS } from '../src/js/core/instruments/guitar.js';

describe('Instrument Engine - Piano', () => {
  test('getMidiValue returns correct MIDI numbers', () => {
    expect(getMidiValue('C', 4)).toBe(60); // Middle C
    expect(getMidiValue('A', 4)).toBe(69); // A4 = 440Hz
    expect(getMidiValue('C', 0)).toBe(12);
  });

  test('getPianoKeys returns sorted array of keys for chord notes', () => {
    const keys = getPianoKeys(['C', 'E', 'G'], 4, 5);
    // Should get C4, E4, G4, C5, E5, G5
    expect(keys.length).toBe(6);
    expect(keys[0]).toEqual({ note: 'C', octave: 4, midiValue: 60 });
    expect(keys[5]).toEqual({ note: 'G', octave: 5, midiValue: 79 });
  });
});

describe('Instrument Engine - Guitar', () => {
  test('getNoteAtFret calculates note based on open string', () => {
    // E2 string 6 open
    expect(getNoteAtFret('E', 2, 0)).toEqual({ note: 'E', octave: 2 });
    // E2 string 6, 3rd fret -> G2
    expect(getNoteAtFret('E', 2, 3)).toEqual({ note: 'G', octave: 2 });
    // E2 string 6, 12th fret -> E3
    expect(getNoteAtFret('E', 2, 12)).toEqual({ note: 'E', octave: 3 });
  });

  test('findNoteOnFretboard locates a note on all strings', () => {
    const cPositions = findNoteOnFretboard('C', TUNINGS.standard, 12);
    // C up to 12th fret on standard tuning:
    // String 5, fret 3 (C3)
    // String 2, fret 1 (C4)
    // String 6, fret 8 (C3)
    // String 3, fret 5 (C4)
    // String 1, fret 8 (C5)
    const expectedStrings = [5, 2, 6, 3, 1];
    expect(cPositions.length).toBeGreaterThan(0);
    const stringsFound = cPositions.map(pos => pos.string);
    expect(stringsFound).toEqual(expect.arrayContaining(expectedStrings));
  });

  test('getGuitarPositions groups positions by chord notes', () => {
    const positions = getGuitarPositions(['C', 'E', 'G'], TUNINGS.standard, 12);
    expect(positions).toHaveProperty('C');
    expect(positions).toHaveProperty('E');
    expect(positions).toHaveProperty('G');
    expect(positions['C'].length).toBeGreaterThan(0);
  });
});
