import test from 'node:test'
import assert from 'node:assert/strict'
import {gzipSync} from 'node:zlib'
import {menuPhotos,collectibleTile,photoAt} from '../../src/render/icons/collectible-photo.ts'
import {collectibleAtlas,largeAtlas} from '../../src/render/icons/collectible-photo-data.ts'
import {menuPhoto,photoFill} from '../../src/render/icons/menu-photo.ts'

const at=html=>html.match(/--at:([\d.]+)%/)[1]
test('the full game icon atlas has one unique, ordered, bounded tile per model',()=>{
 assert.equal(menuPhotos.length,68);assert.equal(new Set(menuPhotos).size,68)
 menuPhotos.forEach((name,i)=>assert.equal(collectibleTile(name),i))
 assert.equal(collectibleTile(0),menuPhotos.indexOf('bug0'));assert.equal(photoAt('dragon'),'100%')
 assert.match(collectibleAtlas,/^data:image\/webp;base64,/);assert.ok(gzipSync(collectibleAtlas).length<29000)
 assert.match(photoFill,/6800% 100%/)
})
test('the pictures that fill whole cards come from the sharper strip',()=>{
 const large=menuPhotos.filter(name=>menuPhoto(name).includes('largePhoto'))
 assert.deepEqual(large,['bug0','bug1','bug2','bug3','bug4','bug5','bike','motorbike','car','tank','dragon'])
 assert.equal(new Set(large.map(name=>at(menuPhoto(name)))).size,large.length)
 assert.equal(at(menuPhoto('bug0')),'0');assert.equal(at(menuPhoto('dragon')),'100')
 assert.match(largeAtlas,/^data:image\/webp;base64,/);assert.ok(gzipSync(largeAtlas).length<28000)
})
