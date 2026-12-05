import assert from 'node:assert/strict';
import {test} from 'node:test';
import {cubeCoordinates,projectEdges} from '../src/cube.mjs';
import {card,deck,flip,owners} from '../src/model.mjs';
test('all 384 one-bit moves lie along one edge in exactly one cube',()=>{
 for(let n=0;n<64;n++){const a=cubeCoordinates(n);const p=projectEdges(n,card(n).map(to=>({to,eligible:true}))); assert.deepEqual(p.map(x=>x.length),[3,3]);for(let i=0;i<2;i++)assert.deepEqual(new Set(p[i].map(m=>m.to)),new Set([1,2,4].map(b=>a[i]^b)));}
});
test('53 box 5 changes second cube 3 to 1, and 51 reverses uniquely on the deck',()=>{
 assert.deepEqual(cubeCoordinates(0o53),[5,3]);assert.deepEqual(projectEdges(0o53,[{to:flip(0o53,4),eligible:true}]),[[],[{to:1,eligible:true}]]);
 const hits=owners(0o51,deck);assert.deepEqual(hits,[{center:0o53,box:4}]);
 const p=projectEdges(0o51,card(0o51).map(to=>({to,eligible:hits.some(h=>h.center===to)})));
 assert.deepEqual(p.map(x=>x.filter(y=>y.eligible).map(y=>y.to)),[[],[3]]);
});
