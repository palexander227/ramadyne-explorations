import React, {useState} from 'react';
import ReactDOM from 'react-dom';
import TeacherPost from './teacherpost/TeacherPost';
import {roles,workspaces,addPost,addComment,maxTitle,maxText} from './workshop';
import './style.css';

function Workshop() {
  const [role,setRole] = useState('student');
  const [data,setData] = useState(workspaces);
  const [selected,setSelected] = useState(null);
  const [notice,setNotice] = useState('');
  const workspace = data.find(w=>w.id===selected);
  const titleRef=React.useRef(null);
  const select=id=>{
    setSelected(id);
    setNotice('');
    requestAnimationFrame(()=>titleRef.current?.focus());
  };
  const add = ev => {
    ev.preventDefault();
    const form = ev.target;
    const fd = new FormData(form);
    const next=addPost(data,selected,role,{title:fd.get('title'),content:fd.get('content')},crypto.randomUUID(),new Date().toISOString());
    if(next===data)return setNotice('Enter a title and a post.');
    setData(next); form.reset(); setNotice('Post added for this tab.');
  };
  const comment = (ev,postId) => {
    ev.preventDefault();
    const form = ev.target, fd=new FormData(form);
    const next=addComment(data,selected,postId,role,fd.get('comment'),crypto.randomUUID());
    if(next===data)return setNotice('Enter a comment.');
    setData(next); form.reset(); setNotice('Comment added for this tab.');
  };
  return <>
    <header><div className="wrap"><img width="380" src={(process.env.PUBLIC_URL || '.')+'/thought-museum.webp'} alt="Thought Museum"/>
      <p className="overline">PORTFOLIO DEMONSTRATION</p><h1>React Workshop</h1><p className="intro">Open a workspace, read an instructor's post, and add a response. Switch roles to see how instructors author the discussion and learners respond.</p>
    </div></header>
    <main className="wrap">
      <div className="control">
        <fieldset><legend>Choose a role</legend>{Object.entries(roles).map(([k,v])=><label key={k}><input type="radio" name="role" checked={role===k} onChange={()=>{setRole(k);setNotice('Viewing as '+v.label.toLowerCase()+'.');}}/> {v.label}</label>)}</fieldset>
        <button className="quiet" type="button" onClick={()=>{setData(workspaces);select(null);setNotice('Demo reset.');}}>Reset demo</button>
      </div>
      <p className="mode"><strong>Fictional classroom.</strong> Your changes stay in this browser tab and disappear when you refresh. The restored local edition includes authenticated messaging; this public demo makes no network requests for classroom activity.</p>
      <p className="status" role="status">{notice}</p>
      {workspace?<>
        <button type="button" className="quiet" onClick={()=>select(null)}>Back to workspaces</button>
        <h2 ref={titleRef} tabIndex="-1">{workspace.title}</h2><p>{workspace.description}</p>
        {role==='teacher'&&<details className="card"><summary>Write an instructor post</summary><form onSubmit={add}>
          <label>Post title<input name="title" required maxLength={maxTitle}/></label>
          <label>Post text<textarea name="content" required maxLength={maxText}/></label>
          <button>Post to this tab</button>
        </form></details>}
        <div className="posts">{workspace.posts.map(p=><article className="card" key={p.id}>
          <TeacherPost item={p} userName={roles.teacher}/>
          <details><summary>Replies ({p.comments.length})</summary>
            {p.comments.length===0?<p>No replies yet.</p>:<ul className="replies">{p.comments.map(c=><li key={c.id}><strong>{roles[c.role].firstName} {roles[c.role].lastName}</strong><p>{c.text}</p></li>)}</ul>}
            <form onSubmit={ev=>comment(ev,p.id)}><label>Reply to {p.title}<textarea name="comment" required maxLength={maxText}/></label><button>Add reply</button></form>
          </details>
        </article>)}</div>
      </>:<>
        <h2 ref={titleRef} tabIndex="-1">Workspaces</h2>
        <div className="cards">{data.map(w=><article className="card workspace" key={w.id}>
          <h3>{w.title}</h3><p>{w.description}</p>
          <small>{w.posts.length} {w.posts.length===1?'post':'posts'} / {w.posts.reduce((a,p)=>a+p.comments.length,0)} replies</small>
          <button onClick={()=>select(w.id)}>Open workspace</button>
        </article>)}</div>
      </>}
    </main>
    <footer className="wrap"><p>Thought Museum / Restored React learning management system</p></footer>
  </>;
}
ReactDOM.render(<Workshop/>,document.getElementById('root'));
