import test from 'node:test'
import assert from 'node:assert/strict'
import {sourceSizes,budgetViolations,readBudget} from '../../tools/source-budget.mjs'

test('new handwritten files target 150 lines and legacy files must not grow',()=>{
 const budget={target:150,legacyCaps:{'src/main.ts':210}}
 assert.deepEqual(budgetViolations([{path:'src/main.ts',lines:200},{path:'src/new.ts',lines:150}],budget),[])
 assert.equal(budgetViolations([{path:'src/main.ts',lines:211},{path:'src/new.ts',lines:151}],budget).length,2)
 assert.equal(budgetViolations([{path:'src/main.ts',lines:150}],budget).length,1)
 assert.equal(budgetViolations([],budget).length,1)
})
test('current source layout respects the checked-in 150-line ratchet',()=>{
 const sizes=sourceSizes(),budget=readBudget()
 assert.equal(budget.target,150)
 assert.ok(sizes.some(f=>f.path==='src/app/camera/island-camera.ts'))
 assert.ok(!sizes.some(f=>f.path==='src/render/atelier/atelier-data.ts'))
 assert.deepEqual(budgetViolations(sizes,budget),[])
})
