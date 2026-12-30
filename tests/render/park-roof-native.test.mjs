import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {roofNativeData} from '../../src/render/park/park-roof-native-data.ts'
import {parkRoofGeometry,parkNativeRoof} from '../../src/render/park/park-roof-native.ts'

test('native roof retains all Blender faces and bounds, and shares one cached mesh',()=>{
 const data=Buffer.from(roofNativeData,'base64')
 assert.equal(data.length,17952)
 assert.equal(createHash('sha256').update(data).digest('hex'),'c2e3073af423dceb6121f6ed621136780344b9f94b2b043879d625bbca62a83c')
 const geo=parkRoofGeometry(),a=parkNativeRoof(),b=parkNativeRoof()
 assert.equal(geo,a.geometry);assert.equal(a.geometry,b.geometry);assert.equal(a.material,b.material)
 assert.equal(geo.index.count/3,10120)
 assert.equal(geo.getAttribute('position').count,6423)
 assert.equal(geo.getAttribute('roofSurface').count,6423)
 assert.equal(geo.groups.length,0)
 const {min,max}=geo.boundingBox
 for(const [actual,expected] of [[min.toArray(),[-4.732,3.235,-4.732]],[max.toArray(),[4.732,5.830,4.732]]])for(let i=0;i<3;i++)assert.ok(Math.abs(actual[i]-expected[i])<.00013)
 assert.deepEqual(a.position.toArray(),[103,0,-9])
 const surfaces=geo.getAttribute('roofSurface'),swatches=new Set()
 for(let i=0;i<surfaces.count;i++)swatches.add(`${surfaces.getX(i)},${surfaces.getY(i)}`)
 assert.equal(swatches.size,6)
})