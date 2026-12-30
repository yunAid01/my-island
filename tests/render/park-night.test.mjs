import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Mesh,SphereGeometry,MeshBasicMaterial,Fog,Color,HemisphereLight,DirectionalLight} from 'three'

test('꾸버랜드 keeps its noon look by day and turns to a starry night on the Korean clock',async()=>{
 const {parkNight}=await import('../../src/render/park/park-night.ts')
 const s=new Scene();s.fog=new Fog(0xaee7e6,72,137);s.background=new Color(0x9ee5ed)
 const dome=new Mesh(new SphereGeometry(1),new MeshBasicMaterial({vertexColors:true}));dome.name='park-sky';s.add(dome)
 const meadow=new Mesh(new SphereGeometry(1),new MeshBasicMaterial({vertexColors:true}));meadow.name='park-meadow-marks';s.add(meadow)
 const sky=new HemisphereLight(0xfff8e8,0xffdaa3,1.74),sun=new DirectionalLight(0xfff1d6,2.09);sun.position.set(-17,34,14);s.add(sky,sun)
 const n=parkNight(s,sky,sun),at=h=>Date.UTC(2026,11,25,h-9)
 n.setTime(at(13))
 assert.ok(Math.abs(s.fog.color.getHex()-0xaee7e6)<0x030303,'noon haze unchanged')
 assert.ok(Math.abs(sky.intensity-1.74)<1e-6&&Math.abs(sun.intensity-2.09)<1e-6)
 assert.ok(!s.getObjectByName('park-stars').visible&&!s.getObjectByName('park-lamp-pools').visible)
 assert.equal(meadow.material.color.getHex(),0xffffff)
 n.setTime(at(22))
 assert.ok(s.getObjectByName('park-stars').visible&&s.getObjectByName('park-lamp-pools').visible,'stars and lamp pools after dark')
 assert.ok(s.fog.color.getHSL({}).l<.35&&sun.intensity<.7&&dome.material.color.b>dome.material.color.r,'dark blue night')
 assert.ok(meadow.material.color.r<.35,'unlit grass should not fluoresce in the dark')
 n.setTime(at(13));assert.equal(meadow.material.color.getHex(),0xffffff)
})


test('night lighting stays one merged draw with inward-facing entrance and connected bunting pools',async()=>{
 const {parkNight}=await import('../../src/render/park/park-night.ts')
 const {buntingPosts}=await import('../../src/world/park/park-footprints.ts')
 const s=new Scene(),sky=new HemisphereLight(),sun=new DirectionalLight();sun.position.set(0,20,10);s.add(sky,sun)
 const n=parkNight(s,sky,sun),pool=s.getObjectByName('park-lamp-pools')
 const pos=pool.geometry.getAttribute('position'),centers=[]
 for(let i=0;i<pos.count;i+=4){let x=0,z=0;for(let j=0;j<4;j++){x+=pos.getX(i+j)/4;z+=pos.getZ(i+j)/4;assert.ok(Math.abs(pos.getY(i+j)-.08)<1e-6)}centers.push({x,z})}
 assert.equal(centers.length,buntingPosts.length+buntingPosts.length-1+4)
 assert.equal(s.children.filter(o=>o.name==='park-lamp-pools').length,1)
 assert.ok(centers.filter(c=>c.z>0).every(c=>Math.abs(c.z-13.65)<1e-5),'entry pools are directed onto the promenade')
 assert.ok(centers.some(c=>Math.abs(c.x)<1e-5&&c.z<-14),'central fairy-light string is connected')
 n.setTime(Date.UTC(2026,11,25,4));assert.equal(pool.visible,false)
 n.setTime(Date.UTC(2026,11,25,13));assert.equal(pool.visible,true)
})
