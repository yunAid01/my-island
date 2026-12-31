import assert from 'node:assert/strict'
import {plotCenters} from '../../src/world/farming/fields.ts'

export async function pairedFarm(clients,saves,field){
 const [host,guest]=clients
  const openField=async p=>{
   await p.click('#tools')
   await p.click('[data-job="tab0"]')
   // The page opens on one's own half; the shared bed 0 is in the other one.
   if(await p.isEnabled('[data-job="area1"]'))await p.click('[data-job="area1"]')
   await p.click('[data-job="cell0"]')
  }
  // A farmer works from just below the bed.
  const spot={x:plotCenters[0][0],z:plotCenters[0][1]+1.34}
  const doJob=async (actor,observer,job)=>{
   console.log('two players, job',job)
   const seen=observer.waitForFunction(({action,x,z})=>{
    const peer=document.querySelector('#linkState').dataset
    return peer.action===action&&peer.plot==='0'&&Math.abs(Number(peer.x)-x)<.15&&Math.abs(Number(peer.z)-z)<.15
   },{action:job,...spot},{timeout:90000,polling:'raf'})
   await Promise.all([seen,actor.click('[data-job="'+job+'0"]')])
   if(job==='dig'||job==='harvest'){
    await actor.waitForTimeout(1050)
    await actor.screenshot({path:'screen-garden-'+job+'.jpg'})
   }
   await actor.waitForFunction(()=>!document.querySelector('#game').matches('.working,.walking'),null,{timeout:60000})
  }
  await openField(host)
  await doJob(host,guest,'dig')
  await openField(host)
  await doJob(host,guest,'plant')
  await openField(guest)
  await guest.waitForSelector('[data-job="water0"]')
  await guest.screenshot({path:'screen-shared-garden.jpg'})
  await doJob(guest,host,'water')
  assert.ok(field.plots[0].watered>0)
  await Promise.all(clients.map(openField))
  await Promise.all(clients.map(p=>p.waitForSelector('#studio span:has-text("초 후 수확")')))
  const seconds=await Promise.all(clients.map(p=>p.locator('#studio span',{hasText:'초 후 수확'}).first().innerText()))
  const counts=seconds.map(s=>Number(s.match(/(\d+)초/)?.[1]))
  assert.ok(Math.abs(counts[0]-counts[1])<=2,'growth timer mismatch '+seconds.join(' / '))
  console.log('both players growing the same carrot',seconds)
  await Promise.all(clients.map(p=>p.waitForSelector('[data-job="harvest0"]',{timeout:70000})))
  await guest.keyboard.press('Escape')
  await doJob(host,guest,'harvest')
  await openField(guest)
  await guest.waitForSelector('[data-job="dig0"]')
  await guest.keyboard.press('Escape')
  await host.waitForSelector('#saveState[data-status=saved]')
  assert.deepEqual(saves.get(0).state.receipts,[1,0,0])
  assert.deepEqual(saves.get(0).state.home.stock,[1,0,0])
  assert.deepEqual(saves.get(1).state.home.stock,[0,0,0])
  console.log('both clients saw plot 1 and partner actions, exactly one harvest')
  await openField(host)
  await host.click('[data-job="area0"]')
  for(const index of [7,11]){
   await host.click('[data-job="cell'+index+'"]')
   await host.waitForSelector('[data-job=dig'+index+']')
  }
  await host.screenshot({path:'screen-gardens.jpg'})
  await host.keyboard.press('Escape')
}
