import test from 'node:test'
import assert from 'node:assert/strict'
import {readFile,mkdtemp,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {brotliCompressSync,brotliDecompressSync,constants} from 'node:zlib'
import {packIsland,compressIsland} from '../tools/island-pack.mjs'
import game from '../api/game.js'

const page=(await readFile('web/island-loader.js','utf8')).replace(/\r\n/g,'\n')
const start=page.indexOf('async function openIsland(')
// The page links files through blob addresses; Node can import data addresses.
const stubs="const Blob=class{constructor(p){this.text=p[0]}},URL={createObjectURL:b=>'data:text/javascript,'+encodeURIComponent(b.text)};\n"
const {openIsland}=await import('data:text/javascript,'+encodeURIComponent(stubs+'export '+page.slice(start)))
function reply(text,size,fail=false){
 const bytes=new TextEncoder().encode(text);let at=0
 return {body:new ReadableStream({pull(c){
  if(at>=bytes.length)return fail?c.error(Error('lost')):c.close()
  c.enqueue(bytes.slice(at,at+=size))
 }})}
}
const files=[
 {name:'chunk-A.js',part:'core',text:'export const word="꾸익";'},
 {name:'main.js',part:'core',text:'import{word}from"./chunk-A.js";globalThis.seen=[word];globalThis.room=()=>globalThis.islandRoom("cards-B.js");'},
 {name:'cards-B.js',part:'later',text:'import{word as w}from"./chunk-A.js";export const cards=w+" 카드";'}
]
test('only preview uses quality 10 and both compression levels preserve every game byte',()=>{
 const input=Buffer.from(packIsland(files).repeat(120))
 for(const stage of ['preview','production',undefined]){
  const encoded=compressIsland(input,stage)
  assert.deepEqual(brotliDecompressSync(encoded),input)
  assert.deepEqual(encoded,brotliCompressSync(input,{params:{
   [constants.BROTLI_PARAM_QUALITY]:stage==='preview'?10:11,
   [constants.BROTLI_PARAM_LGWIN]:24,
   [constants.BROTLI_PARAM_SIZE_HINT]:input.length
  }}))
 }
})
test('the island starts on its core and later rooms link to the same files, however the reply is cut',async()=>{
 for(const size of [1,7,64,1e6]){
  let awake=0
  await openIsland(reply(packIsland(files.map(f=>({...f,text:f.text+'//'+size}))),size),()=>awake++)
  assert.deepEqual(globalThis.seen,['꾸익']);assert.equal(awake,1)
  assert.equal((await globalThis.room()).cards,'꾸익 카드')
  globalThis.seen=undefined
 }
})
test('a plain single bundle still opens, and a lost connection only closes the rooms behind it',async()=>{
 await openIsland(reply('globalThis.seen="하나"',5),()=>{})
 assert.equal(globalThis.seen,'하나')
 const text=packIsland(files.map(f=>({...f,text:f.text+'//cut'})))
 await openIsland(reply(text.slice(0,text.indexOf('export const cards')),9,true),()=>{})
 assert.deepEqual(globalThis.seen,['꾸익'])
 await assert.rejects(globalThis.room(),/lost/)
})
test('a browser that reads brotli gets the prepared copy; every other one gets the same game as text',async t=>{
 const home=process.cwd(),dir=await mkdtemp(join(tmpdir(),'island-pack-')),pass=process.env.ISLAND_PASS
 t.after(async()=>{process.chdir(home);if(pass===undefined)delete process.env.ISLAND_PASS;else process.env.ISLAND_PASS=pass;await rm(dir,{recursive:true})})
 process.env.ISLAND_PASS='a fixture password'
 await import('node:fs/promises').then(f=>f.mkdir(join(dir,'private')))
 await writeFile(join(dir,'private/game.txt'),'game')
 process.chdir(dir)
 const ask=async headers=>{
  const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(d){this.data=d}}
  await game({method:'POST',headers,body:'a fixture password'},res)
  return res
 }
 // Without the prepared copy nothing changes.
 assert.equal((await ask({'accept-encoding':'gzip, br'})).data.toString(),'game')
 await writeFile(join(dir,'private/game.br'),brotliCompressSync(Buffer.from('game')))
 const small=await ask({'accept-encoding':'gzip, br'}),plain=await ask({})
 assert.equal(small.headers['Content-Encoding'],'br')
 assert.equal(brotliDecompressSync(small.data).toString(),'game')
 assert.equal(plain.headers['Content-Encoding'],undefined)
 assert.equal(plain.data.toString(),'game')
 const wrong={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(d){this.data=d}}
 await game({method:'POST',headers:{'accept-encoding':'br'},body:'not the password'},wrong)
 assert.equal(wrong.code,401);assert.equal(wrong.data,undefined)
})
