import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {shipPlan,pushArgs} from '../../tools/ship.mjs'
import {coreTests} from '../../tools/verify-core.mjs'
const sha='a'.repeat(40),allowed='**배포 상태: 허용** (2026-12-26)',hold='**배포 상태: 보류** (2026-12-26)'
test('ship requires exact approval, a clean working branch and an allowed release state',()=>{
 assert.deepEqual(shipPlan(['--dry-run'],'work/motion-studio','',sha,hold),{dryRun:true,target:'work/motion-studio'})
 assert.equal(shipPlan(['--approve',sha],'work/gpt','',sha,allowed).target,'work/gpt')
 for(const args of [[],['--merge-main'],['--force'],['--approve','b'.repeat(40)]])assert.throws(()=>shipPlan(args,'work/motion-studio','',sha,allowed))
 assert.throws(()=>shipPlan(['--approve',sha],'work/motion-studio','',sha,hold))
 assert.throws(()=>shipPlan(['--approve',sha],'work/gpt',' M src/main.ts',sha,allowed))
 for(const branch of ['main','backup/archive',''])assert.throws(()=>shipPlan(['--dry-run'],branch,'',sha,allowed))
})
test('only exact normal push to a working branch exists',()=>{
 assert.deepEqual(pushArgs(sha,'work/gpt'),['push','origin',sha+':refs/heads/work/gpt'])
 assert.throws(()=>pushArgs(sha,'main'));assert.throws(()=>pushArgs('abc','work/gpt'))
})
test('every core test exists',()=>{for(const file of coreTests)assert.ok(existsSync(file),file)})
