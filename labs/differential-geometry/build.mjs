import {build} from "esbuild";
import {mkdir,copyFile} from "node:fs/promises";
await mkdir("dist",{recursive:true});
await build({entryPoints:["app.jsx"],bundle:true,minify:true,legalComments:"linked",outfile:"dist/app-v1.js"});
for(const file of ["index.html","style.css","banner.png"]) await copyFile(file,"dist/"+file);
