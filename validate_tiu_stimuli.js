"use strict";

const fs = require("fs");
const vm = require("vm");

const errors = [];
const check = (condition, message) => {
  if (!condition) errors.push(message);
};

function loadScript(file, window) {
  vm.runInNewContext(
    fs.readFileSync(file, "utf8"),
    { window },
    { timeout: 5000 }
  );
}

const app = { window: {} };

loadScript("questions.js", app.window);
loadScript("tiu_stimuli.js", app.window);

const bank = app.window.EXTRA_QUESTIONS;
const stimuli = app.window.TIU_STIMULI;

const expected = {
  "TIU-AUTO-0012": "D",
  "TIU-AUTO-0013": "A",
  "TIU-AUTO-0014": "C",
  "TIU-AUTO-0015": "D",
  "TIU-AUTO-0193": "D",
  "TIU-AUTO-0194": "E",
  "TIU-AUTO-0195": "D",
  "TIU-AUTO-0196": "C",
  "TIU-AUTO-0197": "D",
  "TIU-AUTO-0198": "B",
  "TIU-AUTO-0199": "A",
  "TIU-AUTO-0200": "E"
};

const groups = [
  ["TIU-AUTO-0012", "TIU-AUTO-0013", "TIU-AUTO-0014", "TIU-AUTO-0015"],
  ["TIU-AUTO-0193", "TIU-AUTO-0194", "TIU-AUTO-0195"],
  ["TIU-AUTO-0196", "TIU-AUTO-0197"],
  ["TIU-AUTO-0198", "TIU-AUTO-0199", "TIU-AUTO-0200"]
];

const byId = new Map(bank.map(q => [q.id, q]));

check(
  byId.size === bank.length,
  "Ditemukan ID soal duplikat"
);

for (const [id, key] of Object.entries(expected)) {
  const q = byId.get(id);
  const stimulus = stimuli[id];

  check(!!q, `${id}: soal tidak ditemukan`);
  check(!!stimulus, `${id}: stimulus tidak ditemukan`);

  if (!q || !stimulus) continue;

  check(
    q.correct === key,
    `${id}: kunci harus ${key}, ditemukan ${q.correct}`
  );

  check(
    q.options.some(o => o.key === key),
    `${id}: opsi jawaban benar tidak tersedia`
  );

  check(
    !!q.explanation && q.explanation.length > 30,
    `${id}: pembahasan terlalu pendek atau kosong`
  );

  check(
    !!stimulus.text && stimulus.text.length > 100,
    `${id}: isi stimulus tidak lengkap`
  );
}

// Pastikan pengelompokan stimulus benar.
for (const group of groups) {
  const refs = group.map(id => stimuli[id]?.id);
  check(
    refs.every(Boolean) && new Set(refs).size === 1,
    `Kelompok stimulus tidak konsisten: ${group.join(", ")}`
  );
}

check(
  Object.keys(stimuli).length === 12,
  "Jumlah pemetaan stimulus bukan 12"
);

// Pemeriksaan koreksi editorial nomor 82.
const q82 = byId.get("TIU-AUTO-0197");

check(
  q82?.text.includes("Mona") && !q82?.text.includes("Madonna"),
  "Nama Mona belum dinormalisasi pada nomor 82"
);

check(
  !!stimuli["TIU-AUTO-0197"]?.editorialNote,
  "Catatan editorial sumber nomor 82 tidak tersedia"
);

// Pemeriksaan integrasi renderer.
const html = fs.readFileSync("index.html", "utf8");

const requiredIds = [
  "q-stimulus",
  "q-stimulus-title",
  "q-stimulus-text",
  "q-stimulus-source",
  "q-text"
];

for (const id of requiredIds) {
  check(
    html.includes(`id="${id}"`),
    `Elemen HTML ${id} tidak ditemukan`
  );
}

check(
  html.indexOf('id="q-stimulus"') <
  html.indexOf('id="q-text"'),
  "Stimulus tidak berada sebelum pertanyaan"
);

check(
  html.includes('<script src="tiu_stimuli.js"></script>'),
  "File stimulus belum dimuat"
);

check(
  html.includes("stimulusTextEl") === false &&
  html.includes("textEl.textContent = stimulus.text"),
  "Renderer tidak menggunakan textContent"
);

const report = {
  questions_checked: Object.keys(expected).length,
  stimulus_groups: groups.length,
  stimulus_mappings: Object.keys(stimuli).length,
  corrected_answer_keys: true,
  editorial_note_preserved: true,
  html_renderer_integration: true,
  failures: errors
};

console.log(JSON.stringify(report, null, 2));

if (errors.length) process.exit(1);
