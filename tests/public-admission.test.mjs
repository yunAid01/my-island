import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,unlink,rmdir,readFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {verifyPublicAdmission} from '../tools/public-admission.mjs'

const code=Buffer.from('unique protected fixture javascript')
const admission='<input id="pass"><script>fetch(\'/api/game\',{method:"POST"})</script>'
test('public build accepts only the admission page; copied or embedded protected code is rejected without deleting anything',async()=>{
 const path=await mkdtemp(join(tmpdir(),'island-public-fixture-')),index=join(path,'index.html'),other=join(path,'game.txt')
 try{
  await writeFile(index,admission)
  await verifyPublicAdmission(path,code)
  await writeFile(other,code)
  await assert.rejects(verifyPublicAdmission(path,code),/Public output must contain only/)
  assert.deepEqual(await readFile(other),code)
  await unlink(other)
  await writeFile(index,admission+code.toString())
  await assert.rejects(verifyPublicAdmission(path,code),/contains the private bundle/)
  await writeFile(index,admission+'one later room')
  await assert.rejects(verifyPublicAdmission(path,code,['the core','one later room']),/contains the private bundle/)
  await writeFile(index,'<html>no admission</html>')
  await assert.rejects(verifyPublicAdmission(path,code),/missing its protected entry path/)
 }finally{await unlink(index).catch(()=>{});await unlink(other).catch(()=>{});await rmdir(path)}
})