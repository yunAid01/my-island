import {settlement} from '../../src/world/settlement.ts'
import {enterIsland} from './fixture.mjs'
import {pairedSocial} from './paired-social.mjs'
import {pairedFarm} from './paired-farm.mjs'
import {pairedVoyage} from './paired-voyage.mjs'

export async function together(browser,port,saves,field){
 const clients=await Promise.all([0,1].map(async role=>{
  const page=await browser.newPage({viewport:{width:480,height:680}})
  await page.goto('http://127.0.0.1:'+port+'/')
  if(role)await page.evaluate(home=>localStorage.setItem('kkuik.homestead.v1',JSON.stringify(home)),{...settlement(null),can:true})
  await enterIsland(page,String(role))
  return page
 }))
 try{
  await pairedSocial(clients,saves)
  await pairedFarm(clients,saves,field)
  await pairedVoyage(browser,clients,saves,port)
 }finally{await Promise.all(clients.map(p=>p.close()))}
}
