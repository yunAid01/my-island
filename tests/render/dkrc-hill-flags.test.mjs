import test from 'node:test'
import assert from 'node:assert/strict'
import {Group} from 'three'
import {dkrcFlags,dkrcFlagWidth,dkrcFlagHeight,dkrcFlagTop,dkrcFlagPoles} from '../../src/render/highland/dkrc-flags.ts'
import {dkrcBannerMaterial} from '../../src/render/dkrc-banner.ts'
import {dkrcBannerData} from '../../src/render/dkrc-banner-data.ts'
import {northGuardConnectorPaths,highlandLevel,northGuardBlocked} from '../../src/world/homestead/highland.ts'
import {coastDescent} from '../../src/world/homestead/hill-park.ts'
import {joiner} from '../../src/render/house-kit.ts'
test('supplied horizontal DKRC flags share a mesh, use existing stair posts, and remain outside the entrance',()=>{
 assert.ok(dkrcBannerData.startsWith('data:image/webp;base64,')&&dkrcBannerData.length<20000)
 const bytes=Buffer.from(dkrcBannerData.split(',')[1],'base64')
 assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.equal(bytes.toString('ascii',8,12),'WEBP')
 assert.ok(Math.abs(dkrcFlagWidth/dkrcFlagHeight-832/394)<1e-8)
 assert.equal(dkrcFlagPoles.length,2)
 for(const [i,{x,z,side,center}] of dkrcFlagPoles.entries()){
  assert.deepEqual([x,z],northGuardConnectorPaths[i][0])
  assert.ok(northGuardBlocked(x,z));assert.ok((center-x)*side>dkrcFlagWidth/2)
  assert.ok(Math.abs(center-coastDescent.x)-dkrcFlagWidth/2>coastDescent.half)
 }
 assert.ok(dkrcFlagTop-dkrcFlagHeight-highlandLevel>2.6)
 const root=new Group(),k=joiner(612),mesh=dkrcFlags(root,k)
 assert.equal(root.children.length,1);assert.equal(mesh.material,dkrcBannerMaterial());assert.equal(mesh.geometry.index.count/3,336)
 assert.equal(mesh.geometry.attributes.uv.count,mesh.geometry.attributes.position.count)
 const support=k.bake('flag-yard');support.geometry.computeBoundingBox()
 assert.ok(support.geometry.boundingBox.min.y>=highlandLevel+.85)
 assert.ok(support.geometry.boundingBox.max.y>dkrcFlagTop)
})
