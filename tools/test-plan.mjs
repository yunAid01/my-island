import {mkdirSync,mkdtempSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {performance} from 'node:perf_hooks'
import {plan,shardFiles} from './test-plan/selection.mjs'
import {testEnvironment,suiteTestArgs} from './test-plan/runner.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const argv=process.argv.slice(2)
const usage='Usage: node tools/test-plan.mjs <meta|fast|world|render|all|changed> [--base <ref>] [--list|--dry-run] [--concurrency <1..16>] [--shard <i/n>]'
const mode=argv.shift()??'changed'
let base='origin/main',list=false,concurrency,shard
function bad(){console.error(usage);process.exit(2)}
if(!['meta','fast','world','render','all','changed'].includes(mode))bad()
while(argv.length){
 const arg=argv.shift()
 if(arg==='--list'||arg==='--dry-run')list=true
 else if(arg==='--base'){base=argv.shift();if(!base||base.startsWith('-'))bad()}
 else if(arg==='--concurrency'){concurrency=Number(argv.shift());if(!Number.isInteger(concurrency)||concurrency<1||concurrency>16)bad()}
 else if(arg==='--shard'){shard=argv.shift()?.match(/^([1-9])\/([1-9])$/)?.slice(1).map(Number);if(!shard||shard[0]>shard[1])bad()}
 else bad()
}
const start=performance.now(),result=plan(root,mode,{base})
if(shard)result.files=shardFiles(result.files,shard)
console.log('Test plan:',mode,'·',result.files.length+'/'+result.total,'files · planning',((performance.now()-start)/1000).toFixed(2)+'s')
if(mode==='changed'){
 console.log('Compared against',base,'('+result.changed.length+' changed paths)')
 for(const reason of result.reasons)console.log('Full-suite fallback:',reason)
}
if(['meta','fast','changed'].includes(mode))console.log('Development subset only; NOT a replacement for npm run verify.')
if(list){for(const file of result.files)console.log(file)}
else if(result.files.length){
 const local=join(root,'.local-only');mkdirSync(local,{recursive:true})
 const logs=mkdtempSync(join(local,'test-plan-')),spec=join(logs,'spec.log')
 const args=suiteTestArgs(result.files,spec,concurrency)
 const runStart=performance.now()
 const r=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit',env:testEnvironment(root,process.env)})
 console.log('Executed',result.files.length,'test files in',((performance.now()-runStart)/1000).toFixed(2)+'s; full spec log:',spec)
 const status=r.status??1
 if(r.error)console.error(r.error)
 if(status!==0){try{console.error(readFileSync(spec,'utf8').split(/\r?\n/).slice(-35).join('\n'))}catch{}}
 process.exitCode=status
}else console.log('No matching tests; no test execution.')
