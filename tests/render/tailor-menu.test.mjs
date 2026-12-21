import test from 'node:test'
import assert from 'node:assert/strict'
import {tailorBook} from '../../src/render/tailor-menu.ts'
import {clothes} from '../../src/world/player-clothes.ts'
import {settlement} from '../../src/world/settlement.ts'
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
