import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,PointLight} from 'three'
import {housePlan} from '../../src/world/homes/house-plan.ts'
import {roomDefaults} from '../../src/world/homes/room-decor.ts'
import {roomLayout} from '../../src/render/room/room-layout.ts'
import {lampLimit,lampPools,paneOnFloor,roomBackdrop,roomPhase} from '../../src/render/room/room-light.ts'

test('window light lands inside every room and falls the same way from both windows',()=>{
 for(let level=0;level<=3;level++)for(let room=0;room<=level;room++){
  const plan=housePlan(level,room),root=roomLayout(plan).root
  const box=new Box3().setFromObject(root.getObjectByName('window-light'))
  assert.ok(box.min.x>-plan.width/2+.2&&box.max.x<plan.width/2-.1,'x '+level+room)
  assert.ok(box.min.z>-plan.depth/2+1&&box.max.z<plan.depth/2,'z '+level+room)
  const l=paneOnFloor(plan,-1,0,0),r=paneOnFloor(plan,1,0,0)
  assert.ok(Math.abs((r.x-l.x)-(plan.width-4.8))<1e-9&&l.z===r.z)
  const shade=new Box3().setFromObject(root.getObjectByName('corner-shade'))
  assert.ok(shade.min.x>-plan.width/2+.165&&shade.min.z>-plan.depth/2+.183,'shade clears the skirting')
 }
})
test('only a placed stand lamp lights the room, and it glows stronger after dark',()=>{
 const {root,paint}=roomLayout(housePlan(0)),lamps=[]
 root.traverse(o=>{if(o.name==='lamp-glow')lamps.push(o)})
 assert.equal(lamps.length,2)
 const lit=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true}
 paint({...roomDefaults(0),bedside:1,cabinet:2})
 assert.deepEqual(lamps.map(lit),[true,false])
 paint.dark(false);const day=lamps[0].intensity
 paint.dark(true)
 assert.ok(lamps[0].intensity>day*2&&!lamps[0].castShadow)
})
test('every movable piece settles on a contact shade except the flat rug',()=>{
 const {furniture}=roomLayout(housePlan(1))
 furniture([{index:0,x:0,z:0,turn:0},{index:13,x:3,z:2,turn:0}])
 const shades=[...furniture.models.values()].map(m=>m.children.filter(c=>c.name==='contact-shade').length)
 assert.deepEqual(shades,[1,0])
})
test('the backdrop is a warm vignette and the room follows the player clock',()=>{
 const {data,width}=roomBackdrop().image,at=(x,y)=>[...data.slice(4*(y*width+x),4*(y*width+x)+3)]
 const middle=at(64,86),edge=at(0,0)
 assert.ok(middle[0]>edge[0]*1.8&&middle[0]>middle[2])
 assert.deepEqual([5,7,12,17,19].map(roomPhase),['night','dusk','day','dusk','night'])
})

test('a room full of lamps keeps four real lights and gives the rest a halo',()=>{
 const root=new Group(),lamps=Array.from({length:7},(_,i)=>{
  const holder=new Group(),light=new PointLight(0xffa450,i===1?0:4)
  holder.add(light);root.add(holder)
  return light
 })
 const pools=lampPools(root),real=()=>lamps.map(l=>l.layers.isEnabled(0))
 pools();pools()
 assert.deepEqual(real(),[true,false,true,true,true,false,false])
 const halos=lamps.map(l=>l.parent.children.filter(o=>o.name==='lamp-halo'))
 assert.ok(halos.every(list=>list.length===1))
 assert.deepEqual(halos.map(([h])=>h.visible),[true,false,true,true,true,true,true])
 lamps[0].visible=false;pools()
 assert.equal(halos[0][0].visible,false)
 assert.deepEqual(real().slice(1),[false,true,true,true,true,false])
 assert.equal(lampLimit,4)
})
