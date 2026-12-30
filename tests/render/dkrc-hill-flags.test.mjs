import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {dkrcFlags,dkrcFlagWidth,dkrcFlagHeight,dkrcFlagTop,dkrcFlagPoles} from '../../src/render/highland/dkrc-flags.ts'
import {dkrcBannerAspect} from '../../src/render/plaza/dkrc-banner.ts'
import {dkrcMonoData} from '../../src/render/plaza/dkrc-mono-data.ts'
import {dkrcMonoTexture} from '../../src/render/plaza/dkrc-mono-texture.ts'
import {dkrcArtWidth,dkrcArtHeight,freeFlagPoint,homeFlagTime} from '../../src/render/highland/dkrc-free-cloth.ts'
import {homeBreezeClock,homeBreezeDirection} from '../../src/render/sky/home-breeze-clock.ts'
import {northGuardConnectorPaths,highlandLevel,northGuardBlocked} from '../../src/world/homestead/highland.ts'
import {coastDescent} from '../../src/world/homestead/hill-park.ts'
import {joiner} from '../../src/render/parts/house-kit.ts'
test('pole-only near-square flags preserve the supplied artwork ratio and existing crest anchors',()=>{
 assert.ok(dkrcMonoData.startsWith('data:image/webp;base64,')&&dkrcMonoData.length<20000)
 const bytes=Buffer.from(dkrcMonoData.split(',')[1],'base64')
 assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP')
 assert.ok(dkrcFlagWidth/dkrcFlagHeight<1.1&&dkrcFlagWidth/dkrcFlagHeight>1)
 assert.ok(Math.abs(dkrcArtWidth*dkrcFlagWidth/(dkrcArtHeight*dkrcFlagHeight)-dkrcBannerAspect)<1e-8)
 assert.equal(dkrcFlagPoles.length,2)
 for(const [i,{x,z}] of dkrcFlagPoles.entries()){
  assert.deepEqual([x,z],northGuardConnectorPaths[i][4]);assert.ok(northGuardBlocked(x,z))
 }
 assert.ok(dkrcFlagTop-dkrcFlagHeight-highlandLevel>2.4)
 const root=new Group(),k=joiner(612),mesh=dkrcFlags(root,k)
 assert.equal(root.children.length,1);assert.equal(mesh.material.map,dkrcMonoTexture());assert.equal(mesh.material.color.getHex(),0x050505)
 assert.equal(mesh.geometry.index.count/3,1120)
 assert.equal(mesh.geometry.attributes.uv.count,mesh.geometry.attributes.position.count)
 const support=k.bake('flag-mast');support.geometry.computeBoundingBox()
 assert.ok(support.geometry.boundingBox.max.y>dkrcFlagTop)
 assert.ok(support.geometry.boundingBox.max.x-support.geometry.boundingBox.min.x<11)
})
test('both flags share the home breeze direction, the vertical edge remains fixed, free ends animate, and stair remains clear',()=>{
 const a=new Float32Array(3),b=new Float32Array(3),c=new Float32Array(3)
 const left=coastDescent.x-coastDescent.half,right=coastDescent.x+coastDescent.half
 for(const {x,z} of dkrcFlagPoles){
  for(const v of [0,.25,.5,1]){
   freeFlagPoint(a,0,x,z,dkrcFlagTop,0,v,0);freeFlagPoint(b,0,x,z,dkrcFlagTop,0,v,7);assert.deepEqual(a,b)
   freeFlagPoint(a,0,x,z,dkrcFlagTop,1,v,0);freeFlagPoint(b,0,x,z,dkrcFlagTop,1,v,1.3);assert.notDeepEqual(a,b)
   assert.ok((a[0]-x)*homeBreezeDirection.x+(a[2]-z)*homeBreezeDirection.z>2.3)
  }
  for(let t=0;t<50;t+=.37)for(let u=0;u<=1;u+=.1)for(const v of [0,.5,1]){
   freeFlagPoint(c,0,x,z,dkrcFlagTop,u,v,t)
   assert.ok(c[0]<left||c[0]>right,JSON.stringify({x,z,u,v,t,pos:[...c]}))
  }
 }
 homeBreezeClock.value=123;assert.equal(homeFlagTime(),123);homeBreezeClock.value=0
})
