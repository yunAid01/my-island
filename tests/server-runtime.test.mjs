import test from 'node:test'
import assert from 'node:assert/strict'
import {readdirSync,readFileSync,existsSync} from 'node:fs'
import {resolve,dirname,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import ts from 'typescript'
import {cardRuntime,runtimeFile} from '../tools/card-runtime.mjs'
import {accountGroundRuntime,accountGroundFile} from '../tools/account-ground-runtime.mjs'
const root=fileURLToPath(new URL('../',import.meta.url))
const norm=s=>s.replaceAll('\r\n','\n')
test('the deployed JS card dependency exactly matches the shared TypeScript rules',async()=>{
 assert.equal(norm(readFileSync(runtimeFile,'utf8')),norm(await cardRuntime()),'Run node tools/card-runtime.mjs after editing shared card rules')
})
test('account peer deployed JS uses the exact shared ground rules',async()=>{
 assert.equal(norm(readFileSync(accountGroundFile,'utf8')),norm(await accountGroundRuntime()),'Regenerate the account ground runtime after shared geometry changes')
})
test('the deployed account scene starts with Node TypeScript support disabled',()=>{
 const loaded=spawnSync(process.execPath,['--no-experimental-strip-types','--input-type=module','-e',
  "import {sceneSettings} from './server/account-scene/preview.mjs';if(sceneSettings({})!==null)process.exit(1)"],
 {cwd:root,encoding:'utf8'})
 assert.equal(loaded.status,0,loaded.stderr)
})
test('every serverless API dependency is traceable JavaScript at runtime, never raw TypeScript',()=>{
 const visited=new Set(),issues=[]
 function visit(file){
  if(visited.has(file))return;visited.add(file)
  if(!/\.(?:js|mjs|cjs)$/.test(file)||!existsSync(file)){issues.push(file);return}
  for(const {fileName} of ts.preProcessFile(readFileSync(file,'utf8'),true,true).importedFiles){
   if(!fileName.startsWith('.'))continue
   const dependency=resolve(dirname(file),fileName)
   if(extname(dependency)==='.json'){if(!existsSync(dependency))issues.push(dependency);continue}
   visit(dependency)
  }
 }
 for(const file of readdirSync(resolve(root,'api')))if(/\.js$/.test(file))visit(resolve(root,'api',file))
 assert.deepEqual(issues,[],'Vercel function bundles need explicit JS dependencies')
})
