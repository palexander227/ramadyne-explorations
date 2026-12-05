export const ids=[0,1,2,3,4,5,6,7], gray=[0,1,3,2], bits=n=>n.toString(2).padStart(3,"0"), vars=["A","B","C"];
export const presets={panel:ids.map(i=>+(i%2===0&&i>=2)),majority:ids.map(i=>+(bits(i).split("1").length>=3)),parity:ids.map(i=>(bits(i).split("1").length-1)%2),zero:ids.map(()=>0),one:ids.map(()=>1)};
export function pattern(s){return vars.map((_,j)=>s.every(i=>bits(i)[j]===bits(s[0])[j])?bits(s[0])[j]:"–").join("")}
export function matches(p,i){return [...p].every((c,j)=>c==="–"||bits(i)[j]===c)}
export function term(p){return [...p].map((c,j)=>c==="–"?"":(c==="0"?"¬":"")+vars[j]).filter(Boolean).join(" ∧ ")||"1"}
export function check(s,v){if(!s.length)return "Select at least one cell.";if(s.some(i=>!v[i]))return "A group cannot contain an output of 0.";const p=pattern(s);if(ids.filter(i=>matches(p,i)).length!==s.length)return "Not a complete group. Every combination of the changing bits must be present.";return ""}
