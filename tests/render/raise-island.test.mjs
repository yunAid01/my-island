import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {lavaClots,quarters,burstBounds} from '../../src/render/land/lava-bursts.ts'
import {islandPaths} from '../../src/world/land/island-paths.ts'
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
test('lava is drawn side by side, with every clot kept inside the ball it is culled by',()=>{
 const all=lavaClots(0,islandPaths('lava',0).lots),sides=quarters(all)
 assert.equal(sides.flat().length,all.length);assert.equal(new Set(sides.flat()).size,all.length)
 assert.ok(sides.length>=4)
 for(const side of sides){
  const {center,radius}=burstBounds(side)
  assert.ok(radius<80)
  for(const {from,go,size,life,kind} of side)for(let i=0;i<=50;i++){
   const t=life*i/50,at=[from[0]+go[0]*t+(kind===2?.09*t*t:0),from[1]+go[1]*t-(kind===0?4.9*t*t:0),from[2]+go[2]*t]
   assert.ok(Math.hypot(at[0]-center.x,at[1]-center.y,at[2]-center.z)+size<=radius)
  }
 }
})
