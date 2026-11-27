// Independent original teaching items. These are not official test questions.
export const taxonomy={
 algebra:['Linear equations','Systems','Quadratics','Inequalities','Expressions','Polynomials'],
 'advanced-math':['Functions','Exponents','Rational expressions','Sequences'],
 'problem-solving':['Percentages','Ratios','Rates','Statistics','Probability','Units'],
 geometry:['Coordinate geometry','Plane geometry','Solid geometry','Trigonometry']
};
const templates=[
 ['algebra','Linear equations',(a,b)=>['Solve '+a+'x + '+b+' = '+(a*(b+1)+b)+' for x.',b+1,'Subtract '+b+', then divide by '+a+'.']],
 ['algebra','Systems',(a,b)=>['If x + y = '+(a+b)+' and x - y = '+(a-b)+', what is x?',a,'Add the equations to obtain 2x = '+2*a+'.']],
 ['algebra','Quadratics',(a,b)=>['What is the positive solution of x^2 - '+a*a+' = 0?',a,'Set x^2 equal to '+a*a+' and take the positive square root.']],
 ['algebra','Inequalities',(a,b)=>['What is the greatest integer x for which '+a+'x < '+(a*b+1)+'?',b,'Divide by '+a+'. The upper bound is strictly between '+b+' and '+(b+1)+'.']],
 ['algebra','Expressions',(a,b)=>['Evaluate '+a+'(x + '+b+') - x at x = 2.',a*(2+b)-2,'Substitute 2 and multiply before subtracting.']],
 ['algebra','Polynomials',(a,b)=>['What is the coefficient of x in (x + '+a+')(x + '+b+')?',a+b,'The cross terms contribute '+a+'x and '+b+'x.']],
 ['advanced-math','Functions',(a,b)=>['If f(x) = '+a+'x - '+b+', what is f(4)?',4*a-b,'Substitute 4 for x.']],
 ['advanced-math','Exponents',(a,b)=>['Evaluate 2^'+(a%5+2)+' multiplied by 2^'+(b%3+2)+'.',2**(a%5+b%3+4),'Add the exponents because the bases agree.']],
 ['advanced-math','Rational expressions',(a,b)=>['If '+a+'/x = 1/'+b+', what is x?',a*b,'Cross-multiply to get x = '+a+' times '+b+'.']],
 ['advanced-math','Sequences',(a,b)=>['A sequence starts at '+b+' and increases by '+a+' each term. What is term 8?',b+7*a,'There are seven increases before term 8.']],
 ['problem-solving','Percentages',(a,b)=>['What is '+5*a+'% of '+20*b+'?',a*b,'Multiply the amount by '+5*a+'/100.']],
 ['problem-solving','Ratios',(a,b)=>['The ratio of red tiles to blue tiles is '+a+':'+b+'. There are '+3*a+' red tiles. How many are blue?',3*b,'The red quantity is tripled; triple the blue quantity as well.']],
 ['problem-solving','Rates',(a,b)=>['A machine makes '+a*b+' parts in '+b+' hours. At the same rate, how many parts in 7 hours?',7*a,'Divide to obtain '+a+' parts per hour, then multiply by seven.']],
 ['problem-solving','Statistics',(a,b)=>['What is the mean of '+a+', '+(a+b)+', and '+(a+2*b)+'?',a+b,'The outer numbers are equally distant from the middle number.']],
 ['problem-solving','Probability',(a,b)=>['A box holds '+a+' red and '+b+' blue counters. What is the numerator of the probability of red if the denominator is left as '+(a+b)+'?',a,'There are '+a+' favorable counters out of '+(a+b)+'.']],
 ['problem-solving','Units',(a,b)=>['Convert '+a+' hours and '+b+' minutes into minutes.',60*a+b,'Multiply the number of hours by 60 and add the remaining minutes.']],
 ['geometry','Coordinate geometry',(a,b)=>['Find the slope of the line through (1, '+b+') and (4, '+(b+3*a)+').',a,'The rise is '+3*a+' and the run is 3.']],
 ['geometry','Plane geometry',(a,b)=>['Find the area of a triangle with base '+2*a+' and height '+b+'.',a*b,'Take half the base times the height.']],
 ['geometry','Solid geometry',(a,b)=>['Find the volume of a rectangular prism with side lengths '+a+', '+b+', and 3.',3*a*b,'Multiply the three dimensions.']],
 ['geometry','Trigonometry',(a,b)=>['A right triangle has legs '+3*a+' and '+4*a+' and hypotenuse '+5*a+'. What is five times the sine of the angle opposite the shorter leg?',3,'The sine is the opposite leg divided by the hypotenuse, or 3/5; multiplying by five gives 3.']]
];
const letters={SAT:'ABCD',ACT_odd:'ABCDE',ACT_even:'FGHJK'};
export function orderedChoices(answer,n,position){
 const values=[answer,answer+1,answer-1,answer+2,answer-2].slice(0,n);
 const p=position%n; return [...values.slice(p),...values.slice(0,p)];
}
export const bank=templates.flatMap(([domain,topic,make],i)=>Array.from({length:8},(_,k)=>{
 const a=2+k,b=3+(i*7+k*3)%13;
 const [stem,answer,solution]=make(a,b);
 const variants=Object.fromEntries(Object.entries(letters).map(([branch,l],j)=>{
 const choices=orderedChoices(answer,l.length,k+i+j);
 return [branch,{choices,labels:l,answer:l[choices.indexOf(answer)]}];
 }));
 return {id:'TM-'+String(i+1).padStart(2,'0')+'-'+String(k+1).padStart(2,'0'),domain,topic,title:topic+' / Problem '+(k+1),stem,source:'Thought Museum original',variants:{...variants,grid_in:{answer:String(answer)}},solution};
}));
export function expected(mode,kind){return kind==='practice'?10:mode==='SAT'?58:60}
export function slot(mode,kind,i){
 if(mode==='ACT')return {branch:i%2?'ACT_even':'ACT_odd',section:'Math',number:i+1};
 if(kind==='practice')return {branch:'SAT',section:i<4?'Calculator off':'Calculator on',number:i+1};
 return {branch:(i>=15&&i<20)||i>=50?'grid_in':'SAT',section:i<20?'Calculator off':'Calculator on',number:i<20?i+1:i-19};
}
export function assemble(ids,mode,kind){
 if(!['SAT','ACT'].includes(mode)||!['practice','full'].includes(kind)||ids.length!==expected(mode,kind))throw new Error('Choose exactly the required quantity of records.');
 const table=new Map(bank.map(q=>[q.id,q]));
 return ids.map((id,i)=>{
 const item=table.get(id);if(!item)throw new Error('Unknown record '+id);
 const p=slot(mode,kind,i);return {...p,id,title:item.title,stem:item.stem,solution:item.solution,...item.variants[p.branch]};
 });
}


export function resolveTextList(text){
 const seen=new Set(), known=new Set(bank.map(r=>r.id)), entries=[];
 for(const [i,line] of text.replace(/^\uFEFF/,'').split(/\r?\n/).entries()){
  const raw=line.trim();if(!raw)continue;
  const m=/^(TM-\d\d-\d\d)(?:\.tex)?$/i.exec(raw),id=m?.[1].toUpperCase();
  const status=!m?!/^[A-Za-z0-9_-]+\.tex$/.test(raw)?'Invalid filename':'Not in public bank':!known.has(id)?'Not in public bank':seen.has(id)?'Duplicate':'Resolved';
  if(status==='Resolved')seen.add(id);
  entries.push({line:i+1,raw,id,status});
 }
 return entries;
}

