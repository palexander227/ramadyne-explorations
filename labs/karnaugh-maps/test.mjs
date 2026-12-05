import assert from 'node:assert/strict';import{ids,check,pattern,matches,presets,term}from'./logic.mjs';
for(let mask=0;mask<256;mask++){let v=ids.map(i=>mask>>i&1);for(let set=1;set<256;set++){let s=ids.filter(i=>set>>i&1),p=pattern(s);assert.equal(!check(s,v),ids.every(i=>matches(p,i)===s.includes(i))&&s.every(i=>v[i]===1))}}
assert.equal(term(pattern([4,6])),'A ∧ ¬C');assert.equal(term(pattern([2,6])),'B ∧ ¬C');assert.deepEqual(ids.filter(i=>presets.panel[i]),[2,4,6]);console.log('Passed all 65,280 truth-table/selection combinations and lamp regression checks.');

import {stepInfo} from './gray.mjs';
const must=(ok,msg)=>{if(!ok)throw new Error(msg)};
must([0,1,2,3].map(i=>stepInfo('gray',i).answer).join(',')==='B,A,B,A','Gray changes one bit, including wrap');
must(stepInfo('binary',1).answer==='both'&&stepInfo('gray',3).to===0,'Counting contrast and wrap');
console.log('Two-bit Gray order and counting contrast passed.');
must(presets.panel.join('')==='00101010','Room defaults: either switch plus released lock');
must(presets.panel[6]===1&&presets.panel[7]===0,'Safety lock overrides both switches');
