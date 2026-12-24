import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {gardenWalk} from '../../src/render/garden-walk.ts'

test('natural flagstone road uses one repeating texture while plaza inlays keep their original colors',()=>{
 const scene=new T.Scene()
 gardenWalk(scene)
 const road=scene.getObjectByName('garden-walk')
 assert.ok(road instanceof T.Mesh)
 assert.equal(road.geometry.groups.length,2)
 assert.ok(road.geometry.groups.every(g=>g.count>0))
 const [lanes,plaza]=road.material
 assert.equal(lanes.map.wrapS,T.RepeatWrapping)
 assert.equal(lanes.map.wrapT,T.RepeatWrapping)
 assert.equal(lanes.map.colorSpace,T.SRGBColorSpace)
 assert.ok(lanes.map.generateMipmaps)
 assert.equal(plaza.vertexColors,true)
 assert.equal(plaza.map,null)
 const {data,width,height}=lanes.map.image
 assert.equal(width,256);assert.equal(height,256)
 assert.equal(data.length,width*height*4)
 const colors=new Set()
 for(let i=0;i<data.length;i+=4)colors.add(data[i]+','+data[i+1]+','+data[i+2])
 assert.ok(colors.size>50)
 assert.equal(road.geometry.getAttribute('uv').count,road.geometry.getAttribute('position').count)
})