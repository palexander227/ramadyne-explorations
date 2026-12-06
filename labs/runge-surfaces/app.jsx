import React,{useEffect,useMemo,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {atlas,disk,ring,diskError,diskMax,ringError,ringMax,ringFloor,mesh} from './model.mjs';
const ink='#163047', navy='#134262', orange='#ad411b';
const palette=[[0,'#1b2855'],[.17,'#243faa'],[.35,'#137ac1'],[.53,'#14b7ba'],[.72,'#a0d777'],[.88,'#f8d955'],[1,'#f6a223']];
const orbit={eye:{x:1.55,y:1.58,z:1.12}};
const top={eye:{x:0,y:0,z:2.5},up:{x:0,y:1,z:0}};
const fmt=v=>v===0?'0':Math.abs(v)>=.001&&Math.abs(v)<10000?Number(v.toPrecision(5)).toString():v.toExponential(3);
const tau=2*Math.PI;
function Map2D({m,spec,limit,k,pole,onProbe}){
 const ref=useRef(null);
 useEffect(()=>{
  const c=ref.current.getContext('2d');if(!c)return;
  const n=m.a.length;
  const im=c.createImageData(n,n);
  const rgb=palette.map(([v,h])=>[v,...[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))]);
  m.zh.forEach((row,j)=>row.forEach((v,i)=>{
   const at=((n-1-j)*n+i)*4;
   if(v===null){im.data.set([233,240,244,255],at);return}
   const t=Math.min(1,v/m.top);let j2=rgb.findIndex(r=>r[0]>=t);if(j2<1)j2=1;
   const a=rgb[j2-1],b=rgb[j2],f=(t-a[0])/(b[0]-a[0]);
   im.data.set([1,2,3].map(k=>Math.round(a[k]+f*(b[k]-a[k]))).concat(255),at)
  }));
  c.putImageData(im,0,0);
 },[m]);
 const convert=(e)=>{const r=e.currentTarget.getBoundingClientRect(),i=Math.round((e.clientX-r.left)/r.width*(m.a.length-1)),j=Math.round((r.bottom-e.clientY)/r.height*(m.a.length-1));if(m.a[i]!==undefined&&m.a[j]!==undefined)onProbe([m.a[i],m.a[j],m.raw[j][i]])};
 const pos=v=>50+v/limit*50;
 return <div className="flat"><div className="flatbox" onPointerMove={convert} onPointerDown={convert}>
  <canvas ref={ref} width={m.a.length} height={m.a.length} aria-label="Top-down magnitude color map"/>
  <svg viewBox="0 0 100 100" aria-hidden="true">
   <path d="M0 50H100M50 0V100" stroke="#fff9" strokeWidth=".36"/>
   {k&&[k.inner,k.outer].filter(Boolean).map(r=><circle key={r} cx="50" cy="50" r={r/limit*50} fill="none" stroke="#fff" strokeWidth=".5" strokeDasharray="1 1"/>)}
   {spec.poles.map(([x,y],i)=><text key={i} x={pos(x)} y={100-pos(y)} dy="1.75" textAnchor="middle" fill="#ffad78" stroke="#4f2509" strokeWidth=".22" fontSize="6">×</text>)}
   {spec.zeros.map(([x,y],i)=><circle key={i} cx={pos(x)} cy={100-pos(y)} r="1.6" fill="#fff" stroke="#073a45" strokeWidth=".5"/>)}
   {pole!==null&&<circle cx={pos(pole)} cy="50" r="2" fill="none" stroke={orange} strokeWidth=".7"/>}
  </svg>
 </div><div className="flat-axes">Re z (left to right) · Im z (bottom to top)</div></div>
}
function Surface({m,spec,limit,k,pole,log,clip,head,projection,contours,topDown,cameraReset,onProbe,onFail,viewKey}){
 const div=useRef(null), camera=useRef(orbit), hold=useRef(0), listener=useRef(false);
 useEffect(()=>()=>{if(div.current&&window.Plotly)window.Plotly.purge(div.current)},[]);
 useEffect(()=>{
  const gd=div.current,P=window.Plotly;
  if(!P||!gd){onFail();return}
  let active=true;
  if(hold.current!==cameraReset){camera.current=topDown?top:orbit;hold.current=cameraReset}
  const toHeight=v=>log?Math.log10(1+v):v;
  const series=[0,.001,.01,.1,1,3,10,30,100,300,1000].filter(v=>v<=clip&&(!clip||v>=clip/1000||v===0));
  if(series.at(-1)!==clip)series.push(clip);
  const ticks=log?series.filter((v,i)=>i===0||toHeight(v)-toHeight(series[i-1])>m.top*.07):Array.from({length:6},(_,i)=>clip*i/5);
  if(ticks.at(-1)!==clip)ticks.push(clip);
  const d=[{type:'surface',x:m.a,y:m.a,z:m.zh,customdata:m.raw,colorscale:palette,cmin:0,cmax:m.top,connectgaps:false,
   hovertemplate:'Re z = %{x:.4f}<br>Im z = %{y:.4f}<br>Magnitude = %{customdata:.5g}<extra></extra>',
   lighting:{ambient:.83,diffuse:.45,roughness:.88,specular:.13,fresnel:.02},lightposition:{x:110,y:140,z:250},
   colorbar:{title:{text:'Magnitude',side:'top'},tickvals:ticks.map(toHeight),ticktext:ticks.map(fmt),thickness:12,len:.76,x:1.02},
   contours:{z:{show:contours,usecolormap:true,start:m.top/8,end:m.top,size:m.top/8,project:{z:projection},highlight:false}}}];
  const circle=r=>Array.from({length:181},(_,i)=>[r*Math.cos(i*tau/180),r*Math.sin(i*tau/180)]);
  if(k)[k.inner,k.outer].filter(Boolean).forEach(r=>{
   const c=circle(r);
   d.push({type:'scatter3d',mode:'lines',x:c.map(q=>q[0]),y:c.map(q=>q[1]),z:c.map(()=>0),line:{color:'#233d62',width:5},hoverinfo:'skip',showlegend:false})
  });
  function mark(points,symbol,color,text,at=0){
   if(!points.length)return;
   d.push({type:'scatter3d',mode:'markers',x:points.map(v=>v[0]),y:points.map(v=>v[1]),z:points.map(()=>at),marker:{symbol,color,size:6,line:{color:'#fff',width:1.2}},text:points.map(text),hovertemplate:'%{text}<extra></extra>',showlegend:false})
  }
  mark(spec.poles,'x',orange,p=>'Pole of order '+p[2]+' at ('+p[0]+', '+p[1]+')');
  mark(spec.zeros,'diamond','#17645a',p=>'Zero at ('+fmt(p[0])+', '+fmt(p[1])+')');
  if(pole!==null)mark([[pole,0]],'circle-open','#8b4eb7',p=>'Allowed approximant pole b = '+fmt(p[0]));
  const axis={showbackground:true,backgroundcolor:'#edf3f6',gridcolor:'#c5d7e1',zerolinecolor:'#809aa9',linecolor:'#a0bac8',tickfont:{size:10}};
  const layout={uirevision:viewKey+'-'+cameraReset,autosize:true,showlegend:false,margin:{l:2,r:22,t:13,b:4},paper_bgcolor:'#f9fcfd',font:{color:ink,size:11},
   scene:{domain:{x:[0,.90],y:[0,1]},aspectmode:'manual',aspectratio:{x:1,y:1,z:.77},camera:camera.current,
    xaxis:{...axis,title:{text:'Re z'},range:[-limit,limit]},
    yaxis:{...axis,title:{text:'Im z'},range:[-limit,limit]},
    zaxis:{...axis,title:{text:log?'log₁₀(1 + '+head+')':head},range:[0,m.top*1.04]}}};
  const failed=()=>{if(active)onFail()};
  P.react(gd,d,layout,{responsive:true,displaylogo:false,scrollZoom:true,modeBarButtonsToRemove:['orbitRotation','tableRotation','resetCameraLastSave3d'],toImageButtonOptions:{format:'png',filename:'meromorphic-modulus',width:1800,height:1200,scale:1}})
   .then(()=>{if(!active||listener.current||!gd.on)return;listener.current=true;
    gd.on('plotly_hover',ev=>{const p=ev.points?.[0];if(p?.curveNumber===0)onProbe([p.x,p.y,p.customdata])});
    gd.on('plotly_relayout',ev=>{if(ev['scene.camera'])camera.current=ev['scene.camera']});
    gd.on('plotly_webglcontextlost',onFail);
   }).catch(failed);
  return ()=>{active=false};
 },[m,spec,limit,k,pole,log,clip,head,projection,contours,topDown,cameraReset,viewKey]);
 return <div ref={div} className="plot" role="img" aria-label={head+' interactive three-dimensional surface over the complex plane'}/>;
}
function App(){
 const [section,choose]=useState('atlas'),[ex,setEx]=useState('quotient'),[n,setN]=useState(3),[b,setB]=useState(.25);
 const [ann,setAnn]=useState('rational'),[field,setField]=useState('error'),[restrict,setRestrict]=useState(true);
 const [scale,setScale]=useState('log'),[compare,setCompare]=useState('auto'),[detail,setDetail]=useState(121),[flat,setFlat]=useState(false),[fail,setFail]=useState(false);
 const [contours,setContours]=useState(true),[topDown,setTop]=useState(false),[cam,setCam]=useState(0),[probe,setProbe]=useState(null);
 const log=scale==='log', lesson=section!=='atlas', isDisk=section==='disk';
 const peak=lesson?(isDisk?diskMax(n):ann==='rational'?ringMax(n,b):ringFloor()):null;
 const k=lesson&&(field==='error'||restrict)?isDisk?disk:ring:null;
 const baseline=lesson?(isDisk?atlas.shifted:atlas.reciprocal):atlas[ex];
 const error=lesson&&field==='error',approxPole=section==='annulus'&&ann==='rational'?b:null;
 const spec=useMemo(()=>error?{poles:[],zeros:[],eval:isDisk?(x,y)=>diskError(x,y,n):ann==='rational'?(x,y)=>ringError(x,y,n,b):(x,y)=>1/Math.hypot(x,y)}:baseline,[error,isDisk,ann,n,b,baseline]);
 const clip=error?(compare==='fixed'?(isDisk?4:2):peak||1):baseline.cap;
 const limit=lesson?field==='target'&&!restrict?1.6:1.28:baseline.lim;
 const m=useMemo(()=>mesh(spec,limit,detail,clip,log,k),[spec,limit,detail,clip,log,k]);
 const head=error?'|f − rₙ|':'|f(z)|';
 const allowed=approxPole!==null&&(error||k)?approxPole:null;
 const pick=v=>{choose(v);setProbe(null);setField(v==='atlas'?'target':'error');setCam(c=>c+1)};
 const change=(fn,value)=>{setProbe(null);fn(value)};
 return <main>
 <header><img src="banner.png" alt="Thought Museum"/><div className="intro"><p className="eyebrow">RAMADYNE EXPLORATIONS / COMPLEX ANALYSIS</p><h1>Poles, Surfaces &amp; Runge</h1><p>Put the complex plane on the floor and lift each point to its modulus. Then see why the holes in a compact set matter for approximation.</p></div></header>
 <nav aria-label="Exploration"><button aria-pressed={section==='atlas'} onClick={()=>pick('atlas')}>1 · Modulus atlas</button><button aria-pressed={section==='disk'} onClick={()=>pick('disk')}>2 · Runge: disk</button><button aria-pressed={section==='annulus'} onClick={()=>pick('annulus')}>3 · Runge: annulus</button></nav>
 <div className="stage">
 <section className="figure">
 <div className="fighead"><div><p className="eyebrow dark">{error?'Uniform approximation error':'Modulus surface'}</p><h2>{error?'Magnitude of the error':baseline.formula}</h2></div><span className="tag">{flat||fail?'Color map':'3D surface'}</span></div>
 <div className="views"><button aria-pressed={!flat&&!fail} disabled={fail} onClick={()=>setFlat(false)}>Surface</button><button aria-pressed={flat||fail} onClick={()=>setFlat(true)}>Color map</button>
 {!flat&&!fail&&<><button onClick={()=>{setTop(false);setCam(c=>c+1)}}>Oblique view</button><button onClick={()=>{setTop(true);setCam(c=>c+1)}}>Top view</button></>}
 </div>
 {flat||fail?<Map2D {...{m,spec,limit,k,pole:allowed,onProbe:setProbe}}/>:<Surface {...{m,spec,limit,k,pole:allowed,clip,log,head,contours,projection:true,topDown,cameraReset:cam,onProbe:setProbe,onFail:()=>setFail(true),viewKey:section}}/>}
 {fail&&<p className="notice">3D graphics are unavailable in this browser. The color map and exact error readouts are still available.</p>}
 <p className="probe" aria-live="off">{probe?<>Re z = {fmt(probe[0])}, Im z = {fmt(probe[1])} · <strong>{probe[2]==null?'Not plotted':head+' = '+fmt(probe[2])}</strong></>:(flat||fail?'Point at the map to inspect a sample.':'Drag to orbit, scroll to zoom, and point at the surface for the actual magnitude.')}</p>
 <div className="figure-note">{log?'Height is log₁₀(1 + magnitude).':'Height is the actual magnitude below the display ceiling.'} Display ceiling: {fmt(clip)} in raw magnitude. {error?'Error is evaluated only on K.':'A small disk around each pole is left blank so the mesh never bridges it.'} {flat||fail?'Dark blue is low; amber is high.':''}</div>
 </section>
 <aside className="controls">
 <h2>{lesson?'Approximation controls':'Surface controls'}</h2>
 {!lesson&&<label>Function<select value={ex} onChange={e=>change(setEx,e.target.value)}>{Object.entries(atlas).map(([key,v])=><option value={key} key={key}>{v.name}</option>)}</select></label>}
 {lesson&&<><label>Show<select value={field} onChange={e=>change(setField,e.target.value)}><option value="error">Error |f − rₙ| on K</option><option value="target">Target |f|</option></select></label>
 {field==='target'&&<label className="check"><input type="checkbox" checked={restrict} onChange={e=>change(setRestrict,e.target.checked)}/>Restrict to K</label>}
 {!isDisk&&<label>Approximant<select value={ann} onChange={e=>change(setAnn,e.target.value)}><option value="rational">Rational with an allowed pole</option><option value="polynomial">Best polynomial: p(z) = 0</option></select></label>}
 {(isDisk||ann==='rational')&&<label>Truncation index n: {n}<input type="range" min="0" max="24" value={n} onChange={e=>change(setN,+e.target.value)}/></label>}
 {!isDisk&&ann==='rational'&&<label>Allowed pole b: {fmt(b)}<input type="range" min="0" max=".30" step=".01" value={b} onChange={e=>change(setB,+e.target.value)}/></label>}
 <div className="stat"><small>Exact maximum error on K</small><output>{fmt(peak)}</output><small>{isDisk?'At z = 0.75':ann==='rational'&&b===0?'Exact identity':ann==='rational'?'At z = 0.65':'No polynomial can do better'}</small></div>
 {error&&<label>Error height range<select value={compare} onChange={e=>change(setCompare,e.target.value)}><option value="auto">Fit each surface</option><option value="fixed">Fixed to compare across n</option></select></label>}</>}
 <label>Vertical scale<select value={scale} onChange={e=>change(setScale,e.target.value)}><option value="log">Compressed: log₁₀(1 + magnitude)</option><option value="linear">Linear magnitude</option></select></label>
 <label>Sampling<select value={detail} onChange={e=>change(setDetail,+e.target.value)}><option value="81">81 × 81 (light)</option><option value="121">121 × 121 (standard)</option><option value="181">181 × 181 (fine)</option></select></label>
 {!flat&&!fail&&<label className="check"><input type="checkbox" checked={contours} onChange={e=>setContours(e.target.checked)}/>Contours projected onto the base</label>}
 {!error&&<div className="legend">{spec.poles.length>0&&<p><b className="pole">×</b> {spec.poles.length===1?'Pole':'Poles'}: {spec.poles.map(([x,y,d])=>'('+fmt(x)+', '+fmt(y)+'), order '+d).join('; ')}</p>}{spec.zeros.length>0&&<p><b className="zero">◇</b> Zeros: {spec.zeros.map(([x,y])=>'('+fmt(x)+', '+fmt(y)+')').join('; ')}</p>}{ex==='sinc'&&!lesson&&<p>At 0 the removable singularity is filled in with the limiting value 1.</p>}</div>}
 </aside>
 </div>
 <article className="lesson">
 {section==='atlas'?<><h2>How to read a modulus surface</h2><p>The horizontal coordinates are Re z and Im z. Height shows the size of the output, not its real part or its phase. A zero reaches the floor. At a pole the magnitude diverges. The finite ceiling is a plotting choice, not a finite value assigned to the pole.</p><p>Compare <strong>1/z</strong> and <strong>1/z³</strong>. If you halve the distance to the origin, the modulus doubles for the first function and grows eightfold for the second.</p></>:isDisk?<><h2>A disk: when polynomials suffice</h2><p>Take K = {"{|z| ≤ 0.75}"} and f(z) = 1/(1 − z). The pole at 1 is outside the disk, and the complement of K is connected.</p><p className="identity">pₙ(z) = 1 + z + ⋯ + zⁿ &nbsp; · &nbsp; f(z) − pₙ(z) = zⁿ⁺¹/(1 − z)</p><p>On K the error is at most 0.75ⁿ⁺¹/(1 − 0.75), with equality at z = 0.75. Increase n with the error height range set to <strong>Fixed</strong> to watch the whole surface sink.</p></>:<><h2>An annulus: the hole changes what is possible</h2><p>Take K = {"{0.65 ≤ |z| ≤ 1.15}"} and f(z) = 1/z. The origin is outside K, in its bounded complementary component. Rather than always keeping the approximant’s pole at the origin, choose an allowed point b in that same hole.</p><p className="identity">rₙ(z) = ∑<sub>j=0</sub><sup>n</sup> (−b)ʲ/(z − b)ʲ⁺¹ &nbsp; · &nbsp; f(z) − rₙ(z) = (−b/(z − b))ⁿ⁺¹/z</p><p>The exact maximum for b ≥ 0 is (b/(0.65 − b))ⁿ⁺¹/0.65. Our slider ensures that the ratio is less than 1. At b = 0, rₙ is already 1/z.</p><details><summary>Why can no polynomial do better than the zero polynomial?</summary><p>Integrate 1/z − p(z) around the inner circle |z| = 0.65. The 1/z term integrates to 2πi, and the polynomial integrates to 0. Taking absolute values gives 2π ≤ 2π(0.65) max<sub>K</sub>|1/z − p(z)|. So the error is at least 1/0.65, attained by p = 0.</p></details></>}
 <details open={lesson}><summary>Runge’s theorem in one paragraph</summary><p>Let K be compact in ℂ and let f be holomorphic on an open neighborhood of K. Choose one allowed finite pole location in each bounded component of ℂ \ K. Then f can be approximated uniformly on K by rational functions whose finite poles lie among those locations. If ℂ \ K is connected, no finite poles are needed: polynomials suffice. The theorem does not require every approximant to use every allowed pole.</p><p><a href="https://www.math.uci.edu/~jviaclov/courses/222BC_2023.pdf#page=16">Runge’s theorem and proof (UC Irvine lecture notes)</a></p></details>
 </article>
 <footer><a href="../">Ramadyne Explorations</a><span>Thought Museum · React + Plotly</span></footer></main>;
}
createRoot(document.getElementById('root')).render(<App/>);

