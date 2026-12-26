// Checks one exact commit and pushes it. Never forces, never commits for you.
//   npm run ship                  verify:ai, then push this working branch
//   npm run ship -- --dry-run     the same checks, nothing is sent
//   npm run ship -- --merge-main  fast-forward main to a commit whose CI passed
import {execFileSync,spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
const branches=['work/motion-studio','art/blender-detail','work/gpt'],integration=branches[0]
export function shipPlan(argv,branch,status){
 const unknown=argv.filter(a=>!['--dry-run','--merge-main'].includes(a))
 if(unknown.length)throw Error('Unknown option: '+unknown.join(' '))
 const dryRun=argv.includes('--dry-run'),mergeMain=argv.includes('--merge-main')
 if(status.trim())throw Error('Commit or set aside these changes first:\n'+status.trimEnd())
 if(!branches.includes(branch))throw Error('Not a working branch: '+(branch||'(detached)'))
 if(mergeMain&&branch!==integration)throw Error('main only takes '+integration)
 return {dryRun,mergeMain,target:mergeMain?'main':branch}
}
// Plain push of one commit: git itself refuses anything but a fast-forward.
export const pushArgs=(sha,target,dryRun)=>['push',...(dryRun?['--dry-run']:[]),'origin',`${sha}:refs/heads/${target}`]
export function mergeReady({sha,pushed,mainIsAncestor,conclusions}){
 if(pushed!==sha)throw Error('Push this commit to '+integration+' and check its preview first')
 if(!mainIsAncestor)throw Error('main has moved on; bring it in and verify again')
 for(const name of ['verify','tea-studio'])if(conclusions[name]!=='success')throw Error(`CI ${name} has not passed on this commit: ${conclusions[name]??'not run'}`)
}
function main(){
 const cwd=fileURLToPath(new URL('../',import.meta.url))
 const git=(...args)=>execFileSync('git',args,{cwd,encoding:'utf8'}).trim()
 const state=()=>[git('branch','--show-current'),git('status','--porcelain')]
 const plan=shipPlan(process.argv.slice(2),...state()),sha=git('rev-parse','HEAD')
 if(plan.mergeMain){
  git('fetch','origin','main',integration)
  const slug=git('remote','get-url','origin').replace(/\.git$/,'').split(/[:/]/).slice(-2).join('/')
  // Checks come newest first, so the last word on each name is kept.
  const lines=execFileSync('gh',['api',`repos/${slug}/commits/${sha}/check-runs?per_page=100`,'--jq','.check_runs|sort_by(.id)|.[]|[.name,.conclusion]|@tsv'],{cwd,encoding:'utf8'})
  mergeReady({sha,pushed:git('rev-parse','origin/'+integration),conclusions:Object.fromEntries(lines.trim().split('\n').map(l=>l.split('\t'))),
   mainIsAncestor:spawnSync('git',['merge-base','--is-ancestor','origin/main',sha],{cwd}).status===0})
 }
 const npm=process.env.npm_execpath
 if(!npm)throw Error('Run using npm run ship')
 if(spawnSync(process.execPath,[npm,'run','verify:ai'],{cwd,stdio:'inherit'}).status!==0)throw Error('verify:ai failed; nothing was pushed')
 shipPlan(process.argv.slice(2),...state())
 if(git('rev-parse','HEAD')!==sha)throw Error('HEAD moved during the checks; run ship again')
 execFileSync('git',pushArgs(sha,plan.target,plan.dryRun),{cwd,stdio:'inherit'})
 console.log(plan.dryRun?'Dry run: nothing was sent.':`Pushed ${sha.slice(0,7)} to ${plan.target}.`)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url))try{main()}catch(error){console.error(error.message);process.exitCode=1}
