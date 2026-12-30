import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Scene,Vector3} from 'three'
import {tailorShop} from '../../src/render/wardrobe/tailor-shop.ts'
import {tailorCenter,tailorBlocked} from '../../src/world/shops/tailor-shop.ts'
import {span,rise} from '../../src/world/travel/journey.ts'

test('the boutique including its awning fits its lot and displays two different outfits',()=>{
 const home=new Scene()
 home.scale.set(span,rise,span)
 tailorShop(home)
 home.updateMatrixWorld()
 const shop=home.getObjectByName('tailor-shop')
 const {x,z}=tailorCenter
 assert.ok(shop.getWorldPosition(new Vector3()).distanceTo(new Vector3(x,0,z))<.001)
 const bounds=new Box3().setFromObject(shop)
 for(const p of [bounds.min,bounds.max])assert.ok(tailorBlocked(p.x,p.z))
 assert.ok(bounds.min.y<=0&&bounds.max.y>3.5)
 const sign=shop.getObjectByName('바늘꽃 옷집')
 assert.ok(sign.getWorldPosition(new Vector3()).y>2.4)
 const dress=shop.getObjectByName('tailor-dress'),coat=shop.getObjectByName('tailor-coat')
 assert.ok(dress.getWorldPosition(new Vector3()).x<x&&coat.getWorldPosition(new Vector3()).x>x)
 assert.notEqual(dress.geometry.attributes.position.count,coat.geometry.attributes.position.count)
 let draws=0
 shop.traverse(m=>{
  if(!m.isMesh)return
  draws++
  assert.ok(m.geometry.attributes.position.array.every(Number.isFinite))
 })
 assert.ok(draws<=8)
})
