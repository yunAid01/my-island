import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {yardView} from '../../src/render/homes/yard-view.ts'
import {yardBook} from '../../src/render/homes/yard-book.ts'
import {span,rise} from '../../src/world/harbor/harbor.ts'
import {yardCell,cellSize} from '../../src/world/homes/yard.ts'

test('a piece from the old yard shows and blocks only once it is on a square',()=>{
 const home=new T.Scene(),book=yardBook(null)
 home.scale.set(span,rise,span)
 const view=yardView(home,book)
 const {x,z}=yardCell(1,3,0)
 book.get(1)[0]='bag'
 view.draw(1)
 const bench=()=>home.getObjectByName('yard-1-0')
 assert.ok(!bench()?.visible)
 assert.ok(!book.blocked(x,z))
 book.get(1)[0]=[3,0,2]
 view.draw(3)
 assert.equal(bench().visible,true)
 const p=bench().getWorldPosition(new T.Vector3())
 assert.ok(Math.abs(x-p.x)<.001&&Math.abs(z-p.z)<.001)
 assert.equal(Math.abs(bench().rotation.y),Math.PI)
 assert.ok(book.blocked(x,z))
 assert.equal(book.blocked(x+cellSize,z),false)
})
