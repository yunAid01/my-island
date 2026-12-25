import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readdirSync,readFileSync} from 'node:fs'
import {dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=fileURLToPath(new URL('../../',import.meta.url))
function docs(dir){
 return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?docs(resolve(dir,e.name)):e.name.endsWith('.md')?[resolve(dir,e.name)]:[])
}
test('documentation index, moved review assets and relative Markdown links resolve',()=>{
 const broken=[]
 for(const file of [...docs(resolve(root,'docs')),resolve(root,'README.md'),resolve(root,'AGENTS.md')]){
  const text=readFileSync(file,'utf8').replace(/```[\s\S]*?```/g,'')
  for(const match of text.matchAll(/\[[^\]\n]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)){
   const target=match[1].split('#')[0]
   if(!target||/^[a-z][a-z0-9+.-]*:|^\/\//i.test(target))continue
   if(!existsSync(resolve(dirname(file),decodeURI(target))))broken.push(file+': '+target)
  }
 }
 assert.deepEqual(broken,[])
})
