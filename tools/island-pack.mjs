import {build} from 'esbuild'
import {basename,resolve} from 'node:path'
import {brotliCompressSync,constants} from 'node:zlib'

// A preview is rebuilt for every candidate. Keep maximum compression for the
// live game, where the same download is served many times.
export function compressIsland(bytes,environment){
 return brotliCompressSync(bytes,{params:{
  [constants.BROTLI_PARAM_QUALITY]:environment==='preview'?10:11,
  [constants.BROTLI_PARAM_LGWIN]:24,
  [constants.BROTLI_PARAM_SIZE_HINT]:bytes.length
 }})
}

// The private game is one authenticated download in two parts. The core comes
// first and starts the island; rooms that open later follow in the same reply,
// so nothing but the admission page is ever public and no extra request is made.
export const mark='\n//@@island '
export function packIsland(files){
 return files.map(({name,part,text})=>mark+part+' '+name+'\n'+text).join('')
}
// `onFile` gets every file as built; `maps` adds its map back to the source.
export async function buildIsland(entry='src/main.ts',{maps=false,onFile}={}){
 // Explicit localhost-only development build. Hosted preview/production
 // cannot substitute the prototype, even if an environment variable is set.
 const campus=entry==='src/main.ts'&&!process.env.VERCEL&&!process.env.VERCEL_ENV&&process.env.ISLAND_CAMPUS_LOCAL_PILOT==='1'
 const plugins=campus?[{name:'local-campus-visit',setup(b){
  b.onResolve({filter:/^\.\/app\/city-visit\.ts$/},args=>({path:resolve(args.resolveDir,'app/city-visit-campus.ts')}))
 }}]:[]
 const {outputFiles,metafile}=await build({entryPoints:[entry],bundle:true,splitting:true,format:'esm',minify:true,charset:'utf8',
  outdir:'private/pack',write:false,metafile:true,plugins,...(maps?{sourcemap:'external'}:{})})
 const outputs=new Map(Object.entries(metafile.outputs).filter(([path])=>!path.endsWith('.map')).map(([path,o])=>[basename(path),o]))
 const text=new Map(outputFiles.map(f=>[basename(f.path),f.text]))
 if(onFile)for(const name of outputs.keys())onFile(name,text.get(name),text.get(name+'.map'))
 const main=[...outputs].find(([,o])=>o.entryPoint===entry)[0]
 const order=[]
 // Every file follows the ones it needs, so the page can link it as it arrives.
 const visit=name=>{
  if(order.includes(name))return
  for(const {path,kind} of outputs.get(name).imports)if(kind==='import-statement')visit(basename(path))
  order.push(name)
 }
 visit(main)
 const core=order.length
 // What is on show first comes first: the belt's pictures, then the travel islands.
 for(const wanted of ['src/render/icons/tool-atlas.ts','src/render/atlas/raise-island.ts','src/render/travel/retreat-panel.ts'])
  for(const [name,o] of outputs)if(o.entryPoint===wanted)visit(name)
 for(const name of outputs.keys())visit(name)
 // Splitting can leave a shared piece with nothing in it; it still has to be a
 // real module, or the page check could not tell it from any text at all.
 return order.map((name,i)=>({name,part:i<core?'core':'later',
  text:(text.get(name)||'export{}').replace(/\bimport\("\.\/([\w-]+\.js)"\)/g,'globalThis.islandRoom("$1")')}))
}
