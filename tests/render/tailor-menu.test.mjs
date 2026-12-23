import test from 'node:test'
import assert from 'node:assert/strict'
import {tailorBook} from '../../src/render/tailor-menu.ts'
import {clothes} from '../../src/world/player-clothes.ts'
import {settlement,refreshSettlement} from '../../src/world/settlement.ts'
import {selectGuestStorage} from '../../src/render/island-storage.ts'

test('trying outfits does not spend materials and a solo purchase stays with its owner',t=>{
 const data=new Map(),old=globalThis.localStorage
 globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
 t.after(()=>{selectGuestStorage(0);if(old)globalThis.localStorage=old;else delete globalThis.localStorage})
 const home=settlement(null)
 home.miles=10000
 let saves=0
 const book=()=>tailorBook(null,home,()=>saves++)
 const closet=book()
 assert.equal(closet.read(0).wearing,0)
 assert.equal(saves,0)
 assert.equal(closet.apply(1,1),'saved')
 assert.equal(home.miles,10000-clothes[1].miles)
 assert.equal(saves,1)
 assert.equal(book().read(1).wearing,1)
 assert.equal(book().read(0).wearing,0)
 assert.equal(closet.apply(1,1),'same')
 assert.equal(saves,1)
 selectGuestStorage(3)
 assert.equal(book().read(1).wearing,0)
})

test('a local storage refresh charges the current stock and preserves purchases from another tab',t=>{
 const data=new Map(),old=globalThis.localStorage
 globalThis.localStorage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
 t.after(()=>{if(old)globalThis.localStorage=old;else delete globalThis.localStorage})
 const home=settlement(null)
 home.eastFarm=true
 let saved
 const first=tailorBook(null,home,()=>{saved=settlement(JSON.stringify(home))})
 first.read(0)
 const other=settlement(null)
 other.miles=500
 const second=tailorBook(null,other,()=>{})
 assert.equal(second.apply(0,1),'saved')
 other.miles=0
 refreshSettlement(home,settlement(JSON.stringify(other)))
 assert.equal(home.eastFarm,undefined)
 assert.equal(first.apply(0,2),'short')
 assert.equal(saved,undefined)
 other.miles=500
 refreshSettlement(home,settlement(JSON.stringify(other)))
 assert.equal(first.apply(0,2),'saved')
 assert.equal(saved.miles,500-clothes[2].miles)
 assert.ok(first.read(0).owned.includes(1))
})

test('the tailor rechecks the latest funds, profile owner and lock before sewing',()=>{
 const home=settlement(null)
 let saves=0,locked=true
 const state={role:1,home}
 const book=tailorBook({state,locked:()=>locked},home,()=>saves++)
 home.wood=200
 home.stock=[50,50,50,50]
 assert.equal(book.apply(1,3),'locked')
 locked=false
 assert.equal(book.apply(0,3),'locked')
 home.stock.fill(0);home.wood=0
 assert.equal(book.apply(1,3),'short')
 assert.equal(saves,0)
 home.wood=200;home.stock.fill(50)
 assert.equal(book.apply(1,3),'saved')
 assert.equal(state.wardrobe.wearing,3)
 assert.equal(home.wood,200-clothes[3].wood)
 assert.equal(saves,1)
})

test('each clothing rack has six individually illustrated options',async()=>{
 const {swatch}=await import('../../src/render/tailor-menu.ts')
 assert.equal(clothes.length,18)
 const icons=clothes.map((item,i)=>{
  const art=swatch(i)
  assert.match(art,/^<svg /)
  assert.doesNotMatch(art,/undefined|NaN|<g fill="#[a-z0-9]+"><\/g>/i)
  return art.replaceAll(/#[a-f0-9]{6}/gi,'#000000')
 })
 assert.equal(new Set(icons).size,clothes.length)
})
