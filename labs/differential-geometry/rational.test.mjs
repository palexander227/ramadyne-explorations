import test from "node:test";
import assert from "node:assert/strict";
import {rational,visibleRuns} from "./rational.mjs";
const near=(a,b,t=1e-8)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`);
const poly=(c,x)=>c.reduceRight((u,v)=>u*x+v,0);
test("all six numerator/denominator degree pairs match direct values and finite differences",()=>{
 const D=[[2,1],[0.6,-0.1,1]];
 for(const P of [[2,3],[-1,2,1],[0,0,0,1]])for(const Q of D){
  const r=rational(P,Q),h=1e-5;
  for(const x of [-3,-1,.2,.7,2]){
   near(r.raw(0,x),poly(P,x)/poly(Q,x));
   for(let n=-1;n<=2;n++)near((r.raw(n,x+h)-r.raw(n,x-h))/(2*h),r.raw(n-1,x),2e-6);
  }
 }
});
test("poles, removable holes, repeated poles and no-real-root cases",()=>{
 const a=rational([0,0,0,1],[-1,0,1]);
 assert.deepEqual(a.roots,[{x:-1,order:1},{x:1,order:1}]);
 const b=rational([-1,0,1],[-1,1]);
 assert.deepEqual(b.roots,[{x:1,order:0}]);
 assert.ok(Number.isNaN(b.reconstruct(0)[0](1)));near(b.raw(0,1),2);
 assert.deepEqual(rational([0,1],[1,-2,1]).roots,[{x:1,order:2}]);
 assert.deepEqual(rational([-1,1],[1,-2,1]).roots,[{x:1,order:1}]);
 assert.deepEqual(rational([1,-2,1],[1,-2,1]).roots,[{x:1,order:0}]);
 assert.deepEqual(rational([1,0,1],[2,0,1]).roots,[]);
 assert.deepEqual(rational([0,1],[0,0,1]).roots,[{x:0,order:1}]);
 assert.equal(rational([0,1],[0,0,0]),null);
 const runs=visibleRuns(a.roots);
 assert.equal(runs.length,3);assert.ok(runs[0][1]<-1&&runs[1][0]>-1&&runs[1][1]<1&&runs[2][0]>1);
});
test("reconstruction preserves separate starting values and never bridges exclusions",()=>{
 for(const [p,q] of [[[0,1],[1,-2,1]],[[0,0,0,1],[-1,0,1]],[[-1,0,1],[-1,1]],[[0,1],[0,1]],[[1,0,1],[2,0,1]]]){
  const r=rational(p,q),given=r.reconstruct(0);
  const init=Object.fromEntries(r.intervals.map(({index:i})=>[i,{height:i+1,slope:i+2}]));
  const a=r.reconstruct(2,init), b=r.reconstruct(1,init);
  for(const {anchor:x,index:i} of r.intervals){near(a[0](x),i+1);near(a[1](x),i+2);near(b[0](x),i+1);}
  for(const {x} of r.roots)for(const f of [...a,...b,...given])assert.ok(Number.isNaN(f(x)));
  for(const x of [-3,-.5,.35,1.5,3]){
   const h=1e-5;
   for(const f of [a,b,given])for(let j=0;j<2;j++)near((f[j](x+h)-f[j](x-h))/(2*h),f[j+1](x),2e-5);
  }
 }
});
test("known log and arctangent primitives",()=>{
 const linear=rational([1,1],[0,1]);
 const [f]=linear.reconstruct(1);
 const a=linear.intervals[1].anchor;
 near(f(3),3-a+Math.log(3/a));
 const quad=rational([0,1],[1,0,1]);
 const [g,d]=quad.reconstruct(2);
 near(d(2),Math.log(5)/2);
 near(g(2),Math.log(5)-2+Math.atan(2));
});
test("decimal double poles are exact exclusions, without merging two close simple poles",()=>{
 for(const [q,r] of [[[.49,-1.4,1],.7],[[.01,-.2,1],.1],[[.25,-1,1],.5],[[.049,-.14,.1],.7],[[4.9e-101,-1.4e-100,1e-100],.7]]){
  const model=rational([0,1],q);
  assert.equal(model.roots.length,1);
  near(model.roots[0].x,r);
  assert.equal(model.roots[0].order,2);
  assert.equal(model.intervals.length,2);
  assert.equal(model.locate(r),-1);
  for(const mode of [0,1,2])for(const f of model.reconstruct(mode))assert.ok(Number.isNaN(f(r)));
 }
 assert.equal(rational([0,1],[.4900000000000001,-1.4,1]).roots.length,0);
 const r=rational([0,1],[.4899999999999999,-1.4,1]);
 assert.equal(r.roots.length,2);
 assert.ok(r.roots.every(z=>z.order===1));
 assert.ok(r.roots[0].x<.7&&r.roots[1].x>.7);
 assert.equal(r.locate(.7),1);
 assert.equal(rational([-.7,1],[.49,-1.4,1]).roots[0].order,1);
 assert.equal(rational([.49,-1.4,1],[.49,-1.4,1]).roots[0].order,0);
});
