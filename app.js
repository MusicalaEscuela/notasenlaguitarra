'use strict';

/* ============================================================================
  Notas en la Guitarra — Musicala
  app.js (v2) — Mejorado:
  ✅ Letras (C D E) / Latino (Do Re Mi)
  ✅ Sostenidos (#) / Bemoles (b)
  ✅ Status pill (modo actual)
  ✅ Render eficiente con DocumentFragment
  ✅ dataset por celda (nota, cuerda, traste, idx)
============================================================================ */

const NOTES_LETTERS_SHARP = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
const NOTES_LETTERS_FLAT  = ["C","Db","D","Eb","E","F","Gb","G","Ab","A","Bb","B"];

// Mapeo base: letra -> nombre latino
const LETTER_TO_LATIN = {
  C: "Do",
  D: "Re",
  E: "Mi",
  F: "Fa",
  G: "Sol",
  A: "La",
  B: "Si",
};

// Afinación estándar (6->1): E A D G B E
const TUNING = [
  { string: 6, name: "E", idx: noteIndex("E") },
  { string: 5, name: "A", idx: noteIndex("A") },
  { string: 4, name: "D", idx: noteIndex("D") },
  { string: 3, name: "G", idx: noteIndex("G") },
  { string: 2, name: "B", idx: noteIndex("B") },
  { string: 1, name: "E", idx: noteIndex("E") },
];

const $ = (q) => document.querySelector(q);

const el = {
  board: $("#board"),
  fretCount: $("#fretCount"),
  useFlats: $("#useFlats"),
  noteNaming: $("#noteNaming"),
  statusPill: $("#statusPill"),
};

function noteIndex(note){
  // Prioriza sostenidos, pero soporta bemoles si llega algo como Db
  let i = NOTES_LETTERS_SHARP.indexOf(note);
  if (i >= 0) return i;

  i = NOTES_LETTERS_FLAT.indexOf(note);
  if (i >= 0) return i;

  return 0; // fallback seguro
}

function letterNameFromIndex(idx, useFlats){
  const arr = useFlats ? NOTES_LETTERS_FLAT : NOTES_LETTERS_SHARP;
  return arr[((idx % 12) + 12) % 12];
}

/**
 * Convierte "C#", "Db", "E" -> "Do#", "Reb", "Mi"
 * Regla simple:
 *  - base: C,D,E,F,G,A,B
 *  - accidental: "", "#", "b"
 */
function toLatinName(letterName){
  const base = letterName[0];          // C
  const accidental = letterName.slice(1); // "", "#", "b"
  const latinBase = LETTER_TO_LATIN[base] || base;
  return accidental ? (latinBase + accidental) : latinBase;
}

function displayName(idx, useFlats, naming){
  const letter = letterNameFromIndex(idx, useFlats);
  if (naming === "latin") return toLatinName(letter);
  return letter;
}

function setStatus({ frets, naming, useFlats }){
  if (!el.statusPill) return;

  const namingLabel = (naming === "latin")
    ? "Latino (Do Re Mi)"
    : "Letras (C D E)";

  const accLabel = useFlats
    ? "Bemoles (b)"
    : "Sostenidos (#)";

  el.statusPill.innerHTML = `Modo: <b>${namingLabel}</b> · <b>${accLabel}</b> · <b>0–${frets}</b>`;
}

function build(){
  if (!el.board || !el.fretCount || !el.useFlats) return;

  const frets = parseInt(el.fretCount.value, 10) || 12;
  const useFlats = !!el.useFlats.checked;
  const naming = el.noteNaming ? el.noteNaming.value : "letters";

  setStatus({ frets, naming, useFlats });

  // Limpia
  el.board.innerHTML = "";

  const frag = document.createDocumentFragment();

  // ===== Header row (trastes) =====
  const head = document.createElement("div");
  head.className = "row headRow";

  for (let f = 0; f <= frets; f++){
    const c = document.createElement("div");
    c.className = "cell";
    c.innerHTML = `<div class="note">${f}</div><div class="meta">Traste</div>`;
    head.appendChild(c);
  }

  frag.appendChild(head);

  // ===== String rows =====
  for (const s of TUNING){
    const row = document.createElement("div");
    row.className = "row";

    for (let f = 0; f <= frets; f++){
      const idx = (s.idx + f) % 12;
      const name = displayName(idx, useFlats, naming);

      const c = document.createElement("div");
      c.className = "cell";

      // datasets útiles para futuras features (buscar, resaltar, sonido, etc.)
      c.dataset.string = String(s.string);
      c.dataset.fret = String(f);
      c.dataset.noteIdx = String(idx);
      c.dataset.note = name;

      c.innerHTML = `
        <div class="note ${f===0 ? "stringLabel" : ""}">${name}</div>
        <div class="meta">${f===0 ? `Cuerda ${s.string} (al aire)` : `Cuerda ${s.string}`}</div>
      `;

      row.appendChild(c);
    }

    frag.appendChild(row);
  }

  el.board.appendChild(frag);
}

function bind(){
  el.fretCount?.addEventListener("change", build);
  el.useFlats?.addEventListener("change", build);
  el.noteNaming?.addEventListener("change", build);

  // Render inicial
  build();
}

// Arranque
bind();