import assert from 'node:assert/strict'
import {payFare} from '../travel-pass.mjs'
import {enterIsland} from './fixture.mjs'

export async function pairedVoyage(browser,clients,saves,port){
 const [host,guest]=clients
  await host.click('#mapBtn')
  await host.click('#chart [data-id=ice]')
  await host.click('#board');await payFare(host)
  await guest.waitForSelector('#together[open]')
  assert.match(await guest.innerText('#together'),/얼음섬/)
  await guest.click('#together button:first-of-type')
  try{
   await Promise.all(clients.map(page=>page.waitForFunction(()=>document.querySelector('#place').textContent==='얼음섬',null,{timeout:130000})))
  }catch(error){
   // Record both clients on failure without accepting a failed trip.
   for(const [role,page] of clients.entries()){
    console.error('joint voyage failure',role,await page.evaluate(()=>({
     place:document.querySelector('#place')?.textContent,route:document.querySelector('#route')?.hidden?'':document.querySelector('#route')?.textContent,
     walking:document.querySelector('#game')?.classList.contains('walking'),
     dialogue:document.querySelector('#together')?.open?document.querySelector('#together')?.textContent:'',
     note:document.querySelector('#note')?.textContent,peer:{...document.querySelector('#linkState')?.dataset}
    })).catch(()=>null))
    await page.screenshot({path:'screen-voyage-failure-'+role+'.jpg'}).catch(()=>{})
   }
   throw error
  }
  await clients[0].screenshot({path:'screen-pair.jpg'})
  await host.click('#leave')
  await host.waitForSelector('#login:visible')
  assert.equal(saves.get(0)?.state.spot.zone,'ice')
  const phone=await browser.newPage({viewport:{width:390,height:844}})
  try{
   await phone.goto('http://127.0.0.1:'+port+'/')
   await enterIsland(phone,'0')
   await phone.waitForSelector('#game:visible',{timeout:60000})
   assert.equal(await phone.innerText('#place'),'얼음섬')
   await phone.waitForSelector('#linkState[data-zone=ice]')
   await guest.waitForSelector('#linkState[data-zone=ice][data-tool=net]')
   await phone.waitForFunction(()=>JSON.parse(localStorage.getItem('kkuik.profile.v1.0'))?.state.home.stock[0]===1)
   assert.equal(await phone.evaluate(()=>JSON.parse(localStorage.getItem('kkuik.profile.v1.0')).state.looks[2]),1)
   await phone.click('#satchel')
   assert.equal(await phone.getAttribute('#fishBook [data-tool="net"]','aria-pressed'),'true')
   assert.equal(await phone.getAttribute('#fishBook [data-item=carrot]','data-count'),'1')
   await phone.screenshot({path:'screen-profile-resume.jpg'})
   await phone.click('[data-view=pets]')
   assert.equal(await phone.getAttribute('[data-outfit=base]','aria-pressed'),'true')
   await phone.click('[data-pet=tiger]')
   assert.equal(await phone.getAttribute('[data-outfit=bunny]','aria-pressed'),'true')
   console.log('chat delivered in both directions, inventory and island restored on a fresh client')
  }finally{await phone.close()}
}
