import React,{useState} from 'react';
import {createRoot} from 'react-dom/client';
import katex from 'katex';
import 'katex/dist/katex.min.css';
import './style.css';
import {topics,quantity,worksheet,latexSheet} from './model.js';

function MathText({tex}){return <span className="math" dangerouslySetInnerHTML={{__html:katex.renderToString(tex,{throwOnError:false,trust:false})}}/>}
function App(){
 const [topic,st]=useState('linear'),[count,sc]=useState(6),[seed,ss]=useState('1');
 const [cfg,setCfg]=useState({topic:'linear',count:6,seed:1}),[key,sk]=useState(false),[err,se]=useState('');
 const items=worksheet(cfg);
 function submit(e){e.preventDefault();try{const next={topic,count,seed:Number(seed)};worksheet(next);setCfg(next);sk(false);se('');}catch(a){se(a.message);}}
 function download(answers){const url=URL.createObjectURL(new Blob([latexSheet(cfg,answers)],{type:'application/x-tex'}));const a=document.createElement('a');a.href=url;a.download=cfg.topic+'-'+cfg.seed+(answers?'-with-key':'')+'.tex';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
 return <><header><div className="head"><img src={import.meta.env.BASE_URL+'thought-museum-banner.webp'} alt="Thought Museum"/><div className="site-label">THOUGHT MUSEUM / PORTFOLIO</div><h1>Practice Sheet Generator</h1><p>Build a reproducible math worksheet from original practice problems, then export the sheet or review its answer key.</p></div></header>
 <main>
 <section className="settings"><h2>1. Choose your practice</h2><form onSubmit={submit} noValidate>
 <label>Topic<select value={topic} onChange={e=>st(e.target.value)}>{Object.entries(topics).map(([id,label])=><option key={id} value={id}>{label}</option>)}</select></label>
 <label>Quantity of problems<select value={count} onChange={e=>sc(Number(e.target.value))}>{quantity.map(n=><option key={n}>{n}</option>)}</select></label>
 <label>Worksheet version<input type="number" min="1" max="999999" step="1" value={seed} onChange={e=>ss(e.target.value)} aria-describedby="version-help" /></label>
 <p className="help" id="version-help">Enter a whole number from 1 to 999999. The same selections reproduce the same sheet.</p>
 <button type="submit">Generate worksheet</button>{err&&<p role="alert">{err}</p>}</form></section>
 <section className="worksheet" aria-labelledby="worksheet-title"><div className="eyebrow">2. WORKSHEET PREVIEW</div><h2 id="worksheet-title">{topics[cfg.topic]}</h2>
 <p aria-live="polite">Version {cfg.seed} · {cfg.count} problems</p>
 <ol>{items.map((q,i)=><li key={i}>{q.stem}{q.expression&&<> <MathText tex={q.expression}/></>}<div className="writing" aria-hidden="true"/></li>)}</ol>
 <div className="actions"><button type="button" onClick={()=>window.print()}>Print / Save as PDF</button><button type="button" className="secondary" onClick={()=>download(false)}>Download worksheet LaTeX</button><button type="button" className="secondary" aria-expanded={key} aria-controls="answer-key" onClick={()=>sk(!key)}>{key?'Hide answer key':'Show answer key'}</button></div>
 <div id="answer-key" hidden={!key}><h3>Answer key</h3><ol>{items.map((q,i)=><li key={i}><MathText tex={q.answer}/>. {q.reasoning}</li>)}</ol><button type="button" className="secondary" onClick={()=>download(true)}>Download LaTeX with answer key</button></div>
 </section><aside><h2>About this edition</h2><p>This browser edition carries forward the original generator’s ordered questions, typeset worksheet and separate answer-key workflow. It runs locally in the browser and sends no worksheet selections to a server. These are independently written practice examples, not official test questions or an exam simulation.</p><p><a href={import.meta.env.BASE_URL+'sample-worksheet.pdf'}>Download a sample worksheet PDF with answer key</a></p><p><a href="https://github.com/palexander227/ramadyne-explorations/tree/practice-sheet-generator-v1.0.0/labs/practice-sheet-generator">Browse the source on GitHub</a> · <a href="https://github.com/palexander227/ramadyne-explorations/releases/download/practice-sheet-generator-v1.0.0/practice-sheet-generator-1.0.0.zip">Download source and compiled app (ZIP)</a></p></aside>
 </main></>;
}
createRoot(document.getElementById('root')).render(<App/>);
