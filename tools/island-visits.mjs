import {build} from 'esbuild'
import {createHash} from 'node:crypto'
import {copyFile,mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises'
import {brotliCompressSync,brotliDecompressSync,constants} from 'node:zlib'
import {lineOpen} from '../src/world/travel/station-lines.ts'

// The far islands' look-around pages and packed models, laid out for api/islands.js.
// They stay in private/ like the game: only an admitted player can fetch them.
// Closed islands (src/world/travel/station-lines.ts) keep their sources and are not packed.
export const visits=['dankook','kkuber-land','future-city']
export const openVisits=visits.filter(lineOpen)
const replyLimit=4_400_000
export async function writeIslandVisits(out='private/islands/',quality=process.env.VERCEL_ENV==='production'?11:9,wanted=openVisits){
 await rm(out,{recursive:true,force:true});await mkdir(out,{recursive:true})
 const names=await readdir('assets/islands'),cargo={},pages=[]
 for(const id of wanted){
  const viewer='tools/atelier/'+id+'/viewer/'
  const {outputFiles}=await build({entryPoints:[viewer+'main.js'],bundle:true,minify:true,format:'esm',target:'es2022',write:false})
  const page=(await readFile(viewer+'page.html','utf8')).replace('%MODEL%','').replace('%RIDES%','').replace('%SCRIPT%',()=>outputFiles[0].text.replaceAll('</script','<\\/script'))
  pages.push(page)
  await writeFile(out+id+'.page.br',brotliCompressSync(page,{params:{[constants.BROTLI_PARAM_QUALITY]:quality,[constants.BROTLI_PARAM_LGWIN]:22}}))
  const parts=names.filter(n=>n.startsWith(id+'.')).sort(),hash=createHash('sha256')
  if(!parts.length||parts.length>10)throw Error('Pack '+id+' first: tools/atelier/pack/pack.mjs')
  let size=0
  for(const [i,name] of parts.entries()){
   if(name!==id+'.'+i+'.br')throw Error('Missing island part before '+name)
   const small=await readFile('assets/islands/'+name),bytes=brotliDecompressSync(small)
   if(bytes.length>replyLimit)throw Error(name+' is too big for one reply')
   hash.update(small);size+=bytes.length
   await copyFile('assets/islands/'+name,out+name)
  }
  cargo[id]={v:hash.digest('hex').slice(0,16),parts:parts.length,size}
 }
 await writeFile(out+'cargo.json',JSON.stringify(cargo))
 return {cargo,pages}
}
