import test from "node:test";
import assert from "node:assert/strict";
import {GRID,DEFAULT_GRID,PRESETS,val,diff,accum,spline,reconstruct,geometric,parameter,length} from "./model.mjs";
const near=(a,b,t=1e-7)=>assert.ok(Math.abs(a-b)<t,`${a} vs ${b}`);
test("differentiate and integrate exact polynomial fixtures",()=>{
 const c=PRESETS.cubic.terms;
 for(const x of GRID){
  near(val(c,x),x**3/4-2*x);
  near(val(diff(c),x),3*x*x/4-2);
  near(val(diff(diff(c)),x),3*x/2);
  near(val(accum(c,3),x),x**4/16-x*x+3);
 }
});
test("all shapes and all three modes agree with their first two derivatives at 129 points",()=>{
 for(const [key,preset] of Object.entries(PRESETS))for(const m of [0,1,2]){
  const c=key==="sketch"?spline(DEFAULT_GRID):preset.terms;
  const set=reconstruct(m,c,2,-3);
  for(let j=0;j<=128;j++){const x=j/16-4;
   near(val(set[m],x),val(c,x));
   near(val(diff(set[0]),x),val(set[1],x));
   near(val(diff(set[1]),x),val(set[2],x));
  }
  if(m>0)near(val(set[0],0),2);
  if(m===2)near(val(set[1],0),-3);
 }
});
test("spline interpolates and has continuous first/second derivatives and natural endpoints",()=>{
 for(const y of [DEFAULT_GRID,GRID.map(x=>x),GRID.map(x=>2),[6,-6,6,-6,6,-6,6,-6,6]]){
  const c=spline(y);GRID.forEach((x,i)=>near(val(c,x),y[i]));
  for(const x of GRID.slice(1,-1))for(const terms of [c,diff(c),diff(diff(c))])near(val(terms,x-1e-9),val(terms,x+1e-9),5e-7);
  near(val(diff(diff(c)),-4),0);
  near(val(diff(diff(c)),4),0);
 }
});
test("changing two anchor values adds only an affine function",()=>{
 const c=PRESETS.line.terms,a=reconstruct(2,c,0,0),b=reconstruct(2,c,2,3);
 for(const x of GRID){near(val(b[0],x)-val(a[0],x),2+3*x);near(val(b[1],x)-val(a[1],x),3);near(val(b[2],x)-val(a[2],x),0);}
});
test("signed curvature, tangent, and arc length are consistent with reparametrization",()=>{
 const set=reconstruct(2,PRESETS.constant.terms,0,1);
 near(geometric(set[1],set[2],0,false).k,1.5/(2*Math.sqrt(2)));
 for(const x of GRID){
  const a=geometric(set[1],set[2],x,false),b=geometric(set[1],set[2],x,true);
  const det=b.v[0]*b.a[1]-b.v[1]*b.a[0];
  near(det/b.speed**3,a.k);
  near(Math.hypot(...b.T),1);near(b.T[0]*b.N[0]+b.T[1]*b.N[1],0);
  assert.ok(b.dx>=.2-1e-10);near(parameter(x,true).t+(3.2/Math.PI)*Math.sin(Math.PI*parameter(x,true).t/4),x);
 }
 const line=reconstruct(0,PRESETS.line.terms);
 near(length(line[1],-3),-3*Math.hypot(1,.8));
 assert.ok(geometric(set[1],set[2],0,true).speed>geometric(set[1],set[2],0,false).speed);
});
