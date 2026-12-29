import {build} from 'esbuild'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
const root=fileURLToPath(new URL('..',import.meta.url)),out=path.join(root,'.local-only','community-art')
await mkdir(out,{recursive:true})
await build({absWorkingDir:root,entryPoints:['src/render/community-art/gallery.ts'],outfile:path.join(out,'preview.js'),bundle:true,format:'iife',minify:true})
await writeFile(path.join(out,'index.html'),await readFile(new URL('./community-art/preview.html',import.meta.url),'utf8'))
console.log(out)