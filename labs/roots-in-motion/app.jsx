import React,{useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {degree,roots,unmatched,complexCoefficients,alongReal,presets} from './model.mjs';
const all={...presets,'An unpaired root':{a:1,groups:[{k:'c',u:1,v:2}]}};
const fmt=v=>Number(v.toPrecision(6)).toString().replace(/^-/,'−');
const round=v=>Math.round(v*20)/20||0;
const lim=(v,l,h)=>Math.min(h,Math.max(l,v));
const sup='⁰¹²³⁴⁵⁶';
const complex=(r,i)=>!i?fmt(r):!r?(i===1?'i':i===-1?'−i':fmt(i)+'i'):fmt(r)+(i<0?' − ':' + ')+(Math.abs(i)===1?'':fmt(Math.abs(i)))+'i';
const W=320,L=48,R=298,T=19,B=269,H=300;
const X=x=>L+(x+5)*(R-L)/10;
const Y=(y,low,high)=> B-(y-low)*(B-T)/(high-low);
function Axes({low,high,rootPane=false,mod=false}){
 const ys=rootPane?[-4,-2,0,2,4]:mod?[0,high/2,high]:[-high,-high/2,0,high/2,high];
 return <>
  <rect x={L} y={T} width={R-L} height={B-T} className="plot-bg"/>
  {[-4,-2,0,2,4].map(x=><g key={x}><line x1={X(x)} x2={X(x)} y1={T} y2={B} className={x===0?'axis':'grid'}/><text x={X(x)} y={B+17} textAnchor="middle">{fmt(x)}</text></g>)}
  {ys.map(y=><g key={y}><line x1={L} x2={R} y1={Y(y,low,high)} y2={Y(y,low,high)} className={y===0?'axis':'grid'}/><text x={L-7} y={Y(y,low,high)+4} textAnchor="end">{fmt(y)}</text></g>)}
  <text x={rootPane?R-6:R} y={rootPane?T+15:B+18} textAnchor="end">{rootPane?'Re z':'x'}</text>{rootPane&&<text x={L+5} y={T+15}>Im z</text>}
 </>;
}
function Plot({mode,groups,a,ymax,missing,markers,selected,choose,update,probe,onProbe}){
 const el=useRef(null),drag=useRef(null);const isRoot=mode==='roots',mod=mode==='mod', blocked=mode==='real'&&missing.length>0;
 const lo=isRoot?-5:mod?0:-ymax,hi=isRoot?5:ymax;
 const xy=e=>{const pt=el.current.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;return pt.matrixTransform(el.current.getScreenCTM().inverse())};
 const move=e=>{
  if(!drag.current||drag.current.pointer!==e.pointerId)return;
  const pt=xy(e),u=round(lim((pt.x-L)/(R-L)*10-5,-5,5)),v=round(lim(5-(pt.y-T)/(B-T)*10,-5,5));
  const {i,j,s,center,k}=drag.current;
  if(k==='p')update(i,s<0?{s:-(Math.max(0,j*(u-center))**2)}:{u,s:v*v});
  else update(i,k==='r'?{u}:{u,v});
 };
 const value=x=>{const [re,im]=alongReal(x,a,groups);return mod?Math.hypot(re,im):re};
 const xs=!isRoot&&!blocked?[...new Set([...Array.from({length:601},(_,i)=>-5+i/60),...markers.filter(r=>!r.im&&Math.abs(r.re)<=5).map(r=>r.re),probe])].sort((x,y)=>x-y):[];
 const d=xs.map((x,i)=>[i?'L':'M',X(x).toFixed(2),Y(lim(value(x),lo-(hi-lo)*15,hi+(hi-lo)*15),lo,hi).toFixed(2)].join(' ')).join(' ');
 const repeated=new Map();
 markers.forEach(r=>{const key=r.re+','+r.im;if(!repeated.has(key))repeated.set(key,[]);repeated.get(key).push(r)});
 return <div className="plot-wrap">
 <svg ref={el} viewBox={'0 0 '+W+' '+H} className={isRoot?'plot rootplot':'plot'} aria-label={isRoot?'Complex root plane. Keyboard controls are below.':mod?'Modulus over real inputs':blocked?'Real graph unavailable: a conjugate is missing':'Real polynomial graph'} onPointerMove={move} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null} onLostPointerCapture={()=>drag.current=null} onPointerDown={!isRoot&&!blocked?e=>onProbe(round(lim((xy(e).x-L)/(R-L)*10-5,-5,5))):undefined}>
  <defs><clipPath id={'clip-'+mode}><rect x={L} y={T} width={R-L} height={B-T}/></clipPath></defs>
  <Axes low={lo} high={hi} rootPane={isRoot} mod={mod}/>
  {isRoot&&[...repeated.values()].map(rr=>{
    const r=rr.find(q=>q.i===selected)||rr[0], g=groups[r.i], x=X(r.re),y=Y(r.im,lo,hi), outside=Math.abs(r.re)>5||Math.abs(r.im)>5;
    if(outside)return null;
    const unmatchedRoot=rr.some(q=>missing.includes(q));
    return <g key={r.re+','+r.im} transform={'translate('+x+','+y+')'} className={'handle'+(r.i===selected?' selected':'')+(unmatchedRoot?' unmatched':'')}
      onPointerDown={e=>{choose(r.i);drag.current={...r,k:g.k,center:g.u,s:g.s,pointer:e.pointerId};el.current.setPointerCapture(e.pointerId)}}>
      <title>{complex(r.re,r.im)+(rr.length>1?' (multiplicity '+rr.length+')':'')}</title>
      <circle r="16" className="hit"/><circle r={rr.length>1?10:7} className="dot"/>
      {rr.length>1&&<text textAnchor="middle" y="3.5" className="mult">{rr.length}</text>}
    </g>})}
  {!isRoot&&!blocked&&<g clipPath={'url(#clip-'+mode+')'}>
    <line x1={X(probe)} x2={X(probe)} y1={T} y2={B} className="probe"/>
    <path d={d} className={mod?'curve mod':'curve'}/>
    <circle cx={X(probe)} cy={Y(value(probe),lo,hi)} r="4" className="probe-dot"/>
  </g>}
 </svg>
 {blocked&&<p className="overlay"><strong>No real-valued graph</strong><br/>A nonreal root is missing a conjugate. The modulus graph still works.</p>}
 </div>
}
function Numeric({label,value,commit,min,max,nonzero=false}){
 return <label>{label}<input key={String(value)} type="number" step="any" min={min} max={max} defaultValue={value} onBlur={e=>{const n=e.target.valueAsNumber;if(Number.isFinite(n)&&(!nonzero||n!==0)){const v=lim(n,min,max);if(!nonzero||v!==0)commit(v)} e.target.value=value;}} onKeyDown={e=>{if(e.key==='Enter')e.currentTarget.blur()}}/></label>;
}
function App(){
 const [groups,setGroups]=useState(all['One real, two complex'].groups),[a,setA]=useState(1),[selected,choose]=useState(1),[probe,onProbe]=useState(0),[ymax,setY]=useState(8),[preset,setPreset]=useState('One real, two complex');
 const n=degree(groups), markers=roots(groups), missing=unmatched(groups).map(r=>markers.find(q=>q.i===r.i&&q.j===r.j)),g=groups[selected],c=complexCoefficients(a,groups);
 const update=(i,delta)=>{setPreset('');setGroups(gg=>gg.map((v,j)=>i===j?{...v,...delta}:v));};
 const add=(t)=>{setPreset('');choose(groups.length);setGroups([...groups,t]);};
 const setExample=name=>{const ex=all[name];if(!ex)return;setGroups(ex.groups);setA(ex.a);choose(ex.groups.length-1);onProbe(0);setY(8);setPreset(name);};
 const formula=c.map(([r,i],j)=>{if(!r&&!i)return '';const x=j===0?'':j===1?'x':'x'+sup[j];return i&&x?'('+complex(r,i)+')'+x:!i&&x&&Math.abs(r)===1?(r<0?'−':'')+x:complex(r,i)+x}).reverse().filter(Boolean).join(' + ').replaceAll(' + −',' − ');
 const factor=groups.map(q=>q.k==='p'
   ?'[(x '+(q.u<0?'+ ':'− ')+fmt(Math.abs(q.u))+')² '+(q.s<0?'− ':'+ ')+fmt(Math.abs(q.s))+']'
   :q.v?'[x − ('+complex(q.u,q.v)+')]':q.u?'(x '+(q.u<0?'+ ':'− ')+fmt(Math.abs(q.u))+')':'x');
 const summary=groups.map((q,i)=>{const rr=markers.filter(r=>r.i===i);return rr.map(r=>complex(r.re,r.im)).join(' and ');});
 const [re,im]=alongReal(probe,a,groups), mod=Math.hypot(re,im);
 return <main>
 <header><img src="banner.png" alt="Thought Museum"/><div className="intro"><p className="eyebrow">RAMADYNE EXPLORATIONS / POLYNOMIALS</p><h1>Roots in Motion</h1><p>Move roots in the complex plane and watch what a polynomial does along the real axis.</p></div></header>
 <div className="bar">
   <label>Example<select value={preset} onChange={e=>setExample(e.target.value)}><option value="">Custom</option>{Object.keys(all).map(v=><option key={v}>{v}</option>)}</select></label>
   <Numeric label="Leading coefficient (real, nonzero)" value={a} commit={v=>{setA(v);setPreset('')}} min={-20} max={20} nonzero/>
   <label>Vertical scale<select value={ymax} onChange={e=>setY(+e.target.value)}>{[2,4,8,16,32,128,512,2048,8192,32768,262144].map(v=><option key={v} value={v}>{v.toLocaleString('en-US')}</option>)}</select></label>
   <span className="badge">Degree {n} / 6</span>
 </div>
 <div className="panes">
  <section><h2>1. Complex root plane</h2><p>Drag a root. Paired roots move together.</p><Plot mode="roots" {...{a,groups,markers,missing,selected,choose,update}}/>{markers.some(q=>Math.abs(q.re)>5||Math.abs(q.im)>5)&&<p className="status">A root is outside the displayed square.</p>}</section>
  <section><h2>2. Modulus: y = |p(x)|</h2><p>Always available. The input x is real.</p><Plot mode="mod" {...{a,groups,markers,missing,ymax,probe,onProbe}}/><p className="readout">|p({fmt(probe)})| = {fmt(mod)}</p></section>
  <section><h2>3. Real output: y = p(x)</h2><p>Shown only when p has real coefficients.</p><Plot mode="real" {...{a,groups,markers,missing,ymax,probe,onProbe}}/><p className="readout">{missing.length?'Real graph hidden':('p('+fmt(probe)+') = '+fmt(re))}</p></section>
 </div>
 <label className="probe-control">Probe both graphs at x = {fmt(probe)}<input type="range" min="-5" max="5" step=".05" value={probe} onChange={e=>onProbe(+e.target.value)}/></label>
 <div className="lower">
 <section><h2>Edit the roots</h2><div className="buttons">
   <button disabled={n>=6} onClick={()=>add({k:'r',u:0})}>Add real root</button>
   <button disabled={n>=6} onClick={()=>add({k:'c',u:0,v:1})}>Add free root</button>
   <button disabled={n>=5} onClick={()=>add({k:'p',u:0,s:1})}>Add pair</button>
   <button disabled={!missing.length||n+missing.length>6} onClick={()=>{setGroups([...groups,...missing.map(r=>({k:'c',u:r.re,v:-r.im}))]);setPreset('')}}>Add missing conjugates</button>
  </div>
  <div className="chips">{summary.map((s,i)=><button key={i} aria-pressed={selected===i} onClick={()=>choose(i)}>{i+1}. {s}</button>)}</div>
  {g&&<div className="editor">
   <Numeric label={g.k==='p'?'Pair center u':'Real part'} value={g.u} min={-5} max={5} commit={u=>update(selected,{u})}/>
   {g.k==='c'&&<Numeric label="Imaginary part" value={g.v} min={-5} max={5} commit={v=>update(selected,{v})}/>}
   {g.k==='p'&&<Numeric label="Pair parameter s" value={g.s} min={-25} max={25} commit={s=>update(selected,{s})}/>}
   <button className="quiet" onClick={()=>{setGroups(groups.filter((_,i)=>i!==selected));choose(Math.max(0,selected-1));setPreset('')}}>Remove selected</button>
  </div>}
  {g?.k==='p'&&<p className="status">This pair comes from (x − u)² + s: s &gt; 0 gives conjugates, s = 0 gives a double root, and s &lt; 0 gives two real roots. To move a real pair’s center, edit u.</p>}
 </section>
 <section><h2>Read the coefficients</h2>
  <p className="formula" aria-label="Expanded polynomial">p(x) = {formula}</p>
  <p className="status">Expanded coefficients are rounded for display.</p><p><strong>From the roots:</strong> {fmt(a)}{factor.length?' · '+factor.join(' · '):''}</p>
  <p className="condition"><strong>{missing.length?'Complex coefficients':'Real coefficients'}</strong>{missing.length?' · Missing conjugates for: '+missing.map(r=>complex(r.re,r.im)).join(', '):' · Every nonreal root has its conjugate, with matching multiplicity.'}</p>
  <details><summary>Why do the graphs behave differently?</summary><p>When the coefficients are real, |p(x)| is the real graph with its negative parts reflected upward. Without conjugate symmetry, p(x) may still be real at some individual inputs, but it is not a real-valued function on the whole real axis.</p><p>Try <strong>The collision</strong>. Change s from 1 to 0 to −1. Predict where the two roots will be and where the real graph will touch or cross the axis.</p></details>
 </section></div>
 <footer><a href="../">Ramadyne Explorations</a><span>Thought Museum · React lab</span></footer>
 </main>
}
createRoot(document.getElementById('root')).render(<App/>);

