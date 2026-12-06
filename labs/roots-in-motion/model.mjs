export const presets={
 'One real, two complex':{a:1, groups:[{k:'r',u:-1},{k:'p',u:1,s:1}]},
 'The collision':{a:1,groups:[{k:'p',u:0,s:1}]},
 'Touch or cross':{a:.5,groups:[{k:'r',u:-2},{k:'p',u:1,s:0}]},
 'Degree six':{a:.125,groups:[{k:'r',u:-2},{k:'r',u:2},{k:'p',u:-1,s:1},{k:'p',u:1,s:1}]}
};
export const degree=g=>g.reduce((n,t)=>n+(t.k==='p'?2:1),0);
export function roots(groups){
 return groups.flatMap((t,i)=>{
  if(t.k!=='p')return [{i,j:0,re:t.u,im:t.v||0}];
  const d=Math.sqrt(Math.abs(t.s));
  return [1,-1].map(j=>({i,j,re:t.u+(t.s<0?j*d:0),im:t.s>0?j*d:0}));
 });
}
export function coefficients(a,groups){
 let vals=[a];
 for(const t of groups){
  const factor=t.k==='r'?[-t.u,1]:[t.u*t.u+t.s,-2*t.u,1];
  const next=Array(vals.length+factor.length-1).fill(0);
  vals.forEach((v,i)=>factor.forEach((f,j)=>next[i+j]+=f*v));
  vals=next;
 }
 return vals;
}
export function realValue(x,a,groups){
 return groups.reduce((v,t)=>v*(t.k==='r'?x-t.u:(x-t.u)**2+t.s),a);
}


export function unmatched(groups){
 const counts=new Map(), key=(re,im)=>re+','+im;
 const rr=roots(groups).filter(r=>r.im!==0);
 rr.forEach(r=>{const k=key(r.re,r.im);counts.set(k,(counts.get(k)||0)+1)});
 return rr.filter(r=>{const k=key(r.re,-r.im),n=counts.get(k)||0;
   if(n)counts.set(k,n-1);
   return n===0;
 });
}
export function complexCoefficients(a,groups){
 let c=[[a,0]];
 for(const t of groups){
  const f=t.k==='p'?[[t.u*t.u+t.s,0],[-2*t.u,0],[1,0]]:[[-t.u,-(t.v||0)],[1,0]];
  const q=Array.from({length:c.length+f.length-1},()=>[0,0]);
  c.forEach(([r,i],k)=>f.forEach(([s,j],l)=>{q[k+l][0]+=r*s-i*j;q[k+l][1]+=r*j+i*s}));
  c=q;
 }
 return unmatched(groups).length?c:c.map(([r])=>[r,0]);
}
export function alongReal(x,a,groups){
 let r=a,i=0;
 for(const t of groups){
  const f=t.k==='p'?(x-t.u)**2+t.s:x-t.u, j=t.k==='p'?0:-(t.v||0);
  [r,i]=[r*f-i*j,r*j+i*f];
 }
 return [r,i];
}
