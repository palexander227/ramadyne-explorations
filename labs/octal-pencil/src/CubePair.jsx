import React from 'react';
import {address,bin,distance} from './model.mjs';
import {cubeCoordinates,projectEdges} from './cube.mjs';

const coords=Array.from({length:8},(_,n)=>[110+60*!!(n&4)-55*!!(n&2)+10*!!(n&1),129+24*!!(n&4)+32*!!(n&2)-98*!!(n&1)]);
const edges=coords.flatMap((_,i)=>[4,2,1].map(k=>i^k).filter(j=>i<j).map(j=>[i,j]));
function Cube({title,digit,moves,forward,branch}){
 const lit=new Map(moves.map(m=>[m.to,m.eligible]));
 const drawLine=(a,b,kind,key)=>{const [x1,y1]=coords[a],[x2,y2]=coords[b];return <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} className={kind}/>};
 return <figure className="oc-cube"><figcaption><strong>{title}</strong><span>{branch==='x'?'First three bits':'Last three bits'}</span></figcaption>
 <svg viewBox="0 0 225 190" role="img" aria-label={title+', anchor '+digit+', '+(moves.length?moves.map(m=>m.to+(m.eligible?' possible':' excluded')).join(', '):'no move in this cube')}>
 {edges.map(([a,b])=>drawLine(a,b,'oc-wire',a+':'+b))}
 {moves.map(m=>drawLine(digit,m.to,m.eligible?'oc-edge active':'oc-edge excluded','hi'+m.to))}
 {coords.map(([x,y],n)=>{const root=n===digit, end=lit.has(n);return <g key={n}><circle cx={x} cy={y} r={root||end?12:10} className={root?'oc-point anchor':end?(lit.get(n)?'oc-point hit':'oc-point no'):'oc-point'}/><text x={x} y={y+1} className={root?'oc-num root':'oc-num'}>{n}</text>{root&&<text className="oc-bits" x={x} y={y+25}>{bin(n,3)}</text>}</g>})}
 </svg>
 <p>{forward?(moves.length?<><b>{digit} → {moves[0].to}</b> along one edge.</>:<>Stays at <b>{digit}</b>.</>):<><b>{digit}</b> is the reported vertex. {moves.length?moves.filter(m=>m.eligible).length+' of its 3 neighboring vertices remain possible.':'Enter an octal report to see its neighbors.'}</>}</p></figure>
}
export function CubePair({center,report,reversing,received,hits}){
 const n=reversing?received:center;if(n===null)return <section className="panel oc-pair"><h2>Two cubes, one card</h2><p>Enter a valid octal report to trace its edges backward.</p></section>;
 const digits=cubeCoordinates(n);
 const jumps=reversing?Array.from({length:64},(_,m)=>m).filter(m=>distance(n,m)===1).map(to=>({to,eligible:hits.some(h=>h.center===to)})):[{to:report,eligible:true}];
 const moves=projectEdges(n,jumps);
 return <section className="panel oc-pair" aria-labelledby="oc-title"><p className="kicker">THE GEOMETRY BEHIND THE MAP</p><h2 id="oc-title">Two cubes, one card</h2><p>Each octal digit picks a vertex in a three-bit cube. The whole card picks a pair of vertices. One bit flip moves in exactly one cube.</p>
 <div className="oc-cubes"><Cube title="First digit · x-cube" branch="x" digit={digits[0]} moves={moves[0]} forward={!reversing}/><Cube title="Second digit · y-cube" branch="y" digit={digits[1]} moves={moves[1]} forward={!reversing}/></div>
 <p className="oc-summary" aria-live="polite">{reversing?<><b>Report {address(n)}:</b> six one-edge candidates total, {hits.length} allowed by the selected deck. Solid edges are allowed; dashed edges are excluded.</>:<><b>{address(center)} → {address(report)}:</b> {moves[0].length?'first digit changes; the second stays put.':'second digit changes; the first stays put.'} Dark vertex: start. Outlined vertex: result.</>}</p>
 <details><summary>Where do the two cubes come from?</summary><p>In the six-dimensional ideal, the three coefficients of the x-monomials give one triple and the three coefficients of the y-monomials give the other. These cubes depict coefficient choices, not points on the two infinitesimal axes. The K-map draws the same pairs as rows and columns.</p></details></section>
}
