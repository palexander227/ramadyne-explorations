import {build} from 'esbuild';
import {mkdir,copyFile,readFile,writeFile} from 'node:fs/promises';
await mkdir('build',{recursive:true});
await build({entryPoints:['src/index.js'],outfile:'build/app.js',bundle:true,loader:{'.js':'jsx'},minify:true,legalComments:'linked',define:{'process.env.NODE_ENV':'"production"','process.env.PUBLIC_URL':'"."'}});
await copyFile('public/thought-museum.webp','build/thought-museum.webp');
let html=await readFile('public/index.html','utf8');
html=html.replace('</head>','<meta http-equiv="Content-Security-Policy" content="default-src &apos;none&apos;; script-src &apos;self&apos;; style-src &apos;self&apos;; img-src &apos;self&apos;; connect-src &apos;none&apos;; form-action &apos;none&apos;; object-src &apos;none&apos;; base-uri &apos;none&apos;"><link rel="stylesheet" href="./app.css"><script defer src="./app.js"></script></head>');
await writeFile('build/index.html',html);
