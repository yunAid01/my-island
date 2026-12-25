import {readFileSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {projectFiles,generatedFiles,root} from './repo-map.mjs'

export const target=150
export function sourceSizes(base=root){
 const generated=generatedFiles(base)
 return projectFiles(base).filter(path=>!generated.has(path)).map(path=>{
  const file=resolve(base,path),text=readFileSync(file,'utf8')
  return {path,lines:text.trimEnd().split(/\r?\n/).length,bytes:statSync(file).size}
 })
}
export function budgetViolations(sizes,budget){
 const violations=[],known=new Set(sizes.map(f=>f.path))
 for(const {path,lines} of sizes){
  const max=budget.legacyCaps[path]??budget.target
  if(lines>max)violations.push(path+': '+lines+' lines > '+max+' (split responsibilities)')
  if(lines<=budget.target&&path in budget.legacyCaps)violations.push(path+': remove obsolete legacy allowance')
 }
 for(const path of Object.keys(budget.legacyCaps))if(!known.has(path))violations.push(path+': remove obsolete legacy allowance')
 return violations
}
export const readBudget=(base=root)=>JSON.parse(readFileSync(resolve(base,'tools/source-size-budget.json'),'utf8'))

function main(){
 const sizes=sourceSizes(),budget=readBudget(),violations=budgetViolations(sizes,budget)
 const remaining=sizes.filter(f=>f.lines>budget.target).sort((a,b)=>b.lines-a.lines)
 console.log('Source size goal: '+budget.target+' lines; '+(sizes.length-remaining.length)+'/'+sizes.length+' within goal; '+remaining.length+' legacy candidates.')
 for(const f of remaining.slice(0,25))console.log(f.lines+' lines / '+f.bytes+' B '+f.path)
 if(process.argv.includes('--check')){
  if(violations.length){console.error(violations.join('\n'));process.exitCode=1}
  else console.log('PASS no file exceeds its current line budget.')
 }
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))main()
