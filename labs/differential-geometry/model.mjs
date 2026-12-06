// Degree ≤ 5 polynomial terms and degree ≥ 1 right-hinge terms.
// A natural cubic uses cubic hinges, so it has a continuous second derivative.
export const GRID=[-4,-3,-2,-1,0,1,2,3,4];
export const DEFAULT_GRID=[1,0,-1,0,2,1,-1,-2,0];
export const PRESETS={
 cubic:{name:"Cubic with two turns",terms:[[0,3,0.25],[0,1,-2]]},
 inflection:{name:"Cubic with a flat inflection",terms:[[0,3,0.25]]},
 parabola:{name:"Parabola",terms:[[0,2,0.5],[0,0,-1]]},
 line:{name:"Line through the origin",terms:[[0,1,0.8]]},
 constant:{name:"Positive constant",terms:[[0,0,1.5]]},
 quartic:{name:"Quartic with a flat minimum",terms:[[0,4,0.0625]]},
 sketch:{name:"Draw a smooth graph",terms:[]}
};
// Term tuple [knot, exponent, coefficient, isHinge].
export const val=(ts,x)=>ts.reduce((sum,[k,n,c,h])=>sum+(h&&x<=k?0:c*(x-k)**n),0);
export const diff=ts=>ts.filter(([,n])=>n>0).map(([k,n,c,h])=>[k,n-1,c*n,h]);
export const accum=(ts,start=0)=>{
 const high=ts.map(([k,n,c,h])=>[k,n+1,c/(n+1),h]);
 return [...high,[0,0,start-val(high,0)]];
};
export function spline(y) {
 const n=y.length, M=Array(n).fill(0), beta=Array(n).fill(0);
 for(let i=1;i<n-1;i++){
  const d=4-beta[i-1];
  beta[i]=1/d;
  M[i]=(6*(y[i+1]-2*y[i]+y[i-1])-M[i-1])/d;
 }
 for(let i=n-2;i>=1;i--) M[i]-=beta[i]*M[i+1];
 const t0=GRID[0];
 return [[t0,0,y[0]],[t0,1,y[1]-y[0]-(2*M[0]+M[1])/6],[t0,2,M[0]/2],[t0,3,(M[1]-M[0])/6],
  ...GRID.slice(1,-1).map((k,i)=>[k,3,(M[i+2]-2*M[i+1]+M[i])/6,true])];
}
export function reconstruct(given,ts,y0=0,slope0=0) {
 const set=[];
 set[given]=ts;
 for(let i=given+1;i<3;i++) set[i]=diff(set[i-1]);
 for(let i=given-1;i>=0;i--) set[i]=accum(set[i+1],i===0?y0:slope0);
 return set;
}
export function parameter(x,varied){
 if(!varied)return {t:x,dx:1,ddx:0};
 const w=Math.PI/4;
 const f=t=>t+0.8/w*Math.sin(w*t);
 let lo=-4,hi=4;
 for(let i=0;i<45;i++){const mid=(lo+hi)/2; if(f(mid)<x)lo=mid;else hi=mid;}
 const t=(lo+hi)/2;
 return {t,dx:1+0.8*Math.cos(w*t),ddx:-0.8*w*Math.sin(w*t)};
}
export function geometric(f1,f2,x,varied){
 const p=val(f1,x),q=val(f2,x),norm=Math.hypot(1,p),par=parameter(x,varied);
 return {...par,T:[1/norm,p/norm],N:[-p/norm,1/norm],k:q/norm**3,
  speed:norm*par.dx,v:[par.dx,p*par.dx],a:[par.ddx,q*par.dx**2+p*par.ddx]};
}
export function length(f1,x) {
 const n=128,dx=x/n;
 let sum=0;
 for(let i=0;i<=n;i++)sum+=(i===0||i===n?1:i%2===0?2:4)*Math.hypot(1,val(f1,i*dx));
 return dx*sum/3;
}
