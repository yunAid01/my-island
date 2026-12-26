import {build} from 'esbuild'
import {basename} from 'node:path'

// The private game is one authenticated download in two parts. The core comes
// first and starts the island; rooms that open later follow in the same reply,
// so nothing but the admission page is ever public and no extra request is made.
export const mark='\n//@@island '
export function packIsland(files){
 return files.map(({name,part,text})=>mark+part+' '+name+'\n'+text).join('')
}
export async function buildIsland(entry='src/main.ts'){
 const {outputFiles,metafile}=await build({entryPoints:[entry],bundle:true,splitting:true,format:'esm',minify:true,charset:'utf8',
  outdir:'private/pack',write:false,metafile:true})
 const outputs=new Map(Object.entries(metafile.outputs).map(([path,o])=>[basename(path),o]))
 const text=new Map(outputFiles.map(f=>[basename(f.path),f.text]))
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
 for(const name of outputs.keys())visit(name)
 // Splitting can leave a shared piece with nothing in it; it still has to be a
 // real module, or the page check could not tell it from any text at all.
 return order.map((name,i)=>({name,part:i<core?'core':'later',
  text:(text.get(name)||'export{}').replace(/\bimport\("\.\/([\w-]+\.js)"\)/g,'globalThis.islandRoom("$1")')}))
}
