import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {near} from '../../tools/atelier/explore/near.js'
import {stride,wander} from '../../tools/atelier/explore/follow.js'

const box=(w,h,d,x,y,z)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d));m.position.set(x,y,z);return m}
// A 60 m deck whose top is at y=1, a 0.4 m kerb, a 3 m wall and the sea all round.
const deck=box(60,1,60,0,.5,0),kerb=box(4,.4,4,10,1.2,0),wall=box(1,3,20,-10,2.5,0)
const floor=near([deck,kerb]),solid=near([wall,deck,kerb]),sea=0
const walk=(at,dx,dz,n)=>{for(let i=0;i<n;i++)at=wander(at,dx,dz,floor,solid,sea);return at}

test('ground answers match a real ray, for single, large and repeated shapes',()=>{
 const hills=new T.Mesh(new T.PlaneGeometry(80,80,40,40).rotateX(-Math.PI/2)),p=hills.geometry.attributes.position
 for(let i=0;i<p.count;i++)p.setY(i,Math.sin(p.getX(i)*.3)*2+Math.cos(p.getZ(i)*.2))
 const stones=new T.InstancedMesh(new T.BoxGeometry(2,1,2),new T.MeshBasicMaterial(),3)
 for(let i=0;i<3;i++)stones.setMatrixAt(i,new T.Matrix4().makeRotationY(i).setPosition(i*14-13,3.5,i*9-8))
 const all=[hills,stones],quick=near(all),ray=new T.Raycaster();for(const m of all)m.updateMatrixWorld(true)
 for(let i=0;i<300;i++){
  const x=(i*37%780)/10-39,z=(i*53%780)/10-39
  ray.set(new T.Vector3(x,50,z),new T.Vector3(0,-1,0));const want=ray.intersectObjects(all)[0]?.point.y,got=quick.height(x,z,50)
  assert.ok(Math.abs(want-got)<1e-4,x+' '+z+': '+want+' '+got)
  const a=i*.7,d=new T.Vector3(Math.sin(a),-.05,Math.cos(a)).normalize(),o=new T.Vector3(x*.5,3.4,z*.5)
  ray.set(o,d);ray.far=30;const hit=ray.intersectObject(stones)[0]?.distance,mine=near([stones]).ray(o,d,30)?.t;ray.far=Infinity
  assert.ok(hit===undefined||mine!==undefined&&mine<=hit+1e-4)
 }
})
test('feet climb a kerb, stop at a wall, slide along it, and never leave the deck for the sea',()=>{
 assert.equal(+walk({x:4,y:1,z:0},.1,0,60).y.toFixed(2),1.4)
 const stopped=walk({x:-5,y:1,z:0},-.1,0,100);assert.ok(stopped.x>-9.2&&stopped.x<-8.8)
 const slid=walk({x:-5,y:1,z:0},-.07,.07,100);assert.ok(slid.x>-9.3&&slid.z>5,'slides along the wall')
 const edge=walk({x:0,y:1,z:0},0,.2,400);assert.ok(edge.z<=30&&edge.y===1)
 const along=walk({x:0,y:1,z:29},.06,.08,200);assert.ok(along.x>5&&along.z<=30,'an edge is followed, not stuck to')
 assert.equal(stride({x:0,y:1,z:29.95},0,.2,floor,solid,sea),null)
})
test('a drop is not entered',()=>{
 const high=near([box(10,1,10,0,5,0),box(80,1,80,0,0,0)]),at=wander({x:4.9,y:5.5,z:0},.3,0,high,high,-5)
 assert.ok(at.y>5)
})
