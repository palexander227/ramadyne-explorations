import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const root=new URL('./build/',import.meta.url);
const assets=new Map([
 ['index.html','text/html; charset=utf-8'],
 ['app.js','text/javascript; charset=utf-8'],
 ['app.css','text/css; charset=utf-8'],
 ['app.js.LEGAL.txt','text/plain; charset=utf-8'],
 ['thought-museum.webp','image/webp']
]);
const server=createServer(async(req,res)=>{
 if (req.method!=='GET' && req.method!=='HEAD') {res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
 if (req.url==='/') {res.writeHead(302,{Location:'/react-lms/'}).end();return;}
 const prefix='/react-lms/', [path]=req.url.split('?');
 const filename=path===prefix?'index.html':path.startsWith(prefix)?path.slice(prefix.length):'';
 if(!assets.has(filename)){res.writeHead(404).end('Not found');return;}
 try {
   const body=await readFile(new URL(filename,root));
   res.writeHead(200,{'Content-Type':assets.get(filename),'X-Content-Type-Options':'nosniff','Content-Length':body.length});
   res.end(req.method==='HEAD'?undefined:body);
 } catch {res.writeHead(404).end('Build missing; run npm run build.');}
});
server.listen(0,'127.0.0.1',()=>console.log('React Workshop: http://127.0.0.1:'+server.address().port+'/react-lms/'));
