// src/js/core/sound/synth.js

let audioCtx = null;

export function initAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function playChord(midiNotes, type = 'piano') {
  const ctx = initAudioContext();
  const now = ctx.currentTime;
  const duration = 2.5; // Mayor sustain para emular la caja de resonancia del piano

  const masterGain = ctx.createGain();
  masterGain.gain.value = 0.5 / Math.max(1, midiNotes.length);
  masterGain.connect(ctx.destination);

  if (type === 'guitar') {
    playGuitar(ctx, now, midiNotes, masterGain);
  } else {
    playPiano(ctx, now, midiNotes, masterGain);
  }
}

function playPiano(ctx, now, midiNotes, masterGain) {
  const duration = 2.5; 
  midiNotes.forEach((midi, index) => {
    const freq = midiToFreq(midi);
    const startTime = now + (index * 0.015);

    const osc1 = ctx.createOscillator(); osc1.type = 'triangle'; osc1.frequency.value = freq;
    const osc2 = ctx.createOscillator(); osc2.type = 'sine'; osc2.frequency.value = freq; osc2.detune.value = 6; 
    const osc3 = ctx.createOscillator(); osc3.type = 'sine'; osc3.frequency.value = freq * 2; 

    const mixGain1 = ctx.createGain(); mixGain1.gain.value = 1.0;
    const mixGain2 = ctx.createGain(); mixGain2.gain.value = 0.8;
    const mixGain3 = ctx.createGain(); mixGain3.gain.value = 0.15; 

    osc1.connect(mixGain1); osc2.connect(mixGain2); osc3.connect(mixGain3);

    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 5 + 2000, 20000), startTime);
    filter.frequency.exponentialRampToValueAtTime(freq + 400, startTime + 0.3);

    mixGain1.connect(filter); mixGain2.connect(filter); mixGain3.connect(filter);

    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0, now);
    noteGain.gain.linearRampToValueAtTime(1, startTime + 0.015);
    noteGain.gain.exponentialRampToValueAtTime(0.2, startTime + 0.5);
    noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    filter.connect(noteGain); noteGain.connect(masterGain);

    osc1.start(startTime); osc2.start(startTime); osc3.start(startTime);
    osc1.stop(startTime + duration); osc2.stop(startTime + duration); osc3.stop(startTime + duration);
  });
}

function playGuitar(ctx, now, midiNotes, masterGain) {
  const duration = 3.0; // Guitar sustain
  
  // Para guitarra, un rasgueo más lento
  const strumDelay = 0.035; 
  
  // Sort midiNotes to ensure we strum from lowest to highest pitch (or depending on the voicing)
  // Usually the voicing is provided in string order (low to high), so we use the array index.
  midiNotes.forEach((midi, index) => {
    const freq = midiToFreq(midi);
    const startTime = now + (index * strumDelay);

    // Osc 1: Pluck transient (Sawtooth provides rich harmonics for a string)
    const osc1 = ctx.createOscillator(); osc1.type = 'sawtooth'; osc1.frequency.value = freq;
    
    // Osc 2: Body of the string (Square with slight detune)
    const osc2 = ctx.createOscillator(); osc2.type = 'square'; osc2.frequency.value = freq; osc2.detune.value = 2; 

    const mixGain1 = ctx.createGain(); mixGain1.gain.value = 0.6;
    const mixGain2 = ctx.createGain(); mixGain2.gain.value = 0.4;

    osc1.connect(mixGain1); osc2.connect(mixGain2);

    // Pluck Filter (Very fast lowpass sweep)
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.min(freq * 8 + 4000, 20000), startTime); // Bright attack
    filter.frequency.exponentialRampToValueAtTime(freq + 200, startTime + 0.1); // Quick dampening (the pluck)

    mixGain1.connect(filter); mixGain2.connect(filter);

    // ADSR Envelope
    const noteGain = ctx.createGain();
    noteGain.gain.setValueAtTime(0, now);
    noteGain.gain.linearRampToValueAtTime(1, startTime + 0.005); // Very sharp attack (pick/finger)
    noteGain.gain.exponentialRampToValueAtTime(0.3, startTime + 0.3); // Quick decay
    noteGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration); // Long tail

    filter.connect(noteGain); noteGain.connect(masterGain);

    osc1.start(startTime); osc2.start(startTime);
    osc1.stop(startTime + duration); osc2.stop(startTime + duration);
  });
}
