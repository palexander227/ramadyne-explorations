import {build} from "esbuild";
import {mkdir,copyFile,rm} from "node:fs/promises";
await rm("dist",{recursive:true,force:true});
await mkdir("dist",{recursive:true});
await build({entryPoints:["app.jsx"],bundle:true,minify:true,legalComments:"linked",outfile:"dist/app-v1.1.0.js"});
for(const file of ["index.html","style.css","banner.png"]) await copyFile(file,"dist/"+file);
