import test from 'node:test'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {testEnvironment,coreTestArgs,suiteTestArgs} from '../../tools/test-plan/runner.mjs'
import {testSchedule,runVerification} from '../../tools/verify-schedule.mjs'
test('runners reuse compiled modules without inheriting any extra environment or hiding failed core checks',()=>{
 const env={CI:'true'}
 assert.deepEqual(testEnvironment('project',env),{...env,NODE_COMPILE_CACHE:join('project','.local-only','node-cache')})
 assert.deepEqual(env,{CI:'true'})
 const custom={NODE_COMPILE_CACHE:'external'}
 assert.deepEqual(testEnvironment('project',custom),custom)
 assert.deepEqual(coreTestArgs(['one','two']),['--experimental-strip-types','--test','--test-reporter=spec','--test-concurrency=4','one','two'])
})
test('release runners keep full logs, all files and the optional worker limit',()=>{
 const files=['tests/a.test.mjs','tests/render/b.test.mjs']
 const args=suiteTestArgs(files,'full.log',3)
 assert.deepEqual(args.slice(-2),files)
 assert.ok(args.includes('--test-concurrency=3'))
 assert.ok(args.includes('--test-reporter-destination=full.log'))
 assert.ok(args.includes('--test-reporter-destination=stdout'))
 assert.deepEqual(suiteTestArgs(files,'full.log'),args.filter(a=>!a.startsWith('--test-concurrency=')))
})
test('bounded scheduling chooses serial heavy suites on small hosts and parallel only on adequate hosts',()=>{
 const memory=10*1024**3
 assert.equal(testSchedule({cores:9,memory}).mode,'serial')
 assert.equal(testSchedule({cores:16,memory}).mode,'parallel')
 assert.equal(testSchedule({cores:16,memory,serial:true}).mode,'serial')
 assert.equal(testSchedule({cores:4,memory,parallel:true}).mode,'parallel')
})
test('all checks run and build never starts before success',async()=>{
 const t=[['lint',[]],['type',[]],['world',[],true],['render',[],true]],seen=[]
 const result=await runVerification(t,['build',[]],async ([name])=>{seen.push(name);return name!=='world'},'parallel')
 assert.equal(result,false);assert.deepEqual(new Set(seen),new Set(['lint','type','world','render']))
 seen.length=0;assert.equal(await runVerification(t,['build',[]],async ([name])=>{seen.push(name);return true},'serial'),true);assert.equal(seen.at(-1),'build')
})
