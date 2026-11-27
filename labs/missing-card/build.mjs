import {build} from 'esbuild';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
const css=await readFile('src/style.css','utf8');
const result=await build({entryPoints:['src/index.jsx'],bundle:true,format:'iife',minify:true,write:false,loader:{'.webp':'dataurl'},define:{'process.env.NODE_ENV':'"production"'}});
await mkdir('dist',{recursive:true});
await writeFile('dist/index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="Find the card that gives every total exactly one subset."><title>The Missing Card | Thought Museum</title><style>${css}</style></head><body><div id="root"></div><noscript>Enable JavaScript to use this React exploration.</noscript><script>${result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')}</script></body></html>`);
