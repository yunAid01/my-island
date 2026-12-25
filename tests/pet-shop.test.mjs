import test from 'node:test'
import assert from 'node:assert/strict'
import {buyCharm,equipCharm,visibleCharms} from '../src/world/pet-shop.ts'
import {validPetRack} from '../src/world/new-town-save.js'
import {freeGround} from '../src/world/village-decor.ts'
import {walkingGround} from '../src/world/journey.ts'
import {petShopSite,petShopBlocked} from '../src/world/pet-shop-site.ts'
test('buying an accessory unlocks it once, moves it between owned pets, never touches old wardrobe',()=>{
 const wallet={miles:500,petRack:{owned:[1],trails:[0],wearing:{dragon:1},trail:0}}
 assert.equal(buyCharm(wallet,46),true)
 const amount=wallet.miles
 assert.equal(buyCharm(wallet,46),false);assert.equal(wallet.miles,amount)
 assert.equal(equipCharm(wallet,0,'hyerin',46),false)
 assert.equal(equipCharm(wallet,0,'park',46),false)
 assert.equal(equipCharm(wallet,0,'boksul',46),true)
 assert.equal(equipCharm(wallet,0,'curl',46),true)
 assert.deepEqual(wallet.petRack.jewels,{curl:46})
 assert.deepEqual(visibleCharms(wallet.petRack,0),{curl:46})
 assert.deepEqual(visibleCharms(wallet.petRack,1),{})
 assert.ok(validPetRack(wallet.petRack))
 assert.equal(equipCharm(wallet,0,'curl',-1),true)
 assert.deepEqual(wallet.petRack.jewels,{});assert.deepEqual(wallet.petRack.wearing,{dragon:1})
})
test('no farm or decor becomes displaced from the already reserved storefront and its dry approach',()=>{
 for(let x=petShopSite.x-1;x<=petShopSite.x+1;x+=.25)
  for(let z=petShopSite.z-1.25;z<=petShopSite.z+1.25;z+=.25)assert.equal(freeGround(Math.round(x),Math.round(z)),false)
 assert.equal(petShopBlocked(petShopSite.x,petShopSite.z),true)
 assert.equal(petShopBlocked(petShopSite.x,petShopSite.door),false)
 assert.notEqual(walkingGround('home',0,petShopSite.x,petShopSite.door),null)
})

test('legacy ruby outfits remain distinct from appended jewelry IDs',()=>{
 const rack={owned:[40,41,42],wearing:{boksul:40,dragon:41},trails:[],trail:-1};assert.ok(validPetRack(rack))
 const wallet={miles:9000,petRack:rack};assert.ok(buyCharm(wallet,46));assert.ok(equipCharm(wallet,0,'boksul',46))
 const updated=wallet.petRack;assert.deepEqual(updated.wearing,{boksul:40,dragon:41});assert.deepEqual(updated.jewels,{boksul:46});assert.ok(validPetRack(updated))
 assert.equal(validPetRack({...updated,wearing:{boksul:46}}),false);assert.equal(validPetRack({...updated,jewels:{boksul:40}}),false)
})
