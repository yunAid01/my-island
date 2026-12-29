import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {communityArtCatalog,buildCommunityArt,communityArtCategory} from '../../src/render/community-art/index.ts'
test('twenty facilities and three grounded landmarks communal facility models, finite triangles and bounded draw calls',()=>{
 assert.equal(communityArtCatalog.length,25)
 assert.equal(communityArtCatalog.filter(([id])=>communityArtCategory(id)==='construction').length,20)
 assert.equal(communityArtCatalog.filter(([id])=>communityArtCategory(id)==='remodel').length,2)
 for(const [id] of communityArtCatalog){
  const a=buildCommunityArt(id);a.root.updateMatrixWorld(true)
  const box=new T.Box3().setFromObject(a.root),size=box.getSize(new T.Vector3())
  assert(Math.abs(box.min.y)<.02,id+' ground '+box.min.y)
  assert(size.x>3&&size.z>3&&size.x<7&&size.z<7,id+' footprint')
  assert(size.y>.5&&size.y<6,id+' height')
  let tris=0,meshCount=0
  a.root.traverse(o=>{if(o.isMesh){meshCount++;const p=o.geometry.attributes.position;tris+=(o.geometry.index?.count??p.count)/3
   for(const v of p.array)assert(Number.isFinite(v),id+' finite mesh')
  }})
  assert(meshCount<=2&&tris<12000,id+' runtime budget '+tris);console.log(id,meshCount,tris)
  a.cutaway(true);assert.equal(a.root.getObjectByName('removable-roof')?.visible??false,false)
  a.cutaway(false);assert.equal(a.root.getObjectByName('removable-roof')?.visible??true,true)
 }
})