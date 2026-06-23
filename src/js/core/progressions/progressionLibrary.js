// src/js/core/progressions/progressionLibrary.js

export const PROGRESSION_LIBRARY = [
  // --- BASIC ---
  {
    id: "major_ii_v_i",
    name: "ii–V–I Mayor",
    level: "basic",
    family: "cadence",
    mode: "major",
    degrees: [
      { degree: "ii", quality: "m7", function: "predominant", role: "prepara la dominante" },
      { degree: "V", quality: "7", function: "dominant", role: "crea tensión" },
      { degree: "I", quality: "maj7", function: "tonic", role: "resuelve" }
    ],
    variations: [
      { name: "ii–V–I con dominante alterado", degrees: ["ii7", "V7alt", "Imaj7"], complexity: "intermediate" },
      { name: "ii–bII7–I", degrees: ["ii7", "bII7", "Imaj7"], complexity: "advanced", rule: "tritone_substitution" }
    ]
  },
  {
    id: "minor_ii_v_i",
    name: "iiø–V7–i Menor",
    level: "basic",
    family: "cadence",
    mode: "minor",
    degrees: [
      { degree: "ii", quality: "m7b5", function: "predominant", role: "prepara la dominante" },
      { degree: "V", quality: "7b9", function: "dominant", role: "crea tensión" },
      { degree: "I", quality: "m7", function: "tonic", role: "resuelve" }
    ]
  },
  {
    id: "turnaround_i_vi_ii_v",
    name: "I–vi–ii–V Turnaround",
    level: "basic",
    family: "turnaround",
    mode: "major",
    degrees: [
      { degree: "I", quality: "maj7", function: "tonic", role: "establece el tono" },
      { degree: "vi", quality: "m7", function: "submediant", role: "alejamiento suave" },
      { degree: "ii", quality: "m7", function: "predominant", role: "prepara la dominante" },
      { degree: "V", quality: "7", function: "dominant", role: "crea tensión para reiniciar" }
    ]
  },
  {
    id: "diatonic_cycle",
    name: "I–IV–viiø–iii–vi–ii–V–I (Ciclo Diatónico)",
    level: "basic",
    family: "cycle",
    mode: "major",
    degrees: [
      { degree: "I", quality: "maj7", function: "tonic", role: "establece tónica" },
      { degree: "IV", quality: "maj7", function: "subdominant", role: "alejamiento por cuarta" },
      { degree: "vii", quality: "m7b5", function: "dominant", role: "tensión débil" },
      { degree: "iii", quality: "m7", function: "mediant", role: "continuación del ciclo" },
      { degree: "vi", quality: "m7", function: "submediant", role: "continuación del ciclo" },
      { degree: "ii", quality: "m7", function: "predominant", role: "preparación" },
      { degree: "V", quality: "7", function: "dominant", role: "tensión final" },
      { degree: "I", quality: "maj7", function: "tonic", role: "resolución" }
    ]
  },
  {
    id: "basic_jazz_blues",
    name: "Blues Jazz Básico",
    level: "basic",
    family: "blues",
    mode: "major",
    degrees: [
      { degree: "I", quality: "7", function: "tonic", role: "establece el tono blues" },
      { degree: "IV", quality: "7", function: "subdominant", role: "movimiento blues" },
      { degree: "I", quality: "7", function: "tonic", role: "regreso a tónica" },
      { degree: "I", quality: "7", function: "tonic", role: "espera" },
      { degree: "IV", quality: "7", function: "subdominant", role: "segunda frase" },
      { degree: "IV", quality: "7", function: "subdominant", role: "extensión" },
      { degree: "I", quality: "7", function: "tonic", role: "regreso a tónica" },
      { degree: "I", quality: "7", function: "tonic", role: "espera" },
      { degree: "ii", quality: "m7", function: "predominant", role: "inicio de turnaround" },
      { degree: "V", quality: "7", function: "dominant", role: "tensión final" },
      { degree: "I", quality: "7", function: "tonic", role: "resolución" },
      { degree: "V", quality: "7", function: "dominant", role: "turnaround para repetir" }
    ]
  },

  // --- INTERMEDIATE ---
  {
    id: "backdoor_progression",
    name: "Backdoor Progression (iv–bVII7–I)",
    level: "intermediate",
    family: "cadence",
    mode: "major",
    degrees: [
      { degree: "iv", quality: "m7", function: "predominant", role: "intercambio modal (prestado de menor)" },
      { degree: "bVII", quality: "7", function: "dominant", role: "resolución backdoor hacia I" },
      { degree: "I", quality: "maj7", function: "tonic", role: "resolución sorpresiva" }
    ]
  },
  {
    id: "rhythm_changes_a",
    name: "Rhythm Changes Simplificado (Sección A)",
    level: "intermediate",
    family: "form",
    mode: "major",
    degrees: [
      { degree: "I", quality: "maj7", function: "tonic", role: "tónica" },
      { degree: "VI", quality: "7", function: "secondary_dominant", role: "dominante secundario hacia ii" },
      { degree: "ii", quality: "m7", function: "predominant", role: "preparación" },
      { degree: "V", quality: "7", function: "dominant", role: "tensión" },
      { degree: "iii", quality: "m7", function: "mediant", role: "sustituto diatónico de I" },
      { degree: "VI", quality: "7", function: "secondary_dominant", role: "dominante secundario hacia ii" },
      { degree: "ii", quality: "m7", function: "predominant", role: "preparación" },
      { degree: "V", quality: "7", function: "dominant", role: "tensión" }
    ]
  },

  // --- ADVANCED ---
  {
    id: "coltrane_changes",
    name: "Coltrane Changes (Simplificado)",
    level: "advanced",
    family: "modulation",
    mode: "major",
    degrees: [
      { degree: "I", quality: "maj7", function: "tonic", role: "centro tonal original" },
      { degree: "bIII", quality: "7", function: "dominant", role: "dominante hacia bVI (salto de 3ra menor)" },
      { degree: "bVI", quality: "maj7", function: "tonic", role: "nuevo centro tonal" },
      { degree: "VII", quality: "7", function: "dominant", role: "dominante hacia III (salto de 3ra menor)" },
      { degree: "III", quality: "maj7", function: "tonic", role: "nuevo centro tonal" },
      { degree: "V", quality: "7", function: "dominant", role: "dominante para volver a I" },
      { degree: "I", quality: "maj7", function: "tonic", role: "regreso a casa" }
    ]
  }
];
