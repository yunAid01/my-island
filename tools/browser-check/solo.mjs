import assert from 'node:assert/strict'
import {settlement} from '../../src/world/land/settlement.ts'
import {buyBait} from '../../src/world/fishing/gear/bait.ts'
import {checkVillageTour,checkFurnitureShop} from '../village-tour-check.mjs'
import {checkOutings,checkFir} from '../island-fun-check.mjs'
import {enterIsland} from './fixture.mjs'
import {soloResidents} from './solo-residents.mjs'
import {seedBestiary} from './monster-book.mjs'
import {soloBag} from './solo-bag.mjs'
import {soloWork} from './solo-work.mjs'
import {soloVoyage} from './solo-voyage.mjs'

async function open(browser,port,width,height){
  const page=await browser.newPage({viewport:{width,height}})
  const errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,300))})
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto('http://127.0.0.1:'+port+'/')
  return {page,errors}
}
// The work part buys bait at the mile shop; the trip starts with one packet of it.
async function seedBait(page){
  const home=settlement(null)
  assert.ok(buyBait(home,0,1),'a new visitor can afford bait')
  await page.evaluate(data=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify(data)),home)
}
// Every part is its own visit with its own save, so CI can run them side by side.
async function visit(browser,port,width,height,steps,before=async()=>{}){
  const {page,errors}=await open(browser,port,width,height)
  await before(page)
  await enterIsland(page,'-1')
  await page.waitForSelector('#game',{timeout:60000})
  await steps(page)
  assert.deepEqual(errors,[])
  await page.close()
}
// Work, the trip and the letters are done as 박꾸익, like the visit before them.
async function second(page){
  await page.click('#switch')
  assert.match(await page.innerText('#switch'),/박꾸익/)
}
export const alone=(browser,port,width,height)=>visit(browser,port,width,height,async page=>{
  await page.screenshot({path:'screen-stickers-'+width+'.jpg'})
  await soloResidents(page,width)
},async page=>{
  await page.waitForSelector('#arrival-art')
  await page.screenshot({path:'screen-winter-'+width+'.jpg'})
})
export const work=(browser,port,width,height)=>visit(browser,port,width,height,async page=>{
  await soloBag(page,width)
  await soloWork(page,width)
},seedBestiary)
export const trip=(browser,port,width,height)=>visit(browser,port,width,height,async page=>{
  await second(page)
  await soloVoyage(page,width)
},seedBait)
export const village=(browser,port,width,height)=>visit(browser,port,width,height,async page=>{
  await second(page)
  await checkVillageTour(page,width)
})
export const outings=(browser,port,width,height)=>visit(browser,port,width,height,page=>checkOutings(page,width))
export const shop=(browser,port,width,height)=>visit(browser,port,width,height,async page=>{
  await checkFir(page,width)
  await checkFurnitureShop(page,width)
})
