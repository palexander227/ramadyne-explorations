import {test} from 'node:test';
import assert from 'node:assert/strict';
import {workspaces,addPost,addComment} from '../src/workshop.js';
const p={title:'  Lesson  ',content:'  A proof  '};
test('instructor posts are isolated; learner and unknown workspace writes do not create posts',()=>{
 const next=addPost(workspaces,'math','teacher',p,'p','2026-01-01');
 assert.notEqual(next,workspaces);
 assert.equal(next[0].posts.at(-1).content,'A proof');
 assert.equal(next[1],workspaces[1]);
 assert.equal(workspaces[0].posts.length,2);
 for(const [id,role] of [['math','student'],['bad','teacher']]) assert.equal(addPost(workspaces,id,role,p,'p','2026-01-01'),workspaces);
 assert.equal(addPost(workspaces,'math','teacher',{title:' ',content:'Proof'},'p','2026-01-01'),workspaces);
});
test('roles can reply only to the selected workspace post, text is bounded',()=>{
 const next=addComment(workspaces,'math','math-1','student','  Test reply  ','c');
 assert.equal(next[0].posts[0].comments.at(-1).text,'Test reply');
 assert.equal(workspaces[0].posts[0].comments.length,1);
 for(const [id,post,role,text] of [['models','math-1','student','text'],['math','math-1','bad','text'],['math','math-1','student',''],['math','math-1','student','A'.repeat(801)]])assert.equal(addComment(workspaces,id,post,role,text,'c'),workspaces);
});
