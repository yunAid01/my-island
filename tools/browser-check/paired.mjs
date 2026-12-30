import assert from 'node:assert/strict'
import {initialAccountProfile} from '../../server/account-profile-fields.js'
import {validProfile} from '../../server/profile-state.js'
import {settlement} from '../../src/world/land/settlement.ts'
import {enterIsland} from './fixture.mjs'
import {pairedSocial,meet} from './paired-social.mjs'
import {pairedFarm} from './paired-farm.mjs'
import {pairedVoyage} from './paired-voyage.mjs'

async function pair(browser,port,run){
 const clients=await Promise.all([0,1].map(async role=>{
  const page=await browser.newPage({viewport:{width:480,height:680}})
  await page.goto('http://127.0.0.1:'+port+'/')
  if(role)await page.evaluate(home=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify(home)),{...settlement(null),can:true})
  await enterIsland(page,String(role))
  return page
 }))
 try{
  await meet(clients)
  await run(clients)
 }finally{await Promise.all(clients.map(p=>p.close()))}
}
// What 윤꾸익 owns when pairedSocial ends, which that part checks press by press.
// The trip starts from it, so the restored visit still has something to prove.
export function savedAfterSocial(){
 const state=initialAccountProfile(0)
 state.looks[2]=1
 state.boksul='pajamas'
 state.petOutfits={...state.petOutfits,tiger:'bunny',dragon:'star'}
 state.tool='net'
 assert.ok(validProfile(state,0),'the trip must start from a save the server accepts')
 return state
}
export const together=(browser,port,saves)=>pair(browser,port,clients=>pairedSocial(clients,saves))
export async function togetherTrip(browser,port,saves,field){
 saves.set(0,{revision:1,state:savedAfterSocial()})
 await pair(browser,port,async clients=>{
  await pairedFarm(clients,saves,field)
  await pairedVoyage(browser,clients,saves,port)
 })
}
