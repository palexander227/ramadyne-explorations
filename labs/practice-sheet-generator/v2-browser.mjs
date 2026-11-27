import {chromium} from 'playwright';
import {readFile} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import assert from 'node:assert/strict';
import {bank,assemble} from './bank.js';
const browser=await chromium.launch({executablePath:process.env.CHROME_SMOKE});
try {
for(const [mode,kind,count] of [['SAT','practice',10],['SAT','full',58],['ACT','practice',10],['ACT','full',60]]){
 const page=await browser.newPage({viewport:kind==='full'?{width:1280,height:900}:{width:390,height:844}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(r.url())});
 await page.goto((process.env.ROOT_URL||'http://127.0.0.1:39183')+'/practice-sheet-generator/');
 await page.getByLabel('Exam format').selectOption(mode);
 await page.getByLabel('Worksheet length').selectOption(kind);
 assert.equal(await page.getByRole('button',{name:'Generate question sheet and key'}).isDisabled(),true);
 await page.getByLabel('Domain').selectOption('geometry');
 await page.getByLabel('Topic').selectOption('Coordinate geometry');
 await page.getByLabel('Search records').fill('TM-17-02');
 assert.ok(await page.getByText('1 of 160 records').isVisible());
 await page.getByRole('button',{name:'Add TM-17-02'}).click();
 await page.getByLabel('Search records').fill('TM-17-03');
 await page.getByRole('button',{name:'Add TM-17-03'}).click();
 await page.getByRole('button',{name:'Move TM-17-03 up'}).click();
 await page.getByLabel('Search records').clear();
 await page.getByLabel('Domain').selectOption('');
 await page.getByRole('button',{name:'Add matching records up to required quantity'}).click();
 await page.getByRole('button',{name:'Generate question sheet and key'}).click();
 assert.equal(await page.locator('.output ol > li').count(),count);
 const ids=['TM-17-03','TM-17-02',...bank.slice(0,count-2).map(q=>q.id)];
 await page.getByText('Import or export a legacy-format text list').click();
 const fileName=page.getByLabel('Select a question list file');
 const fileData=ids.map(id=>id+'.tex').join('\r\n');
 const more='\r\narchived_example_not_in_public_bank.tex\r\n../invalid-path.tex\r\n'+ids[0]+'.tex';
 await fileName.setInputFiles({name:'my_list.txt',mimeType:'text/plain',buffer:Buffer.from(fileData+more)});
 await page.getByText(/Not in public bank/).waitFor();
 assert.ok(await page.getByText(/Invalid filename/).isVisible());
 assert.ok(await page.getByText(/Duplicate/).isVisible());
 assert.equal(await page.getByRole('button',{name:'Generate question sheet and key'}).isDisabled(),true);
 await page.getByRole('button',{name:'Keep repeated records and skip unresolved lines'}).click();
 assert.equal(await page.locator('.queue ol > li').count(),count+1);
 await fileName.setInputFiles({name:'my_list.txt',mimeType:'text/plain',buffer:Buffer.from(fileData)});
 await page.getByText(count+' of '+count+' nonblank lines resolved. Order preserved.',{exact:true}).waitFor();
 const exp=page.waitForEvent('download');
 await page.getByRole('button',{name:'Export ordered text list'}).click();
 assert.equal((await readFile(await (await exp).path(),'utf8')).trim(),fileData.replaceAll('\r',''));
 await page.getByRole('button',{name:'Generate question sheet and key'}).click();
 const rows=assemble(ids,mode,kind);
 const q=page.waitForEvent('download');await page.getByRole('button',{name:'Download question sheet PDF'}).click();
 const firstDownload=await q;await firstDownload.path();
 const k=page.waitForEvent('download');await page.getByRole('button',{name:'Download separate answer key PDF'}).click();
 const text=async dl=>execFileSync('pdftotext',['-layout',await (await dl).path(),'-'],{encoding:'utf8'});
 const keyDownload=await k;const qt=await text(firstDownload),kt=await text(keyDownload);
 if(mode==='SAT'){
  const file=await firstDownload.path(), norm=x=>x.replace(/²/g,'^2').replace(/³/g,'^3').replace(/\s+/g,' ').trim();
  const raw=norm(execFileSync('pdftotext',['-raw',file,'-'],{encoding:'utf8'}));
  const pg=execFileSync('pdfinfo',[file],{encoding:'utf8'});
  assert.equal(Number(pg.match(/^Pages:\s*(\d+)/m)[1]),kind==='full'?18:3);
  assert.doesNotMatch(raw,/TM-\d\d-\d\d/);
  let prev=0;
  for(const row of rows){
   const i=raw.indexOf(norm(row.stem),prev);
   assert.ok(i>=prev,'Missing or out of order: '+row.id);
   prev=i+norm(row.stem).length;
  }
  assert.match(qt,/CALCULATOR OFF/);assert.match(qt,/CALCULATOR ON/);
  assert.match(kt,/Answer Key/);
  if(kind==='full'){
   assert.match(qt,/25 MINUTES, 20 QUESTIONS/);assert.match(qt,/55 MINUTES, 38 QUESTIONS/);
   assert.equal((qt.match(/STUDENT-PRODUCED RESPONSE/g)||[]).length,2);
  }
 }else{
  assert.match(qt,/Question sheet/);assert.doesNotMatch(qt,/Answer key/);
  assert.match(kt,/Answer key/);
  assert.deepEqual(qt.match(/TM-\d\d-\d\d/g),ids);
  for(const row of rows){assert.ok(kt.includes(row.number+'. '+row.answer+' ['+row.id+']')||new RegExp(row.number+'\\.\\s+'+row.answer+'\\s+\\['+row.id+'\\]').test(kt));}
 }
 const rawKey=execFileSync('pdftotext',['-raw',await keyDownload.path(),'-'],{encoding:'utf8'});
 assert.deepEqual(rawKey.match(/TM-\d\d-\d\d/g),ids);
 if(mode==='SAT') for(const row of rows) assert.ok(rawKey.replace(/\s+/g,' ').includes(row.number+' '+row.answer+' '+row.id));
 if(mode==='ACT')assert.match(qt,/F\)/);
 await page.getByRole('button',{name:'Show answer key preview'}).click();
 assert.ok(await page.getByRole('heading',{name:'Answer key preview'}).isVisible());
 assert.ok(await page.evaluate(()=>innerWidth>=document.documentElement.scrollWidth));
 assert.deepEqual(errors,[]);
 await page.close(); console.log('PASS', mode,kind,count,'ordered IDs and separate PDFs');
}
} finally {await browser.close();}

