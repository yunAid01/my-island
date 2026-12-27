import {join} from 'node:path'

// Reuse only Node's compiled code. Every file still runs in its own process.
// Preview deliberately supplies a minimal environment, not process.env.
export function testEnvironment(root,env){
 return {...env,NODE_COMPILE_CACHE:env.NODE_COMPILE_CACHE??join(root,'.local-only','node-cache')}
}

// The spec reporter repeats failures at the end, where verify:fast prints them.
export function coreTestArgs(files){
 return ['--experimental-strip-types','--test','--test-reporter=spec','--test-concurrency=4',...files]
}

export function suiteTestArgs(files,log,workers){
 return ['--experimental-strip-types','--test',
  '--test-reporter=./tools/ai-test-reporter.mjs','--test-reporter=spec',
  '--test-reporter-destination=stdout','--test-reporter-destination='+log,
  ...(workers?['--test-concurrency='+workers]:[]),...files]
}
