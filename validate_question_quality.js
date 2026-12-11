"use strict";

const fs = require("fs");
const vm = require("vm");

const source = fs.readFileSync("./questions.js", "utf8");
const sandbox = { window: {} };

vm.runInNewContext(source, sandbox, { timeout: 5000 });

const bank = sandbox.window.EXTRA_QUESTIONS || [];
const errors = [];
const warnings = [];

const check = (condition, message) => {
  if (!condition) errors.push(message);
};

// Pemeriksaan struktur seluruh bank
const ids = bank.map(q => q.id);

check(bank.length > 0, "Bank soal kosong");
check(
  new Set(ids).size === ids.length,
  "Ditemukan ID soal duplikat"
);

let validStructure = 0;
let missingExplanation = 0;

for (const q of bank) {
  const valid =
    q.id &&
    q.text &&
    Array.isArray(q.options) &&
    q.options.length >= 2 &&
    q.options.length <= 5 &&
    q.correct &&
    q.options.some(o => o.key === q.correct) &&
    new Set(q.options.map(o => o.key)).size === q.options.length;

  if (valid) validStructure++;
  else errors.push(`Struktur soal tidak valid: ${q.id || "UNKNOWN"}`);

  if (!q.explanation) missingExplanation++;
}

// Regression test soal persentase pengiriman
const q = bank.find(x => x.id === "TIU-AUTO-0083");

check(!!q, "TIU-AUTO-0083 tidak ditemukan");

if (q) {
  const total1 = 25500;
  const total2 = 14800;

  const damaged1 = total1 * 0.08;
  const damaged2 = total2 * 0.06;

  const damaged = damaged1 + damaged2;
  const total = total1 + total2;

  const percentage = Number(
    ((damaged / total) * 100).toFixed(2)
  );

  check(damaged1 === 2040, "Perhitungan kerusakan pertama salah");
  check(damaged2 === 888, "Perhitungan kerusakan kedua salah");
  check(damaged === 2928, "Total kerusakan salah");
  check(total === 40300, "Total komponen salah");
  check(percentage === 7.27, "Persentase akhir bukan 7,27%");

  const option = q.options.find(o => o.key === "C");

  check(
    option?.text === "7,27",
    "Opsi C harus berisi 7,27"
  );

  check(
    q.correct === "C",
    "Kunci jawaban harus C"
  );

  check(
    q.explanation.includes("2.040") &&
    q.explanation.includes("2.928") &&
    q.explanation.includes("7,27%"),
    "Pembahasan tidak sesuai perhitungan"
  );
}

const report = {
  bank_total: bank.length,
  valid_structure: validStructure,
  missing_explanation: missingExplanation,
  unique_ids: new Set(ids).size === ids.length,
  regression_test: q ? "CHECKED" : "NOT FOUND",
  arithmetic: {
    first_damaged: 2040,
    second_damaged: 888,
    total_damaged: 2928,
    total_components: 40300,
    percentage: "7.27%"
  },
  failures: errors,
  warnings
};

console.log(JSON.stringify(report, null, 2));

if (errors.length) process.exit(1);
