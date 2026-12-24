import test from 'node:test'
import assert from 'node:assert/strict'
import {decodeBase64,decodeZlib,byteView,readUint16Array,unpackSignedBytes} from '../../src/render/binary-mesh.ts'
import {atelierGeometry} from '../../src/render/atelier.ts'
import {woodlandGeometry} from '../../src/render/woodland.ts'
import {fauna} from '../../src/render/fauna.ts'
import {form} from '../../src/render/monster-sculpt.ts'
import {shell} from '../../src/render/tailoring.ts'

test('decodeBase64 matches Uint8Array.from(atob) byte-for-byte across 0..255',()=>{
 const all=new Uint8Array(256)
 for(let i=0;i<256;i++)all[i]=i
 let raw=''
 for(const b of all)raw+=String.fromCharCode(b)
 const encoded=btoa(raw)
 const decoded=decodeBase64(encoded)
 assert.deepEqual(decoded,all)
})

test('byteView, readUint16Array and unpackSignedBytes match typed-array decoding',()=>{
 const bytes=new Uint8Array([0x01,0x00,0xff,0x00,0x34,0x12,0,127,254])
 const view=byteView(bytes)
 assert.deepEqual(readUint16Array(view,0,3),new Uint16Array([1,255,0x1234]))
 const coords=unpackSignedBytes(bytes,6,3)
 assert.equal(coords.length,3)
 assert.ok(Math.abs(coords[0]-(-1))<1e-6)
 assert.ok(Math.abs(coords[1]-0)<1e-6)
 assert.ok(Math.abs(coords[2]-1)<1e-6)
})

test('shared binary mesh decoders produce intact geometries for atelier, woodland, fauna, monster and tailoring',()=>{
 const trunk=atelierGeometry('trunk')
 assert.ok(trunk.getAttribute('position').count>0)
 assert.ok(trunk.index&&trunk.index.count>0)

 const pine=woodlandGeometry('pine')
 assert.ok(pine.getAttribute('position').count>0)
 assert.ok(pine.index&&pine.index.count>0)

 const bird=fauna('primaryLeft')
 assert.ok(bird.getAttribute('position').count>0)

 const rock=form('rock')
 assert.ok(rock.getAttribute('position').count>0)

 const shirt=shell('shirt')
 assert.ok(shirt.getAttribute('position').count>0)
 assert.ok(shirt.getAttribute('uv').count>0)
})


test('all original model payloads retain exact decoded bytes and quantized coordinates',async()=>{
 const {enamel}=await import('../../src/render/atelier-data.ts')
 const {holiday}=await import('../../src/render/festive-data.ts')
 const {meadow}=await import('../../src/render/meadow-data.ts')
 const {solstice}=await import('../../src/render/plaza-data.ts')
 const {teatime}=await import('../../src/render/teatime-data.ts')
 const {parkProps}=await import('../../src/render/park-props-data.ts')
 const {woodlandData}=await import('../../src/render/woodland-data.ts')
 const {moulds}=await import('../../src/render/monster-data.ts')
 const {faunaData}=await import('../../src/render/fauna-data.ts')
 const {patterns}=await import('../../src/render/patterns.ts')
 const {fishForms}=await import('../../src/render/fish-forms.ts')
 const {unzlibSync}=await import('three/examples/jsm/libs/fflate.module.js')
 const legacy=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
 for(const payload of Object.values({...enamel,...holiday,...meadow,...solstice,...teatime,...parkProps,...woodlandData,...moulds})){
  assert.deepEqual(decodeZlib(payload),unzlibSync(legacy(payload)))
 }
 for(const payload of [...Object.values(faunaData),...Object.values(fishForms),...Object.values(patterns).map(p=>p[1])]){
  assert.deepEqual(decodeBase64(payload),legacy(payload))
 }
 for(const payload of Object.values(moulds)){
  const bytes=decodeZlib(payload),view=byteView(bytes),n=view.getUint16(0,true)*3
  assert.deepEqual(unpackSignedBytes(bytes,2,n),Float32Array.from(bytes.subarray(2,2+n),x=>x/127-1))
  const count=(bytes.length-n-2)/2
  assert.deepEqual(readUint16Array(view,2+n,count),Uint16Array.from({length:count},(_,i)=>view.getUint16(2+n+i*2,true)))
 }
 for(const payload of Object.values(faunaData)){
  const bytes=decodeBase64(payload),n=bytes[0]*3
  assert.deepEqual(unpackSignedBytes(bytes,1,n),Float32Array.from(bytes.subarray(1,1+n),x=>x/127-1))
 }
 const padded=new Uint8Array([99,99,0x34,0x12,0xff,0,99])
 assert.deepEqual(readUint16Array(byteView(padded.subarray(2,6)),0,2),new Uint16Array([0x1234,255]))
})
