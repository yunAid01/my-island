import {readdirSync} from 'node:fs'
import {join,relative} from 'node:path'
export const slash=p=>p.replaceAll('\\','/')
export function discoverTests(root){
 const files=[]
 function visit(dir){
  for(const entry of readdirSync(dir,{withFileTypes:true})){
   const path=join(dir,entry.name)
   if(entry.isDirectory())visit(path)
   else if(entry.isFile()&&entry.name.endsWith('.test.mjs'))files.push(slash(relative(root,path)))
  }
 }
 visit(join(root,'tests'))
 return files.sort()
}
