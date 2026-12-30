import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {existsSync,readFileSync} from 'node:fs'
// Studio scripts name game files in plain text, where no import check looks.
// A moved file once broke the tea studio on GitHub only.
test('every game file named by a tool or a workflow is where it says',()=>{
 const files=execFileSync('git',['ls-files','tools','.github'],{encoding:'utf8'}).split('\n').filter(f=>/\.(py|sh|yml|mjs|js|ts)$/.test(f)&&existsSync(f)),lost=[]
 for(const f of files)for(const [path] of readFileSync(f,'utf8').matchAll(/\bsrc\/(?:[\w-]+\/)*[\w.-]+\.(?:ts|js)\b/g))if(!existsSync(path))lost.push(f+' '+path)
 assert.deepEqual(lost,[])
})
