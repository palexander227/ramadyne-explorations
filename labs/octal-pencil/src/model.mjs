export const gray2=[0,1,3,2], gray3=[0,1,3,2,6,7,5,4], masks=[32,16,8,4,2,1];
export const deck=[0o00,0o53,0o66,0o35,0o26,0o75,0o40,0o13];
export const bin=(x,n)=>x.toString(2).padStart(n,'0'), oct=x=>x.toString(8), address=x=>oct(x).padStart(2,'0'), bit=(x,i)=>Number(!!(x&masks[i])), flip=(x,i)=>x^masks[i];
export const group=x=>bin(x>>3,3)+' | '+bin(x&7,3);
export const decode=s=>/^[0-7]{1,2}$/.test(s)?parseInt(s,8):null;
export const card=x=>masks.map(m=>m^x);
export function pop(x){let n=0;while(x){x&=x-1;n++}return n}
export const distance=(a,b)=>pop(a^b);
export function edge(center,cell){
 if(distance(center,cell)!==1)return null;
 const [r,c]=[gray3.indexOf(center>>3),gray3.indexOf(center&7)], [s,t]=[gray3.indexOf(cell>>3),gray3.indexOf(cell&7)];
 let d=Math.abs(r-s)+Math.abs(c-t);return d===1?'side':d===7?'wrap':'fold';
}
export const owners=(label,centers)=>centers.flatMap(c=>card(c).flatMap((v,i)=>v===label?[{center:c,box:i}]:[]));
export const corners=[0,2,8,10];export const setsame=(a,b)=>a.length===b.length && b.every(x=>a.includes(x));
