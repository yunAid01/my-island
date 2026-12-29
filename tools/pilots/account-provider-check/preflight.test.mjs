import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,realpathSync,rmSync,writeFileSync,readdirSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import test from 'node:test'
import {fileURLToPath} from 'node:url'
import {project} from './policy.mjs'

test('local preflight needs no keys, rejects stale and used trials and cannot start one',()=>{
 const root=mkdtempSync(join(realpathSync.native(tmpdir()),'island-offline-'))
 const dir=join(root,'trial')
 const run=mode=>spawnSync(process.execPath,['--experimental-strip-types',
  fileURLToPath(new URL('run.mjs',import.meta.url)),mode,project,dir],
  {env:{SystemRoot:process.env.SystemRoot},encoding:'utf8',timeout:20000})
 try{
  assert.equal(run('prepare').status,0)
  const files=readdirSync(dir)
  for(const name of ['archive.sql','archived.sql','restore.sql'])assert.ok(files.includes(name))
  assert.notEqual(run('check-ready').status,0)
  const mark=elapsed=>writeFileSync(join(dir,'usage.json'),JSON.stringify({project,privateOnly:true,
   isolated:true,free:true,hobby:true,observed:Date.now()-elapsed,reset:Date.now()+86400000,
   remaining:725356,forecast:60000,delayed:360000}))
  mark(610000)
  assert.notEqual(run('check-ready').status,0)
  mark(1000)
  const ready=run('check-ready')
  assert.equal(ready.status,0)
  assert.equal(ready.stdout.trim(),'LOCAL_READY')
  assert.deepEqual(readdirSync(dir),files)
  for(const file of ['started.json','result.json']){
   writeFileSync(join(dir,file),'{}')
   assert.notEqual(run('check-ready').status,0)
   rmSync(join(dir,file))
  }
 }finally{rmSync(root,{recursive:true,force:true})}
})
