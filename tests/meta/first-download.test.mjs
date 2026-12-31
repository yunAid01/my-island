import assert from 'node:assert/strict'
import test from 'node:test'
import {build} from 'esbuild'

// Whoever stays at home should not wait for the travel islands, the rooms of
// the neighbours or picture sheets. One direct import brings them all back.
const later=['src/render/atlas/raise-island.ts','src/render/sky/landmarks/monuments.ts','src/render/sea/dock/index.ts',
 'src/render/travel/retreat-panel.ts','src/render/residents/home/cottage-visit.ts','src/render/icons/tool-atlas.ts',
 'src/render/icons/bag-atlas.ts','src/render/plaza/dkrc-banner-data.ts','src/render/plaza/dkrc-mono-data.ts']
test('what only opens later stays out of the first download',async()=>{
 const {metafile:{inputs}}=await build({entryPoints:['src/main.ts'],bundle:true,splitting:true,format:'esm',outdir:'x',write:false,metafile:true})
 const first=new Map([['src/main.ts','']]),queue=['src/main.ts']
 for(const file of queue)for(const {path,kind} of inputs[file]?.imports??[])if(kind!=='dynamic-import'&&!first.has(path)){first.set(path,file);queue.push(path)}
 for(const file of later){
  assert.ok(inputs[file],file+' is no longer part of the game')
  assert.ok(!first.has(file),file+' is fetched at the start again, through '+first.get(file))
 }
})
