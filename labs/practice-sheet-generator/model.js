export const topics = {linear:'Linear equations', ratios:'Ratios & percentages', geometry:'Coordinate geometry'};
export const quantity = [4,6,8,10];
export const MAX_SEED = 999999;
const gcd = (a,b) => b ? gcd(b,a%b) : a;
export function worksheet({topic,count,seed}){
  if(!Object.hasOwn(topics,topic)||!quantity.includes(count)||!Number.isInteger(seed)||seed<1||seed>MAX_SEED) throw new RangeError('Choose a topic, a listed quantity, and a whole-number version from 1 to 999999.');
  let s=seed;
  const next=(n)=>((s=(Math.imul(s,1664525)+1013904223)>>>0)>>>12)%n;
  const seen=new Set(), items=[];
  while(items.length<count){
    const a=2+next(13), b=2+next(19), c=2+next(22);
    const item={a,b,c,topic};
    if(topic==='linear'){
      const d=a*c+b;
      Object.assign(item,{stem:'Solve for x.', expression:a+'x+'+b+'='+d, answer:String(c), reasoning:'Subtract '+b+' from both sides to obtain '+a+'x='+a*c+'. Then divide by '+a+'.'});
    }else if(topic==='ratios'){
      const p=5*(1+next(15)), base=20*b;
      Object.assign(item,{p,base,stem:'Find '+p+'% of '+base+'.', expression:'',answer:String(p*b/5),reasoning:'Multiply '+base+' by '+p+'/100.'});
    }else{
      const step=2+next(12), rise=c-b, divisor=gcd(Math.abs(rise),step);
      Object.assign(item,{step,rise,stem:'Find the slope of the line through these two points.',expression:'('+a+','+b+'),\\quad ('+(a+step)+','+c+')',answer:(rise/divisor)+(step/divisor===1?'':'/'+step/divisor),reasoning:'Divide the change in the vertical coordinate ('+rise+') by the change in the horizontal coordinate ('+step+'), then reduce.'});
    }
    const key=item.stem+item.expression;
    if(!seen.has(key)){seen.add(key);items.push(item);}
  }
  return items;
}
const esc = s=>s.replaceAll('%','\\%');
export function latexSheet(cfg, answers=false){
 const items=worksheet(cfg);
 const body=items.map(q=>'\\item '+esc(q.stem)+(q.expression?' \\('+q.expression+'\\)':'')+'\\par\\vspace{1.1cm}').join('\n');
 const key=items.map(q=>'\\item \\('+q.answer+'\\). '+esc(q.reasoning)).join('\n');
 return [
 '\\documentclass[11pt]{article}','\\usepackage[margin=0.85in]{geometry}','\\usepackage{amsmath,xcolor,mathpazo}',
 '\\definecolor{tmblue}{HTML}{07375A}','\\begin{document}',
 '\\noindent{\\large\\color{tmblue}\\textsc{Thought Museum}}\\par\\smallskip',
 '\\section*{'+esc(topics[cfg.topic])+'}','Version '+cfg.seed+'\\quad\\textbullet\\quad '+cfg.count+' original practice problems',
 '\\begin{enumerate}',body,'\\end{enumerate}',
 ...(answers?['\\clearpage','\\section*{Answer key}','\\begin{enumerate}',key,'\\end{enumerate}']:[]),
 '\\end{document}',''
 ].join('\n');
}

