import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Mesh,SphereGeometry,MeshBasicMaterial,Fog,Color,HemisphereLight,DirectionalLight} from 'three'

test('꾸버랜드 keeps its noon look by day and turns to a starry night on the Korean clock',async()=>{
 const {parkNight}=await import('../../src/render/park-night.ts')
 const s=new Scene();s.fog=new Fog(0xaee7e6,72,137);s.background=new Color(0x9ee5ed)
 const dome=new Mesh(new SphereGeometry(1),new MeshBasicMaterial({vertexColors:true}));dome.name='park-sky';s.add(dome)
 const sky=new HemisphereLight(0xfff8e8,0xffdaa3,1.74),sun=new DirectionalLight(0xfff1d6,2.09);sun.position.set(-17,34,14);s.add(sky,sun)
 const n=parkNight(s,sky,sun),at=h=>Date.UTC(2026,11,25,h-9)
 n.setTime(at(13))
 assert.ok(Math.abs(s.fog.color.getHex()-0xaee7e6)<0x030303,'noon haze unchanged')
 assert.ok(Math.abs(sky.intensity-1.74)<1e-6&&Math.abs(sun.intensity-2.09)<1e-6)
 assert.ok(!s.getObjectByName('park-stars').visible&&!s.getObjectByName('park-lamp-pools').visible)
 n.setTime(at(22))
 assert.ok(s.getObjectByName('park-stars').visible&&s.getObjectByName('park-lamp-pools').visible,'stars and lamp pools after dark')
 assert.ok(s.fog.color.getHSL({}).l<.35&&sun.intensity<.7&&dome.material.color.b>dome.material.color.r,'dark blue night')
})
