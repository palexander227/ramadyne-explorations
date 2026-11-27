// Original vector design implementing the structural conventions of the archived SAT packets.
// No archive imagery, marks, text blocks, or questions are copied into this edition.
import {jsPDF} from 'jspdf';
const inks={black:[27,27,27],gray:[173,173,173],pale:[226,226,226],muted:[86,86,86]};
const left=53,right=559,mid=306;
function fill(p,r){p.setFillColor(...r)}
function stroke(p,r){p.setDrawColor(...r)}
function tx(p,s,x,y,opts={}){p.text(s,x,y,opts)}
function type(p,f,s,z){p.setFont(f,s);p.setFontSize(z);}
function line(p,x1,y1,x2,y2){p.line(x1,y1,x2,y2)}
function chunks(xs,n){return Array.from({length:Math.ceil(xs.length/n)},(_,j)=>xs.slice(j*n,(j+1)*n))}
function body(p,s,x,y,w=440,leading=12){
 const lines=p.splitTextToSize(s,w);
 lines.forEach((v,i)=>tx(p,v,x,y+i*leading));
 return y+lines.length*leading;
}
function div(p,enabled){
 stroke(p,[110,110,110]);p.setLineWidth(.65);p.setLineDashPattern([.55,4.7],0);
 line(p,mid,102,mid,674);p.setLineDashPattern([],0);
}
function calculator(p,off){
 const x=296,y=26;
 stroke(p,inks.black);p.setLineWidth(2);p.roundedRect(x,y,20,31,2.5,2.5);
 fill(p,inks.black);p.rect(x+3,y+4,14,6,'F');
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)p.circle(x+5+j*5,y+15+i*5,1.05,'F');
 if(off){stroke(p,inks.muted);p.setLineWidth(2.4);line(p,x-8,y-3,x+28,y+35);line(p,x-8,y+35,x+28,y-3);}
}
function pageTop(p,section){
 const off=section==='Calculator off',n=off?'3':'4';
 fill(p,inks.pale);p.rect(left,19,right-left,47,'F');
 fill(p,inks.black);p.rect(left,19,10,47,'F');p.rect(right-10,19,10,47,'F');
 p.setTextColor(...inks.black);type(p,'helvetica','bold',40);tx(p,n,left+20,56);tx(p,n,right-20,56,{align:'right'});
 calculator(p,off);
 type(p,'helvetica','bold',6.5);p.setTextColor(71);tx(p,'THOUGHT MUSEUM  |  '+section.toUpperCase(),mid,78,{align:'center'});p.setTextColor(...inks.black);
}
function footer(p,i,cont,key=false){
 p.setTextColor(...inks.black);type(p,'times','bold',9);tx(p,String(i),mid,768,{align:'center'});
 if(!cont||key)return;
 const x=502,y=752;
 fill(p,inks.muted);p.rect(x,y,52,12,'F');
 p.triangle(x+52,y-4,x+63,y+6,x+52,y+16,'F');
 p.setTextColor(255);type(p,'helvetica','bold',8);tx(p,'CONTINUE',x+26,y+8.8,{align:'center'});p.setTextColor(...inks.black);
}
function label(p,text,x,y){
 type(p,'helvetica','bold',8.5);
 fill(p,inks.black);p.rect(x,y-9,p.getTextWidth(text)+9,13,'F');
 p.setTextColor(255);tx(p,text,x+4,y);p.setTextColor(...inks.black);
}
function reference(p,x,y){
 label(p,'REFERENCE',x,y);
 const xs=[x+34,x+130,x+229,x+325];
 stroke(p,inks.black);p.setLineWidth(.65);
 p.circle(xs[0],y+47,17);line(p,xs[0],y+47,xs[0]+16,y+47);
 p.rect(xs[1]-18,y+33,36,25);
 p.triangle(xs[2]-24,y+58,xs[2]+22,y+58,xs[2]-24,y+28);
 p.rect(xs[2]-24,y+53,5,5);
 p.rect(xs[3]-16,y+34,32,24);p.rect(xs[3]-7,y+26,32,24);
 for(const [dx,dy] of [[-16,34],[16,34],[-16,58],[16,58]])line(p,xs[3]+dx,y+dy,xs[3]+dx+9,y+dy-8);
 type(p,'times','italic',11);
 for(const [i,t] of ['A = pi r²','A = lw','A = bh / 2','V = lwh'].entries())tx(p,t,xs[i],y+77,{align:'center'});
 type(p,'helvetica','normal',10);
 tx(p,'A full turn is 360°. The interior angles of a triangle sum to 180°.',x,y+111);
 tx(p,'For a right triangle, the squares of the two legs sum to the square of the hypotenuse.',x,y+129);
}
function cover(p,section){
 const off=section==='Calculator off',x=133,w=410;
 type(p,'helvetica','bold',21);tx(p,off?'Math Test - No Calculator':'Math Test - Calculator',x,124);
 type(p,'helvetica','bold',14);tx(p,off?'25 MINUTES, 20 QUESTIONS':'55 MINUTES, 38 QUESTIONS',x,148);
 type(p,'helvetica','bold',10);tx(p,off?'Section 3 of the historical format':'Section 4 of the historical format',x,177);
 stroke(p,inks.black);line(p,left,195,right,195);
 label(p,'DIRECTIONS',x,219);
 type(p,'helvetica','normal',10);
 body(p,off?'Questions 1-15: select the best answer from the choices shown. For questions 16-20, record your own numerical answer. Use the space below each question for your work.':'Questions 1-30: select the best answer from the choices shown. For questions 31-38, record your own numerical answer. Use the space below each question for your work.',x,241,w,13);
 label(p,'NOTES',x,317);
 type(p,'helvetica','normal',10);
 for(const [i,t] of [(off?'Do not use a calculator in this section.':'A calculator is permitted in this section.'),'Assume the variables represent real numbers unless the question says otherwise.','Figures are illustrative; do not infer a measurement from appearance alone.','Unless stated otherwise, figures lie in a plane.'].entries())body(p,(i+1)+'. '+t,x,339+i*22,w,13);
 reference(p,x,459);stroke(p,inks.black);line(p,left,697,right,697);
}
function gridCover(p,section){
 const off=section==='Calculator off',x=73,w=235;
 stroke(p,inks.black);line(p,left,115,right,115);
 label(p,'STUDENT-PRODUCED RESPONSE',x,149);
 type(p,'helvetica','bold',16);tx(p,off?'Questions 16-20':'Questions 31-38',x,178);
 type(p,'helvetica','normal',11);
 let y=body(p,'Work out the answer without using a choice list. Record a numerical answer and then fill the matching bubbles, one character per column.',x,206,w,15)+25;
 for(const t of ['You may start your response in any column that leaves enough room.','Enter an equivalent fraction or decimal when the format permits.','Do not add letters or units to the response. Not every column must be used.','Example: one and a half can be written as 1.5.']){
  y=body(p,'- '+t,x,y,w,15)+18;
 }
 const gx=366,gy=224,cell=31;
 type(p,'helvetica','bold',11);tx(p,'Example response: 1.5',gx,196);
 stroke(p,inks.black);p.setLineWidth(.5);
 for(let col=0;col<4;col++){
  const cx=gx+col*cell;const ans=['1','.','5',''][col];
  p.rect(cx,gy,cell,23);type(p,'helvetica','bold',12);tx(p,ans,cx+cell/2,gy+15,{align:'center'});
  for(const [j,s] of ['.','/','0','1','2','3','4','5','6','7','8','9'].entries()){
   const hit=s===ans,y0=gy+34+j*20;
   fill(p,inks.black);stroke(p,inks.muted);p.circle(cx+cell/2,y0,6.4,hit?'F':'S');
   p.setTextColor(hit?255:27);type(p,'helvetica','normal',6.5);tx(p,s,cx+cell/2,y0+2.2,{align:'center'});
  }
 }
 p.setTextColor(...inks.black);line(p,left,691,right,691);
}
function item(p,row,x,y,w){
 fill(p,inks.gray);p.rect(x,y,w,12,'F');
 fill(p,inks.black);p.rect(x,y,19,12,'F');
 type(p,'helvetica','bold',8.5);p.setTextColor(255);tx(p,String(row.number),x+9.5,y+8.7,{align:'center'});
 p.setTextColor(...inks.black);type(p,'times','normal',11);
 const stem=row.stem.replaceAll('^2','²').replaceAll('^3','³');
 let end=body(p,stem,x+3,y+30,w-8,13);
 if(row.choices){
  end+=5;
  for(const [i,c] of row.choices.entries()){tx(p,row.labels[i]+')  '+c,x+12,end);end+=19;}
 }
}
function questions(p,rows){
 div(p,true);
 const grid=!rows[0].choices,perCol=grid?4:2,high=grid?150:366,w=238;
 let leftCount=Math.min(perCol,Math.ceil(rows.length/2));
 if(grid&&rows.length===5)leftCount=4;
 rows.forEach((r,i)=>{
  const isLeft=i<leftCount,j=isLeft?i:i-leftCount;
  item(p,r,isLeft?left:mid+20,101+j*high,w);
 });
}
function answer(p,rows){
 type(p,'times','normal',20);tx(p,'Answer Key',mid,105,{align:'center'});
 stroke(p,inks.black);p.setLineWidth(.65);line(p,mid-47,111,mid+47,111);
 stroke(p,[110,110,110]);p.setLineDashPattern([.55,4.7],0);line(p,mid,120,mid,693);p.setLineDashPattern([],0);
 const sections=['Calculator off','Calculator on'];
 for(const [j,s] of sections.entries()){
  const sx=j?373:107, end=sx+152,col=rows.filter(r=>r.section===s);
  type(p,'times','normal',11);tx(p,s,sx,133);line(p,sx,138,end,138);
  let y=153;
  col.forEach((r,i)=>{
   if(i>0&&!r.choices&&col[i-1].choices){line(p,sx,y-10,end,y-10);y+=2;}
   type(p,'times','normal',9.5);tx(p,String(r.number),sx,y);tx(p,r.answer,sx+36,y);
   type(p,'helvetica','normal',6.5);p.setTextColor(86);tx(p,r.id,end,y,{align:'right'});p.setTextColor(...inks.black);y+=13;
  });
  line(p,sx,y-6,end,y-6);
 }
}
export function makeSatPDF(rows,{kind,key}){
 const p=new jsPDF({unit:'pt',format:'letter',compress:true});
 p.setProperties({title:key?'Thought Museum SAT Answer Key':'Thought Museum SAT Question Sheet',subject:'Historical worksheet layout with original practice records',author:'Thought Museum'});
 if(key){answer(p,rows);footer(p,1,false,true);return p;}
 const pages=[];
 for(const section of ['Calculator off','Calculator on']){
  const selected=rows.filter(r=>r.section===section);
  if(kind==='full')pages.push({section,action:'cover'});
  for(const c of chunks(selected.filter(r=>r.choices),4))pages.push({section,action:'questions',rows:c});
  const grid=selected.filter(r=>!r.choices);
  if(grid.length){
   pages.push({section,action:'grid'});
   for(const c of chunks(grid,8))pages.push({section,action:'questions',rows:c});
  }
 }
 pages.forEach((page,i)=>{
  if(i)p.addPage();
  pageTop(p,page.section);
  if(page.action==='cover')cover(p,page.section);
  if(page.action==='grid')gridCover(p,page.section);
  if(page.action==='questions')questions(p,page.rows);
  footer(p,i+1,i<pages.length-1);
 });
 return p;
}

