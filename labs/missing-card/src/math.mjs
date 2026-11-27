export const masks=Array.from({length:16},(_,i)=>i);
export const targets=Array.from({length:16},(_,i)=>i);
export const sum=(mask,values)=>values.reduce((a,v,i)=>a+(mask>>i&1?v:0),0);
export const parse=(raw,max)=>/^\d+$/.test(String(raw).trim())&&+raw>=1&&+raw<=max?+raw:null;
export function model(m){
  const values=[1,2,4,m], bySum=Array.from({length:23},()=>[]);
  for(const mask of masks)bySum[sum(mask,values)].push(mask);
  return {values,bySum,missing:targets.filter(n=>!bySum[n].length),
    repeated:targets.filter(n=>bySum[n].length>1),extra:bySum.flatMap((choices,n)=>n>15&&choices.length?[n]:[])};
}
export function expression(mask,values){
  return mask?values.flatMap((v,i)=>mask>>i&1?[String(v)+(v===1&&values[3]===1?(i===3?' (fourth card)':' (first card)'):'')]:[]).join(' + '):'No cards';
}
export const fifthFeedback=n=>n===16?'Yes. The new totals start at 16 and end at 31, directly after 0 through 15.':n<16?`${n} appears twice: once without the fifth card and once with that card alone.`:'16 is missing: the first four cards reach only 15 and the fifth starts above 16.';
