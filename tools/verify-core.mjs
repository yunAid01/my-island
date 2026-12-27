// The few checks that guard saves, sign-in and the source layout. Used while
// working (npm run verify:fast) and by the preview builder; never in place of
// npm run verify:ai before a push.
import {spawn} from 'node:child_process'
import {existsSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {testEnvironment,coreTestArgs} from './test-plan/runner.mjs'
const root=fileURLToPath(new URL('../',import.meta.url))
export const coreTests=['meta/architecture','access','profile-api','garden-api','guest-ticket','meta/bundle-budget','public-admission','meta/ai-rules','meta/source-budget','gift-api','world-api','world-membership','world-realtime','world-storage','visitor-storage','profile-sync','guest-progress','online-cards','meta/ship','meta/release-speed','meta/ci-review-proof'].map(name=>`tests/${name}.test.mjs`)
// Node skips a missing test file without a word, so a renamed one must stop this run.
for(const file of coreTests)if(!existsSync(root+file))throw Error('Missing core test '+file)
const run=(name,args,env)=>new Promise(done=>{
 const child=spawn(process.execPath,args,{cwd:root,env,stdio:['ignore','pipe','pipe']})
 let out=''
 for(const stream of [child.stdout,child.stderr])stream.on('data',part=>{out+=part})
 const finish=code=>{console.log(`${name}: exit=${code}`);if(code)console.error(out.split(/\r?\n/).slice(-40).join('\n'));done(code===0)}
 child.on('error',error=>{out+=error;finish(1)})
 child.on('close',code=>finish(code??1))
})
export async function verifyCore(env=process.env){
 const passed=await Promise.all([
  run('lint',[process.env.npm_execpath??'node_modules/npm/bin/npm-cli.js','run','lint'],env),
  run('typecheck',['node_modules/typescript/bin/tsc','--noEmit'],env),
  run('core tests',coreTestArgs(coreTests),testEnvironment(root,env))
 ])
 return passed.every(Boolean)
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)&&!await verifyCore())process.exitCode=1
