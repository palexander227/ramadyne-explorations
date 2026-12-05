export const cubeCoordinates=n=>[n>>3,n&7];
export function projectEdges(n,jumps){
 const a=cubeCoordinates(n), out=[[],[]];
 for(const m of jumps){const b=cubeCoordinates(m.to);
  const axes=[0,1].filter(i=>a[i]!==b[i]);
  if(axes.length!==1||![1,2,4].includes(a[axes[0]]^b[axes[0]]))throw new Error('Expected one bit flip');
  out[axes[0]].push({...m,to:b[axes[0]]});
 }
 return out;
}
