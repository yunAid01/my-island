import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Box3} from 'three'
import {extendOceanTunnel,wetHabitats,oceanPavilionTrim} from '../../../src/render/fishing/aquarium/aquarium-habitats.ts'
import {tunnel} from '../../../src/render/fishing/aquarium/aquarium-reef.ts'
import {oceanGallery} from '../../../src/render/fishing/aquarium/aquarium-gallery.ts'
import {tankDesign} from '../../../src/world/fishing/aquarium/aquarium-design.ts'
import {fish} from '../../../src/world/fishing/catalog/fishing.ts'

test('underwater extension has transparent glass and dry floor aligned with old tunnel',()=>{
 const scene=new Scene(),arch=tunnel(scene),ext=extendOceanTunnel(arch)
 scene.updateWorldMatrix(true,true)
 const bounds=new Box3().setFromObject(ext,true),glass=ext.getObjectByName('glass-tunnel-canopy')
 assert.ok(bounds.min.z < -2.9&&bounds.max.z<.2)
 assert.ok(glass.material.transparent&&!glass.material.depthWrite)
 assert.ok(bounds.min.y<.1&&bounds.max.y>4)
})
test('wet habitat zones are anchored and leave the centre sightline clear',()=>{
 const scene=new Scene(),root=wetHabitats(scene)
 scene.updateWorldMatrix(true,true)
 const left=new Box3().setFromObject(root.getObjectByName('coral-shallows'),true)
 const right=new Box3().setFromObject(root.getObjectByName('deep-rock-habitat'),true)
 assert.ok(left.max.x< -3.9&&right.min.x>3.9)
 assert.ok(left.min.y>=-.01&&right.min.y>=-.01)
 let meshes=0;root.traverse(obj=>{if(obj.isMesh)meshes++});assert.ok(meshes<=24,'batched static habitat meshes')
 const gallery=oceanGallery()
 gallery.animate(1,390/844,tankDesign(null),fish,4,0,2)
 assert.equal(gallery.scene.getObjectByName('ocean-donation').userData.species,fish[4].name)
 assert.ok(gallery.scene.getObjectByName('public-wet-habitats'))
})
test('new exterior glazing stays in existing aquarium envelope',()=>{
 const root=new Scene(),trim=oceanPavilionTrim(root)
 root.updateWorldMatrix(true,true)
 const b=new Box3().setFromObject(trim,true)
 assert.ok(b.min.x> -3.32&&b.max.x<3.32&&b.min.z> -2.48&&b.max.z<2.48)
})
