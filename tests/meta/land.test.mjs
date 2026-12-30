import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {land,landPlan} from '../../tools/land.mjs'
const allowed='**배포 상태: 허용** (2026-12-26)'
// A branch that gains the listed commits at each fetch.
function fake({arrivals=[],full=true,partial=()=>true,push=[true]}={}){
 const log=[];let head='mine',tip='old',have='old',n=0
 return {log,steps:{
  head:()=>head,fetch:()=>{tip=arrivals[n++]??tip},contains:()=>have===tip,
  merge:()=>{have=tip;head+='+'+tip;log.push('merge '+tip)},
  full:()=>{log.push('full '+head);return full},partial:from=>{log.push('partial '+from+'..'+head);return partial()},
  push:sha=>{log.push('push '+sha);return push.shift()??true}}}
}
const quiet={log:()=>{}}
test('an unmoved branch needs one full check and one push',()=>{
 const f=fake();assert.equal(land(f.steps,quiet),'mine');assert.deepEqual(f.log,['full mine','push mine'])
})
test('newcomers are merged and checked from the last checked commit before the push, however often they arrive',()=>{
 const f=fake({arrivals:['old','a','b']})
 land(f.steps,quiet)
 assert.deepEqual(f.log,['full mine','merge a','partial mine..mine+a','merge b','partial mine+a..mine+a+b','push mine+a+b'])
 const late=fake({arrivals:['old','old','a'],push:[false,true]});land(late.steps,quiet)
 assert.deepEqual(late.log,['full mine','push mine','merge a','partial mine..mine+a','push mine+a'])
})
test('a failed check never pushes',()=>{
 for(const options of [{full:false},{arrivals:['old','a'],partial:()=>false}]){
  const f=fake(options);assert.throws(()=>land(f.steps,quiet),/nothing pushed/);assert.ok(!f.log.some(l=>l.startsWith('push')))
 }
})
test('only a clean tree goes to a working branch while pushing is allowed',()=>{
 assert.equal(landPlan(['art/blender-detail'],'',allowed),'art/blender-detail')
 for(const args of [['main'],['backup/archive'],[],['work/gpt','--force']])assert.throws(()=>landPlan(args,'',allowed))
 assert.throws(()=>landPlan(['work/gpt'],' M a',allowed));assert.throws(()=>landPlan(['work/gpt'],'','**배포 상태: 보류** (2026-12-26)'))
})
test('permission is read again after merging, right before the push',()=>{
 const source=readFileSync(new URL('../../tools/land.mjs',import.meta.url),'utf8')
 assert.match(source,/allowed=\(\)=>landPlan\(.*readFileSync\(resolve\(cwd,'AGENTS\.md'\)/)
 assert.match(source,/push:commit=>\{allowed\(\);return ok\('git',pushArgs/)
})
