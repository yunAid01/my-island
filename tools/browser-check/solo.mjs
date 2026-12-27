import assert from 'node:assert/strict'
import {checkVillageTour} from '../village-tour-check.mjs'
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
export async function village(browser,port,width,height){
  const {page,errors}=await open(browser,port,width,height)
  await enterIsland(page,'-1')
  await page.waitForSelector('#game',{timeout:60000})
  await page.click('#switch')
  assert.match(await page.innerText('#switch'),/박꾸익/)
  await checkVillageTour(page,width)
  assert.deepEqual(errors,[])
  await page.close()
}
export async function alone(browser,port,width,height){
  const {page,errors}=await open(browser,port,width,height)
  await page.waitForSelector('#arrival-art')
  await seedBestiary(page)
  await page.screenshot({path:'screen-winter-'+width+'.jpg'})
  await enterIsland(page,'-1')
  await page.waitForSelector('#game',{timeout:60000})
  await page.screenshot({path:'screen-stickers-'+width+'.jpg'})
  await soloResidents(page,width)
  await soloBag(page,width)
  await soloWork(page,width)
  await soloVoyage(page,width)
  assert.deepEqual(errors,[])
  await page.close()
}
