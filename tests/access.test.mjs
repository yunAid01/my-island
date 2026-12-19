import {test} from 'node:test'
import assert from 'node:assert/strict'
import game from '../api/game.js'
test('missing configuration, GET and invalid passwords fail closed',async()=>{
 const res={setHeader(){},status(n){this.code=n;return this},end(){}}
 delete process.env.ISLAND_PASS
 await game({method:'POST'},res)
 assert.equal(res.code,503)
 process.env.ISLAND_PASS='unit-test-fixture-only'
 await game({method:'GET'},res)
 assert.equal(res.code,405)
 await game({method:'POST',body:'wrong'},res)
 assert.equal(res.code,401)
})
