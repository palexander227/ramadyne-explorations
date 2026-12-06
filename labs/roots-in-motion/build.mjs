import {build} from 'esbuild';
import {mkdir,copyFile} from 'node:fs/promises';
await mkdir('dist',{recursive:true});
await build({entryPoints:['app.jsx'],bundle:true,minify:true,jsx:'automatic',outfile:'dist/app-v1.0.0-r2.js',define:{'process.env.NODE_ENV':'"production"'}});
for(const f of ['banner.png','style.css','index.html'])await copyFile(f,'dist/'+f);

