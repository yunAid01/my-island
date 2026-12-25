import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {duplicateCases} from '../../tools/test-plan/duplicates.mjs'

test('duplicate audit reports matching static callbacks as candidates, never deletes them',t=>{
 const root=mkdtempSync(join(tmpdir(),'island-duplicate-audit-'));t.after(()=>rmSync(root,{recursive:true,force:true}))
 const dir=join(root,'tests');mkdirSync(dir)
 writeFileSync(join(dir,'a.test.mjs'),"test('A',()=>assert.equal(value,1)); test('B',()=>assert.equal(value,2))")
 writeFileSync(join(dir,'b.test.mjs'),"test('C',()=>assert.equal(value,1))")
 const result=duplicateCases(root)
 assert.equal(result.staticCases,3)
 assert.deepEqual(result.groups.map(g=>g.map(c=>c.name)),[['A','C']])
})
