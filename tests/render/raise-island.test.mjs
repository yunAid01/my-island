import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {landscape,landscaping} from '../../src/render/land/land.ts'
const grids=root=>root.children.filter(m=>m.geometry?.index?.count>30000)
test('an island built between frames is the island built at once',()=>{
 const whole=new Group(),steps=new Group(),work=landscaping(steps,'ice',0)
 landscape(whole,'ice',0)
 let rests=0;while(!work.next().done)rests++
 assert.ok(rests>30,'the land must never hold up a frame: '+rests)
 const [a,b]=[whole,steps].map(root=>grids(root).map(m=>[m.geometry.attributes.position.array,m.geometry.index.array]))
 assert.equal(a.length,2);assert.deepEqual(a,b)
})
test('only faces that sea or land hides for good are left out',()=>{
 for(const id of ['ice','lava','amazon']){
  const root=new Group();landscape(root,id,0)
  const [land,sea]=grids(root).map(m=>m.geometry),y=land.attributes.position,depth=sea.attributes.depthAt
  assert.equal(y.count,depth.count,'land and sea share one lattice')
  const side=Math.sqrt(y.count),faces=geo=>{const set=new Set(),i=geo.index;for(let k=0;k<i.count;k+=3)set.add([i.getX(k),i.getX(k+1),i.getX(k+2)].sort((a,b)=>a-b).join());return set}
  const dry=faces(land),wet=faces(sea)
  let gone=0
  for(let r=0;r<side-1;r++)for(let c=0;c<side-1;c++){
   const a=r*side+c,b=a+side
   for(const face of [[a,a+1,b],[a+1,b,b+1]]){
    const key=face.join(),heights=face.map(i=>y.getY(i))
    if(!dry.has(key)){gone++;assert.ok(Math.max(...heights)<=-1.1&&wet.has(key),id+' sea bed '+key)}
    if(!wet.has(key)){gone++;assert.ok(Math.min(...heights)>=-.4501&&dry.has(key),id+' under land '+key)}
   }
  }
  assert.ok(gone>side*side*.5,id+' leaves out '+gone)
 }
})
