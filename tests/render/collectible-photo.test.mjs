import test from 'node:test'
import assert from 'node:assert/strict'
import {menuPhotos,collectiblePhoto,collectibleTile,photoAt,collectibleLook} from '../../src/render/collectible-photo.ts'
import {collectibleAtlas} from '../../src/render/collectible-photo-data.ts'
import {gzipSync} from 'node:zlib'
test('the full game icon atlas has one unique, ordered, bounded tile per model',()=>{
 assert.equal(menuPhotos.length,68);assert.equal(new Set(menuPhotos).size,68)
 for(let i=0;i<menuPhotos.length;i++){assert.equal(collectibleTile(menuPhotos[i]),i);assert.ok(collectiblePhoto(menuPhotos[i]).includes(photoAt(menuPhotos[i])))}
 assert.equal(collectibleTile(0),menuPhotos.indexOf('bug0'));assert.equal(photoAt('dragon'),'100%')
 assert.equal(collectiblePhoto(99,'fallback'),'fallback');assert.match(collectibleAtlas,/^data:image\/webp;base64,/);assert.ok(gzipSync(collectibleAtlas).length<29000)
 assert.match(collectibleLook,/6800% 100%/);assert.match(collectiblePhoto('bike','<svg></svg>'),/<svg><\/svg>/)
})
