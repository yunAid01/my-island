import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {houseSizes} from '../../../src/world/homes/house-plan.ts'
import {photoWallSite,addPhoto,emptyAlbum,setHomeFrame,removePhoto} from '../../../src/world/photo-album.ts'
import {photoFrame} from '../../../src/render/icons/photo-props.ts'
test('wall photo frame is physically attached with cleat, above floor and out of walking/furniture space at every house size',()=>{
 for(const {width,depth} of houseSizes){
  const site=photoWallSite(width,depth),f=photoFrame('wall'),g=f.root
  g.position.set(site.x,site.y,site.z);g.rotation.y=site.yaw;g.updateMatrixWorld(true)
  const b=new T.Box3().setFromObject(g),wall=-width/2+.1
  assert.ok(b.min.x<=wall+.015&&b.min.x>=wall-.05)
  assert.ok(b.max.x< -width/2+.42)
  assert.ok(b.min.y>1.5&&b.max.y<4)
  assert.ok(b.min.z>-depth/2+2&&b.max.z<depth/2-.5)
  assert.ok(g.getObjectByName('photo-wall-cleat'))
 }
})
test('album wall selection references the existing exact image, no copy or extra storage; removal clears selection',()=>{
 const photo={id:'one',image:'data:image/jpeg;base64,AAAA',takenAt:10,zone:'home',note:'',exhibited:false}
 const a=addPhoto(emptyAlbum(),photo),b=setHomeFrame(a,'one');assert.equal(b.photos,a.photos);assert.equal(b.homeFrame,'one');assert.deepEqual(removePhoto(b,'one'),emptyAlbum())
})
