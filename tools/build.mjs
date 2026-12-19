import {build} from 'esbuild'
import {mkdir,copyFile} from 'node:fs/promises'
await build({entryPoints:['src/main.ts'],bundle:true,format:'esm',minify:true,outfile:'private/game.txt'})
await mkdir('dist',{recursive:true})
await copyFile('web/index.html','dist/index.html')
