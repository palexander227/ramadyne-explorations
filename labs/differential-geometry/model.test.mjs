import test from "node:test";
import assert from "node:assert/strict";
import {GRID,DEFAULT_GRID,PRESETS,val,diff,accum,spline,reconstruct,geometric,parameter,length,xAt,graphBounds,areaPieces,customMinimum,switchX} from "./model.mjs";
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

test("independent graph oracle: positive constant curvature input and both anchors",()=>{
 const c=reconstruct(2,PRESETS.constant.terms,2,-1);
 for(const x of GRID){
  near(val(c[0],x),.75*x*x-x+2);
  near(val(c[1],x),1.5*x-1);
  near(val(c[2],x),1.5);
 }
});
test("spline derivatives agree with independent finite differences on oscillatory inputs",()=>{
 const h=1e-5;
 for(const ys of [[6,-6,6,-6,6,-6,6,-6,6],[0,-6,0,6,6,6,0,-6,0]]){
  const c=reconstruct(0,spline(ys));
  for(let j=1;j<80;j++){const x=-4+j/10;
   for(let i=0;i<2;i++){
    const t=c[i];
    // At a knot the third derivative can jump, so take a second-order one-sided quotient.
    const estimate=Math.abs(x-Math.round(x))<1e-9
     ?(-3*val(t,x)+4*val(t,x+h)-val(t,x+2*h))/(2*h)
     :(val(t,x+h)-val(t,x-h))/(2*h);
    near(estimate,val(c[i+1],x),3e-6);
   }
  }
 }
});
test("shading separates a zero crossing and reverses sign for a leftward integral",()=>{
 const f=areaPieces(0,1,-1,1,1);
 near(f[0].to,.5);assert.deepEqual(f.map(p=>p.sign),[-1,1]);
 const b=areaPieces(0,-1,-1,1,-1);
 near(b[0].to,-.5);assert.deepEqual(b.map(p=>p.sign),[1,-1]);
 const c=areaPieces(0,-1,2,2,-1);
 assert.equal(c[0].sign,-1);
});
test("axis range includes spline overshoot and prediction inputs",()=>{
 const c=spline([-6,-6,-6,6,6,-6,-6,6,-6]);
 const yy=Array.from({length:257},(_,i)=>val(c,-4+i/32));
 assert.ok(Math.max(...yy)>6.5);
 const [low,high]=graphBounds(yy,{sketch:true});
 assert.ok(Math.min(...yy)>low&&Math.max(...yy)<high);
 assert.ok(graphBounds([42])[1]>42);
});
test("arc length of parabola checked against its closed form",()=>{
 const c=diff(PRESETS.parabola.terms);
 for(const x of [-4,-3.11,-.002,0,.01,1.17,4]){
   const exact=(x*Math.hypot(1,x)+Math.asinh(x))/2;
   near(length(c,x),exact,2e-8);
 }
});
test("equal steps in different parameters and sharp signed-curvature checks",()=>{
 for(let i=0;i<=160;i++){
  const t=-4+i/20;
  near(parameter(xAt(t,true),true).t,t,1e-10);
 }
 near(xAt(.25,false),.25);assert.ok(xAt(.25,true)>.44);
 const cubic=reconstruct(0,PRESETS.inflection.terms);
 assert.ok(geometric(cubic[1],cubic[2],-1,true).k<0);
 near(geometric(cubic[1],cubic[2],0,true).k,0);
 assert.ok(geometric(cubic[1],cubic[2],1,true).k>0);
});
test("custom cubic covers the same interval and inverts for valid maps",()=>{
 for(const [a,b] of [[.3,0],[0,.5],[-.2,.3],[.12,-.2]]){
  const m={kind:"custom",a,b};
  assert.ok(customMinimum(a,b)>0);
  near(xAt(-4,m),-4);near(xAt(4,m),4);
  for(let i=0;i<=80;i++){
   const t=-4+i/10, inv=parameter(xAt(t,m),m);
   near(inv.t,t,1e-10);assert.ok(inv.dx>=customMinimum(a,b)-1e-12);
  }
 }
 assert.ok(customMinimum(.6,0)<0);
 near(customMinimum(.5,0),0);
 near(customMinimum(0,1),0);
 assert.ok(customMinimum(.25,1)<0);
});
test("hold point and hold clock are distinct, with curvature invariant at the same point",()=>{
 const I={kind:"identity"},M={kind:"custom",a:.3,b:0},s=reconstruct(0,PRESETS.cubic.terms);
 const same= switchX(0,I,M,"x"), moved=switchX(0,I,M,"t");
 near(same,0);near(moved,-1.2);near(parameter(moved,M).t,0,1e-10);
 const a=geometric(s[1],s[2],same,I),b=geometric(s[1],s[2],same,M);
 near(a.k,b.k);near(a.T[1],b.T[1]);
 assert.notEqual(a.speed,b.speed);
 near(switchX(moved,M,I,"t"),0,1e-10);
});
