import test from 'node:test'
import assert from 'node:assert/strict'
import {brotliDecompressSync} from 'node:zlib'
import {mkdir,mkdtemp,readdir,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import islands from '../api/islands.js'
import {issueVisit,verifyVisit} from '../server/visit-ticket.js'
import {openVisits,visits,writeIslandVisits} from '../tools/island-visits.mjs'

const ask=async(query,headers={},method='GET')=>{
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(data){this.data=data}}
 await islands({method,query,headers},res);return res
}
test('far islands reach admitted players only, in parts the host can send',async t=>{
 const home=process.cwd(),folder=await mkdtemp(join(tmpdir(),'island-visits-')),pass=process.env.ISLAND_PASS
 t.after(async()=>{process.chdir(home);if(pass===undefined)delete process.env.ISLAND_PASS;else process.env.ISLAND_PASS=pass;await rm(folder,{recursive:true})})
 process.env.ISLAND_PASS='island-password-for-tests'
 const {cargo}=await writeIslandVisits(folder+'/private/islands/',4,visits);process.chdir(folder)
 const ticket=issueVisit(),authorization='Bearer '+ticket
 for(const bad of [undefined,'Bearer ',authorization+'0','Bearer '+(Date.now()+9e7)+ticket.slice(13),'Bearer '+(Date.now()-1)+ticket.slice(13)]){
  assert.equal(verifyVisit(bad),false);const refused=await ask({id:'dankook',part:'page'},{authorization:bad})
  assert.equal(refused.code,401);assert.equal(refused.data,undefined)
 }
 for(const [id,part] of [['../game','page'],['dankook','../x'],['dankook','-1'],['constructor','0'],[['dankook'],'0'],['dankook',undefined]])assert.equal((await ask({id,part},{authorization})).code,400)
 assert.equal((await ask({id:'dankook',part:'9'},{authorization})).code,404)
 assert.equal((await ask({id:'dankook',part:'0'},{authorization},'POST')).code,405)
 for(const id of visits){
  const page=await ask({id,part:'page'},{authorization})
  assert.equal(page.code,200);assert.match(page.data.toString(),/OpenStreetMap/);assert.equal(page.headers['Cache-Control'],'private, no-store')
  let size=0
  for(let part=0;part<cargo[id].parts;part++){
   const small=await ask({id,part:String(part),v:cargo[id].v},{authorization,'accept-encoding':'gzip, br'})
   assert.equal(small.headers['Content-Encoding'],'br');assert.match(small.headers['Cache-Control'],/immutable/)
   size+=brotliDecompressSync(small.data).length
   const plain=await ask({id,part:String(part)},{authorization});assert.equal(plain.headers['Content-Encoding'],undefined);assert.ok(plain.data.length<4.5e6)
   if(!part)assert.equal(plain.data.subarray(0,4).toString(),'glTF')
  }
  assert.equal(size,cargo[id].size)
 }
})
test('a closed island is answered plainly and leaves nothing to download',async t=>{
 const home=process.cwd(),folder=await mkdtemp(join(tmpdir(),'island-closed-')),pass=process.env.ISLAND_PASS
 t.after(async()=>{process.chdir(home);if(pass===undefined)delete process.env.ISLAND_PASS;else process.env.ISLAND_PASS=pass;await rm(folder,{recursive:true})})
 process.env.ISLAND_PASS='island-password-for-tests'
 const out=folder+'/private/islands/'
 await mkdir(out,{recursive:true});await writeFile(out+'dankook.0.br','left over from an older build')
 await writeIslandVisits(out,4);process.chdir(folder)
 assert.deepEqual((await readdir(out)).filter(n=>n!=='cargo.json'&&!openVisits.some(id=>n.startsWith(id+'.'))),[])
 const authorization='Bearer '+issueVisit()
 for(const id of visits.filter(v=>!openVisits.includes(v)))for(const part of ['page','0']){
  const closed=await ask({id,part},{authorization})
  assert.equal(closed.code,404);assert.equal(closed.data,undefined)
  assert.equal((await ask({id,part})).code,401)
 }
})
