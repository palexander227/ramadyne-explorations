import React,{useMemo,useState,useId,useEffect,useRef} from "react";
import {createRoot} from "react-dom/client";
import {GRID,DEFAULT_GRID,PRESETS,val,spline,reconstruct,geometric,length,xAt,graphBounds,areaPieces,parameter,customMinimum,switchX,polynomialTerms,monomialCoefficients,MAX_POLYNOMIAL_DEGREE} from "./model.mjs";
import {rational,visibleRuns,RATIONAL_EXAMPLES} from "./rational.mjs";
const names=["f","f′","f″"], hints=["Height","Slope of f","Slope of f′"], ink=["#185abb","#007c7c","#7345a6"];
const num=v=>!Number.isFinite(v)?"undefined":Math.abs(v)<0.0005?"0":Number(v.toFixed(3)).toString().replace("-","−");
const fine=v=>!Number.isFinite(v)?"undefined":v!==0&&Math.abs(v)<0.0005?v.toExponential(2).replaceAll("-","−"):num(v);
const identity={kind:"identity"}, sine={kind:"sine"};
const SEXTIC=[-36/128,0,49/128,0,-14/128,0,1/128];
const POWERS=Array.from({length:MAX_POLYNOMIAL_DEGREE+1},(_,i)=>MAX_POLYNOMIAL_DEGREE-i);
const ZERO_POLY=POWERS.map(()=>0);
const probe=[-2,0,2];
const emptyGuesses=()=>names.map(()=>[null,null,null]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const samples=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
const path=pts=>pts.map(([x,y],i)=>(i?"L":"M")+x.toFixed(2)+","+y.toFixed(2)).join(" ");
function Plot({ts,i,x,pick,hidden=false,given=false,area=false,yStart,sketch,edit,geometry,g,derivative,scale,guesses,domain,from=0}) {
 const uid=useId(),[drag,setDrag]=useState(null),W=geometry?560:400,H=geometry?458:226,l=43,r=11,t=12,b=29;
 const h=H-t-b,w=W-l-r, cx=val(ts,x);
 const runs=domain?visibleRuns(domain.roots):[[-4,4]];
 const drawn=runs.map(([a,b])=>samples(a,b,256).map(z=>[z,val(ts,z)]).filter(([,y])=>Number.isFinite(y)));
 const ys=drawn.flat().map(z=>z[1]).sort((a,b)=>a-b);
 const bounds=domain?ys.slice(Math.floor(ys.length*.06),Math.ceil(ys.length*.94)):ys;
 const visibleGuesses=(guesses??[]).filter(Number.isFinite);
 const xHalf=geometry?4.55:4,half=geometry?h*xHalf/w:0;
 const center=geometry?Math.round(cx/3)*3:0;
 const Y=geometry?[center-half,center+half]:hidden?graphBounds(visibleGuesses):drag?.range??scale??graphBounds([...bounds,...visibleGuesses],{sketch:!!sketch});
 const px=z=>l+(z+xHalf)/(2*xHalf)*w,py=y=>t+clamp((Y[1]-y)/(Y[1]-Y[0]),-1000,1000)*h;
 const xp=px(x),yp=py(cx);
 const dy=geometry?1:Math.max(1,10**Math.floor(Math.log10((Y[1]-Y[0])/5)));
 const dY=geometry?1:[1,2,5,10].map(z=>z*dy).find(z=>z>=(Y[1]-Y[0])/5)??10*dy;
 const labels=Array.from({length:1+Math.max(0,Math.floor(Y[1]/dY)-Math.ceil(Y[0]/dY))},(_,j)=>(j+Math.ceil(Y[0]/dY))*dY);
 const tangent=geometry?g.T:null, normal=geometry?g.N:null,rad=geometry&&Math.abs(g.k)>1e-10?1/g.k:null;
 const unit=w/(2*xHalf);
 function fromPointer(e) {
  const svg=e.currentTarget, m=svg.getScreenCTM();
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse());
  return [(p.x-l)/w*(2*xHalf)-xHalf,Y[1]-(p.y-t)/h*(Y[1]-Y[0])];
 }
 function onDown(e) {
  if(hidden||!pick)return;
  const [z,y]=fromPointer(e); if(z < -xHalf || z > xHalf || y<Y[0] || y>Y[1])return; const idx=Math.round(z+4);
  if(sketch&&idx>=0&&idx<9&&Math.abs(z-GRID[idx])<0.22&&Math.abs(y-sketch[idx])<1.1){
   e.currentTarget.setPointerCapture(e.pointerId);setDrag({index:idx,range:Y});
  }else pick(+clamp(z,-4,4).toFixed(2));
 }
 function onMove(e){
  if(drag===null)return;
  const [,y]=fromPointer(e);edit(drag.index,Math.round(clamp(y,-6,6)*4)/4);
 }
 return <div className={"plot-card "+(given?"given ":"")+(geometry?"geo-plot":"")}>
 {!geometry&&<div className="plot-title"><strong style={{color:ink[i]}}>{names[i]}</strong><span>{hints[i]}</span><b>{given?"GIVEN":hidden?"HIDDEN":"RECONSTRUCTED"}</b></div>}
 <svg className={sketch?"sketch":""} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={geometry?"Graph of f with tangent, normal, and fitting circle":`Graph of ${names[i]}${hidden?", hidden":` at x ${num(x)} value ${Number.isFinite(cx)?num(cx):"undefined"}`}`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={()=>setDrag(null)} onPointerCancel={()=>setDrag(null)}>
 <defs><clipPath id={uid}><rect x={l} y={t} width={w} height={h}/></clipPath><pattern id={uid+"minus"} patternUnits="userSpaceOnUse" width="6" height="6"><rect width="6" height="6" fill="#8252ac24"/><path d="M-2 2L2 -2 M0 6L6 0 M4 8L8 4" stroke="#8252ac" strokeWidth="1.2"/></pattern><marker id={uid+"arrow"} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7Z" fill="#27375d"/></marker></defs>
 <rect x={l} y={t} width={w} height={h} fill="#f4f9ff"/>
 {GRID.map(z=><g key={z}><line x1={px(z)} x2={px(z)} y1={t} y2={H-b} className={z===0?"axis":"gridline"}/>{(geometry||z%2===0)&&<text x={px(z)} y={H-9} textAnchor="middle">{num(z)}</text>}</g>)}
 {labels.map(y=><g key={y}><line x1={l} x2={W-r} y1={py(y)} y2={py(y)} className={y===0?"axis":"gridline"}/><text x={l-6} y={py(y)+4} textAnchor="end">{num(y)}</text></g>)}
 {!hidden&&<g clipPath={`url(#${uid})`}>
 {area&&x!==from&&Number.isFinite(from)&&samples(from,x,78).slice(1).map((z,j)=>{const prev=from+(x-from)*j/78;const a=val(ts,prev),b=val(ts,z);return areaPieces(prev,z,a,b,Math.sign(x-from)).filter(part=>part.sign).map(({from,to,y0,y1,sign},k)=><path key={j+":"+k} d={path([[px(from),py(0)],[px(from),py(y0)],[px(to),py(y1)],[px(to),py(0)]])+"Z"} fill={sign>0?"#008b8b40":`url(#${uid}minus)`} data-area-sign={sign}/>)})}
 {rad!==null&&Math.abs(rad)<=30&&<circle cx={px(x+rad*normal[0])} cy={py(cx+rad*normal[1])} r={Math.abs(rad)*unit} fill="none" stroke="#a25a0b" strokeWidth="1.7" strokeDasharray="6 4" data-testid="osculating-circle"/>}
 <line x1={xp} x2={xp} y1={t} y2={H-b} stroke="#657891" strokeDasharray="4 4"/>
 {domain?.roots.filter(r=>r.x>=-4&&r.x<=4).map(r=><line key={r.x} x1={px(r.x)} x2={px(r.x)} y1={t} y2={H-b} stroke="#a55024" strokeDasharray="3 5" data-domain-break="true"/>)}
 {drawn.map((row,j)=><path key={j} d={path(row.map(([z,y])=>[px(z),py(y)]))} stroke={ink[i]} fill="none" strokeWidth="2.6" vectorEffect="non-scaling-stroke" data-curve-branch="true"/>)}
 {given&&domain?.roots.filter(r=>r.order===0&&r.x>=-4&&r.x<=4).map(r=><circle key={r.x} data-hole="true" cx={px(r.x)} cy={py(domain.raw(0,r.x))} r="5" fill="white" stroke={ink[i]} strokeWidth="2"/>)}
 {Number.isFinite(derivative)&&<line x1={px(x-8)} x2={px(x+8)} y1={py(cx-8*derivative)} y2={py(cx+8*derivative)} className="slope-line" />}
 {geometry&&<><line x1={px(x-6*tangent[0])} y1={py(cx-6*tangent[1])} x2={px(x+6*tangent[0])} y2={py(cx+6*tangent[1])} stroke="#476187" strokeWidth="1.5" strokeDasharray="5 5"/>{[[tangent,"T"],[normal,"N"]].map(([vec,lab])=><g key={lab}><line x1={xp} y1={yp} x2={px(x+vec[0]*0.95)} y2={py(cx+vec[1]*0.95)} stroke="#27375d" strokeWidth="2" markerEnd={`url(#${uid}arrow)`}/><text x={px(x+vec[0]*1.2)} y={py(cx+vec[1]*1.2)} textAnchor="middle" className="vector-label">{lab}</text></g>)}</>}
 {sketch&&GRID.map((z,j)=><circle key={z} cx={px(z)} cy={py(sketch[j])} r="5" fill="white" stroke={ink[i]} strokeWidth="2"/>)}
 {Number.isFinite(yStart)&&<rect x={px(from)-4} y={py(yStart)-4} width="8" height="8" fill="white" stroke={ink[i]} strokeWidth="2"/>}
 {Number.isFinite(cx)&&<circle cx={xp} cy={yp} r="4.8" fill={ink[i]} stroke="white" strokeWidth="1.4"/>}
 </g>}
 {(guesses??[]).map((v,j)=>Number.isFinite(v)&&<g key={j} clipPath={`url(#${uid})`}><path d={`M ${px(probe[j])-5} ${py(v)-5} l 10 10 m -10 0 l 10 -10`} className="guess-mark"/></g>)}
 {hidden&&visibleGuesses.length===0&&<text x={(l+W-r)/2} y={t+18} textAnchor="middle" className="hidden-label">Predict the shape first</text>}
 </svg>
 {!geometry&&<output className="fig-value">{hidden?"Reveal to compare":`${names[i]}(${num(x)}) = ${Number.isFinite(cx)?num(cx):"undefined"}`}</output>}
 </div>;
}
function Formula({ts,i,label}) {
 const c=monomialCoefficients(ts);
 if(!c)return null;
 const display=x=>Number(x.toPrecision(7));
 const rounded=c.some(([,x])=>Math.abs(x-display(x))>Number.EPSILON*Math.abs(x)*4);
 return <div className="formula-line"><math aria-label={`Polynomial formula for ${label??names[i]}`}>
  <mi>{label??names[i]}</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>{rounded?"≈":"="}</mo>
  {c.length===0?<mn>0</mn>:c.map(([n,v],j)=><mrow key={n}>
   {(v<0||j>0)&&<mo>{v<0?"−":"+"}</mo>}
   {(n===0||Math.abs(v)!==1)&&<mn>{display(Math.abs(v))}</mn>}
   {n===1?<mi>x</mi>:n>1?<msup><mi>x</mi><mn>{n}</mn></msup>:null}
  </mrow>)}</math><span>{c.length?`Degree ${c[0][0]}`:"Zero polynomial"}</span></div>;
}
function NumberField({label,value,set,min,max,blank=false}){
 const [draft,sd]=useState(value===null?"":String(value)), cancel=useRef(false);
 useEffect(()=>{sd(value===null?"":String(value));},[value]);
 function finish(){
  if(cancel.current){cancel.current=false;sd(value===null?"":String(value));return;}
  const raw=draft.trim().replaceAll("−","-");
  const v=/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)?Number(raw):NaN;
  const next=!raw&&blank?null:Number.isFinite(v)?clamp(v,min,max):value;
  set(next);sd(next===null?"":String(next));
 }
 return <input aria-label={label} className="number-entry" type="text" inputMode="decimal" value={draft}
 onChange={e=>sd(e.target.value)} onBlur={finish}
 onKeyDown={e=>{if(e.key==="Enter"){e.preventDefault();e.currentTarget.blur();}if(e.key==="Escape"){cancel.current=true;e.currentTarget.blur();}}}/>;
}
function Slider({name,value,set,min=-4,max=4,step=0.05}){
 return <label className="slider"><span>{name} <output>{num(value)}</output></span><input aria-label={name} type="range" min={min} max={max} step={step} value={value} onChange={e=>set(+e.target.value)}/></label>;
}
function App(){
 const [mode,sm]=useState(0),[preset,sp]=useState("wave"),[ys,sy]=useState(DEFAULT_GRID),[x,sx]=useState(1),[f0,sf]=useState(0),[p0,ss]=useState(0),[hide,sh]=useState(false),[reveal,sr]=useState([]),[map,smMap]=useState(identity),[answer,sa]=useState(false);
 const [rat,setRat]=useState(RATIONAL_EXAMPLES["Two poles"]),[initial,setInitial]=useState({});
 const [poly,setPoly]=useState(SEXTIC);
 const [guesses,sg]=useState(emptyGuesses),[tangents,st]=useState(true),[scales,sl]=useState(null);
 const [hold,setHold]=useState("x"),[author,setAuthor]=useState(false),[a,setA]=useState(.3),[b,setB]=useState(0);
 const customValid=customMinimum(a,b)>1e-8;
 const changeMap=next=>{sx(switchX(x,map,next,hold));smMap(next);};
 const resetMap=()=>{smMap(identity);setHold("x");setAuthor(false);setA(.3);setB(0);};
 const restartPrediction=()=>{sr([]);sg(emptyGuesses());sl(null);};
 const ratModel=useMemo(()=>preset==="rational"?rational(rat.p,rat.q):null,[preset,rat]);
 const invalidRational=preset==="rational"&&!ratModel;
 const component=ratModel?.locate(x);
 const from=ratModel?ratModel.intervals[component]?.anchor:0;
 const outOfDomain=!!ratModel&&component===-1;
 const initialHere=initial[component]??{height:0,slope:0};
 const updateInitial=(key,v)=>setInitial(old=>({...old,[component]:{...initialHere,[key]:v}}));
 const set=useMemo(()=>ratModel?ratModel.reconstruct(mode,initial):reconstruct(mode,preset==="sketch"?spline(ys):preset==="polynomial"?polynomialTerms(poly):PRESETS[preset].terms,f0,p0),[mode,preset,ys,poly,f0,p0,ratModel,initial]);
 const f=val(set[0],x),p=val(set[1],x),q=val(set[2],x);
 const hidden=i=>i!==mode&&hide&&!reveal.includes(i);
 const g=outOfDomain||invalidRational?null:geometric(set[1],set[2],x,map), s=g?length(set[1],x,from):NaN;
 const stepPoint=d=>xAt(clamp(g.t+d,-4,4),map);
 const crosses=d=>!!ratModel&&ratModel.locate(stepPoint(d))!==component;
 const edit=(j,y)=>sy(old=>old.map((z,k)=>j===k?y:z));
 function reset(){setRat(RATIONAL_EXAMPLES["Two poles"]);setInitial({});setPoly(SEXTIC);restartPrediction();st(true);sm(0);sp("wave");sy(DEFAULT_GRID);sx(1);sf(0);ss(0);sh(false);sr([]);resetMap();sa(false);}
 return <>
 <header><img src="./banner.png" alt="Thought Museum"/><div className="title wrap"><div><p className="overline">DIFFERENTIAL GEOMETRY · LAB 01</p><h1>From slope to curvature</h1><p>Start with a graph of <i>f</i>, <i>f′</i>, or <i>f″</i>. Reconstruct the other two, then ask what the derivatives tell you about the shape of the curve.</p></div><nav aria-label="Lab sections"><a href="#reconstruct">Reconstruct the graphs</a><a href="#curve">Study the curve</a></nav></div></header>
 <main className="wrap">
 <section id="reconstruct">
 <h2>1. Reconstruct the graphs</h2>
 <div className="control-panel">
 <div className="controls"><fieldset><legend>Which graph are you given?</legend><div className="seg">{names.map((n,i)=><button key={n} aria-pressed={mode===i} onClick={()=>{sm(i);restartPrediction()}}>Given {n}</button>)}</div></fieldset>
 <label>Shape of the given graph<select value={preset} onChange={e=>{sp(e.target.value);restartPrediction()}}>{Object.entries(PRESETS).map(([k,v])=><option key={k} value={k}>{v.name}</option>)}</select></label>
 <div className="action"><label className="check"><input type="checkbox" checked={hide} onChange={e=>{sh(e.target.checked);restartPrediction()}}/> Predict before revealing</label><button className="quiet" onClick={reset}>Reset lab</button></div></div>
 <div className="fine-controls"><Slider name="Inspect x" value={x} set={sx} step={.01}/>
 {mode>0&&!invalidRational&&!outOfDomain&&<Slider name={ratModel?`Starting height f(${num(from)})`:"Starting height f(0)"} value={ratModel?initialHere.height:f0} set={ratModel?v=>updateInitial("height",v):sf} min={-6} max={6}/>}
 {mode===2&&!invalidRational&&!outOfDomain&&<Slider name={ratModel?`Starting slope f′(${num(from)})`:"Starting slope f′(0)"} value={ratModel?initialHere.slope:p0} set={ratModel?v=>updateInitial("slope",v):ss} min={-6} max={6}/>}
 </div>
 <div className="view-options"><label className="check"><input type="checkbox" checked={tangents} onChange={e=>st(e.target.checked)}/> Show tangent lines</label><label className="check"><input type="checkbox" disabled={hide||preset==="sketch"||preset==="rational"} checked={!!scales} onChange={e=>sl(e.target.checked?set.map(terms=>graphBounds(samples(-4,4,256).map(z=>val(terms,z)))):null)}/> Lock vertical scales</label></div>
 <p className="callout">{preset==="rational"?"Work one interval at a time. No derivative or antiderivative is drawn through an excluded input.":["A differentiable graph determines its slope. Differentiate again to get the rate of change of that slope.","A slope graph determines changes in height, not the starting height. Move f(0): the entire graph shifts without changing f′.","A second derivative determines changes in slope, not the initial slope or height. Change either starting value while keeping f″ fixed."][mode]}</p>
 {preset==="rational"&&<div className="polynomial-editor"><strong>Rational input for {names[mode]}</strong>
 <p className="foot">Enter numerator degree 1–3 and denominator degree 1–2. Use zero for missing powers. These coefficients define the given graph; the reconstructed graphs need not be rational.</p>
 <div className="seg">{Object.entries(RATIONAL_EXAMPLES).map(([label,value])=><button className="quiet" key={label} onClick={()=>{setRat(value);setInitial({});restartPrediction();}}>{label}</button>)}</div>
 {["p","q"].map(key=><fieldset key={key}><legend>{key==="p"?"Numerator P(x)":"Denominator Q(x)"}</legend><div className="knots">{rat[key].map((_,i)=>rat[key].length-i-1).map(j=><label key={j}>{j===0?"Constant":<span><i>x</i>{j>1&&<sup>{j}</sup>}</span>}<NumberField label={`${key==="p"?"Numerator":"Denominator"} coefficient ${j}`} value={rat[key][j]} min={-100} max={100} set={v=>{setRat(old=>({...old,[key]:old[key].map((w,i)=>i===j?v:w)}));setInitial({});restartPrediction();}}/></label>)}</div></fieldset>)}
 {invalidRational?<p role="alert">Enter a nonconstant numerator and denominator within the degree limits.</p>:<><div className="rational-form"><Formula ts={polynomialTerms(rat.p)} label="P"/><Formula ts={polynomialTerms(rat.q)} label="Q"/></div>
 <p className="foot">{ratModel.roots.length?"Excluded inputs for the given graph: "+ratModel.roots.map(r=>`x = ${fine(r.x)} (${r.order===0?"hole":r.order===2?"double pole":"pole"})`).join("; ")+". Dashed vertical markers show exclusions, not necessarily asymptotes on the other graphs.":"No real denominator zeros."}</p>
 {ratModel.roots.length>0&&<div className="seg">{ratModel.intervals.filter(j=>j.visible).map(j=><button className="quiet" key={j.index} aria-pressed={component===j.index} onClick={()=>sx(j.anchor)}>Inspect interval {j.index+1}</button>)}{ratModel.roots.filter(r=>r.x>=-4&&r.x<=4).map(r=><button className="quiet" key={r.x} onClick={()=>sx(r.x)}>Inspect excluded x = {fine(r.x)}</button>)}</div>}
 {mode>0&&!outOfDomain&&<p className="foot">Starting values are for this interval only, at x = {fine(from)}. Other intervals have independent starting values.</p>}</>}
 </div>}
 {preset==="polynomial"&&<div className="polynomial-editor"><strong>Coefficients of the given graph {names[mode]}</strong>
 <p className="foot">Edit any coefficient and press Enter or Tab. Use zero for any missing power. The input can have degree at most {MAX_POLYNOMIAL_DEGREE}; when a derivative is given, integrating it can raise the degree.</p>
 <div className="knots">{POWERS.map(j=><label key={j}>{j===0?"Constant":<span><i>x</i>{j>1&&<sup>{j}</sup>}</span>}<NumberField label={j===0?"Constant coefficient":`Coefficient of x^${j}`} value={poly[j]} min={-100} max={100} set={v=>{setPoly(old=>old.map((z,k)=>k===j?v:z));restartPrediction();}}/></label>)}</div>
 <div className="seg"><button className="quiet" onClick={()=>{setPoly(SEXTIC);restartPrediction();}}>Load sample sextic</button><button className="quiet" onClick={()=>{setPoly(ZERO_POLY);restartPrediction();}}>Clear coefficients</button></div>
 </div>}
 </div>
 {!invalidRational&&<div className="plots">{set.map((terms,i)=><div key={i}>
 <Plot ts={terms} i={i} x={x} pick={sx} given={i===mode} hidden={hidden(i)} domain={ratModel} from={from} area={i>0&&i<=mode&&!outOfDomain} scale={scales?.[i]} guesses={hide&&i!==mode?guesses[i]:null} derivative={tangents&&i<2&&!hidden(i+1)?val(set[i+1],x):undefined} yStart={outOfDomain?undefined:i===0&&mode>0?(ratModel?initialHere.height:f0):i===1&&mode===2?(ratModel?initialHere.slope:p0):undefined} sketch={i===mode&&preset==="sketch"?ys:null} edit={edit}/>
 {preset==="polynomial"&&!hidden(i)&&<Formula ts={terms} i={i}/>}
 {hide&&i!==mode&&<div className="prediction"><p>Estimate {names[i]} at three points.</p><div className="knots">{probe.map((z,j)=><label key={z}>x = {num(z)}<NumberField label={`Estimate ${names[i]} at x ${z}`} blank value={guesses[i][j]} min={-1000} max={1000} set={v=>sg(old=>old.map((row,k)=>k===i?row.map((oldV,h)=>h===j?v:oldV):row))}/></label>)}</div>{!hidden(i)&&<p className="foot">Model values: {probe.map(z=>num(val(terms,z))).join(", ")}.</p>}<button className="reveal" onClick={()=>sr(old=>old.includes(i)?old.filter(j=>j!==i):[...old,i])}>{hidden(i)?"Reveal":"Hide"} {names[i]}</button></div>}
 </div>)}</div>}
 <p className="foot">The plots share the same horizontal scale. Vertical scales are independent. The slope of a dashed tangent equals the height on the next plot. Select a point on any visible plot or use <b>Inspect x</b>.</p>
 {preset==="sketch"&&<details open><summary>Draw your own given graph</summary><p>Drag a handle vertically, or edit its height below. The lab joins the nine points with quintic pieces that match in height, slope, and second derivative. You are differentiating that smooth fit, not the straight lines between the handles. Its second derivative can curve between knots.</p><button className="quiet" onClick={()=>{sy(GRID.map(z=>z**4/64));restartPrediction();}}>Use quartic sample heights</button><div className="knots">{ys.map((y,j)=><label key={j}>x = {num(GRID[j])}<NumberField label={`Given height at x ${GRID[j]}`} value={y} min={-6} max={6} set={v=>edit(j,v)}/></label>)}</div></details>}
 {mode>0&&!invalidRational&&!outOfDomain&&<div className="note"><strong>From area to change.</strong> The shading runs from {fine(from)} to <i>x</i>. Solid shading adds; striped shading subtracts. When traveling to the left from the starting point, area below the axis adds and area above subtracts. {!hidden(0)&&<span>Change in height: <b>{num(f-val(set[0],from))}</b>. </span>}{mode===2&&!hidden(1)&&<span>Change in slope: <b>{num(p-val(set[1],from))}</b>.</span>}</div>}
 <details><summary>What can one graph determine?</summary><p><b>Given f:</b> At points where the derivatives exist, f′ and f″ are determined.</p><p><b>Given f′:</b> Two possible graphs of f can differ only by a constant on an interval.</p><p><b>Given f″:</b> Two possible graphs of f can differ by an affine function, a + bx. Choosing f(0) and f′(0) fixes it. A zero of f′ can be a flat inflection rather than a turn; a zero of f″ alone does not imply an inflection.</p></details>
 </section>
 <section id="curve">
 <h2>2. The curve and its parametrization</h2>
 <p className="intro">The graph is the set of points <i>(x, f(x))</i>. A parametrization assigns a time to each point: <i>γ(t) = (φ(t), f(φ(t)))</i>. Choosing a new clock does not require moving to a new point.</p>
 {invalidRational||outOfDomain?<div className="note">{invalidRational?"Enter a valid rational function to see its curve.":"This x is excluded. Choose another x or an interval above to inspect the curve."}</div>:hidden(0)||hidden(1)||hidden(2)?<div className="note">Reveal all the reconstructed graphs above to explore the curve and its geometry.</div>:<div className="geometry">
 <Plot ts={set[0]} i={0} x={x} pick={sx} geometry g={g} domain={ratModel}/>
 <div className="geo-controls">
 <fieldset><legend>1. When you change the map, what stays fixed?</legend><div className="seg"><button aria-pressed={hold==="x"} onClick={()=>setHold("x")}>Same point</button><button aria-pressed={hold==="t"} onClick={()=>setHold("t")}>Same t</button></div></fieldset>
 <p className="foot">{hold==="x"?"Keep x fixed. The new map can assign that point a different t.":"Keep t fixed. The new map can send that t to a different point."}</p>
 <fieldset><legend>2. Choose or define the map x = φ(t)</legend><div className="seg">
 <button aria-pressed={map.kind==="identity"} onClick={()=>changeMap(identity)}>Identity</button>
 <button aria-pressed={map.kind==="sine"} onClick={()=>changeMap(sine)}>Sine preset</button>
 <button aria-expanded={author} onClick={()=>setAuthor(!author)}>{author?"Close custom editor":"Define your own"}</button>
 </div></fieldset>
 {author&&<div className="custom-map"><p><i>φ(t) = t + a(t² − 16)/4 + bt(t² − 16)/16</i></p>
 <p className="foot">Edit the coefficients. Every map in this family shares the same endpoints. This lab accepts only maps with φ′ &gt; 0 throughout [−4, 4], so travel stays regular and left to right.</p>
 <div className="knots"><label>Coefficient a<NumberField label="Coefficient a" value={a} min={-4} max={4} set={setA}/></label><label>Coefficient b<NumberField label="Coefficient b" value={b} min={-4} max={4} set={setB}/></label></div>
 <p className="foot" aria-live="polite">{customValid?`Minimum φ′ = ${fine(customMinimum(a,b))}. Press Apply to use this map.`:"This draft stops or reverses direction somewhere. Change the coefficients before applying it."}</p>
 <button disabled={!customValid} onClick={()=>changeMap({kind:"custom",a,b})}>Apply custom map</button></div>}
 <p className="active-map"><b>Active map:</b> {map.kind==="custom"?`Custom: a = ${num(map.a)}, b = ${num(map.b)}`:map.kind==="sine"?"φ(t) = t + (3.2/π) sin(πt/4)":"φ(t) = t"}</p>
 <fieldset><legend>3. Choose where to inspect the curve</legend>
 {hold==="x"?<Slider name="Inspect position x" value={x} set={sx} step={.01}/>:<Slider name="Inspect clock t" value={g.t} set={t=>sx(xAt(t,map))} step={.01}/>}
 </fieldset>
 <div className="seg parameter-steps"><button onClick={()=>sx(stepPoint(-.25))} disabled={x<=-4||crosses(-.25)}>Move back 0.25 in t</button><button onClick={()=>sx(stepPoint(.25))} disabled={x>=4||crosses(.25)}>Move forward 0.25 in t</button></div>
 <p className="foot" data-testid="identity-comparison">{hold==="x"?`With the identity map, this same point has t = ${num(x)} and speed ${num(Math.hypot(1,p))}.` : !Number.isFinite(val(set[0],g.t)) ? "With the identity map at this t, x is excluded." :`With the identity map at the same t, the point is (${num(g.t)}, ${num(val(set[0],g.t))}). Comparing different points need not give the same curvature.`}</p>
 <dl className="stats">
 <div><dt>Parameter t</dt><dd>{num(g.t)}</dd></div><div><dt>Point</dt><dd>({num(x)}, {num(f)})</dd></div>
 <div><dt>Velocity γ′(t)</dt><dd>({num(g.v[0])}, {num(g.v[1])})</dd></div><div><dt>Speed</dt><dd>{num(g.speed)}</dd></div>
 <div><dt>Unit tangent T</dt><dd>({num(g.T[0])}, {num(g.T[1])})</dd></div><div><dt>Left unit normal N</dt><dd>({num(g.N[0])}, {num(g.N[1])})</dd></div>
 <div><dt>Signed curvature κ</dt><dd>{fine(g.k)}</dd></div><div><dt>Oriented arc length from {fine(from)}</dt><dd>{num(s)}</dd></div>
 </dl>
 <p className="foot">{g.k===0?"At this point the curvature is zero: no finite osculating circle.":Math.abs(g.k)<1/30?"The osculating circle is too large to draw at this scale.":"The dashed circle has the same tangent and signed curvature at the selected point."} The curve view uses equal horizontal and vertical units.</p>
 </div>
 </div>}
 <details><summary>Why this curvature formula?</summary><p>Write θ for the angle of the unit tangent. Signed curvature is the change in θ per unit arc length. For the left-to-right graph, θ = arctan(f′) and ds/dx = √(1 + (f′)²), so dividing dθ/dx by ds/dx gives:</p>
 <math display="block"><mi>κ</mi><mo>=</mo><mfrac><msup><mi>f</mi><mo>″</mo></msup><msup><mrow><mo>(</mo><mn>1</mn><mo>+</mo><msup><mrow><mo>(</mo><msup><mi>f</mi><mo>′</mo></msup><mo>)</mo></mrow><mn>2</mn></msup><mo>)</mo></mrow><mfrac><mn>3</mn><mn>2</mn></mfrac></msup></mfrac></math>
 <p>For an orientation-preserving change of parameter, both dθ/dt and ds/dt acquire the same positive factor. Their ratio is unchanged. Changing f′(0) is not a change of parameter: it changes the graph itself and can change its curvature.</p></details>
 <div className="investigate"><h3>One experiment</h3><p>Give <i>f″</i> a positive constant shape. Set <i>f′(0)</i> to zero and inspect <i>x = 0</i>. Now change the starting slope without changing <i>f″</i>. What happens to curvature? Compare with changing only the travel speed.</p><button onClick={()=>{restartPrediction();sm(2);sp("constant");sf(0);ss(0);sx(0);sh(false);sr([]);resetMap();sa(false);document.getElementById("reconstruct").scrollIntoView()}}>Load the experiment</button> <button className="quiet" aria-expanded={answer} onClick={()=>sa(!answer)}>{answer?"Hide explanation":"Check the reasoning"}</button>{answer&&<p>With f″ = 1.5, the curvature at zero is 1.5 when f′(0) = 0. If f′(0) = 1 it is 1.5/(2√2), about 0.530. Changing only the travel speed leaves both results unchanged.</p>}</div>
 </section>
 <footer>Thought Museum · Version 1.6.0 · An original exploration in the spirit of Spivak’s <a href="https://mathpop.com/pages/spivak-differential-geometry-vol-2-table-of-contents">classical theory of curves</a>.</footer>
 </main>
 </>;
}
createRoot(document.getElementById("root")).render(<App/>);
