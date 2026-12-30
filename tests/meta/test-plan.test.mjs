import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,dirname} from 'node:path'
import {spawnSync} from 'node:child_process'
import {discoverTests,releaseSuites} from '../../tools/test-plan/discovery.mjs'
import {changedPaths,plan,shardFiles} from '../../tools/test-plan/selection.mjs'

function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'island-test-plan-'))
 t.after(()=>rmSync(root,{recursive:true,force:true}))
 const put=(path,contents)=>{const file=join(root,path);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,contents)}
 put('src/world/rule.ts','export const rule=1')
 put('src/world/barrel.ts',"export {rule} from './rule.ts'")
 put('src/render/view.ts',"import {rule} from '../world/barrel.ts';export const view=rule")
 put('server/other.js','export const other=2')
 put('tests/architecture.test.mjs','')
 put('tests/ai-rules.test.mjs','')
 put('tests/nested/world.test.mjs',"import {rule} from '../../src/world/barrel.ts'")
 put('tests/render/nested/view.test.mjs',"await import('../../../src/render/view.ts')")
 put('tests/other.test.mjs',"import {other} from '../server/other.js'")
 put('tests/render/ignored.txt','')
 return {root,put}
}
test('recursive portable discovery and partition; reverse transitively follows reexports and literal dynamic imports',t=>{
 const {root}=fixture(t),all=discoverTests(root)
 assert.deepEqual(all,['tests/ai-rules.test.mjs','tests/architecture.test.mjs','tests/nested/world.test.mjs','tests/other.test.mjs','tests/render/nested/view.test.mjs'])
 const fast=plan(root,'fast').files,render=plan(root,'render').files,meta=plan(root,'meta').files
 assert.deepEqual(fast,['tests/nested/world.test.mjs','tests/other.test.mjs'])
 assert.deepEqual(render,['tests/render/nested/view.test.mjs'])
 assert.deepEqual([...fast,...render,...meta].sort(),all)
 const release=releaseSuites(root);assert.deepEqual([...release.world,...release.render].sort(),all)
 assert.equal(new Set([...release.world,...release.render]).size,all.length)
 assert.deepEqual(plan(root,'world').files,release.world)
 assert.deepEqual(plan(root,'changed',{paths:['docs/README.md']}).files,meta)
 const changed=plan(root,'changed',{paths:['src\\world\\rule.ts']})
 assert.deepEqual(changed.files,all.filter(x=>!x.endsWith('other.test.mjs')))
 assert.deepEqual(changed.reasons,[])
})
test('changed plans fall back for generated, missing, config, nonliteral or unresolved dependencies',t=>{
 const {root,put}=fixture(t)
 for(const paths of [['package.json'],['src/render/atelier/atelier-data.ts'],['src/world/deleted.ts']]){
  const result=plan(root,'changed',{paths});assert.equal(result.files.length,5);assert.ok(result.reasons.length)
 }
 put('tests/other.test.mjs','const path="./a";await import(path)')
 assert.equal(plan(root,'changed',{paths:['src/world/rule.ts']}).files.length,5)
 put('tests/other.test.mjs',"import '../src/world/missing.ts'")
 assert.ok(plan(root,'changed',{paths:['src/world/rule.ts']}).reasons.length)
 assert.ok(plan(root,'changed',{paths:[],error:'git unavailable'}).reasons.length)
})
test('a mandatory full run reports the deciding paths without analysing unrelated imports',t=>{
 const {root,put}=fixture(t)
 put('tests/other.test.mjs','const path="./a";await import(path)')
 const paths=['tools/build.mjs','src/world/rule.ts','package.json']
 const result=plan(root,'changed',{paths})
 assert.deepEqual(result.files,discoverTests(root))
 assert.deepEqual(result.changed,paths)
 assert.deepEqual(result.reasons,[
  'Shared/config/generated/unknown path: tools/build.mjs',
  'Shared/config/generated/unknown path: package.json'
 ])
 assert.deepEqual(plan(root,'changed',{paths:['docs/readme.md','src/world/rule.ts']}).files,discoverTests(root))
})
test('git diff includes committed, staged, unstaged and untracked paths',t=>{
 const {root,put}=fixture(t)
 const git=(...args)=>{const r=spawnSync('git',args,{cwd:root,encoding:'utf8'});assert.equal(r.status,0,r.stderr)}
 git('init','-q');git('add','.');git('-c','user.name=dot','-c','user.email=dot@example.invalid','commit','-qm','base')
 put('src/world/rule.ts','export const rule=2');git('add','src/world/rule.ts');git('-c','user.name=dot','-c','user.email=dot@example.invalid','commit','-qm','change')
 put('server/other.js','export const other=3');git('add','server/other.js')
 put('src/render/view.ts','export const view=2')
 put('tests/untracked.test.mjs','')
 assert.deepEqual(changedPaths(root,'HEAD~1').paths,['server/other.js','src/render/view.ts','src/world/rule.ts','tests/untracked.test.mjs'])
 assert.ok(changedPaths(root,'definitely-missing').error)
})
test('shards cover every file exactly once',()=>{
 const files=['a','b','c','d','e'],parts=[1,2,3].map(i=>shardFiles(files,[i,3]))
 assert.deepEqual(parts.flat().sort(),files);assert.ok(parts.every(p=>p.length))
})
