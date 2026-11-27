import assert from 'node:assert/strict';
import {test} from 'node:test';
import {model,expression,fifthFeedback,parse,sum} from '../src/math.mjs';
test('complete 15 by 16 enumeration matches an independent subset recursion',()=>{
 for(let m=1;m<=15;m++){
  let walk=(a)=>a.length?a.slice(1).reduce((r,v)=>[...r,...r.map(x=>x+v)],[0,a[0]]):[0];
  let d=model(m),independent=walk([1,2,4,m]);
  for(let i=0;i<23;i++)assert.equal(d.bySum[i].length,independent.filter(x=>x===i).length);
  assert.equal(d.missing.length===0,m===8);
 }
});
test('boundary, duplicate physical cards, and empty subset',()=>{
 assert.deepEqual(model(7).repeated,[7]);assert.deepEqual(model(7).missing,[15]);
 assert.deepEqual(model(9).missing,[8]);assert.deepEqual(model(9).extra,[16]);
 assert.deepEqual(model(8).bySum[0],[0]);assert.deepEqual(model(8).bySum[5],[5]);assert.equal(sum(13,model(8).values),13);
 assert.deepEqual(model(1).bySum[1],[1,8]);assert.notEqual(expression(1,model(1).values),expression(8,model(1).values));
});
test('strict positive integers and all fifth-card cases',()=>{
 for(const x of ['',' ',0,'-2','15.5','1e1','0x9','16','x'])assert.equal(parse(x,15),null);
 assert.equal(parse(' 08 ',15),8);
 for(let n=1;n<=31;n++)assert.match(fifthFeedback(n),n===16?/Yes/:n<16?/twice/:/16 is missing/);
});
