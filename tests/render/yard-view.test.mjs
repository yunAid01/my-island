import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {yardView,frameYard} from '../../src/render/yard-view.ts'
import {yardBook} from '../../src/render/yard-book.ts'
import {span,rise} from '../../src/world/harbor.ts'
import {yardCell,cellSize} from '../../src/world/yard.ts'

test('editor projects each cell onto the touch grid at phone and desktop sizes',()=>{
 const cam=new T.OrthographicCamera()
 for(const [width,height,top,bottom] of [[320,568,54,320],[844,390,45,242],[1280,800,80,580],[390,844,90,570]])for(const owner of [0,1]){
  const grid=frameYard(cam,owner,width,height,top,bottom)
  assert.ok(grid.left>=0&&grid.top>=top&&grid.top+grid.height<=bottom)
  for(let c=0;c<9;c++)for(let r=0;r<4;r++){
   const {x,z}=yardCell(owner,c,r)
   const v=new T.Vector3(x,0,z).project(cam)
   assert.ok(Math.abs((v.x+1)*width/2-grid.left-grid.width*(c+.5)/9)<.001)
   assert.ok(Math.abs((1-v.y)*height/2-grid.top-grid.height*(r+.5)/4)<.001)
  }
 }
})
test('rotation and temporary lift stay local to the draft and disappear on cancel',()=>{
 const home=new T.Scene(),book=yardBook(null)
 home.scale.set(span,rise,span)
 const view=yardView(home,book)
 const {x,z}=yardCell(1,3,0)
 view.draw(1,{owner:1,index:0,cell:[3,0,1]})
 const bench=home.getObjectByName('yard-1-0')
 assert.ok(bench.visible)
 const p=bench.getWorldPosition(new T.Vector3())
 assert.ok(Math.abs(x-p.x)<.001&&Math.abs(z-p.z)<.001&&p.y>0)
 assert.ok(!book.blocked(x,z))
 view.draw(2)
 assert.equal(bench.visible,false)
 book.get(1)[0]=[3,0,2]
 view.draw(3)
 assert.equal(bench.visible,true)
 assert.equal(Math.abs(bench.rotation.y),Math.PI)
 assert.ok(book.blocked(x,z))
 assert.equal(book.blocked(x+cellSize,z),false)
})
