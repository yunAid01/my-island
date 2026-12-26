import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {shipPlan,pushArgs,mergeReady} from '../../tools/ship.mjs'
import {coreTests} from '../../tools/verify-core.mjs'
test('ship refuses loose changes, other branches and unknown options, and leaves main alone by default',()=>{
 assert.deepEqual(shipPlan([],'work/motion-studio',''),{dryRun:false,mergeMain:false,target:'work/motion-studio'})
 assert.equal(shipPlan(['--merge-main'],'work/motion-studio','').target,'main')
 assert.throws(()=>shipPlan([],'work/motion-studio',' M src/main.ts'),/src\/main.ts/)
 for(const branch of ['main','backup/archive',''])assert.throws(()=>shipPlan([],branch,''),/Not a working branch/)
 assert.throws(()=>shipPlan(['--merge-main'],'art/blender-detail',''),/only takes/)
 assert.throws(()=>shipPlan(['--force'],'work/motion-studio',''),/Unknown option/)
})
test('a push names one exact commit and is never forced',()=>{
 assert.deepEqual(pushArgs('abc','main',false),['push','origin','abc:refs/heads/main'])
 assert.ok(pushArgs('abc','main',true).includes('--dry-run'))
})
test('main only takes a pushed fast-forward whose required CI passed',()=>{
 const ok={sha:'a',pushed:'a',mainIsAncestor:true,conclusions:{verify:'success','tea-studio':'success'}}
 mergeReady(ok)
 for(const bad of [{pushed:'b'},{mainIsAncestor:false},{conclusions:{verify:'success'}},{conclusions:{verify:'failure','tea-studio':'success'}}])assert.throws(()=>mergeReady({...ok,...bad}))
})
test('every core check exists',()=>{for(const file of coreTests)assert.ok(existsSync(file),file)})
