#!/usr/bin/env node
"use strict";
const fs=require("fs"),vm=require("vm"),path=require("path");
const root=__dirname;
const rows=fs.readFileSync(path.join(root,"bank_soal_tkp_5_16.jsonl"),"utf8").split(/\r?\n/).filter(Boolean).map(JSON.parse);
const sandbox={window:{}};
vm.runInNewContext(fs.readFileSync(path.join(root,"tkp_stage_5_16.js"),"utf8"),sandbox);
const bank=sandbox.window.TKP_STAGE_5_16_QUESTIONS||[];
const errors=[]; const check=(x,m)=>{if(!x)errors.push(m)};
const categories=["Pelayanan Publik","Jejaring Kerja","Sosial Budaya","Adaptasi terhadap Perkembangan Teknologi Informasi dan Komunikasi","Profesionalisme","Anti Radikalisme"];
check(rows.length===36,`Expected 36 new items, got ${rows.length}`);
check(bank.length===36,`Expected 36 JS items, got ${bank.length}`);
check(new Set(rows.map(q=>q.id)).size===rows.length,"Duplicate new IDs");
check(rows.every(q=>q.subtest==="TKP"),"Non-TKP item found");
check(rows.every(q=>categories.includes(q.topic)),"Topic outside official six competencies");
check(rows.every(q=>q.options.map(o=>o.key).join("")==="ABCDE"),"Options not A-E");
check(rows.every(q=>q.options.map(o=>o.score).sort().join(",")==="1,2,3,4,5"),"Each item must have exactly one score 1–5");
check(rows.every(q=>q.options.every(o=>o.rationale&&o.rationale.length>10)),"Missing option score rationale");
check(rows.every(q=>q.options.filter(o=>o.score===5).length===1),"Not exactly one score-5 option");
check(rows.every(q=>q.text&&q.explanation),"Missing stem or explanation");
check(rows.filter(q=>q.isHOTS).length>=10,"Expected at least 10 HOTS items");
for(const q of rows){
 const match=bank.find(x=>x.id===q.id);
 check(!!match,`Missing JS item ${q.id}`);
 if(match){
  check(match.topic===q.topic,`Topic parity ${q.id}`);
  check(match.options.map(o=>o.score+":"+o.rationale).join("|")===q.options.map(o=>o.score+":"+o.rationale).join("|"),`Rationale parity ${q.id}`);
 }
}
const categoryCounts=Object.fromEntries(categories.map(c=>[c,rows.filter(q=>q.topic===c).length]));
const result={new_items:rows.length,category_counts:categoryCounts,hots:rows.filter(q=>q.isHOTS).length,
 score_distribution:"Each item has one option each at 1, 2, 3, 4, 5",option_rationales:rows.every(q=>q.options.every(o=>o.rationale)),
 jsonl_js_parity:errors.length===0,failures:errors};
console.log(JSON.stringify(result,null,2)); if(errors.length)process.exit(1);
