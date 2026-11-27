import {jsPDF} from 'jspdf';
import {makeSatPDF} from './sat-pdf.js';
export function makePDF(rows,{mode,kind,key}){
 if(mode==='SAT')return makeSatPDF(rows,{kind,key});
 const pdf=new jsPDF({unit:'pt',format:'letter',compress:true});
 const margins=52; let y=0,last='';
 function header(){
  pdf.setTextColor('#073b59');pdf.setFont('times','bold');pdf.setFontSize(11);pdf.text('THOUGHT MUSEUM',margins,48);
  pdf.setTextColor('#111111');pdf.setFontSize(21);pdf.text(mode+' '+(kind==='full'?'full-length':'practice')+' | '+(key?'Answer key':'Question sheet'),margins,76);
  pdf.setFont('times','normal');pdf.setFontSize(10);pdf.text('Historical layout demonstration | independently written questions',margins,97);y=125;
 }
 header();
 for(const row of rows){
  const lines=pdf.splitTextToSize(row.number+'. '+(key?row.answer+'  ['+row.id+']  '+row.solution:'['+row.id+'] '+row.stem),500);
  let h=lines.length*16+(key?13:row.choices?29:39);
  if(last!==row.section) h+=28;
  if(y+h>735){pdf.addPage();header();last='';}
  if(last!==row.section){
   pdf.setFont('times','bold');pdf.text(row.section,margins,y);last=row.section;y+=23;
  }
  pdf.setFont('times','normal');pdf.setFontSize(12);pdf.text(lines,margins,y);y+=lines.length*16;
  if(!key){
   if(row.choices)pdf.text(row.choices.map((c,i)=>row.labels[i]+') '+c).join('     '),margins+20,y);
   else pdf.text('Student-produced response: ____________________',margins+20,y);
   y+=24;
  }else y+=8;
 }
 for(let i=1;i<=pdf.getNumberOfPages();i++){pdf.setPage(i);pdf.setFontSize(9);pdf.text(String(i),560,762);}
 return pdf;
}

