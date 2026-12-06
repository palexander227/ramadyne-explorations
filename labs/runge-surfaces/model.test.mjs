import test from 'node:test';
import assert from 'node:assert/strict';
import {atlas,disk,ring,inside,diskError,diskMax,ringError,ringMax,ringFloor,mesh} from './model.mjs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9*Math.max(1,Math.abs(a),Math.abs(b)),a+' != '+b);
test('zeros, simple and third-order poles, removable extension',()=>{
 assert.equal(atlas.quotient.eval(1,0),0);
 assert.equal(atlas.quotient.eval(0,1),Infinity);
 assert.equal(atlas.cubic.eval(.5,0),8);
 assert.equal(atlas.sinc.eval(0,0),1);
 near(atlas.sinc.eval(0,1),Math.sinh(1));
});
test('disk error is the exact geometric-series remainder',()=>{
 const x=.43,n=8;
 near(1/(1-x)-Array.from({length:n+1},(_,j)=>x**j).reduce((s,x)=>s+x,0),diskError(x,0,n));
 near(diskMax(n),4*.75**9);
 assert.ok(diskMax(n+1)<diskMax(n));
});
test('relocated pole expansion has exact error and a decreasing maximum',()=>{
 const x=.82,b=.25,n=6;
 const q=Array.from({length:n+1},(_,j)=>(-b)**j/(x-b)**(j+1)).reduce((s,x)=>s+x,0);
 near(Math.abs(1/x-q),ringError(x,0,n,b));
 near(ringMax(n,b),(b/(.65-b))**(n+1)/.65);
 assert.equal(ringMax(n,0),0);
 assert.ok(ringMax(n+1,b)<ringMax(n,b));
 near(ringFloor(),1/.65);
});
test('maxima bound dense polar samples on each compact set',()=>{
 for(let j=0;j<=40;j++)for(let t=0;t<120;t++){
  const a=t*Math.PI/60,d=disk.outer*j/40,r=ring.inner+(ring.outer-ring.inner)*j/40;
  assert.ok(diskError(d*Math.cos(a),d*Math.sin(a),9)<=diskMax(9)*(1+1e-12));
  assert.ok(ringError(r*Math.cos(a),r*Math.sin(a),6,.3)<=ringMax(6,.3)*(1+1e-12));
 }
});
test('mesh masks pole grid cells, respects the compact set, and separates actual and clipped height',()=>{
 const m=mesh(atlas.reciprocal,1,101,5,false,null);
 assert.equal(m.zh[50][50],null);
 assert.equal(m.zh[50][53],5);
 assert.ok(m.raw[50][53]>5);
 const k=mesh(atlas.reciprocal,1.3,101,5,true,ring);
 assert.equal(k.raw[50][50],null);
 assert.ok(k.raw[50][80]>0);
 assert.equal(inside(0,0,ring),false);
});

