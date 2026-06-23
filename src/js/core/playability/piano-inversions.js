import { getMidiValue } from '../instruments/piano.js';

export function getPianoVoicings(chord) {
  const voicings = [];
  const notes = chord.notes;
  const root = chord.root;
  
  const makeKey = (note, octave, hand) => ({
    note,
    octave,
    midiValue: getMidiValue(note, octave),
    hand
  });

  if (notes.length <= 3) {
    // Triads
    voicings.push({
      name: "Bloque con Bajo",
      keys: [
        makeKey(root, 2, 'LH'),
        makeKey(root, 3, 'LH'),
        makeKey(notes[0], 4, 'RH'),
        makeKey(notes[1], 4, 'RH'),
        makeKey(notes[2], 4, 'RH')
      ]
    });

    voicings.push({
      name: "Abierto (Spread)",
      keys: [
        makeKey(root, 2, 'LH'),
        makeKey(notes[notes.length > 2 ? 2 : 1], 3, 'LH'), // 5th or 3rd
        makeKey(notes[1], 4, 'RH'),
        makeKey(root, 5, 'RH')
      ]
    });

  } else {
    // 7ths and Extensions (4+ notes)
    const third = notes[1];
    const fifth = notes[2];
    const seventh = notes[3];
    const extensions = notes.slice(4);

    // Voicing 1: Shell
    const shellRh = [makeKey(third, 4, 'RH')];
    if (extensions.length > 0) {
      extensions.forEach(ext => shellRh.push(makeKey(ext, 4, 'RH')));
    } else {
      shellRh.push(makeKey(fifth, 4, 'RH'));
    }
    
    voicings.push({
      name: "Shell Voicing",
      keys: [
        makeKey(root, 2, 'LH'),
        makeKey(seventh, 3, 'LH'),
        ...shellRh
      ]
    });

    // Voicing 2: Power Bass
    const rfRh = [makeKey(third, 4, 'RH'), makeKey(seventh, 4, 'RH')];
    if (extensions.length > 0) {
      extensions.forEach(ext => rfRh.push(makeKey(ext, 5, 'RH')));
    }

    voicings.push({
      name: "Bajo y Estructura",
      keys: [
        makeKey(root, 2, 'LH'),
        makeKey(fifth, 3, 'LH'),
        ...rfRh
      ]
    });
    
    // Voicing 3: Drop 2 (for 7ths)
    if (notes.length === 4) {
      voicings.push({
        name: "Drop 2",
        keys: [
          makeKey(fifth, 3, 'LH'),
          makeKey(root, 4, 'RH'),
          makeKey(third, 4, 'RH'),
          makeKey(seventh, 4, 'RH')
        ]
      });
    }
  }

  return voicings;
}
