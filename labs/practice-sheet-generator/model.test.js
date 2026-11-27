import test from 'node:test';
import assert from 'node:assert/strict';
import {worksheet,topics,quantity,latexSheet} from './model.js';
test('every topic and quantity: independently verified algebra, unique prompts, ordered reproducibility',()=>{
 for(const topic of Object.keys(topics)) for(const count of quantity) for(const seed of [1,2,7,42,503,999999]){
  const cfg={topic,count,seed}, items=worksheet(cfg);
  assert.deepEqual(worksheet(cfg),items);
  assert.equal(items.length,count);
  assert.equal(new Set(items.map(q=>q.stem+q.expression)).size,count);
  for(const q of items){
   if(topic==='linear'){const [,a,b,d]=/^(\d+)x\+(\d+)=(\d+)$/.exec(q.expression).map(Number);assert.equal(a*+q.answer+b,d);}
   if(topic==='ratios'){const [,p,n]=/^Find (\d+)% of (\d+)\.$/.exec(q.stem).map(Number);assert.equal(+q.answer*100,p*n);}
   if(topic==='geometry'){const [,x,y,u,v]=/^[(](\d+),(\d+)[)],\\quad [(](\d+),(\d+)[)]$/.exec(q.expression).map(Number);const [a,b=1]=q.answer.split('/').map(Number);assert.equal(a*(u-x),b*(v-y));for(let i=2;i<=b;i++)assert.ok(a%i||b%i);}
  }
  assert.doesNotMatch(latexSheet(cfg),/Answer key/);
  assert.match(latexSheet(cfg,true),/Answer key/);
 }
});
test('invalid options fail, no partial worksheet',()=>{
 for(const cfg of [{topic:'constructor',count:4,seed:1},{topic:'linear',count:3,seed:1},{topic:'linear',count:4,seed:0},{topic:'linear',count:4,seed:1000000},{topic:'linear',count:4,seed:1.1},{topic:'linear',count:4,seed:NaN}]) assert.throws(()=>worksheet(cfg),RangeError);
});
