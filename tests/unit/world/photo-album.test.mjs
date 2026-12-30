import test from 'node:test'
import assert from 'node:assert/strict'
import {addPhoto,editPhoto,emptyAlbum,loadAlbum,PHOTO_LIMIT,PHOTO_MAX_BYTES,removePhoto,scopeKey,setHomeFrame,countdown,photoSite} from '../../../src/world/photo-album.ts'
const pic=id=>({id,takenAt:100,zone:'home',note:'',image:'data:image/jpeg;base64,YQ==',exhibited:false})
test('albums stay scoped to world and seat',()=>{
 assert.notEqual(scopeKey('a',0),scopeKey('a',1));assert.notEqual(scopeKey('a',0),scopeKey('b',0))
})
test('malformed or oversized photo cannot enter album; duplicates and over-limit rejected',()=>{
 assert.equal(addPhoto(emptyAlbum(),{...pic('bad'),image:'data:text/html;base64,YQ=='}),null)
 assert.equal(addPhoto(emptyAlbum(),{...pic('big'),image:'data:image/jpeg;base64,'+'a'.repeat(PHOTO_MAX_BYTES)}),null)
 let album=emptyAlbum()
 for(let i=0;i<PHOTO_LIMIT;i++)album=addPhoto(album,pic(String(i)))
 assert.equal(addPhoto(album,pic('more')),null)
 assert.equal(addPhoto(album,pic('1')),null)
 assert.equal(loadAlbum({photos:[pic('one'),pic('one'),null]}).photos.length,1)
})
test('gallery flag, memory caption, house frame and deletion survive normalization',()=>{
 let album=addPhoto(emptyAlbum(),pic('a'))
 album=editPhoto(album,'a',' first day ',true);album=setHomeFrame(album,'a')
 assert.deepEqual(loadAlbum(JSON.parse(JSON.stringify(album))),album)
 assert.equal(album.photos[0].note,'first day')
 assert.equal(album.photos[0].exhibited,true)
 assert.equal(removePhoto(album,'a').homeFrame,null)
})
test('tripod picks a dry flat site with sight path and never hangs off cliff',()=>{
 const at=photoSite(0,0,0,(x,z)=>Math.abs(x)<5&&Math.abs(z)<5?0:null)
 assert.ok(at);assert.equal(at.y,0);assert.equal(at.z,3.1)
 const blocked=photoSite(0,0,0,(x,z)=>Math.hypot(x,z)<.2?0:null)
 assert.equal(blocked,null)
 const behind=photoSite(0,0,0,(x,z)=>z>1?null:0)
 assert.ok(behind&&behind.z<1)
})
test('countdown has 3,2,1,0 boundaries',()=>{
 assert.deepEqual([0,1000,2000,3000,9999].map(n=>countdown(3000,n)),[3,2,1,0,0])
})
