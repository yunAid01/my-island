import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Vector3} from 'three'
import {railLoop,railStops} from '../../src/world/island-rail/route.ts'
import {stationModels} from '../../src/render/island-rail/stations/index.ts'
import {trackAt,deckHeight} from '../../src/render/island-rail/stations/platform.ts'
import {trackStretch,railTop} from '../../src/render/island-rail/track.ts'
import {levelCrossing} from '../../src/render/island-rail/crossing.ts'
import {tunnelMouth} from '../../src/render/island-rail/portal.ts'
import {islandTrain} from '../../src/render/island-rail/train.ts'
import {railScale} from '../../src/world/island-rail/size.ts'
import {coachFloor,coachSeats} from '../../src/render/island-rail/coach.ts'

function cost(root){
 let triangles=0,draws=0
 root.traverse(o=>{if(!o.isMesh)return;draws++;const g=o.geometry;triangles+=(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:1)
  for(const v of g.attributes.position.array)assert.ok(Number.isFinite(v),'broken point in '+o.name)})
 return {triangles,draws}
}
const box=o=>new Box3().setFromObject(o,true)
const straight=Array.from({length:61},(_,i)=>[0,0,i-30])

test('every named stop has its own station, light to draw and clear of passing coaches',()=>{
 const shapes=new Set()
 for(const {id} of railStops){
  const {root}=stationModels[id](),{triangles,draws}=cost(root),b=box(root)
  assert.ok(triangles<(id==='gather'?38000:30000),id+' has '+triangles+' triangles');assert.ok(draws<=6,id+' draws '+draws)
  assert.ok(b.max.z<trackAt-1.25,id+' reaches into the line at '+b.max.z)
  shapes.add(Math.round(b.max.y*10))
 }
 assert.ok(shapes.size>=4,'the skylines are too alike')
})
test('a platform is an easy step from the coach floor',()=>{
 const step=railTop+coachFloor-deckHeight
 assert.ok(step>.2&&step<.65,'step is '+step)
})
test('a stretch of line is five draws and lies on the ground it was given',()=>{
 const root=trackStretch(straight),{triangles,draws}=cost(root)
 assert.equal(draws,5);assert.ok(triangles<12000,'triangles '+triangles)
 const p=root.children[0].geometry,up=new Vector3().fromBufferAttribute(p.attributes.normal,2*61*2)
 assert.ok(up.y>.9,'the bed must face the sky')
 const [a,b,c]=[0,1,2].map(i=>new Vector3().fromBufferAttribute(p.attributes.position,p.index.getX(2*60*6+i)))
 assert.ok(b.sub(a).cross(c.sub(a)).y>0,'the bed is wound upside down')
})
test('closed arms bar the path and raised arms leave it open',()=>{
 const c=levelCrossing(),arms=[0,1].map(i=>c.root.getObjectByName('crossing-arm-'+i))
 c.tick(1,1);c.root.updateMatrixWorld(true)
 for(const arm of arms){const b=box(arm);assert.ok(b.min.x<-1.4&&b.max.x>1.4);assert.ok(b.min.y>.6&&b.max.y<1.4)}
 c.tick(2,0);c.root.updateMatrixWorld(true)
 for(const arm of arms){const b=box(arm);assert.ok(b.max.y>4,'arm stands up');assert.ok(Math.min(Math.abs(b.min.x),Math.abs(b.max.x))>1,'the path is clear')}
})
test('the train follows the loop on its wheels and passes through the tunnel mouth',()=>{
 const train=islandTrain(),n=railLoop.length
 const line=d=>{const i=((d%n)+n)%n,a=railLoop[Math.floor(i)],b=railLoop[(Math.floor(i)+1)%n],t=i%1;return {x:a[0]+(b[0]-a[0])*t,y:railTop,z:a[1]+(b[1]-a[1])*t}}
 for(let d=0;d<n;d+=9){
  train.tick(d,d,4,line)
  for(const {root} of train.cars){const near=Math.min(...railLoop.map(([x,z])=>Math.hypot(x-root.position.x,z-root.position.z)));assert.ok(near<.75,'a car leaves the line');assert.equal(root.position.y,railTop)}
 }
 train.tick(1,0,0,d=>({x:0,y:railTop,z:d}));train.root.updateMatrixWorld(true)
 for(const {root} of train.cars){let low=Infinity;root.traverse(o=>{if(o.isMesh&&o.name!=='engine-steam')low=Math.min(low,box(o).min.y)});assert.ok(low>railTop-.12*railScale,'a car digs into the line: '+low)
  const {triangles}=cost(root);assert.ok(triangles<23000,root.name+' has '+triangles)}
 const cars=train.cars.map(c=>{const b=new Box3();c.root.traverse(o=>{if(o.isMesh&&o.name!=='engine-steam')b.union(box(o))});return b})
 for(let i=1;i<cars.length;i++)assert.ok(cars[i].max.z<cars[i-1].min.z+.3,'cars '+i+' overlap')
 for(const b of cars)assert.ok(b.max.x<1.62*railScale&&b.max.y<4.15*railScale,'too big for the tunnel: '+b.max.x+', '+b.max.y)
 cost(tunnelMouth())
})
test('four friends fill a coach, one to a bench, facing in pairs',()=>{
 assert.equal(coachSeats.length,4)
 for(const [a,b] of [[0,1],[2,3]]){assert.ok(coachSeats[b].z-coachSeats[a].z>1.2);assert.notEqual(coachSeats[a].yaw,coachSeats[b].yaw)}
})
