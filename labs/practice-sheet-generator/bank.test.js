import test from 'node:test';
import assert from 'node:assert/strict';
import {bank,taxonomy,assemble,expected,resolveTextList} from './bank.js';
test('160 bounded independent records: complete branch keys and taxonomy',()=>{
 assert.equal(bank.length,160);assert.equal(new Set(bank.map(q=>q.id)).size,160);
 assert.equal(Object.values(taxonomy).flat().length,20);
 assert.equal(new Set(bank.map(q=>q.stem)).size,160);
 for(const q of bank){
  const n=Number(q.variants.grid_in.answer);
  assert.ok(Number.isInteger(n));
  for(const [b,l] of [['SAT','ABCD'],['ACT_odd','ABCDE'],['ACT_even','FGHJK']]){
   const v=q.variants[b]; assert.equal(v.labels,l);
   assert.equal(v.choices.length,l.length);assert.equal(new Set(v.choices).size,l.length);assert.equal(v.choices[l.indexOf(v.answer)],n);
  }
 }
});
test('original counts, per-position format, resets, grid-in and key order',()=>{
 for(const mode of ['SAT','ACT']) for(const kind of ['practice','full']){
  const n=expected(mode,kind),ids=bank.slice(0,n).reverse().map(q=>q.id),rows=assemble(ids,mode,kind);
  assert.deepEqual(rows.map(q=>q.id),ids);
  if(mode==='ACT') assert.ok(rows.every((r,i)=>r.number===i+1&&r.labels===(i%2?'FGHJK':'ABCDE')));
  if(mode==='SAT'&&kind==='full'){
   assert.equal(rows[20].number,1);
   assert.equal(rows.filter(q=>!q.choices).length,13);
   assert.deepEqual(rows.flatMap((r,i)=>r.choices?[]:[i]),[15,16,17,18,19,50,51,52,53,54,55,56,57]);
  }
 }
 assert.equal(assemble(Array(10).fill('TM-01-01'),'SAT','practice').length,10);
});

test('legacy list parses CRLF, BOM, rejects traversals, and flags repeated and absent names in file order',()=>{
 assert.deepEqual(resolveTextList('\uFEFFTM-17-03.tex\r\nTM-17-02\r\n\r\nTM-17-03.tex\r\narchived_example_not_in_public_bank.tex\r\n../TM-01-01.tex').map(q=>[q.line,q.status]),[[1,'Resolved'],[2,'Resolved'],[4,'Duplicate'],[5,'Not in public bank'],[6,'Invalid filename']]);
});
