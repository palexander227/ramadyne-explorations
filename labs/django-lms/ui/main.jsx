import React,{useEffect,useState} from "react";
import {createRoot} from "react-dom/client";
function App(){
 const [id,setId]=useState("ada"),[state,setState]=useState(null);
 useEffect(()=>{const c=new AbortController(); fetch("api/catalog/"+id+"/",{signal:c.signal}).then(r=>{if(!r.ok) throw Error();return r.json()}).then(x=>setState(x)).catch(e=>{if(e.name!=="AbortError")setState({error:true})});return()=>c.abort()},[id]);
 return <><header><img src="banner.webp" alt="Thought Museum" /></header><main><h1>Django LMS: My courses</h1><p>Choose a fictional learner to see how the original Django course and assessment models show different enrollments and completed assessments. This demonstration is read-only.</p>{["ada","milo"].map(p=><button key={p} aria-pressed={p===id} onClick={()=>{if(p!==id){setState(null);setId(p)}}}>{p==="ada"?"Ada’s courses":"Milo’s courses"}</button>)}<div aria-live="polite">{!state?"Loading courses…":state.error?"Could not load courses. Reload and try again.":state.courses.map(course=><section key={course.name}><h2>{course.name}</h2><ul>{course.assessments.map(a=><li key={a.name}>{a.name}: {a.completed?"Completed":"Not completed"}</li>)}</ul></section>)}</div></main></>
}
createRoot(document.getElementById("root")).render(<App/>);


