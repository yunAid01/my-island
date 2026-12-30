// Put a checked commit on its working branch without queueing behind other work.
// One full check of your own commit, then: if the branch moved meanwhile, merge it
// and check only what the newcomers can touch, and push. Never forces, never main.
import {execFileSync,spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {pushArgs} from './ship.mjs'
export function landPlan(argv,status,agents){
 if(argv.length!==1||!['art/blender-detail','work/gpt','work/motion-studio'].includes(argv[0]))throw Error('Usage: npm run land -- <art/blender-detail|work/gpt|work/motion-studio>')
 if(status.trim())throw Error('Commit or set aside these changes first')
 if(!/^\*\*배포 상태: 허용\*\* \(\d{4}-\d{2}-\d{2}\)$/m.test(agents))throw Error('Pushing is on hold in AGENTS.md')
 return argv[0]
}
// steps: head, fetch, contains, merge, full, partial(checked), push. Each check covers
// everything between the last checked commit and the merged one.
export function land(steps,{tries=6,log=console.log}={}){
 steps.fetch()
 if(!steps.contains())steps.merge()
 let checked=steps.head()
 if(!steps.full())throw Error('Full verification failed; nothing pushed')
 for(let i=0;i<tries;i++){
  steps.fetch()
  if(!steps.contains()){
   steps.merge()
   log('The branch moved; checking what the new commits touch.')
   if(!steps.partial(checked))throw Error('The merged result failed its checks; nothing pushed')
   checked=steps.head()
   steps.fetch()
   if(!steps.contains())continue
  }
  if(steps.head()!==checked)throw Error('HEAD moved during checks')
  if(steps.push(checked))return checked
 }
 throw Error('The branch kept moving; nothing pushed. Run it again.')
}
function main(){
 const cwd=fileURLToPath(new URL('../',import.meta.url)),npm=process.env.npm_execpath
 if(!npm)throw Error('Run using npm run land -- <branch>')
 const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8',maxBuffer:32*1024*1024}).trim()
 const ok=(command,args)=>spawnSync(command,args,{cwd,stdio:'inherit'}).status===0
 const node=(...args)=>ok(process.execPath,args)
 // Read again right before every push: a merged commit may have put pushing on hold.
 const allowed=()=>landPlan(process.argv.slice(2),git('status','--porcelain'),readFileSync(resolve(cwd,'AGENTS.md'),'utf8'))
 const branch=allowed()
 const remote='refs/remotes/origin/'+branch
 // A merge in a shallow clone can bring back removed code.
 if(git('rev-parse','--is-shallow-repository')==='true')git('fetch','--quiet','--unshallow','origin')
 const sha=land({
  head:()=>git('rev-parse','HEAD'),
  fetch:()=>git('fetch','--quiet','origin',`+refs/heads/${branch}:${remote}`),
  contains:()=>spawnSync('git',['merge-base','--is-ancestor',remote,'HEAD'],{cwd}).status===0,
  merge:()=>{if(!ok('git',['merge','--no-edit',remote])){git('merge','--abort');throw Error('Conflict with '+branch+': merge it by hand, then run this again')}},
  full:()=>node(npm,'run','verify:ai'),
  partial:from=>node(npm,'ci','--ignore-scripts','--no-audit','--no-fund')&&node(npm,'run','lint')&&node(npm,'run','typecheck')&&node('tools/test-plan.mjs','changed','--base',from)&&node(npm,'run','build'),
  push:commit=>{allowed();return ok('git',pushArgs(commit,branch))}
 })
 console.log(`Pushed ${sha.slice(0,7)} to ${branch}.`)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))try{main()}catch(error){console.error(error.message);process.exitCode=1}
