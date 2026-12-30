import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {aquariumFish,overTunnel} from '../../src/render/harbor-town/aquarium-fish.ts'
import {tunnelCamera,tunnelReveal} from '../../src/render/harbor-town/aquarium-reveal.ts'
import {fish} from '../../src/world/fishing/catalog/fishing.ts'

test('actual moving aquarium renders only current donated species, empty means no fish',()=>{
 const scene=new T.Scene();let stock=[];const tick=aquariumFish(scene,()=>stock,()=>1)
 const visible=()=>scene.children.filter(o=>o.visible&&o.name==='donated-fish').map(o=>o.userData.species)
 tick(0,0);assert.deepEqual(visible(),[]);assert.equal(scene.children.filter(o=>o.visible).length,0)
 stock=[fish[0],fish[80],fish[250]];tick(1,0);assert.deepEqual(new Set(visible()),new Set(stock.map(f=>f.name)))
 stock=[fish[1]];tick(2,0);assert.deepEqual(visible(),[fish[1].name])
 stock=[];tick(3,0);assert.deepEqual(visible(),[])
})
test('tunnel fish arc clears the vault centre and returns through side water',()=>{
 for(let lane=0;lane<18;lane++)for(let t=0;t<60;t+=.2){
  const p=overTunnel(lane)(t)
  assert.ok(p.y>0&&p.y<3.9&&Math.abs(p.x)<11&&p.z>-3.8&&p.z<3.2)
  if(Math.abs(p.x)<1.7)assert.ok(p.y>2.95)
 }
})
test('entrance reveal widens smoothly only while in tunnel and restores exact room view',()=>{
 const p=new T.Vector3(0,0,0),normalEye=new T.Vector3(1,8,11),normalAim=new T.Vector3(1,1.15,-1)
 const at=z=>tunnelReveal(0,z)
 assert.equal(at(5),0);assert.ok(at(2.5)>0&&at(2.5)<1);assert.equal(at(0),1);assert.equal(at(-5),0)
 assert.equal(tunnelReveal(3,0),0)
 const original=tunnelCamera(0,p,normalEye,normalAim),inside=tunnelCamera(1,p,normalEye,normalAim)
 assert.equal(original.fov,38);assert.deepEqual(original.eye,normalEye);assert.deepEqual(original.aim,normalAim)
 assert.ok(inside.fov>original.fov&&inside.eye.y<normalEye.y&&inside.aim.y>normalAim.y&&inside.aim.z<0)
})
import {aquariumRoom} from '../../src/render/harbor-town/aquarium-room.ts'
import {joinLateAnimals} from '../../src/render/plaza/town-animals.ts'
test('actual aquarium room entry and tick uses the donated-only exhibit and threshold',()=>{
 joinLateAnimals();let stock=[],z=4;const room=aquariumRoom({stock:()=>stock,level:()=>0,open(){},tour(){},bugs:()=>[],hall(){}},()=>z)
 room.tick(0,{x:0,z});assert.equal(room.reveal(0,z),0)
 const current=()=>room.scene.children.filter(o=>o.visible&&o.name==='donated-fish').map(o=>o.userData.species)
 assert.deepEqual(current(),[]);stock=[fish[0]];z=0;room.tick(1,{x:0,z});assert.equal(room.reveal(0,z),1);assert.deepEqual(current(),[fish[0].name])
})
test('immersive tunnel camera gives the scenery priority instead of a large avatar head',()=>{
 const p=new T.Vector3(0,0,0),pose=tunnelCamera(1,p,new T.Vector3(0,7,12),new T.Vector3(0,1.15,-1))
 for(const aspect of [390/844,16/9]){
  const camera=new T.PerspectiveCamera(pose.fov,aspect,.1,80);camera.position.copy(pose.eye);camera.lookAt(pose.aim);camera.updateMatrixWorld(true)
  const head=new T.Vector3(0,1.8,0).project(camera),feet=new T.Vector3(0,0,0).project(camera)
  assert.ok(head.y<-.1&&head.y>-.75,`head ${head.y}`);assert.ok(head.y-feet.y<.72,`avatar height ${head.y-feet.y}`)
 }
})