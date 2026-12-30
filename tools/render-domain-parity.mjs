import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {Scene,Group} from 'three'
import {ids} from '../src/world/land/terrain.ts'
import {crossing} from '../src/render/land/crossing.ts'
import {passage} from '../src/world/park/passage.ts'
import {clothes} from '../src/world/wardrobe/player-clothes.ts'
import {friend} from '../src/render/people/friends.ts'
import {dressPlayer,outfitOnStand} from '../src/render/player-clothes.ts'

// Run against the original tree with label baseline, then against a candidate
// with labels candidate baseline to require identical scene-graph data.
const label=process.argv[2]||'candidate',baseline=process.argv[3]
for(const name of [label,baseline])if(name!==undefined)assert.match(name,/^[a-zA-Z0-9_-]+$/)
const out='.local-only/render-domain-parity'
await mkdir(out,{recursive:true})
function digest(root,frame){
 const hash=createHash('sha256')
 const typed=array=>hash.update(Buffer.from(array.buffer,array.byteOffset,array.byteLength))
 const words=values=>hash.update(JSON.stringify(values))
 let meshes=0,triangles=0
 root.updateMatrixWorld(true)
 root.traverse(o=>{
  words([o.type,o.name,o.visible,o.matrixWorld.toArray(),o.children.length])
  if(!o.geometry)return
  const g=o.geometry
  for(const [name,a] of Object.entries(g.attributes)){
   words([name,a.itemSize,a.normalized,a.count]);typed(a.array)
  }
  if(g.index)typed(g.index.array)
  words([o.material?.type,o.material?.vertexColors,o.material?.color?.getHex(),
   o.material?.roughness,o.material?.side,o.material?.vertexShader,o.material?.fragmentShader])
  if(o.material?.uniforms){
   words(Object.entries(o.material.uniforms).map(([k,u])=>[k,u.value?.toArray?.()??u.value]))
  }
  if(o.isMesh){meshes++;triangles+=(g.index?.count??g.getAttribute('position').count)/3*(o.isInstancedMesh?o.count:1)}
 })
 if(frame)words(frame)
 return {hash:hash.digest('hex'),meshes,triangles}
}
const report={}
for(const id of ids.slice(1)){
 const stage=crossing(new Scene(),id),mount=new Group()
 for(const [w,h] of [[1120,700],[390,844]]){
  globalThis.innerWidth=w;globalThis.innerHeight=h
  for(const back of [false,true])for(const time of [4,9,13]){
   const lens=stage.draw(passage(time),time,mount,back)
   lens.updateMatrixWorld()
   const vistas=stage.root.getObjectByName('voyage-vistas-'+id)
   report['voyage-'+[id,w,back,time].join('-')]=digest(vistas,lens.matrixWorld.toArray())
  }
 }
}
const actor=friend(new Scene(),false)
for(let i=1;i<clothes.length;i++){
 dressPlayer(actor.root,i)
 actor.animate(2,.5,false,1)
 const frame=new Group()
 frame.add(...outfitOnStand(i))
 report['stand-'+i]=digest(frame)
 const parts=['boutique-hat','boutique-coat','boutique-boot'].map(n=>actor.root.getObjectByName(n))
 const info={}
 parts.forEach(o=>info[o.name]=digest(o))
 report['dress-'+i]=info
}
await writeFile(out+'/'+label+'.json',JSON.stringify(report,null,2))
if(baseline)assert.deepEqual(report,JSON.parse(await readFile(out+'/'+baseline+'.json','utf8')))
console.log(Object.keys(report).length,'viewport, voyage, and clothing parity snapshots')
