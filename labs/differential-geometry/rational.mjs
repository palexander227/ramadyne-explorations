// Coefficients in ascending powers. Decompose P/Q into a polynomial
// plus terms with simple poles, a repeated pole, or an irreducible quadratic.
const ev=(c,x)=>c.reduceRight((y,v)=>y*x+v,0);
const derivative=c=>c.slice(1).map((v,i)=>v*(i+1));
const primitive=c=>[0,...c.map((v,i)=>v/(i+1))];
const noNegZero=x=>x===0?0:x;
export const RATIONAL_EXAMPLES={
  "Two poles":{p:[0,0,0,1],q:[-1,0,1]},
  "Removable hole":{p:[-1,0,1,0],q:[-1,1,0]},
  "Repeated pole":{p:[0,1,0,0],q:[1,-2,1]},
  "No real poles":{p:[1,0,1,0],q:[2,0,1]}
};
const degree=c=>{for(let i=c.length-1;i>=0;i--)if(c[i]!==0)return i;return -1;};
const nearZero=(x,s)=>Math.abs(x)<=8*Number.EPSILON*Math.abs(s);
// Treat the canonical decimal representation of each editor coefficient
// as exact when deciding the sign of the discriminant. A tolerance on
// floating-point subtraction would also collapse genuinely distinct roots.
function decimal(v){
 const [m,e="0"]=String(v).split("e"), [whole,frac=""]=m.split(".");
 return {n:BigInt(whole+frac),e:Number(e)-frac.length};
}
function quadraticDiscriminant([c,b,a]){
 const C=decimal(c),B=decimal(b),A=decimal(a);
 const e=Math.min(2*B.e,A.e+C.e);
 const n=B.n*B.n*10n**BigInt(2*B.e-e)-4n*A.n*C.n*10n**BigInt(A.e+C.e-e);
 return {n,e};
}
function rootMagnitude(d){
 if(d.n===0n)return 0;
 const digits=String(d.n<0n?-d.n:d.n);
 const exponent=digits.length-1+d.e, half=Math.floor(exponent/2);
 const mantissa=Number(digits[0]+"."+digits.slice(1,18));
 return Math.sqrt(mantissa*(exponent-2*half===1?10:1))*10**half;
}
export function rational(p,q){
 const n=degree(p),m=degree(q);
 if(n<1||n>3||m<1||m>2||![...p,...q].every(Number.isFinite))return null;
 const M=q[m], Q=q.slice(0,m+1).map(v=>v/M), P=p.slice(0,n+1).map(v=>v/M);
 if(![...Q,...P].every(Number.isFinite))return null;
 const rem=P.slice(), quo=Array(Math.max(1,n-m+1)).fill(0);
 for(let j=n;j>=m;j--){const c=rem[j];quo[j-m]=c;for(let i=0;i<m;i++)rem[j-m+i]=(rem[j-m+i]??0)-c*Q[i];rem[j]=0;}
 const rem0=rem[0]??0,rem1=m===2?(rem[1]??0):0;
 let roots=[],terms=[],quad=null;
 if(m===1){
  const r=noNegZero(-Q[0]); roots=[{x:r,order:rem0===0?0:1}];terms=[[r,rem0,0]];
 }else{
  const h=-Q[1]/2, discr=quadraticDiscriminant(q);
  const d=(rootMagnitude(discr)/Math.abs(M))/2;
  if(!Number.isFinite(d)||(discr.n!==0n&&d===0))return null;
  if(discr.n>0n){
   const large=h>=0?h+d:h-d, other=Q[0]/large;
   const lo=noNegZero(Math.min(large,other)),hi=noNegZero(Math.max(large,other));
   for(const [r,s] of [[lo,hi],[hi,lo]]){
    const a=rem0+rem1*r, residue=nearZero(a,Math.abs(rem0)+Math.abs(rem1*r))?0:a/(r-s);
    roots.push({x:r,order:residue===0?0:1});terms.push([r,residue,0]);
   }
  }else if(discr.n===0n){
   const r=noNegZero(h), a=rem0+rem1*r, B=nearZero(a,Math.abs(rem0)+Math.abs(rem1*r))?0:a;
   roots=[{x:r,order:B!==0?2:rem1!==0?1:0}];terms=[[r,rem1,B]];
  }else quad=[h,d,rem1,rem0+rem1*h];
 }
 const polys=[derivative(derivative(quo)),derivative(quo),quo,primitive(quo),primitive(primitive(quo))];
 function raw(order,x){
  let answer=ev(polys[order+2],x);
  for(const [r,A,B] of terms){
   if(!A&&!B)continue;
   const u=x-r;
   if(order===0)answer+=A/u+B/u**2;
   if(order===-1)answer+=-A/u**2-2*B/u**3;
   if(order===-2)answer+=2*A/u**3+6*B/u**4;
   if(order===1)answer+=A*Math.log(Math.abs(u))-B/u;
   if(order===2)answer+=A*(u*Math.log(Math.abs(u))-u)-B*Math.log(Math.abs(u));
  }
  if(quad){
   const [h,k,A,B]=quad,u=x-h,V=u*u+k*k,N=A*u+B;
   if(order===0)answer+=N/V;
   if(order===-1)answer+=(A*V-2*u*N)/V**2;
   if(order===-2)answer+=-4*A*u/V**2-2*N/V**2+8*u*u*N/V**3;
   if(order===1||order===2){
    const L=Math.log(V),Th=Math.atan(u/k);
    if(order===1)answer+=A/2*L+B/k*Th;
    if(order===2)answer+=A/2*(u*L-2*u+2*k*Th)+B/k*(u*Th-k/2*L);
   }
  }
  return answer;
 }
 const same=(x,r)=>Math.abs(x-r)<=8*Number.EPSILON*Math.max(1,Math.abs(x),Math.abs(r));
 const locate=x=>{
  if(!Number.isFinite(x)||roots.some(r=>same(x,r.x)))return -1;
  return roots.filter(r=>r.x<x).length;
 };
 const ends=[-Infinity,...roots.map(r=>r.x),Infinity];
 const intervals=ends.slice(0,-1).map((lo,i)=>{
  const hi=ends[i+1],a=Math.max(-4,lo),b=Math.min(4,hi);
  const anchor=lo<0&&0<hi?0:a<b?a+(b-a)/2:Number.isFinite(lo)&&Number.isFinite(hi)?lo+(hi-lo)/2:Number.isFinite(lo)?lo+1:hi-1;
  return {lo,hi,anchor,index:i,visible:a<b};
 });
 function reconstruct(mode,initial={}){
  return [0,1,2].map(i=>x=>{
   const j=locate(x);if(j<0)return NaN;
   const order=mode-i;if(order<=0)return raw(order,x);
   const a=intervals[j].anchor,{height=0,slope=0}=initial[j]??{},offset=x-a;
   if(order===1)return raw(1,x)-raw(1,a)+(i===0?height:slope);
   return raw(2,x)-raw(2,a)+(slope-raw(1,a))*offset+height;
  });
 }
 return {roots,intervals,reconstruct,locate,raw};
}
export function visibleRuns(roots,lo=-4,hi=4){
 const cut=roots.map(r=>r.x).filter(x=>x>=lo&&x<=hi);
 const ends=[lo,...cut.filter(x=>x>lo&&x<hi),hi];
 return ends.slice(0,-1).map((a,i)=>{
  const b=ends[i+1],gap=Math.min(.02,(b-a)*.01);
  return [cut.includes(a)?a+gap:a,cut.includes(b)?b-gap:b];
 });
}
