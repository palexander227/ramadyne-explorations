export const roles = { teacher: { firstName: 'Avery', lastName: 'Rivera', label: 'Instructor' }, student: { firstName: 'Rowan', lastName: 'Chen', label: 'Learner' } };
export const workspaces = [
  { id: 'math', title: 'From examples to a proof', description: 'A learner works from a pattern toward a mathematical explanation.', posts: [
    { id: 'math-1', title: 'Why is an odd-length sum divisible by its length?', content: 'Make a list of five consecutive integers. Pair the outer terms, then try another example. Explain what stays the same.', createdAt: '2026-10-01T12:00:00Z', comments: [{ id: 'math-c1', role: 'student', text: 'In 4 + 5 + 6 + 7 + 8, each pair averages 6. The sum is five copies of the middle term.' }] },
    { id: 'math-2', title: 'Find a limit to your argument', content: 'Try four consecutive integers. What happens to the middle term argument when the quantity of integers is even?', createdAt: '2026-10-02T12:00:00Z', comments: [] }
  ]},
  { id: 'models', title: 'Testing a computational model', description: 'An instructor records a prediction and a learner checks an edge case.', posts: [
    { id: 'models-1', title: 'Test the smallest input', content: 'Before running a greatest common divisor routine, predict what it should return for 12 and 0. Explain your reasoning.', createdAt: '2026-10-03T12:00:00Z', comments: [{ id: 'models-c1', role: 'student', text: 'It should return 12. Every positive divisor of 12 also divides zero.' }] }
  ]}
];
export const maxTitle = 90;
export const maxText = 800;
export function addPost(state, id, role, fields, newId, date) {
  if (role !== 'teacher' || !state.some(w => w.id === id)) return state;
  const title = fields.title.trim(), content = fields.content.trim();
  if (!title || !content || title.length > maxTitle || content.length > maxText) return state;
  return state.map(w => w.id === id ? {...w, posts: [...w.posts, {id: newId, title, content, createdAt: date, comments: []}]} : w);
}
export function addComment(state, id, postId, role, value, newId) {
  const text = value.trim();
  if (!Object.prototype.hasOwnProperty.call(roles,role) || !text || text.length > maxText || !state.some(w=>w.id === id && w.posts.some(p=>p.id === postId))) return state;
  return state.map(w=> w.id !== id ? w : {...w,posts:w.posts.map(p=>p.id !== postId ? p : {...p,comments:[...p.comments,{id:newId,role,text}]})});
}
