import test from 'node:test'
import assert from 'node:assert/strict'
import {islandHeight,mountainRange,ricePaddies,movingSea} from '../../src/render/atlas/journey-scenery.ts'

const flats=[{x0:-95,x1:92,z0:-6,z1:6}]
test('the island ground stays level along the line and rolls into hills behind it',()=>{
 for(let x=-80;x<80;x+=7)assert.ok(Math.abs(islandHeight(x,0,92,flats))<1e-6)
 const far=[];for(let x=-80;x<80;x+=4)far.push(islandHeight(x,-60,92,flats))
 assert.ok(Math.max(...far)>2&&Math.max(...far)-Math.min(...far)>1,'hills vary')
 assert.ok(islandHeight(91.9,-60,92,flats)<.05,'land meets the beach at sea level')
})
test('mountains carry forest, rock and snow; paddies hold water, banks and rice',()=>{
 const range=mountainRange(0,100,-100,50,30),c=range.geometry.attributes.color
 let snow=0,green=0;for(let i=0;i<c.count;i++){if(c.getX(i)>.9&&c.getZ(i)>.9)snow++;if(c.getY(i)>c.getX(i)+.1)green++}
 assert.ok(snow>5&&green>50)
 const paddies=ricePaddies(0,0,3,2,7)
 assert.equal(paddies.children.length,3)
 assert.ok(paddies.children[2].count>40,'young rice planted in rows')
})
test('the sea moves with time and foams around every pier',()=>{
 const {sea,time}=movingSea(100,100,0,-3,[10],[[20,0]])
 assert.equal(time.value,0)
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <color_fragment>'}
 sea.material.onBeforeCompile(shader)
 assert.equal(shader.uniforms.seaTime,time)
 assert.match(shader.fragmentShader,/vec2\(20\.0,0\.0\)/)
 assert.doesNotMatch(shader.fragmentShader+shader.vertexShader,/\b(patch|sample|filter|input|output)\b/)
})
test('the journey train has a glazed panorama car with a seat for the traveller',async t=>{
 // Station signs paint onto a canvas; a tiny stand-in is enough here.
 const ctx=new Proxy({},{get:(_,k)=>k==='measureText'?()=>({width:10}):()=>{},set:()=>true})
 const original=globalThis.document
 globalThis.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})}
 t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document})
 const {cityTrain}=await import('../../src/render/city/city-train.ts')
 const {Box3,Vector3}=await import('three')
 const train=cityTrain(3,1),seat=train.userData.seat,glass=train.getObjectByName('city-train-panorama')
 assert.ok(seat&&glass&&glass.material.transparent)
 train.updateMatrixWorld(true)
 const pane=new Box3().setFromObject(glass),spot=seat.getWorldPosition(new Vector3())
 assert.ok(spot.x>pane.min.x&&spot.x<pane.max.x,'the seat sits behind the glass')
 assert.equal(cityTrain(4).userData.seat,undefined,'city trains stay closed')
})
