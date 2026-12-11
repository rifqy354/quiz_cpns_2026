#!/usr/bin/env node
"use strict";
// Production runtime regression test: loads quiz/index.html and every bank file it references.
const fs = require("fs");
const vm = require("vm");
const path = require("path");
const root = __dirname;
const productionIndexPath = path.join(root, "index.html");
const elements = new Map();
class FakeElement {
  constructor(id = "") {
    this.id = id; this.value = ""; this.textContent = ""; this.className = "";
    this.dataset = {}; this.style = {}; this.children = []; this._innerHTML = "";
    this.classList = {
      _set: new Set(),
      add: (...xs) => xs.forEach(x => this.classList._set.add(x)),
      remove: (...xs) => xs.forEach(x => this.classList._set.delete(x)),
      contains: x => this.classList._set.has(x),
      toggle: (x, force) => {
        const shouldAdd = force === undefined ? !this.classList._set.has(x) : !!force;
        if (shouldAdd) this.classList._set.add(x); else this.classList._set.delete(x);
        return shouldAdd;
      }
    };
  }
  set innerHTML(value) { this._innerHTML = String(value ?? ""); this.children = []; }
  get innerHTML() { return this.children.length ? this.children.map(child => child.innerHTML || "").join("") : this._innerHTML; }
  appendChild(child) { this.children.push(child); return child; }
  append(...children) { this.children.push(...children); }
  addEventListener() {}
  focus() {}
}
const document = {
  getElementById(id) {
    if (!elements.has(id)) elements.set(id, new FakeElement(id));
    return elements.get(id);
  },
  createElement(tag) { return new FakeElement(tag); },
  querySelectorAll() { return []; }
};
document.getElementById("participant-name").value = "Uji Integrasi";
document.getElementById("drill-size-select").value = "ALL_SUB";
const window = { scrollTo() {} };
const sandbox = { window, document, console, Math, setInterval: () => 1, clearInterval: () => {}, alert() {} };
vm.createContext(sandbox);
// Load the exact browser bank files referenced by the production index.html.
vm.runInContext(fs.readFileSync(path.join(root, "questions.js"), "utf8"), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, "twk_bank_stage_5_10.js"), "utf8"), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, "tiu_ratio_stage_5_13.js"), "utf8"), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, "tiu_numerik_stage_5_14.js"), "utf8"), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, "tiu_verbal_figural_stage_5_15.js"), "utf8"), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, "tkp_stage_5_16.js"), "utf8"), sandbox);
vm.runInContext(fs.readFileSync(path.join(root, "tiu_domain_map.js"), "utf8"), sandbox);
const html = fs.readFileSync(productionIndexPath, "utf8");
const localScriptRefs = [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/gi)]
  .map(match => match[1])
  .filter(src => !/^https?:\/\//i.test(src));
const requiredProductionScripts = [
  "questions.js",
  "twk_bank_stage_5_10.js",
  "tiu_ratio_stage_5_13.js",
  "tiu_numerik_stage_5_14.js",
  "tiu_verbal_figural_stage_5_15.js",
  "tkp_stage_5_16.js",
  "tiu_domain_map.js"
];
const missingProductionScripts = requiredProductionScripts.filter(src => !localScriptRefs.includes(src));
if (missingProductionScripts.length) {
  throw new Error(`Production index.html does not reference required bank scripts: ${missingProductionScripts.join(", ")}`);
}
const inline = [...html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).filter(s => s.trim());
if (inline.length !== 1) throw new Error(`Expected one inline app script, got ${inline.length}`);
vm.runInContext(inline[0], sandbox, { timeout: 5000 });
const coreAudit = vm.runInContext(`({
  tiu01Topic: CORE_QUESTIONS.find(q=>q.id==="TIU-01").topic,
  tiu02Key: CORE_QUESTIONS.find(q=>q.id==="TIU-02").correct,
  tiu10Topic: CORE_QUESTIONS.find(q=>q.id==="TIU-10").topic,
  tiu10HasVisualDescription: !!CORE_QUESTIONS.find(q=>q.id==="TIU-10").visualDescription,
  tiu11HasVisualDescription: !!CORE_QUESTIONS.find(q=>q.id==="TIU-11").visualDescription
})`, sandbox);
if (coreAudit.tiu01Topic !== "Verbal: Penalaran Induktif" || coreAudit.tiu02Key !== "B" ||
    coreAudit.tiu10Topic !== "Figural: Penalaran Matriks" ||
    !coreAudit.tiu10HasVisualDescription || !coreAudit.tiu11HasVisualDescription) {
  throw new Error(`Core TIU audit failed: ${JSON.stringify(coreAudit)}`);
}
const init = {
  total: vm.runInContext("ALL_QUESTIONS.length", sandbox),
  twk: vm.runInContext('ALL_QUESTIONS.filter(q => q.subtest === "TWK").length', sandbox),
  tiu: vm.runInContext('ALL_QUESTIONS.filter(q => q.subtest === "TIU").length', sandbox),
  tkp: vm.runInContext('ALL_QUESTIONS.filter(q => q.subtest === "TKP").length', sandbox),
  publishedTwk: vm.runInContext("PUBLISHED_TWK_5_10.length", sandbox),
  publishedTkpStage516: vm.runInContext("PUBLISHED_TKP_5_16.length", sandbox)
};
if (init.total !== 351 || init.twk !== 41 || init.tiu !== 265 || init.tkp !== 45) {
  throw new Error(`Production bank composition mismatch: ${JSON.stringify(init)}`);
}
if (init.publishedTwk !== 31 || init.publishedTkpStage516 !== 36) {
  throw new Error(`Published bank stage counts mismatch: ${JSON.stringify(init)}`);
}
const sourceCounts = vm.runInContext(`({
  core: CORE_QUESTIONS.length,
  legacy: window.EXTRA_QUESTIONS.length,
  twk510: PUBLISHED_TWK_5_10.length,
  tiu513: PUBLISHED_TIU_RATIO_5_13.length,
  tiu514: PUBLISHED_TIU_5_14.length,
  tiu515: PUBLISHED_TIU_5_15.length,
  tkp516: PUBLISHED_TKP_5_16.length
})`, sandbox);
const expectedSourceCounts = {core: 30, legacy: 215, twk510: 31, tiu513: 15, tiu514: 9, tiu515: 15, tkp516: 36};
if (JSON.stringify(sourceCounts) !== JSON.stringify(expectedSourceCounts)) {
  throw new Error(`Production source-bank counts mismatch: ${JSON.stringify(sourceCounts)}`);
}
const allIdsUnique = vm.runInContext('new Set(ALL_QUESTIONS.map(q=>q.id)).size === ALL_QUESTIONS.length', sandbox);
if (!allIdsUnique) throw new Error("Duplicate question IDs found in integrated bank");
const bankSchemaAudit = vm.runInContext(`(() => {
  const invalid = [];
  for (const q of ALL_QUESTIONS) {
    const opts = Array.isArray(q.options) ? q.options : [];
    const keys = opts.map(o => o.key);
    if (!q.id || !q.subtest || !q.topic || !q.text || !q.explanation) invalid.push({id:q.id, issue:"missing_required_field"});
    if (![4,5].includes(opts.length) || new Set(keys).size !== keys.length || keys.some(k=>!"ABCDE".includes(k))) invalid.push({id:q.id, issue:"invalid_options"});
    if (["TWK","TIU"].includes(q.subtest) && !keys.includes(q.correct)) invalid.push({id:q.id, issue:"answer_key_not_in_options"});
    if (q.subtest === "TKP" && opts.map(o=>o.score).sort().join(",") !== "1,2,3,4,5") invalid.push({id:q.id, issue:"invalid_tkp_score_set"});
  }
  return {total:ALL_QUESTIONS.length, invalid};
})()`, sandbox);
if (bankSchemaAudit.invalid.length) throw new Error(`Production bank schema audit failed: ${JSON.stringify(bankSchemaAudit.invalid.slice(0,20))}`);
vm.runInContext("startExam('TWK')", sandbox, { timeout: 5000 });
const drillCount = vm.runInContext("examState.questions.length", sandbox);
if (drillCount !== 41) throw new Error(`TWK all-subtest drill expected 41, got ${drillCount}`);
const historicalIndex = vm.runInContext('examState.questions.findIndex(q => q.id === "TWK-LASO-003")', sandbox);
if (historicalIndex < 0) throw new Error("Historical item TWK-LASO-003 missing");
vm.runInContext(`examState.currentIndex = ${historicalIndex}; renderQuestion();`, sandbox);
const note = document.getElementById("q-context-note");
if (note.classList.contains("hidden")) throw new Error("Historical context note was not shown");
if (!note.textContent.includes("Konteks historis")) throw new Error("Historical note text missing");
vm.runInContext(`
  examState.questions.forEach(q => { examState.answers[q.id] = q.correct; });
  examState.timeRemaining = Math.max(0, examState.totalDuration - 60);
  finishExam();
`, sandbox, { timeout: 5000 });
const score = document.getElementById("total-score-val").textContent;
const maxScore = document.getElementById("total-max-val").textContent;
const reviewEl = document.getElementById("review-container");
const reviewCount = reviewEl.children.length;
if (String(score) !== "205" || String(maxScore) !== "/205") throw new Error(`Expected perfect score 205/205, got ${score}${maxScore}`);
if (reviewCount !== 41) throw new Error(`Expected 41 review cards, got ${reviewCount}`);
const reviewHtml = document.getElementById("review-container").children.map(el => el.innerHTML).join("\n");
if (!reviewHtml.includes("Konteks historis:")) throw new Error("Historical note missing from result review");
if (!reviewHtml.includes("LASO TWK.pdf")) throw new Error("Source provenance missing from result review");
// Verify the new TIU ratio bank loads and can be practiced independently.
const ratioCount = vm.runInContext("PUBLISHED_TIU_RATIO_5_13.length", sandbox);
const allTiuCount = vm.runInContext('ALL_QUESTIONS.filter(q => q.subtest === "TIU").length', sandbox);
if (ratioCount !== 15) throw new Error(`Expected 15 new TIU ratio items, got ${ratioCount}`);
if (allTiuCount !== 265) throw new Error(`Expected 265 TIU items in production bank, got ${allTiuCount}`);
const stage514Count = vm.runInContext("PUBLISHED_TIU_5_14.length", sandbox);
const stage515Count = vm.runInContext("PUBLISHED_TIU_5_15.length", sandbox);
if (stage514Count !== 9) throw new Error(`Expected 9 Stage 5.14 TIU items, got ${stage514Count}`);
if (stage515Count !== 15) throw new Error(`Expected 15 Stage 5.15 TIU items, got ${stage515Count}`);
const domainAudit = vm.runInContext("TIU_DOMAIN_AUDIT", sandbox);
const domainCounts = vm.runInContext(`({
  verbal: ALL_QUESTIONS.filter(q=>q.subtest==="TIU" && q.tiuDomain==="verbal").length,
  numeric: ALL_QUESTIONS.filter(q=>q.subtest==="TIU" && q.tiuDomain==="numeric").length,
  figural: ALL_QUESTIONS.filter(q=>q.subtest==="TIU" && q.tiuDomain==="figural").length
})`, sandbox);
const unclassifiedTiu = allTiuCount - domainCounts.verbal - domainCounts.numeric - domainCounts.figural;
if (domainAudit.total !== 265 || domainAudit.mapped !== 265 ||
    domainAudit.missing.length || domainAudit.invalid.length || domainAudit.orphaned.length) {
  throw new Error(`TIU domain-map coverage failed: ${JSON.stringify(domainAudit)}`);
}
if (domainCounts.verbal !== 98 || domainCounts.numeric !== 157 || domainCounts.figural !== 10 || unclassifiedTiu !== 0) {
  throw new Error(`Unexpected mapped TIU distribution ${JSON.stringify({...domainCounts, unclassified: unclassifiedTiu})}`);
}
if (domainAudit.reviewRequired.length !== 20) {
  throw new Error(`Expected 20 TIU classifications flagged for editorial review, got ${domainAudit.reviewRequired.length}`);
}

vm.runInContext("startExam('TIU')", sandbox, { timeout: 5000 });
const tiuDrillCount = vm.runInContext("examState.questions.length", sandbox);
if (tiuDrillCount !== 265) throw new Error(`TIU all-subtest drill expected 265, got ${tiuDrillCount}`);

const hotsIndex = vm.runInContext('examState.questions.findIndex(q => q.id === "TIU-PB-013")', sandbox);
if (hotsIndex < 0) throw new Error("HOTS item TIU-PB-013 missing from TIU drill");
vm.runInContext(`examState.currentIndex = ${hotsIndex}; renderQuestion();`, sandbox);
if (document.getElementById("q-hots-badge").classList.contains("hidden")) {
  throw new Error("HOTS badge was not displayed for a HOTS item");
}
if (document.getElementById("q-difficulty-badge").textContent !== "Sulit") {
  throw new Error("Difficulty badge was not displayed correctly");
}
vm.runInContext(`
  examState.questions.forEach(q => { examState.answers[q.id] = q.correct; });
  examState.timeRemaining = Math.max(0, examState.totalDuration - 60);
  finishExam();
`, sandbox, { timeout: 5000 });
const tiuScore = document.getElementById("total-score-val").textContent;
const tiuMaxScore = document.getElementById("total-max-val").textContent;
if (String(tiuScore) !== "1325" || String(tiuMaxScore) !== "/1325") {
  throw new Error(`Expected TIU perfect score 1325/1325, got ${tiuScore}${tiuMaxScore}`);
}

// The production-style 35-question TIU set must follow the internal 10/15/10 balance.
document.getElementById("drill-size-select").value = "35";
vm.runInContext("startExam('TIU')", sandbox, { timeout: 5000 });
const balancedCount = vm.runInContext("examState.questions.length", sandbox);
const balancedDomains = vm.runInContext(`({
 verbal: examState.questions.filter(q=>q.tiuDomain==="verbal").length,
 numeric: examState.questions.filter(q=>q.tiuDomain==="numeric").length,
 figural: examState.questions.filter(q=>q.tiuDomain==="figural").length
})`, sandbox);
if (balancedCount !== 35 || balancedDomains.verbal !== 10 || balancedDomains.numeric !== 15 || balancedDomains.figural !== 10) {
  throw new Error(`Balanced TIU selection failed: ${JSON.stringify({balancedCount, balancedDomains})}`);
}
const figuralIndex = vm.runInContext('examState.questions.findIndex(q => q.id === "TIU-F-07")', sandbox);
if (figuralIndex < 0) throw new Error("Figural matrix item not included in balanced TIU set");
vm.runInContext(`examState.currentIndex = ${figuralIndex}; renderQuestion();`, sandbox);
if (!document.getElementById("q-visual").innerHTML.includes("<svg")) throw new Error("Figural SVG did not render into question view");

// Check that the full CAT mode uses the same balanced 35-question TIU sample.
vm.runInContext("startExam('ALL')", sandbox, { timeout: 5000 });
const fullTiu = vm.runInContext('examState.questions.filter(q=>q.subtest==="TIU")', sandbox);
const fullTiuDomains = {
  verbal: fullTiu.filter(q=>q.tiuDomain==="verbal").length,
  numeric: fullTiu.filter(q=>q.tiuDomain==="numeric").length,
  figural: fullTiu.filter(q=>q.tiuDomain==="figural").length
};
if (fullTiu.length !== 35 || fullTiuDomains.verbal !== 10 || fullTiuDomains.numeric !== 15 || fullTiuDomains.figural !== 10) {
  throw new Error(`Full CAT TIU balance failed: ${JSON.stringify(fullTiuDomains)}`);
}

// Test all 45 TKP items, their official six-competency distribution, and weighted scoring.
document.getElementById("drill-size-select").value = "ALL_SUB";
vm.runInContext("startExam('TKP')", sandbox, { timeout: 5000 });
const tkpCount = vm.runInContext("examState.questions.length", sandbox);
if (tkpCount !== 45) throw new Error(`Expected 45 TKP items, got ${tkpCount}`);
const tkpAllRationales = vm.runInContext('examState.questions.every(q=>q.options.every(o=>typeof o.rationale==="string" && o.rationale.length>10))', sandbox);
if (!tkpAllRationales) throw new Error("At least one TKP option has no score rationale");
const tkpAllScoreSetsValid = vm.runInContext('examState.questions.every(q=>q.options.map(o=>o.score).sort().join(",")==="1,2,3,4,5")', sandbox);
if (!tkpAllScoreSetsValid) throw new Error("A TKP question does not contain the complete 1–5 score range");
const tkpTopics = vm.runInContext(`Object.fromEntries([...new Set(examState.questions.map(q=>q.topic))].map(t=>[t,examState.questions.filter(q=>q.topic===t).length]))`, sandbox);
const expectedTkpTopics = {
  "Pelayanan Publik": 8,
  "Jejaring Kerja": 7,
  "Sosial Budaya": 8,
  "Adaptasi terhadap Perkembangan Teknologi Informasi dan Komunikasi": 7,
  "Profesionalisme": 8,
  "Anti Radikalisme": 7
};
if (JSON.stringify(Object.entries(tkpTopics).sort()) !== JSON.stringify(Object.entries(expectedTkpTopics).sort())) {
  throw new Error(`TKP official competency distribution mismatch: ${JSON.stringify(tkpTopics)}`);
}
vm.runInContext(`examState.questions.forEach(q=>{examState.answers[q.id]=q.options.find(o=>o.score===5).key;}); examState.timeRemaining=Math.max(0,examState.totalDuration-60); finishExam();`, sandbox, { timeout: 5000 });
const tkpScore=document.getElementById("total-score-val").textContent;
const tkpMax=document.getElementById("total-max-val").textContent;
if(String(tkpScore)!=="225" || String(tkpMax)!=="/225") throw new Error(`Expected TKP 225/225, got ${tkpScore}${tkpMax}`);
const tkpReview=document.getElementById("review-container").children.map(el=>el.innerHTML).join("\n");
if(!tkpReview.includes("Alasan skor:")) throw new Error("TKP option score rationales not rendered in review");

// Verify the complete SKD package: 30 TWK + 35 TIU + 45 TKP = 110 items.
vm.runInContext("startExam('ALL')", sandbox, { timeout: 5000 });
const fullCounts = vm.runInContext(`({
  total: examState.questions.length,
  twk: examState.questions.filter(q=>q.subtest==="TWK").length,
  tiu: examState.questions.filter(q=>q.subtest==="TIU").length,
  tkp: examState.questions.filter(q=>q.subtest==="TKP").length,
  duration: examState.totalDuration
})`, sandbox);
if (fullCounts.total !== 110 || fullCounts.twk !== 30 || fullCounts.tiu !== 35 || fullCounts.tkp !== 45) {
  throw new Error(`Full SKD composition failed: ${JSON.stringify(fullCounts)}`);
}
vm.runInContext(`examState.questions.forEach(q=>{examState.answers[q.id]=q.subtest==="TKP" ? q.options.find(o=>o.score===5).key : q.correct;}); examState.timeRemaining=Math.max(0,examState.totalDuration-60); finishExam();`, sandbox, { timeout: 5000 });
const fullScore=document.getElementById("total-score-val").textContent;
const fullMax=document.getElementById("total-max-val").textContent;
if(String(fullScore)!=="550" || String(fullMax)!=="/550") throw new Error(`Expected full SKD 550/550, got ${fullScore}${fullMax}`);

console.log(JSON.stringify({
  ...init,
  all_question_ids_unique: allIdsUnique,
  production_bank_schema_audit: bankSchemaAudit,
  legacy_core_audit: coreAudit,
  published_tiu_ratio_items: ratioCount,
  published_tiu_stage_5_14_items: stage514Count,
  published_tiu_stage_5_15_items: stage515Count,
  tiu_domain_counts: domainCounts,
  tiu_domain_map_audit: domainAudit,
  balanced_cat_tiu_count: balancedCount,
  balanced_cat_tiu_distribution: balancedDomains,
  full_cat_mode_tiu_balance: fullTiuDomains,
  tkp_drill_count: tkpCount,
  tkp_category_counts: tkpTopics,
  all_45_tkp_options_have_rationales: tkpAllRationales,
  all_45_tkp_score_sets_valid: tkpAllScoreSetsValid,
  tkp_perfect_score: `${tkpScore}${tkpMax}`,
  full_skd_composition: fullCounts,
  full_skd_perfect_score: `${fullScore}${fullMax}`,
  figural_visual_render_test: "PASS",
  total_tiu_items_with_base_bank: allTiuCount,
  production_source_bank_counts: sourceCounts,
  production_index_bank_script_refs: localScriptRefs,
  unclassified_tiu_items: unclassifiedTiu,
  twk_drill_count: drillCount,
  tiu_drill_count: tiuDrillCount,
  historical_note_visible_during_exam: true,
  perfect_score_test: `${String(score)}${String(maxScore)}`,
  review_cards: reviewCount,
  historical_note_in_review: true,
  source_provenance_in_review: true,
  hots_and_difficulty_badges: "PASS",
  tiu_all_bank_perfect_score_test: `${String(tiuScore)}${String(tiuMaxScore)}`,
  functional_engine_test: "PASS (Node.js DOM shim; not a real-browser E2E test)"
}, null, 2));
