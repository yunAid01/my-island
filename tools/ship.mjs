// Check one exact commit. No direct production merge, force push, or implicit approval.
import {execFileSync,spawnSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const branches=['work/motion-studio','art/blender-detail','work/gpt']
export function shipPlan(argv,branch,status,sha,agents){
 const dryRun=argv.length===1&&argv[0]==='--dry-run'
 const approval=argv.length===2&&argv[0]==='--approve'&&/^[a-f0-9]{40}$/.test(argv[1])?argv[1]:undefined
 if(!dryRun&&!approval)throw Error('Use --dry-run or --approve <exact 40-character SHA>. main requires PR review.')
 if(status.trim())throw Error('Commit or set aside these changes first')
 if(!branches.includes(branch))throw Error('Not a working branch: '+branch)
 if(!dryRun&&(sha!==approval||!/^\*\*배포 상태: 허용\*\* \(\d{4}-\d{2}-\d{2}\)$/m.test(agents)))throw Error('Exact approval and deployment permission required')
 return {dryRun,target:branch}
}
export function pushArgs(sha,target){
 if(!/^[a-f0-9]{40}$/.test(sha)||!branches.includes(target))throw Error('Invalid commit or target')
 return ['push','origin',sha+':refs/heads/'+target]
}
function main(){
 const cwd=fileURLToPath(new URL('../',import.meta.url))
 const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8'}).trim()
 const state=()=>[git('branch','--show-current'),git('status','--porcelain'),git('rev-parse','HEAD'),readFileSync(resolve(cwd,'AGENTS.md'),'utf8')]
 const initial=state(),plan=shipPlan(process.argv.slice(2),...initial),sha=initial[2]
 const npm=process.env.npm_execpath
 if(!npm)throw Error('Run using npm run ship')
 if(spawnSync(process.execPath,[npm,'run','verify:ai'],{cwd,stdio:'inherit'}).status!==0)throw Error('verify:ai failed; nothing pushed')
 const after=state()
 shipPlan(process.argv.slice(2),...after)
 if(after[2]!==sha||after[0]!==initial[0])throw Error('HEAD or branch moved during checks')
 if(!plan.dryRun)execFileSync('git',pushArgs(sha,plan.target),{cwd,stdio:'inherit'})
 console.log(plan.dryRun?'Dry run: nothing was sent.':`Pushed ${sha.slice(0,7)} to ${plan.target}.`)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))try{main()}catch(error){console.error(error.message);process.exitCode=1}
