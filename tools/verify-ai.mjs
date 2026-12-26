import {mkdirSync,mkdtempSync,openSync,closeSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {availableParallelism,totalmem} from 'node:os'
import {testSchedule,runVerification} from './verify-schedule.mjs'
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
const schedule=testSchedule({cores:availableParallelism(),memory:totalmem(),concurrency,serial:process.env.ISLAND_TEST_SCHEDULE==='serial',parallel:process.env.ISLAND_TEST_SCHEDULE==='parallel'})
const steps=[['lint',[npm,'run','lint']],['typecheck',[npm,'run','typecheck']],['world',suites.world,true],
 ['render',suites.render,true],['build',[npm,'run','build']]]
console.log('Full verification:',schedule.mode,'· test workers:',schedule.workers,'· logs:',logs)
// Test files load the same modules again and again; keep their compiled form on disk.
const env={...process.env,NODE_COMPILE_CACHE:process.env.NODE_COMPILE_CACHE??join(local,'node-cache')}
function run([name,args,test]){
 const file=join(logs,name+'.log'),stream=openSync(file,'w')
 const command=test?['--experimental-strip-types','--test','--test-reporter=./tools/ai-test-reporter.mjs','--test-reporter=spec','--test-reporter-destination=stdout','--test-reporter-destination='+join(logs,name+'.spec.log'),'--test-concurrency='+schedule.workers,...args]:args
 return new Promise(done=>{
  const child=spawn(process.execPath,command,{cwd:root,env,stdio:['ignore',test?'inherit':stream,stream]})
  let ended=false
  const finish=(status,signal,error)=>{
   if(ended)return
   ended=true;closeSync(stream)
   if(name==='build'){
    for(const line of readFileSync(file,'utf8').split(/\r?\n/))if(line.startsWith('Bundle budget'))console.log(line)
   }
   console.log(`${name}: exit=${status}${signal?' signal='+signal:''}`)
   if(error)console.error(error)
   if(status!==0){
    // Keep every failure detail on disk; a short tail tells the agent where to look.
    const details=test?join(logs,name+'.spec.log'):file
    console.error('Failure details:',details,'; process output:',file)
    try{console.error(readFileSync(details,'utf8').split(/\r?\n/).slice(-30).join('\n'))}catch{}
    process.exitCode=1
   }
   done(status===0)
  }
  child.on('error',error=>finish(1,null,error))
  child.on('close',(code,signal)=>finish(code??1,signal))
 })
}
// Everything that only reads the source runs at once and reports even if another
// fails. The build waits, so a broken commit never leaves a fresh bundle behind.
const build=steps.pop()
const passed=await runVerification(steps,build,run,schedule.mode)
if(!passed){process.exitCode=1;console.log('verification failed')}
