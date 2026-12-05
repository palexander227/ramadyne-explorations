import assert from 'node:assert/strict';import{ids,check,pattern,matches,presets,term}from'./logic.mjs';
for(let mask=0;mask<256;mask++){let v=ids.map(i=>mask>>i&1);for(let set=1;set<256;set++){let s=ids.filter(i=>set>>i&1),p=pattern(s);assert.equal(!check(s,v),ids.every(i=>matches(p,i)===s.includes(i))&&s.every(i=>v[i]===1))}}
assert.equal(term(pattern([4,6])),'A ∧ ¬C');assert.equal(term(pattern([2,6])),'B ∧ ¬C');assert.deepEqual(ids.filter(i=>presets.panel[i]),[2,4,6]);console.log('Passed all 65,280 truth-table/selection combinations and lamp regression checks.');
