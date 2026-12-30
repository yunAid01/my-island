import test from 'node:test'
import assert from 'node:assert/strict'
import {matchingPr,matchingRun,jobsPassed,receiptMatches,requiredJobs} from '../../tools/ci-review-proof.mjs'
const repo='owner/repo',commit='a'.repeat(40),head='b'.repeat(40),tree='c'.repeat(40)
const pr={number:4,merged_at:'now',merge_commit_sha:commit,base:{ref:'main',repo:{full_name:repo}},head:{sha:head,repo:{full_name:repo}}}
const run={id:3,run_attempt:2,event:'pull_request',status:'completed',conclusion:'success',path:'.github/workflows/island.yml',repository:{full_name:repo},head_repository:{full_name:repo},head_sha:head,pull_requests:[{number:4,head:{sha:head}}]}
test('only exact merged same-repo PR and successful required run qualify',()=>{
 assert.equal(matchingPr([pr],repo,commit),pr)
 assert.equal(matchingPr([pr,pr],repo,commit),null)
 assert.equal(matchingPr([{...pr,head:{...pr.head,repo:{full_name:'external/fork'}}}],repo,commit),null)
 assert.equal(matchingRun([run],repo,pr),run)
 // GitHub empties the list the moment the PR is merged; the receipt then names the PR.
 assert.ok(matchingRun([{...run,pull_requests:[]}],repo,pr))
 for(const change of [{conclusion:'failure'},{conclusion:'cancelled'},{head_sha:commit},{pull_requests:[{number:5,head:{sha:head}}]},{pull_requests:undefined},{head_repository:{full_name:'external/fork'}},{path:'other'}])assert.equal(matchingRun([{...run,...change}],repo,pr),null)
})
test('receipt is trusted only for the exact checked tree and attempt; no missing or duplicate job',()=>{
 const jobs=requiredJobs.map(name=>({name,status:'completed',conclusion:'success'}))
 assert.equal(jobsPassed(jobs),true)
 assert.equal(jobsPassed(jobs.slice(1)),false)
 assert.equal(jobsPassed([...jobs,jobs[0]]),false)
 assert.equal(jobsPassed(jobs.map((j,i)=>i?j:{...j,conclusion:'skipped'})),false)
 const expected={repo,number:4,head,run:3,attempt:2,tree}
 const receipt={version:1,commit,...expected}
 assert.equal(receiptMatches(receipt,expected),true)
 for(const wrong of [{tree:commit},{head:commit},{run:2},{attempt:1},{repo:'other/repo'},{number:5}])assert.equal(receiptMatches({...receipt,...wrong},expected),false)
 assert.equal(receiptMatches(null,expected),false)
})
