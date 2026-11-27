import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import {bank,taxonomy,expected,slot,assemble,resolveTextList} from './bank.js';
import {makePDF} from './exports.js';
import './style.css';

function App(){
 const [mode,M]=useState('SAT'),[kind,K]=useState('practice'),[domain,D]=useState(''),[topic,T]=useState(''),[query,Q]=useState(''),[ids,S]=useState([]),[made,G]=useState(null),[key,V]=useState(false),[importRows,I]=useState([]),[fileMsg,F]=useState(''),[importBlock,B]=useState(false);
 const total=expected(mode,kind), term=query.trim().toLowerCase(), filtered=bank.filter(q=>(!domain||q.domain===domain)&&(!topic||q.topic===topic)&&(!term||[q.id,q.title,q.stem,q.topic,q.domain].join(' ').toLowerCase().includes(term)));
 const topics=domain?taxonomy[domain]:Object.values(taxonomy).flat();
 function move(i,d){let next=ids.slice();[next[i],next[i+d]]=[next[i+d],next[i]];S(next);}
 function generate(){G({rows:assemble(ids,mode,kind),mode,kind});V(false);}
 async function importFile(e){
  const file=e.target.files?.[0];e.target.value='';if(!file)return;
  if(file.size>65536){F('Text list is too large. Limit: 64 KB.');return;}
  try{
   const entries=resolveTextList(await file.text());
   const resolved=entries.filter(r=>r.status==='Resolved').map(r=>r.id);
   I(entries);S(resolved);G(null);B(entries.some(r=>r.status!=='Resolved'));
   F(resolved.length+' of '+entries.length+' nonblank lines resolved. Order preserved.');
  }catch{F('Could not read this text file.');}
 }
 function allowRepeated(){
  S(importRows.filter(r=>r.status==='Resolved'||r.status==='Duplicate').map(r=>r.id));B(false);
 }
 function exportOrder(){
  const url=URL.createObjectURL(new Blob([ids.map(id=>id+'.tex').join('\n')+'\n'],{type:'text/plain'}));
  const a=document.createElement('a');a.href=url;a.download='my_list.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 function download(k){makePDF(made.rows,{mode:made.mode,kind:made.kind,key:k}).save(made.mode.toLowerCase()+'-'+made.kind+(k?'-answer-key':'-questions')+'.pdf');}
 return <><header><div className="head"><img src={import.meta.env.BASE_URL+'thought-museum-banner.webp'} alt="Thought Museum"/><h1>Practice Sheet Generator</h1><p>Search a question bank, choose and order individual records, then download a question sheet and a separate matching answer key.</p></div></header>
 <main><section className="config"><h2>1. Choose a legacy format</h2><label>Exam format<select value={mode} onChange={e=>{M(e.target.value);G(null)}}><option>SAT</option><option>ACT</option></select></label><label>Worksheet length<select value={kind} onChange={e=>{K(e.target.value);G(null)}}><option value="practice">In-class practice (10)</option><option value="full">{mode==="SAT"?"SAT homework (58)":"ACT homework (60)"}</option></select></label>
 <p>{mode==='SAT'?(kind==='full'?'58 questions: 20 calculator-off, then 38 calculator-on. Student-produced responses occupy the final 5 and 8 positions of those sections.':'10 questions: first 4 calculator-off, next 6 calculator-on. All are multiple-choice.'):(kind==='full'?'60':'10')+' questions. Odd positions use A–E; even positions use F, G, H, J, K.'}</p><p>Historical formatting only. These are original math questions, not official or current SAT/ACT material.</p></section>
 <section className="bank"><h2>2. Browse the bank</h2><label>Search records<input type="search" value={query} onChange={e=>Q(e.target.value)} placeholder="Question text, topic, or record ID"/></label><div className="filters"><label>Domain<select value={domain} onChange={e=>{D(e.target.value);T('')}}><option value="">All domains</option>{Object.keys(taxonomy).map(x=><option key={x}>{x}</option>)}</select></label><label>Topic<select value={topic} onChange={e=>T(e.target.value)}><option value="">All topics</option>{topics.map(x=><option key={x}>{x}</option>)}</select></label></div>
 <p aria-live="polite">{filtered.length} of {bank.length} records</p>
 <button disabled={!filtered.some(x=>!ids.includes(x.id))||ids.length>=total} onClick={()=>S([...ids,...filtered.filter(x=>!ids.includes(x.id)).slice(0,total-ids.length).map(x=>x.id)])}>Add matching records up to required quantity</button>
 <ul className="records">{filtered.map(q=><li key={q.id}><small>{q.id} · {q.title} · {q.topic}</small><p>{q.stem}</p><button type="button" aria-label={'Add '+q.id} disabled={ids.includes(q.id)||ids.length>=total} onClick={()=>S([...ids,q.id])}>{ids.includes(q.id)?'Selected':'Add question'}</button></li>)}</ul></section>
 <section className="queue"><h2>3. Order the worksheet</h2>
 <details><summary>Import or export a legacy-format text list</summary><p>One filename per line. For the public bank use <code>TM-01-01.tex</code> or <code>TM-01-01</code>. Archived filenames resolve only in the private workbench. Nothing is uploaded. Import replaces the current order.</p>
 <label>Select a question list file<input type="file" accept=".txt,text/plain" onChange={importFile}/></label>
 <p aria-live="polite">{fileMsg}</p>
 {importRows.length>0&&<ul className="import-report">{importRows.map(r=><li key={r.line}>Line {r.line}: {r.raw} · {r.status}{r.status==='Resolved'?' · '+bank.find(q=>q.id===r.id).title:''}</li>)}</ul>}
 {importBlock&&<button onClick={()=>B(false)}>Continue with first occurrence of resolved records only</button>}{importBlock&&importRows.some(r=>r.status==='Duplicate')&&<button onClick={allowRepeated}>Keep repeated records and skip unresolved lines</button>}
 <button onClick={exportOrder} disabled={!ids.length}>Export ordered text list</button></details>
<p aria-live="polite">{ids.length} of {total} required records selected</p><p>Order determines section placement and answer labels. Move records before generating.</p><button onClick={()=>{S([]);B(false);I([]);F('')}} disabled={!ids.length&&!importRows.length}>Clear order</button><ol>{ids.map((id,i)=>{const p=slot(mode,kind,i);return <li key={id+'-'+i}><strong>{id}</strong> <small>{p.section} #{p.number} · {p.branch==='grid_in'?'Student-produced response':p.branch}</small><p>{bank.find(q=>q.id===id).stem}</p><div className="actions"><button aria-label={'Move '+id+' up'} disabled={i===0} onClick={()=>move(i,-1)}>Up</button><button aria-label={'Move '+id+' down'} disabled={i===ids.length-1} onClick={()=>move(i,1)}>Down</button><button aria-label={'Remove '+id} onClick={()=>S(ids.filter((_,index)=>index!==i))}>Remove</button></div></li>})}</ol><button disabled={ids.length!==total||importBlock} onClick={generate}>Generate question sheet and key</button></section>
 {made&&<section className="output"><h2>4. {made.mode} {made.kind==='full'?'full-length':'practice'} worksheet</h2><p>This output keeps the record order from the moment it was generated.</p><div className="actions"><button onClick={()=>download(false)}>Download question sheet PDF</button><button onClick={()=>download(true)}>Download separate answer key PDF</button><button onClick={()=>V(!key)} aria-expanded={key}>{key?'Show question sheet preview':'Show answer key preview'}</button></div><h3>{key?'Answer key':'Question sheet'} preview</h3>{[...new Set(made.rows.map(x=>x.section))].map(section=><div key={section}><h4>{section}</h4><ol>{made.rows.filter(x=>x.section===section).map(q=><li key={q.id+'-'+q.number} value={q.number}><small>{q.id} · {q.title}</small> {key?<>{q.answer} · {q.solution}</>:<>{q.stem}{q.choices?<ul className="choices">{q.choices.map((x,i)=><li key={x}>{q.labels[i]}) {x}</li>)}</ul>:<p>Student-produced response: __________</p>}</>}</li>)}</ol></div>)}</section>}
 <aside><p>Public bank: 160 original records across 20 topics. The private archive is not connected to the public site, and all public generation runs locally in your browser.</p></aside></main></>;
}
createRoot(document.getElementById('root')).render(<App/>);
