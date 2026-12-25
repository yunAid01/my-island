import {mkdirSync,mkdtempSync,openSync,closeSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import {releaseSuites} from './test-plan/discovery.mjs'

const root=fileURLToPath(new URL('../',import.meta.url))
const local=join(root,'.local-only')
mkdirSync(local,{recursive:true})
const logs=mkdtempSync(join(local,'ai-verify-'))
const npm=process.env.npm_execpath
if(!npm)throw new Error('Run using npm run verify:ai')
const suites=releaseSuites(root)
const concurrency=Number(process.env.ISLAND_TEST_CONCURRENCY??0)
if(!Number.isInteger(concurrency)||concurrency<0||concurrency>16)throw new Error('ISLAND_TEST_CONCURRENCY must be 0..16')
const steps=[['lint',[npm,'run','lint']],['typecheck',[npm,'run','typecheck']],['world',suites.world,true],
 ['render',suites.render,true],['build',[npm,'run','build']]]
console.log('Full logs:',logs)
for(const [name,args,test] of steps){
 const file=join(logs,name+'.log'),stream=openSync(file,'w')
 const command=test?['--experimental-strip-types','--test','--test-reporter=./tools/ai-test-reporter.mjs','--test-reporter=spec','--test-reporter-destination=stdout','--test-reporter-destination='+join(logs,name+'.spec.log'),...(concurrency?['--test-concurrency='+concurrency]:[]),...args]:args
 let result
 try{
  result=spawnSync(process.execPath,command,{cwd:root,stdio:['ignore',test?'inherit':stream,stream]})
 }finally{closeSync(stream)}
 const status=result.status??1
 if(name==='build'){
  for(const line of readFileSync(file,'utf8').split(/\r?\n/))if(line.startsWith('Bundle budget'))console.log(line)
 }
 console.log(`${name}: exit=${status}${result.signal?' signal='+result.signal:''}`)
 if(result.error)console.error(result.error)
 if(status!==0){
  // Keep every failure detail on disk; a short tail tells the agent where to look.
  const details=test?join(logs,name+'.spec.log'):file
  console.error('Failure details:',details,'; process output:',file)
  try{console.error(readFileSync(details,'utf8').split(/\r?\n/).slice(-30).join('\n'))}catch{}
  process.exitCode=status
  break
 }
}