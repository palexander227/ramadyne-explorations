// Smooth benchmark functions and C² local quintic interpolants.
export const GRID=[-4,-3,-2,-1,0,1,2,3,4];
export const DEFAULT_GRID=[1,0,-1,0,2,1,-1,-2,0];
export const MAX_POLYNOMIAL_DEGREE=6;
export const PRESETS={
 wave:{name:"Cosine wave",terms:[[Math.PI/2,0,2,"cos"]]},
 cubic:{name:"Cubic with two turns",terms:[[0,3,0.25],[0,1,-2]]},
 inflection:{name:"Cubic with a flat inflection",terms:[[0,3,0.25]]},
 parabola:{name:"Parabola",terms:[[0,2,0.5],[0,0,-1]]},
 line:{name:"Line through the origin",terms:[[0,1,0.8]]},
 constant:{name:"Positive constant",terms:[[0,0,1.5]]},
 quartic:{name:"Quartic with a flat minimum",terms:[[0,4,0.0625]]},
 rational:{name:"Build a rational function",terms:[]},
 polynomial:{name:`Build a polynomial (degree ≤ ${MAX_POLYNOMIAL_DEGREE})`,terms:[]},
 sketch:{name:"Draw a smooth graph",terms:[]}
};
// [origin/frequency, power, coefficient, kind?, right endpoint?]
export const val=(ts,x)=>typeof ts==="function"?ts(x):ts.reduce((sum,[k,n,c,h,end])=>{
 if(h==="sin"||h==="cos")return sum+c*Math[h](k*x);
 return sum+(h==="span"&&(x<k||x>=end)?0:c*(x-k)**n);
},0);
export const diff=ts=>ts.flatMap(([k,n,c,h,end])=>{
 if(h==="sin")return [[k,0,k*c,"cos"]];
 if(h==="cos")return [[k,0,-k*c,"sin"]];
 return n>0?[[k,n-1,c*n,h,end]]:[];
});
export const accum=(ts,start=0)=>{
 if(ts[0]?.[3]==="span"){
  const groups=new Map();
  for(const row of ts){if(!groups.has(row[0]))groups.set(row[0],[]);groups.get(row[0]).push(row);}
  const out=[];
  let carry=0;
  for(const [k,rows] of groups){
   const end=rows[0][4];
   const high=rows.map(([,n,c])=>[k,n+1,c/(n+1),"span",end]);
   out.push([k,0,carry,"span",end],...high);
   if(Number.isFinite(end))carry+=high.reduce((v,[,n,c])=>v+c*(end-k)**n,0);
  }
  const adjust=start-val(out,0);
  return out.map(([k,n,c,h,end])=>[k,n,n===0?c+adjust:c,h,end]);
 }
 const high=ts.map(([k,n,c,h])=>h==="sin"?[k,0,-c/k,"cos"]:h==="cos"?[k,0,c/k,"sin"]:[k,n+1,c/(n+1),h]);
 return [...high,[0,0,start-val(high,0)]];
};
function localJet(y,i){
 // Fit the five neighboring samples with a local quartic. Only its two
 // leading derivative values at the knot (not the quartic itself) are used.
 const begin=Math.max(0,Math.min(y.length-5,i-2));
 let d=0,e=0;
 for(let j=begin;j<begin+5;j++){
  let p=[1],den=1;
  for(let k=begin;k<begin+5;k++)if(k!==j){
   const z=k-i,q=Array(p.length+1).fill(0);
   p.forEach((c,n)=>{q[n]-=z*c;q[n+1]+=c;});
   p=q;den*=j-k;
  }
  d+=p[1]*y[j]/den;e+=2*p[2]*y[j]/den;
 }
 return [d,e];
}
export function spline(y) {
 const jet=y.map((_,i)=>localJet(y,i));
 return GRID.slice(0,-1).flatMap((k,i)=>{
  const [d,e]=jet[i],[D,E]=jet[i+1];
  const R=y[i+1]-y[i]-d-e/2,S=D-d-e,T=E-e;
  const coeff=[y[i],d,e/2,10*R-4*S+T/2,-15*R+7*S-T,6*R-3*S+T/2];
  const end=i===GRID.length-2?Infinity:k+1;
  return coeff.map((v,n)=>[k,n,v,"span",end]);
 });
}
export const polynomialTerms=coefficients=>coefficients.map((c,n)=>[0,n,c]);
export function monomialCoefficients(terms){
 const coef=new Map();
 for(const [origin,n,c,kind] of terms){
  if(origin!==0||kind)return null;
  coef.set(n,(coef.get(n)??0)+c);
 }
 return [...coef].filter(([,c])=>c!==0).sort(([a],[b])=>b-a);
}
export function reconstruct(given,ts,y0=0,slope0=0) {
 const set=[];
 set[given]=ts;
 for(let i=given+1;i<3;i++) set[i]=diff(set[i-1]);
 for(let i=given-1;i>=0;i--) set[i]=accum(set[i+1],i===0?y0:slope0);
 return set;
}
export function customMinimum(a,b){
 if(!Number.isFinite(a)||!Number.isFinite(b))return -Infinity;
 const dx=t=>1+a*t/2+b*(3*t*t-16)/16;
 const v=b>0?-4*a/(3*b):Infinity;
 return Math.min(dx(-4),dx(4),Math.abs(v)<4?dx(v):Infinity);
}
export function xAt(t,map){
 if(map?.kind==="custom"){
  const {a,b}=map;
  return t+a*(t*t-16)/4+b*t*(t*t-16)/16;
 }
 if(map===true||map?.kind==="sine")return t+3.2/Math.PI*Math.sin(Math.PI*t/4);
 return t;
}
export function parameter(x,map){
 if(!map||map.kind==="identity")return {t:x,dx:1,ddx:0};
 const w=Math.PI/4;
 let lo=-4,hi=4;
 for(let i=0;i<48;i++){const mid=(lo+hi)/2;if(xAt(mid,map)<x)lo=mid;else hi=mid;}
 const t=x<=-4?-4:x>=4?4:(lo+hi)/2;
 if(map.kind==="custom"){
  const {a,b}=map;
  return {t,dx:1+a*t/2+b*(3*t*t-16)/16,ddx:a/2+3*b*t/8};
 }
 return {t,dx:1+0.8*Math.cos(w*t),ddx:-0.8*w*Math.sin(w*t)};
}
export function switchX(x,current,next,hold){
 return hold==="t"?xAt(parameter(x,current).t,next):x;
}
export function geometric(f1,f2,x,varied){
 const p=val(f1,x),q=val(f2,x),norm=Math.hypot(1,p),par=parameter(x,varied);
 return {...par,T:[1/norm,p/norm],N:[-p/norm,1/norm],k:q/norm**3,
  speed:norm*par.dx,v:[par.dx,p*par.dx],a:[par.ddx,q*par.dx**2+p*par.ddx]};
}
// Integrate across spline knots separately, including for negative x.
export function length(f1,x,from=0) {
 if(x===from)return 0;
 const speed=z=>Math.hypot(1,val(f1,z));
 const l=Math.min(from,x), r=Math.max(from,x);
 const nodes=[l,...GRID.filter(k=>k>l&&k<r),r];
 const est=(a,b,f0,fm,f1)=>(b-a)*(f0+4*fm+f1)/6;
 function adaptive(a,b,f0,fm,f1,initial,tol,depth){
  const m=(a+b)/2, q=speed((a+m)/2), s=speed((m+b)/2);
  const left=est(a,m,f0,q,fm),right=est(m,b,fm,s,f1),delta=left+right-initial;
  if(depth===0||Math.abs(delta)<=15*tol)return left+right+delta/15;
  return adaptive(a,m,f0,q,fm,left,tol/2,depth-1)+adaptive(m,b,fm,s,f1,right,tol/2,depth-1);
 }
 let sum=0;
 for(let j=1;j<nodes.length;j++){
  const a=nodes[j-1],b=nodes[j],f0=speed(a),fm=speed((a+b)/2),f1=speed(b);
  sum+=adaptive(a,b,f0,fm,f1,est(a,b,f0,fm,f1),1e-8,16);
 }
 return x<from?-sum:sum;
}
export function graphBounds(ys,{sketch=false,margin=0.11}={}){
 const low=Math.min(sketch?-7:-1,...ys),high=Math.max(sketch?7:1,...ys);
 const pad=(high-low)*margin;
 return [low-pad,high+pad];
}
// The fill encodes contribution to the oriented integral, including x < 0.
export function areaPieces(a,b,ya,yb,direction){
 const same=ya*yb>=0;
 const piece=(from,to,y0,y1)=>({from,to,y0,y1,sign:Math.sign((y0+y1)*direction)});
 if(same)return [piece(a,b,ya,yb)];
 const root=a+(b-a)*ya/(ya-yb);
 return [piece(a,root,ya,0),piece(root,b,0,yb)];
}
