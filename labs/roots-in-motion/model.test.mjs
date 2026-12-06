import test from 'node:test';
import assert from 'node:assert/strict';
import {presets,degree,roots,coefficients,realValue} from './model.mjs';
test('default cubic matches factored and expanded forms',()=>{
 const {a,groups}=presets['One real, two complex'];
 assert.deepEqual(coefficients(a,groups),[2,0,-1,1]);
 assert.equal(realValue(-1,a,groups),0);
});
test('quadratic collision preserves real coefficients and degree',()=>{
 for(const s of [-4,0,4]){
  const g=[{k:'p',u:1,s}];
  assert.deepEqual(coefficients(1,g).map(v=>v||0),[1+s,-2,1]);
  assert.equal(degree(g),2);
  assert.deepEqual(roots(g).map(r=>[r.re||0,r.im||0]),s<0?[[3,0],[-1,0]]:s===0?[[1,0],[1,0]]:[[1,2],[1,-2]]);
 }
});
test('degree six expands and Horner agrees with the factored evaluator',()=>{
 const {a,groups}=presets['Degree six'], c=coefficients(a,groups);
 assert.equal(degree(groups),6);assert.equal(c[6],a);
 for(let x=-5;x<=5;x+=.125)assert.ok(Math.abs(c.reduceRight((q,v)=>q*x+v,0)-realValue(x,a,groups))<1e-8);
});
test('constants and multiplicity',()=>{
 assert.deepEqual(coefficients(-2,[]),[-2]);assert.equal(realValue(27,-2,[]),-2);
 const simple=[{k:'r',u:1}], double=[{k:'p',u:1,s:0}], triple=[...simple,...double];
 for(const [g,changes] of [[simple,true],[double,false],[triple,true]])
  assert.equal(realValue(.9,1,g)*realValue(1.1,1,g)<0,changes);
});


test('unpaired complex roots hide the real graph, and multiplicity matters',async()=>{
 const {unmatched,complexCoefficients,alongReal}=await import('./model.mjs');
 const r={k:'c',u:1,v:2};const s={...r,v:-2};
 assert.equal(unmatched([r,r,s]).length,1);
 assert.equal(unmatched([r,s]).length,0);
 assert.equal(unmatched([{k:'p',u:1,s:2},r]).length,1);
 assert.deepEqual(complexCoefficients(1,[r]),[[-1,-2],[1,0]]);
 assert.deepEqual(complexCoefficients(1,[r,s]),[[5,0],[-2,0],[1,0]]);
 assert.equal(Math.hypot(...alongReal(1,1,[r])),2);
 assert.equal(Math.hypot(...alongReal(1,1,[r,s])),4);
});
