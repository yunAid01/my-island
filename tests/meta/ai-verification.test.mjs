import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,writeFileSync,rmSync,rmdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'

test('search exclusions stay explicit, synchronized and limited to generated asset and server runtime payloads',()=>{
 const read=file=>readFileSync(new URL('../../'+file,import.meta.url),'utf8')
 const files=read('.rgignore').split(/\r?\n/).filter(line=>line.startsWith('/'))
 assert.equal(files.length,15)
 assert.equal(new Set(files).size,15)
 assert.equal(read('.rgignore'),read('.geminiignore'))
 assert.equal(read('.rgignore'),read('.cursorindexingignore'))
 for(const path of files){
  assert.ok(/^\/src\/render\/(?:[a-z-]+\/)*[a-z-]+\.ts$/.test(path)||['/server/online-cards-runtime.js','/server/common-farm-runtime.js'].includes(path),path)
  assert.match(read(path.slice(1)).split('\n')[0],/Blender|Generated|Rendered/)
 }
 assert.ok(!read('.rgignore').includes('src/world'))
 assert.ok(!read('.rgignore').includes('tests/'))
})

test('Node reporter emits real counts and full spec failure details without hiding the failure exit',()=>{
 const dir=mkdtempSync(join(tmpdir(),'island-ai-report-'))
 try{
  const fixture=join(dir,'case.mjs'),log=join(dir,'full.log')
  writeFileSync(fixture,`import test from 'node:test'; import assert from 'node:assert/strict'; test('success line',()=>{});test('skip line',{skip:true},()=>{});test('intentional failure',()=>assert.equal(1,2,'expected detail'));`)
  const reporter=new URL('../../tools/ai-test-reporter.mjs',import.meta.url).href
  const args=['--test',`--test-reporter=${reporter}`,'--test-reporter=spec','--test-reporter-destination=stdout',`--test-reporter-destination=${log}`,fixture]
  const env={...process.env};delete env.NODE_TEST_CONTEXT
  const result=spawnSync(process.execPath,args,{encoding:'utf8',env})
  assert.equal(result.status,1,result.stderr)
  assert.match(result.stdout,/FAIL .*intentional failure/)
  assert.match(result.stdout,/tests=3 pass=1 fail=1 skip=1 cancelled=0 todo=0 success=false/)
  assert.doesNotMatch(result.stdout,/success line/)
  const full=readFileSync(log,'utf8')
  assert.match(full,/success line/)
  assert.match(full,/expected detail/)
  assert.match(full,/AssertionError/)
 }finally{rmSync(join(dir,'case.mjs'),{force:true});rmSync(join(dir,'full.log'),{force:true});rmdirSync(dir)}
})