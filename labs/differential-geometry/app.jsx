import React,{useMemo,useState,useId} from "react";
import {createRoot} from "react-dom/client";
import {GRID,DEFAULT_GRID,PRESETS,val,spline,reconstruct,geometric,length} from "./model.mjs";
const names=["f","f′","f″"], hints=["Height","Slope of f","Slope of f′"], ink=["#185abb","#007c7c","#7345a6"];
const num=v=>Math.abs(v)<0.0005?"0":Number(v.toFixed(3)).toString().replace("-","−");
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const samples=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
const path=pts=>pts.map(([x,y],i)=>(i?"L":"M")+x.toFixed(2)+","+y.toFixed(2)).join(" ");
function Plot({ts,i,x,pick,hidden=false,given=false,area=false,yStart,slopeStart,sketch,edit,geometry,g}) {
 const uid=useId(),[drag,setDrag]=useState(null),W=geometry?560:400,H=geometry?458:226,l=43,r=11,t=12,b=29;
 const h=H-t-b,w=W-l-r, cx=val(ts,x);
 const sampled=samples(-4,4,256).map(z=>[z,val(ts,z)]);
 const high=Math.max(1,...sampled.map(z=>z[1])),low=Math.min(-1,...sampled.map(z=>z[1]));
 const xHalf=geometry?4.55:4,half=geometry?h*xHalf/w:0;
 const center=geometry?Math.round(cx/3)*3:0;
 const Y=geometry?[center-half,center+half]:sketch?[-6.5,6.5]:[low-(high-low)*0.11,high+(high-low)*0.11];
 const px=z=>l+(z+xHalf)/(2*xHalf)*w,py=y=>t+(Y[1]-y)/(Y[1]-Y[0])*h;
 const clip=(a,b)=>clamp(a,b[0],b[1]);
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
  const [z,y]=fromPointer(e); const idx=Math.round(z+4);
  if(sketch&&idx>=0&&idx<9&&Math.abs(z-GRID[idx])<0.22&&Math.abs(y-sketch[idx])<1.1){
   e.currentTarget.setPointerCapture(e.pointerId);setDrag(idx);
  }else pick(+clamp(z,-4,4).toFixed(2));
 }
 function onMove(e){
  if(drag===null)return;
  const [,y]=fromPointer(e);edit(drag,Math.round(clamp(y,-6,6)*4)/4);
 }
 return <div className={"plot-card "+(given?"given ":"")+(geometry?"geo-plot":"")}>
 {!geometry&&<div className="plot-title"><strong style={{color:ink[i]}}>{names[i]}</strong><span>{hints[i]}</span><b>{given?"GIVEN":hidden?"HIDDEN":"RECONSTRUCTED"}</b></div>}
 <svg className={sketch?"sketch":""} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={geometry?"Graph of f with tangent, normal, and fitting circle":`Graph of ${names[i]}${hidden?", hidden":` at x ${num(x)} value ${num(cx)}`}`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={()=>setDrag(null)} onPointerCancel={()=>setDrag(null)}>
 <defs><clipPath id={uid}><rect x={l} y={t} width={w} height={h}/></clipPath><marker id={uid+"arrow"} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7Z" fill="#27375d"/></marker></defs>
 <rect x={l} y={t} width={w} height={h} fill="#f4f9ff"/>
 {GRID.map(z=><g key={z}><line x1={px(z)} x2={px(z)} y1={t} y2={H-b} className={z===0?"axis":"gridline"}/>{(geometry||z%2===0)&&<text x={px(z)} y={H-9} textAnchor="middle">{num(z)}</text>}</g>)}
 {!hidden&&labels.map(y=><g key={y}><line x1={l} x2={W-r} y1={py(y)} y2={py(y)} className={y===0?"axis":"gridline"}/><text x={l-6} y={py(y)+4} textAnchor="end">{num(y)}</text></g>)}
 {!hidden&&<g clipPath={`url(#${uid})`}>
 {area&&x!==0&&samples(0,x,78).slice(1).map((z,j)=>{const prev=x*j/78;const a=val(ts,prev),b=val(ts,z);return <path key={j} d={path([[px(prev),py(0)],[px(prev),py(a)],[px(z),py(b)],[px(z),py(0)]])+"Z"} fill={(a+b)/2>=0?"#008b8b33":"#8252ac33"}/>})}
 {rad!==null&&Math.abs(rad)<=30&&<circle cx={px(x+rad*normal[0])} cy={py(cx+rad*normal[1])} r={Math.abs(rad)*unit} fill="none" stroke="#a25a0b" strokeWidth="1.7" strokeDasharray="6 4" data-testid="osculating-circle"/>}
 <line x1={xp} x2={xp} y1={t} y2={H-b} stroke="#657891" strokeDasharray="4 4"/>
 <path d={path(sampled.map(([z,y])=>[px(z),py(y)]))} stroke={ink[i]} fill="none" strokeWidth="2.6" vectorEffect="non-scaling-stroke"/>
 {geometry&&<><line x1={px(x-6*tangent[0])} y1={py(cx-6*tangent[1])} x2={px(x+6*tangent[0])} y2={py(cx+6*tangent[1])} stroke="#476187" strokeWidth="1.5" strokeDasharray="5 5"/>{[[tangent,"T"],[normal,"N"]].map(([vec,lab])=><g key={lab}><line x1={xp} y1={yp} x2={px(x+vec[0]*0.95)} y2={py(cx+vec[1]*0.95)} stroke="#27375d" strokeWidth="2" markerEnd={`url(#${uid}arrow)`}/><text x={px(x+vec[0]*1.2)} y={py(cx+vec[1]*1.2)} textAnchor="middle" className="vector-label">{lab}</text></g>)}</>}
 {sketch&&GRID.map((z,j)=><circle key={z} cx={px(z)} cy={py(sketch[j])} r="5" fill="white" stroke={ink[i]} strokeWidth="2"/>)}
 {Number.isFinite(yStart)&&<rect x={px(0)-4} y={py(yStart)-4} width="8" height="8" fill="white" stroke={ink[i]} strokeWidth="2"/>}
 <circle cx={xp} cy={yp} r="4.8" fill={ink[i]} stroke="white" strokeWidth="1.4"/>
 </g>}
 {hidden&&<text x={(l+W-r)/2} y={H/2} textAnchor="middle" className="hidden-label">Predict the shape first</text>}
 </svg>
 {!geometry&&<output className="fig-value">{hidden?"Reveal to compare":`${names[i]}(${num(x)}) = ${num(cx)}`}</output>}
 </div>;
}
function Slider({name,value,set,min=-4,max=4,step=0.05}){
 return <label className="slider"><span>{name} <output>{num(value)}</output></span><input type="range" min={min} max={max} step={step} value={value} onChange={e=>set(+e.target.value)}/></label>;
}
function App(){
 const [mode,sm]=useState(0),[preset,sp]=useState("cubic"),[ys,sy]=useState(DEFAULT_GRID),[x,sx]=useState(1),[f0,sf]=useState(0),[p0,ss]=useState(0),[hide,sh]=useState(false),[reveal,sr]=useState([]),[varied,sv]=useState(false),[answer,sa]=useState(false);
 const set=useMemo(()=>reconstruct(mode,preset==="sketch"?spline(ys):PRESETS[preset].terms,f0,p0),[mode,preset,ys,f0,p0]);
 const f=val(set[0],x),p=val(set[1],x),q=val(set[2],x);
 const hidden=i=>i!==mode&&hide&&!reveal.includes(i);
 const g=geometric(set[1],set[2],x,varied), s=length(set[1],x);
 const edit=(j,y)=>sy(old=>old.map((z,k)=>j===k?y:z));
 function reset(){sm(0);sp("cubic");sy(DEFAULT_GRID);sx(1);sf(0);ss(0);sh(false);sr([]);sv(false);sa(false);}
 return <>
 <header><img src="./banner.png" alt="Thought Museum"/><div className="title wrap"><div><p className="overline">DIFFERENTIAL GEOMETRY · LAB 01</p><h1>From slope to curvature</h1><p>Start with a graph of <i>f</i>, <i>f′</i>, or <i>f″</i>. Reconstruct the other two, then ask what the derivatives tell you about the shape of the curve.</p></div><nav aria-label="Lab sections"><a href="#reconstruct">Reconstruct the graphs</a><a href="#curve">Study the curve</a></nav></div></header>
 <main className="wrap">
 <section id="reconstruct">
 <h2>1. Reconstruct the graphs</h2>
 <div className="control-panel">
 <div className="controls"><fieldset><legend>Which graph are you given?</legend><div className="seg">{names.map((n,i)=><button key={n} aria-pressed={mode===i} onClick={()=>{sm(i);sr([])}}>Given {n}</button>)}</div></fieldset>
 <label>Shape of the given graph<select value={preset} onChange={e=>{sp(e.target.value);sr([])}}>{Object.entries(PRESETS).map(([k,v])=><option key={k} value={k}>{v.name}</option>)}</select></label>
 <div className="action"><label className="check"><input type="checkbox" checked={hide} onChange={e=>{sh(e.target.checked);sr([])}}/> Predict before revealing</label><button className="quiet" onClick={reset}>Reset lab</button></div></div>
 <div className="fine-controls"><Slider name="Inspect x" value={x} set={sx} step={.01}/>
 {mode>0&&<Slider name="Starting height f(0)" value={f0} set={sf} min={-6} max={6}/>}
 {mode===2&&<Slider name="Starting slope f′(0)" value={p0} set={ss} min={-6} max={6}/>}
 </div>
 <p className="callout">{["A differentiable graph determines its slope. Differentiate again to get the rate of change of that slope.","A slope graph determines changes in height, not the starting height. Move f(0): the entire graph shifts without changing f′.","A second derivative determines changes in slope, not the initial slope or height. Change either starting value while keeping f″ fixed."][mode]}</p>
 </div>
 <div className="plots">{set.map((terms,i)=><div key={i}>
 <Plot ts={terms} i={i} x={x} pick={sx} given={i===mode} hidden={hidden(i)} area={i>0&&i<=mode} yStart={i===0&&mode>0?f0:i===1&&mode===2?p0:undefined} sketch={i===mode&&preset==="sketch"?ys:null} edit={edit}/>
 {hide&&i!==mode&&<button className="reveal" onClick={()=>sr(old=>old.includes(i)?old.filter(j=>j!==i):[...old,i])}>{hidden(i)?"Reveal":"Hide"} {names[i]}</button>}
 </div>)}</div>
 <p className="foot">The plots share the same horizontal scale. Vertical scales are independent. Select a point on any visible plot or use <b>Inspect x</b>.</p>
 {preset==="sketch"&&<details open><summary>Draw your own given graph</summary><p>Drag a handle vertically, or edit its height below. The lab fits a natural cubic spline through the nine points, so the reconstructed derivatives are for that smooth fit.</p><div className="knots">{ys.map((y,j)=><label key={j}>x = {num(GRID[j])}<input type="number" min="-6" max="6" step="0.25" value={y} onChange={e=>{if(e.target.value!=="")edit(j,clamp(+e.target.value,-6,6));}}/></label>)}</div></details>}
 {mode>0&&<div className="note"><strong>From area to change.</strong> The shading runs from 0 to <i>x</i>. Area below the axis subtracts, and the orientation reverses if <i>x</i> is negative. {!hidden(0)&&<span>Change in height: <b>{num(f-val(set[0],0))}</b>. </span>}{mode===2&&!hidden(1)&&<span>Change in slope: <b>{num(p-val(set[1],0))}</b>.</span>}</div>}
 <details><summary>What can one graph determine?</summary><p><b>Given f:</b> At points where the derivatives exist, f′ and f″ are determined.</p><p><b>Given f′:</b> Two possible graphs of f can differ only by a constant on an interval.</p><p><b>Given f″:</b> Two possible graphs of f can differ by an affine function, a + bx. Choosing f(0) and f′(0) fixes it. A zero of f′ can be a flat inflection rather than a turn; a zero of f″ alone does not imply an inflection.</p></details>
 </section>
 <section id="curve">
 <h2>2. The curve and its parametrization</h2>
 <p className="intro">Think of the graph as the plane curve <i>γ(x) = (x, f(x))</i>. A parametrization tells you how to travel along it. Can changing the speed change the amount the curve bends?</p>
 {hidden(0)||hidden(1)||hidden(2)?<div className="note">Reveal all the reconstructed graphs above to explore the curve and its geometry.</div>:<div className="geometry">
 <Plot ts={set[0]} i={0} x={x} pick={sx} geometry g={g}/>
 <div className="geo-controls">
 <Slider name="Position along curve x" value={x} set={sx} step={.01}/>
 <fieldset><legend>Travel along the same curve</legend><div className="seg"><button aria-pressed={!varied} onClick={()=>sv(false)}>x = t</button><button aria-pressed={varied} onClick={()=>sv(true)}>Variable x-speed</button></div></fieldset>
 <p className="foot">{varied?"x(t) = t + (3.2/π) sin(πt/4).":"x(t) = t."} Changing this choice keeps the selected point fixed.</p>
 <dl className="stats">
 <div><dt>Parameter t</dt><dd>{num(g.t)}</dd></div><div><dt>Point</dt><dd>({num(x)}, {num(f)})</dd></div>
 <div><dt>Velocity γ′(t)</dt><dd>({num(g.v[0])}, {num(g.v[1])})</dd></div><div><dt>Speed</dt><dd>{num(g.speed)}</dd></div>
 <div><dt>Unit tangent T</dt><dd>({num(g.T[0])}, {num(g.T[1])})</dd></div><div><dt>Left unit normal N</dt><dd>({num(g.N[0])}, {num(g.N[1])})</dd></div>
 <div><dt>Signed curvature κ</dt><dd>{num(g.k)}</dd></div><div><dt>Oriented arc length from 0</dt><dd>{num(s)}</dd></div>
 </dl>
 <p className="foot">{Math.abs(g.k)<1e-10?"At this point the curvature is zero: no finite osculating circle.":Math.abs(g.k)<1/30?"The osculating circle is too large to draw at this scale.":"The dashed circle has the same tangent and signed curvature at the selected point."} The curve view uses equal horizontal and vertical units.</p>
 </div>
 </div>}
 <details><summary>Why this curvature formula?</summary><p>Write θ for the angle of the unit tangent. Signed curvature is the change in θ per unit arc length. For the left-to-right graph, θ = arctan(f′) and ds/dx = √(1 + (f′)²), so dividing dθ/dx by ds/dx gives:</p>
 <math display="block"><mi>κ</mi><mo>=</mo><mfrac><msup><mi>f</mi><mo>″</mo></msup><msup><mrow><mo>(</mo><mn>1</mn><mo>+</mo><msup><mrow><mo>(</mo><msup><mi>f</mi><mo>′</mo></msup><mo>)</mo></mrow><mn>2</mn></msup><mo>)</mo></mrow><mfrac><mn>3</mn><mn>2</mn></mfrac></msup></mfrac></math>
 <p>For an orientation-preserving change of parameter, both dθ/dt and ds/dt acquire the same positive factor. Their ratio is unchanged. Changing f′(0) is not a change of parameter: it changes the graph itself and can change its curvature.</p></details>
 <div className="investigate"><h3>One experiment</h3><p>Give <i>f″</i> a positive constant shape. Set <i>f′(0)</i> to zero and inspect <i>x = 0</i>. Now change the starting slope without changing <i>f″</i>. What happens to curvature? Compare with changing only the travel speed.</p><button onClick={()=>{sm(2);sp("constant");sf(0);ss(0);sx(0);sh(false);sr([]);sv(false);sa(false);document.getElementById("reconstruct").scrollIntoView()}}>Load the experiment</button> <button className="quiet" aria-expanded={answer} onClick={()=>sa(!answer)}>{answer?"Hide explanation":"Check the reasoning"}</button>{answer&&<p>With f″ = 1.5, the curvature at zero is 1.5 when f′(0) = 0. If f′(0) = 1 it is 1.5/(2√2), about 0.530. Changing only the travel speed leaves both results unchanged.</p>}</div>
 </section>
 <footer>Thought Museum · An original exploration in the spirit of Spivak’s <a href="https://mathpop.com/pages/spivak-differential-geometry-vol-2-table-of-contents">classical theory of curves</a>.</footer>
 </main>
 </>;
}
createRoot(document.getElementById("root")).render(<App/>);
