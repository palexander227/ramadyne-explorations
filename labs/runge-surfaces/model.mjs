export const hypot=Math.hypot;
export const disk={inner:0,outer:.75};
export const ring={inner:.65,outer:1.15};
const pair=(x,y)=>hypot(x-1,y)*hypot(x+1,y)/(hypot(x,y-1)*hypot(x,y+1));
export const atlas={
 quotient:{name:'Two zeros, two poles',formula:'(z² − 1)/(z² + 1)',poles:[[0,1,1],[0,-1,1]],zeros:[[1,0],[-1,0]],lim:2,cap:12,eval:pair},
 reciprocal:{name:'Simple pole at the origin',formula:'1/z',poles:[[0,0,1]],zeros:[],lim:1.5,cap:16,eval:(x,y)=>1/hypot(x,y)},
 cubic:{name:'Third-order pole',formula:'1/z³',poles:[[0,0,3]],zeros:[],lim:1.5,cap:64,eval:(x,y)=>1/hypot(x,y)**3},
 shifted:{name:'Simple pole at 1',formula:'1/(1 − z)',poles:[[1,0,1]],zeros:[],lim:1.6,cap:16,eval:(x,y)=>1/hypot(1-x,y)},
 sinc:{name:'Removable singularity, extended',formula:'sin(z)/z',poles:[],zeros:[[-Math.PI,0],[Math.PI,0]],lim:3.5,cap:9,eval:(x,y)=>x===0&&y===0?1:hypot(Math.sin(x),Math.sinh(y))/hypot(x,y)}
};
export const inside=(x,y,k)=>!k||(hypot(x,y)>=k.inner&&hypot(x,y)<=k.outer);
export const diskError=(x,y,n)=>hypot(x,y)**(n+1)/hypot(1-x,y);
export const diskMax=n=>diskError(disk.outer,0,n);
export const ringFloor=()=>1/ring.inner;
export const ringError=(x,y,n,b)=>b===0?0:(b/hypot(x-b,y))**(n+1)/hypot(x,y);
export const ringMax=(n,b)=>ringError(ring.inner,0,n,b);
export function mesh(spec,limit,count,clip,log,k){
 const step=2*limit/(count-1), a=Array.from({length:count},(_,i)=>step*(i-(count-1)/2));
 const raw=[],zh=[],color=[],transform=v=>log?Math.log10(1+v):v;
 for(const y of a){
  const v=a.map(x=>{
   if(!inside(x,y,k)||spec.poles.some(([u,w])=>hypot(x-u,y-w)<=step*.73))return null;
   const m=spec.eval(x,y);return Number.isFinite(m)?m:null;
  });
  raw.push(v); zh.push(v.map(u=>u===null?null:transform(Math.min(u,clip))));
  color.push(v.map(u=>u===null?null:transform(u)));
 }
 return {a,raw,zh,color,top:transform(clip)};
}

