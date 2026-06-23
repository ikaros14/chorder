import { normalizeNote, getNoteIndex, getNoteFromInterval } from '../src/js/core/music/notes.js';
import { getFormula } from '../src/js/core/music/intervals.js';
import { buildChord } from '../src/js/core/music/chords.js';

describe('Musical Engine - Notes', () => {
  test('normalizeNote converts flats to sharps', () => {
    expect(normalizeNote('Db')).toBe('C#');
    expect(normalizeNote('Eb')).toBe('D#');
    expect(normalizeNote('bb')).toBe('A#'); // Bb -> A#
  });

  test('normalizeNote handles valid sharps and natural notes', () => {
    expect(normalizeNote('C')).toBe('C');
    expect(normalizeNote('c#')).toBe('C#');
    expect(normalizeNote('F#')).toBe('F#');
  });

  test('getNoteFromInterval calculates correctly', () => {
    expect(getNoteFromInterval('C', 4)).toBe('E'); // Major 3rd
    expect(getNoteFromInterval('C', 7)).toBe('G'); // Perfect 5th
    expect(getNoteFromInterval('G', 7)).toBe('D'); // Perfect 5th from G
    expect(getNoteFromInterval('A', 3)).toBe('C'); // Minor 3rd from A
  });
});

describe('Musical Engine - Intervals', () => {
  test('getFormula returns correct semitones for standard names', () => {
    expect(getFormula('major')).toEqual([0, 4, 7]);
    expect(getFormula('minor')).toEqual([0, 3, 7]);
    expect(getFormula('maj13')).toEqual([0, 4, 7, 11, 14, 17, 21]);
  });

  test('getFormula resolves aliases correctly', () => {
    expect(getFormula('M')).toEqual([0, 4, 7]);
    expect(getFormula('m')).toEqual([0, 3, 7]);
    expect(getFormula('7')).toEqual([0, 4, 7, 10]);
    expect(getFormula('maj7')).toEqual([0, 4, 7, 11]);
    expect(getFormula('half-dim')).toEqual([0, 3, 6, 10]);
  });
});

describe('Musical Engine - Chords', () => {
  test('buildChord builds a major chord', () => {
    const chord = buildChord('C', 'major');
    expect(chord.notes).toEqual(['C', 'E', 'G']);
    expect(chord.name).toBe('Cmajor');
  });

  test('buildChord builds a minor chord with flat root', () => {
    const chord = buildChord('Eb', 'm');
    expect(chord.root).toBe('D#'); // Eb is normalized to D#
    // D# minor -> D#, F#, A#
    expect(chord.notes).toEqual(['D#', 'F#', 'A#']);
  });

  test('buildChord builds a 13th chord', () => {
    const chord = buildChord('G', '13');
    // G13 -> G B D F A C E
    expect(chord.notes).toEqual(['G', 'B', 'D', 'F', 'A', 'C', 'E']);
  });

  test('buildChord builds diminished and augmented', () => {
    const dim = buildChord('B', 'dim');
    expect(dim.notes).toEqual(['B', 'D', 'F']);

    const aug = buildChord('C', 'aug');
    expect(aug.notes).toEqual(['C', 'E', 'G#']);
  });
});
