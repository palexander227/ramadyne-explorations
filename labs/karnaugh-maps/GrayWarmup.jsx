import React,{useState} from 'react';
import {walk,stepInfo} from './gray.mjs';
const bitString=n=>n.toString(2).padStart(2,'0');
export function GrayWarmup(){
 const [order,setOrder]=useState('gray'),[edge,E]=useState(0),[guess,G]=useState(null);
 const list=walk[order], {from,to,answer}=stepInfo(order,edge);
 function change(o){setOrder(o);E(0);G(null)}
 return <section id="gray-order" aria-labelledby="gray-title"><h2 id="gray-title">Start with two inputs: what is Gray order?</h2>
 <p>Take two bits, A and B. <strong>Gray order lists the bit strings so that neighboring strings differ in exactly one bit.</strong> Here we use a loop, so the last and first strings are neighbors too.</p>
 <div className="actions"><button aria-pressed={order==='gray'} onClick={()=>change('gray')}>Gray order</button><button aria-pressed={order==='binary'} onClick={()=>change('binary')}>Counting order</button></div>
 <p className="gray-sequence"><strong>{list.map(bitString).concat(bitString(list[0])).join(' → ')}</strong></p>
 <div className="actions"><button onClick={()=>{E((edge+3)%4);G(null)}}>Previous step</button><button onClick={()=>{E((edge+1)%4);G(null)}}>Next step</button></div>
 <p aria-live="polite"><strong>Step {edge+1} of 4:</strong> {bitString(from)} → {bitString(to)}{edge===3?' (wrap back to the first string)':''}. Which bit changes?</p>
 <div className="actions">{[['A','A (left)'],['B','B (right)'],['both','Both']].map(([k,label])=><button key={k} aria-pressed={guess===k} onClick={()=>G(k)}>{label}</button>)}</div>
 <p role="status">{guess===null?'Compare the left bits, then the right bits.':(guess===answer?'Correct. ':'Not quite. ')+(answer==='both'?'Both bits change, so this step is not a Gray neighbor.':answer+' changes; the other bit stays fixed.')}</p>
 <p><b>Look for the difference:</b> counting order puts 01 beside 10. In Gray order, 01 is followed by 11 instead. We’ll use this same two-bit Gray loop for the BC columns of the three-input lamp map.</p></section>
}
